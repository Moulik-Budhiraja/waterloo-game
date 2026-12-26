import type {Context} from '../feature-modules/index.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import {footingBoundary} from '../ground-material-behaviour/footing.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Resident} from '../../crowd.ts'
import {sample,type Stroll} from '../../paths.ts'
import {Balance,weight,lift,type Action,type Point,type Foot} from './catch.ts'
import {brace,walkers} from './residents.ts'
import {snaps} from './snap.ts'

export type Event={type:Action|'strike'|'crack',actor:string,hit?:Point,reason?:string,contact?:string,foot?:Foot,
  time:number,voice?:boolean}
type Strike={actor:string,step:number,foot:Foot,point:Point,yaw:number,speed:number,miss?:boolean}
type Hit=NonNullable<ReturnType<Surfaces['groundAt']>>
type World={
  request:import('./roads.ts').Response
  iceFree?:(p:Hit)=>boolean
  sample:(p:Hit)=>{H:number,snowDepthM:number,treatment:number}|null
  revision:()=>number
  breakAt:(p:Hit,yaw:number)=>boolean
  send:(events:Event[])=>void
  boundary:(x:number,z:number)=>string
  fixture:()=>boolean
}
export function motion(ctx:Context,ground:Surfaces,world:World){
  const controller=ctx.get<PlayerController>('player-controller')
  const materials=ctx.get<GroundMaterials>('ground-material-behaviour')
  const sounds=snaps(ctx.get<AudioService>('audio-system'))
  const {player:p,people,avatar}=ctx
  let silent=false,serial=0,clock=0,batch:Event[]|undefined
  const events:Event[]=[],seen=new Map<string,number>()
  function emit(event:Event){
    if(world.fixture()&&events.length<4096)events.push(event)
    if(batch)batch.push(event)
    else world.send([event])
  }
  function make(actor:string){
    return new Balance((type,reason)=>emit({actor,type,reason,time:clock}))
  }
  const player=make('player')
  function hit(point:Point){
    const deck=ground.deck?.(point.x,point.z)
    const h=deck&&Math.abs(deck.y-point.y)<.45?deck:ground.groundAt(point.x,point.z)
    return h&&Math.abs(h.y-point.y)<.45?h:null
  }
  // Motion probes share the field revision. A plant always resolves the
  // exact sole independently, even when it falls inside a cached cell.
  const cache=new Map<string,number>()
  let version=-1
  function ice(point:Point){
    const next=world.revision()
    if(version!==next||cache.size>512){cache.clear();version=next}
    const id=[Math.floor(point.x*4),Math.floor(point.z*4),Math.round(point.y*4)].join('/')
    const known=cache.get(id)
    if(known!==undefined)return known
    const h=hit(point)
    const value=h&&!world.iceFree?.(h)?world.sample(h)?.H??0:0
    if(h)cache.set(id,value)
    return value
  }
  function load(actor:string,step:number,foot:Foot,point:Point,yaw:number,speed:number,b:Balance){
    const h=hit(point)
    if(!h||!Number.isFinite(yaw)||!Number.isSafeInteger(step))return
    const generation=actor==='player'?controller?.generation??0:0
    const slot=[actor,generation,foot].join('/')
    if((seen.get(slot)??-1)>=step)return
    const sample=world.sample(h)
    if(!sample)return
    seen.set(slot,step)
    const contact=slot+'/'+step
    const base={actor,foot,contact,time:clock,hit:{x:h.x,y:h.y,z:h.z}}
    const own=!batch
    batch??=[]
    emit({...base,type:'strike'})
    if(sample.H>=.5&&world.breakAt(h,yaw)){
      let voice=false
      if(!silent)try{voice=sounds.play('crack/'+ ++serial,h)}catch{ /* An unavailable mixer cannot undo a fracture. */ }
      emit({...base,type:'crack',voice})
    }
    const owned=world.request(actor==='player'?'player':'resident',{...base,...sample,speed,yaw,
      velocity:Object.freeze([-speed*Math.sin(yaw),-speed*Math.cos(yaw)])})
    if(owned){b.cancel('response accepted');if(own)flush();return}
    b.enter(sample.H>=.5,speed)
    b.plant(foot,speed,yaw,actor!=='player')
    if(own)flush()
  }
  function flush(){
    const ready=batch
    batch=undefined
    if(ready?.length)world.send(ready)
  }
  const crowd=walkers(ctx,ice,make,load)
  let last=-1
  function cancel(reason:string){player.cancel(reason);last=-1}
  function move(e:MotionEvent){
    const {after:a,before,kind,request}=e
    if(kind==='transfer'||kind==='repair'||kind==='launch'||kind==='supportLoss')return cancel(kind)
    if(kind!=='motion')return
    clock=e.time??p.elapsed
    if(a.state!=='supported'||a.owner!=='walker'||e.interrupted||ctx.city.drive.car||ctx.city.life.seat||avatar.body?.controlled)return cancel(a.owner)
    const dt=last<0?0:Math.max(0,clock-last)
    last=clock
    player.advance(dt)
    const [vx,,vz]=before.relative,speed=Math.hypot(vx,vz)
    player.enter(ice(p)>=.5,speed)
    if(request){
      const {right,forward}=request.input,yaw=ctx.city.cam.yaw,c=Math.cos(yaw),s=Math.sin(yaw)
      player.request(vx,vz,right*c-forward*s,-forward*c-right*s)
    }
  }
  function bind(){
    if(!controller||!materials)return ()=>{}
    const removeStep=materials.onStep('ice-and-black-ice',s=>{
      if(!s.landing&&!p.grounded||ctx.city.drive.car||ctx.city.life.seat||ctx.rooms.active)return
      const a=controller.readMotion()
      clock=s.time
      load('player',a.step,s.foot,s.point,a.heading,Math.hypot(a.relative[0],a.relative[2]),player)
    })
    const removeMotion=controller.onMotion(move)
    const retire=controller.onRetire(()=>{
      cancel('travel or controller reset')
      for(const id of seen.keys())if(id.startsWith('player/'))seen.delete(id)
    })
    footingBoundary.set(controller,world.boundary)
    people.footing=crowd.hook
    avatar.balancePose=()=>brace(ctx,avatar,player,p,p.heading)
    return ()=>{
      retire();removeStep();removeMotion()
      footingBoundary.delete(controller)
      people.footing=undefined;avatar.balancePose=undefined
    }
  }
  let test:Resident|undefined,restore:(()=>void)|undefined
  function reset(){
    restore?.();restore=undefined
    cancel('reset');crowd.clear();seen.clear();sounds.sweep(true)
    cache.clear();events.length=0;test=undefined;clock=0;silent=false
  }
  function strike(rows:Strike[]){
    batch=[]
    for(const r of [...rows].sort((a,b)=>a.actor.localeCompare(b.actor)||a.foot.localeCompare(b.foot))){
      if(r.miss)continue
      const b=r.actor==='player'?player:crowd.rows.get(Number(r.actor))?.b??make(r.actor)
      load(r.actor,r.step,r.foot,r.point,r.yaw,r.speed,b)
    }
    flush()
    return events.slice()
  }
  let plane=Infinity
  function placeActor(actor:string,speed=0,options:{refuse?:boolean,wall?:number}={}){
    reset()
    const yaw=actor==='player'?1.4:Math.PI/2
    if(actor==='player'){
      p.vx=-speed*Math.sin(yaw);p.vz=-speed*Math.cos(yaw);p.speed=speed
      player.enter(ice(p)>=.5,0)
      player.positive=speed>0
    }else{
      const x=164,z=-371.311,y=ground.groundAt(x,z)?.y
      if(y===undefined)throw Error('Missing resident support')
      const route:Stroll={path:[[x,z],[x-2,z]],times:[0,2],points:2,span:2,time:0,speed,priority:0,tag:17,
        phase:0,x,z,a:yaw,moving:1}
      test={id:Number(actor),route,x,y,z,a:yaw,action:'walk',rank:0}
      plane=options.refuse?0:options.wall??Infinity
      if(!options.refuse){
        const r=crowd.start(test,route,0,speed)
        crowd.plant(test,r,speed)
      }
    }
    return read()
  }
  function showResident(){
    if(!test)return
    const person=people.selected.find(s=>s.route&&s.actor?.person.body&&!s.actor.person.body.controlled)?.actor?.person
    if(!person)return false
    const {x,y,z,a,id}=test,row=crowd.rows.get(id)
    const phase=row?.b.shuffle?Math.PI*row.b.phase/.4+(row.b.next==='left'?0:Math.PI):0
    if(!restore){
      const shown=people.group.visible,visible=people.pool.map(({person})=>[person.group,person.group.visible] as const)
      restore=()=>{people.group.visible=shown;for(const [group,on] of visible)group.visible=on}
      people.group.visible=true
      for(const [group] of visible)group.visible=false
    }
    person.group.visible=true
    person.pose({x,y,z,heading:a,elapsed:clock,phase,moving:row?.b.shuffle ? .32 : 0,running:0,land:0,vy:0,grounded:true},()=>y)
    crowd.hook.pose(test,person)
    return true
  }
  function read(){
    const b=test?crowd.rows.get(test.id)?.b:player
    return {events:events.slice(),age:b?.age,weight:weight(b?.age??Infinity),shuffle:b?.shuffle,
      lift:b?.shuffle?lift(b.phase):0,x:test?.x??p?.x,z:test?.z??p?.z,speed:p?.speed}
  }
  function advanceMotion(seconds:number){
    if(!Number.isFinite(seconds)||seconds<0||seconds>60)throw RangeError('Invalid duration')
    for(let i=0;i<Math.round(seconds*60);i++){
      if(!test){
        const game=(window as unknown as {walk:{update(dt:number):void}}).walk
        game.update(1/60)
        continue
      }
      const m=test.route!
      clock+=1/60
      if(!crowd.rows.has(test.id))continue
      m.time+=crowd.hook.pace(test,m,clock,0)
      sample(m,clock)
      if(164-m.x>plane){m.time=plane/m.speed-clock;sample(m,clock)}
      test.x=m.x;test.z=m.z
      crowd.hook.accept(test,m,clock)
    }
    return read()
  }
  function input(forward:number,run=false,jump=false){
    const {keys}=ctx.controls
    for(const k of ['KeyW','KeyS','ShiftLeft'])keys.delete(k)
    if(forward)keys.add(forward>0?'KeyW':'KeyS')
    if(run)keys.add('ShiftLeft')
    if(jump)ctx.controls.input.jump=true
  }
  function interrupt(reason:string){
    if(test)crowd.hook.cancel(test.id)
    else cancel(reason)
    return read()
  }
  return {bind,reset,update(){
    sounds.sweep()
    if(avatar&&(avatar.body?.controlled||ctx.city.drive.car||ctx.city.life.seat||p.swimming||p.mantle))cancel('interrupted')
  },qa:{strike,showResident,placeActor,advanceMotion,input,interrupt,mute(on=true){silent=on},motion:read}}
}
