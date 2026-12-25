import {Box3,Vector3} from 'three'
import {Person} from '../../people.ts'
import type {Resident} from '../../crowd.ts'
import {Encounters,residentKey} from '../../encounters.ts'
import {Perception} from '../perception/index.ts'
import type {Point} from '../perception/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Notice} from './thing.ts'
import {skin} from './skin.ts'

type Place={x:number,z:number,a:number}
type Game={render():void,freeze():void,update(dt:number,snap:boolean):void,go(...args:number[]):Promise<boolean>}
export function fixture(ctx:Context,subscribe:(fn:(e:Notice)=>void)=>()=>boolean,clear:()=>void,step:()=>void){
  const {player:p,avatar,scene,camera,controls,physics}=ctx
  const game=()=>(window as unknown as {walk:Game}).walk
  const solids=new Map<string,{box:Box3,profile:string}>()
  const speeds=new Map<string,[number,number]>()
  const actors=new Map<string,Resident>(),events:Notice[]=[],sight=new Perception()
  sight.registerScene(()=>({light:()=>1,hits:()=>[]}))
  let originalTime=0,isolated=false,ms=0,start=0,local=new Encounters(),owed=0,paused=false,generation=0
  const off=subscribe(n=>{if(isolated){
    const relative=(t:number)=>Math.round((t-start)*1e6)/1e6
    events.push({...n,time:relative(n.time),...typeof n.peak==='number'?{peak:relative(n.peak),ready:relative(Number(n.ready))}:{},
      ...typeof n.edge==='number'?{edge:relative(n.edge)}:{}})
  }})
  function remove(id:string){
    const m=actors.get(id)?.actor?.person
    if(m){m.releaseRig();m.group.removeFromParent();skin(m)?.geometry.dispose();m.material.dispose()}
    speeds.delete(id);actors.delete(id)
  }
  function present(){
    const binding=controls.arbitration!
    binding.service.advance(p.elapsed)
    const {present:showOffers}=binding;showOffers(p.heading,true)
  }
  function draw(){
    p.elapsed=(start+ms)/1000
    for(const r of actors.values()){
      r.actor!.person.pose({...p,...r,heading:r.a,moving:0,running:0,phase:0},(x,z)=>physics.height(x,z))
    }
    ctx.city.life.pose(p,avatar,physics,ctx.city.cam)
    step();present()
  }
  function actor(id:string,place:Place,maximum=100,mode='standing'){
    remove(id)
    if(mode==='removed')return
    const model=ctx.people.models[0]
    if(!model)throw Error('No loaded resident')
    const person=new Person(model,1).identify('melee',id)
    person.group.scale.setScalar(1.74/1.86)
    scene.add(person.group)
    const n=id==='R'?100064:100063
    const r={...place,y:physics.height(place.x,place.z),rank:0,id:n,action:'walk',actor:{person,role:0,used:true,id:n}}
    actors.set(id,r)
    if(!local.model.hasBody(residentKey(n)))local.model.registerBody({key:residentKey(n),kind:'resident',owner:'resident',maximum})
    draw()
  }
  function witness(kind:string,point:Vector3){
    const w=actors.get('W')
    if(!w)return []
    const points:Point[]=[{role:'torso',x:p.x,y:p.y+1.38,z:p.z},{role:'face',detail:'face',x:p.x,y:p.y+1.58,z:p.z,
      normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}},{role:kind==='swing'?'hand':'contact',x:point.x,y:point.y,z:point.z}]
    const other=actors.get('R')
    if(kind==='strike'&&other)points.push({role:'other',x:other.x,y:other.y+1.38,z:other.z})
    const pending=sight.prepare({world:'waterloo',revision:0,actor:'player',action:kind,points,required:['torso',points[2].role]},
      new Map([['W',{world:'waterloo',x:w.x,y:w.y,z:w.z,yaw:w.a}]]),p.elapsed)
    pending.commit()
    const visible=pending.facts.get('W')?.visible
    return visible?.action&&visible.points.some(p=>p.role==='face')?[w.id]:[]
  }
  function hit(r:Resident,point:Vector3){
    const seen=witness('strike',point)
    if(!local.strike(r,p.elapsed,false,p))return false
    if(seen.length)owed+=25
    return true
  }
  function until(event:string,deadline=ms+2500){
    const i=events.length
    while(ms<deadline){
      const dt=Math.min(5,deadline-ms)
      ms+=dt
      for(const [id,[vx,vz]] of speeds){
        const r=actors.get(id)!
        r.x+=vx*dt/1000;r.z+=vz*dt/1000;r.y=physics.height(r.x,r.z)
      }
      if(!paused)draw()
      if(event&&events.slice(i).some(e=>e.event===event))return read()
    }
    if(event)throw Error('No '+event+' by '+deadline)
    return read()
  }
  function edge(time:number,control:string,value:boolean){
    until('',time)
    if(control==='M'){
      if(paused!==value)window.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM'}))
      paused=value
      if(!paused)draw()
    }else{
      const touch=control==='touch'
      controls.arbitration!.edge('primary',value,touch?'primary':'Mouse0',touch?'touch':'mouse')
      present()
    }
  }
  function read(){return {ms,events:events.slice(),owed,hp:local.model.readBody(residentKey(100064))?.hp,
    action:controls.activity?.read().action,primary:controls.arbitration?.service.current().primary?.key}}
  function reset(){
    clear();for(const k of actors.keys())remove(k)
    solids.clear();local=new Encounters();ms=owed=0;events.length=0;generation++
    if(!isolated)originalTime=p.elapsed
    p.elapsed=start=0
    p.heading=Math.PI
    isolated=true;draw()
  }
  return {get isolated(){return isolated},actor,hit,witness,body:(r:Resident)=>local.model.readBody(residentKey(r.id))!,
    surface(id:string,box:{min:[number,number,number],max:[number,number,number]}|null,profile:string){
      if(!box)return solids.delete(id)
      solids.set(id,{box:new Box3(new Vector3(...box.min),new Vector3(...box.max)),profile})
    },
    get hasSurface(){return solids.size>0},
    blocked(patch:Vector3[]){
      for(const {box} of solids.values())if(patch.some(v=>box.containsPoint(v)))return true
      return false
    },
    forceDetail(level:string){
      if(!['auto','full'].includes(level))throw Error('No reduced student mesh')
      return {level:'full',vertices:skin(avatar)?.geometry.attributes.position.count}
    },
    redeliver(receipt:string){
      // Receipts are notifications, never requests to repeat a committed hit.
      return events.find(e=>e.event==='contact'&&e.receipt===receipt)
    },
    setVelocity(id:string,vx:number,vz:number){if(actors.has(id))speeds.set(id,[vx,vz])},
    targets:()=>[...actors.values()],read,edge,until,remove,isolate:reset,restart:reset,
    async reset(seed=421,date='2026-10-06',sky='Clear',pose=[37.20973231,42.02292283,Math.PI,.92]){
      if(seed!==421||date!=='2026-10-06'||sky!=='Clear')throw Error('Use seeded clear noon probe')
      game().freeze();if(!await game().go(...pose))throw Error('Unavailable ground')
      game().update(0,true);reset()
    },
    get fixtureReady(){return Promise.resolve(!!avatar.body&&!!read().primary&&p.grounded)},
    record(wide=false){
      const old=camera.clone()
      try{
        if(wide){camera.position.set(33.8,7.7,44.4);camera.lookAt(37.21,6.85,42.42);camera.fov=55;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
        game().render()
      }finally{camera.copy(old);camera.updateMatrixWorld()}
    },
    audit:()=>({generation,actors:[...actors.keys()],surfaces:[...solids.keys()],vertices:skin(avatar)?.geometry.attributes.position.count}),
    leave(){clear();if(isolated)p.elapsed=originalTime;isolated=false;for(const k of actors.keys())remove(k)},
    dispose(){this.leave();off()}}
}
