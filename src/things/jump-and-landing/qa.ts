import type {Context} from '../feature-modules/index.ts'
import type {PlayerController,MotionEvent} from '../player-controller/controller.ts'
import {controllerTests} from '../player-controller/thing.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {dt,freeze} from '../physics-and-ragdoll/body.ts'
import {Bounds} from '../../physics.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {landingDose} from '../damage-model/body.ts'
import {grade,stable} from './landing.ts'
import type {FlightEvent,JumpFlight} from './flight.ts'

type Game={activityTest:{isolate(value:boolean):void},terrain:{loadStart(x:number,z:number,r:number):Promise<unknown>}}
type Box={id:string,position:Vec,half:Vec}
type Signal={landing?:{drop:number,speed:number},grace?:number,speed?:number,stick?:number,grip?:'accept'|'refuse'|'stale',post?:boolean,
  contact?:{age:number,vy:number,support:number},grade?:number,rise?:number,
  transfer?:'swim'|'ride'|'refuse'|'ledge'}
type Tick=ReturnType<PlayerController['connect']>
const plate:Box={id:'plate',position:[0,.35,-5],half:[5,.05,9]}

export function fixture(ctx:Context,c:PlayerController,flight:JumpFlight){
  const {physics,player:p,avatar,controls,city,signal}=ctx
  const lab=labs.get(physics)!,views=controllerTests.get(p)!
  const game=()=>(window as unknown as {walk:Game}).walk
  let water:typeof physics.swimmable|undefined
  let active=false,ordinary=false,solve:Tick,post:Bounds|undefined,previous:Bounds|undefined
  let off:(()=>void)|undefined,unhook:(()=>void)|undefined
  const events:MotionEvent[]=[],markers:FlightEvent[]=[]
  let untrace:(()=>void)|undefined
  function clear(){
    off?.();unhook?.();untrace?.();off=unhook=untrace=undefined
    if(previous&&physics.furniture===post)physics.furniture=previous
    post=previous=undefined
    if(water){physics.swimmable=water;water=undefined}
    events.length=markers.length=0
    if(!active)return
    active=ordinary=false;solve=undefined
    if(!signal.aborted){controls.clear();game().activityTest.isolate(false)}
    lab.clear()
    if(!signal.aborted&&physics.bodies)c.connect(physics.bodies)
  }
  ctx.onCleanup(clear)
  function pose(snap=false){
    if(!active)return
    if(lab.service.falls?.player){
      city.cam.tick(dt,p,physics)
      return
    }
    const view=c.presentation()
    Object.assign(view,{x:p.x,y:p.y,z:p.z})
    city.cam.tick(snap?0:dt,view,physics,snap)
    city.life.pose(view,avatar,physics,city.cam)
    const body=avatar.body!
    if(snap){body.history.length=0;sampleBody(body,p.elapsed-dt)}
    sampleBody(body,p.elapsed)
  }
  function place(boxes:Box[]){
    if(!active)throw Error('No jump scene')
    views.scene(boxes)
  }
  function release(height:number){
    if(!active||!Number.isFinite(height)||height<=0)throw Error('Invalid release')
    const offset=p.y-lab.origin[1]
    lab.falls!.drop(height+offset)
    lab.falls!.handback()
    physics.walkY=p.y
    controls.binding?.sample()
    pose(true)
  }
  async function reset(start:'P'|'F'='F',boxes:Box[]=[],feet?:Vec,isolate=false){
    signal.throwIfAborted()
    clear()
    try{
      views.clear()
      const [x,y,z]=await lab.reset('F',138)
      active=true
      lab.traceSteps(true,false)
      solve=c.connect(lab.service)
      await game().terrain.loadStart(x,z,410)
      await (window as unknown as {__take:{drain():Promise<void>}}).__take.drain()
      signal.throwIfAborted()
      if(!lab.ready||!avatar.body||!solve||Math.abs(y+2.1355)>.001)throw Error('Field unavailable')
      ordinary=isolate
      game().activityTest.isolate(ordinary)
      place(start==='P'?[plate,...boxes]:boxes)
      const [dx,dy,dz]=feet??[0,start==='P'?.4:0,0]
      p.teleport(x+dx,y+dy,z+dz,0)
      physics.walkY=p.y
      p.elapsed=p.phase=avatar.airWeight=avatar.poseTime=0
      avatar.feet.reset()
      controls.clear()
      if(start==='P'){
        if(!lab.service.ray([p.x,p.y+.01,p.z],[p.x,p.y-.01,p.z],{owner:'lab'}).some(h=>Math.abs(h.point[1]-p.y)<.001))
          throw Error('Missing starting top')
        lab.falls!.stand();lab.falls!.handback()
      }
      controls.binding?.sample()
      pose(true)
      off=c.onMotion(e=>events.push(e))
      untrace=flight.onFlight(e=>markers.push(e))
      return lab.origin
    }catch(error){clear();throw error}
  }
  // The ordinary lab loop owns elapsed and solver.advance. Install only
  // one input adapter, in place of the detached fall fixture's Walker.
  function move(seconds:number){
    if(!active||signal.aborted)return false
    const input=controls.tick(seconds,city.cam)
    if(lab.service.falls?.input(input,city.cam.yaw))return false
    if(p.mantle&&!p.mantle.stroke||p.swimming)p.tick(seconds,input,city.cam.yaw,physics)
    else city.life.step(seconds,p,input,city.cam,physics,c.collect)
    return true
  }
  function set(q:Signal){
    signal.throwIfAborted()
    if(q.landing){
      const {drop,speed}=q.landing
      return {outcome:grade(drop,speed,.10,true,()=>true),loss:landingDose(drop,speed)}
    }
    if(q.contact){
      const {age,vy,support}=q.contact
      return grade(4,support+Math.sqrt(126.4),age,vy<0,()=>true)
    }
    if(q.grade!==undefined||q.rise!==undefined)return stable(Math.cos((q.grade??0)*Math.PI/180),q.rise??0)
    if(q.transfer==='ledge'){
      place([{id:'hold',position:[0,1.55,-1],half:[1,.05,.55]}])
      unhook=flight.registerGrip(r=>({...r,token:'lab-hold',tx:p.x,ty:lab.origin[1]+1.6,tz:p.z-.85}))
      return
    }
    if(q.transfer){
      const {generation,session,step}=c.readMotion(),swim=q.transfer==='swim'
      const original=physics.swimmable
      try{
        if(swim)physics.swimmable=()=>true
        const y=swim?p.swimSurface(1)-.1:lab.origin[1]+.4
        const ticket=c.transfer({generation,session,step,owner:swim?'surface-swimming':'vehicle-enter-and-exit',
          token:'transfer',feet:[p.x,y,p.z],heading:0,swim})
        if(!ticket.ok||!('commit' in ticket))return false
        if(q.transfer==='refuse'){ticket.cancel();return false}
        const ok=ticket.commit().ok
        if(ok&&swim)water=original
        if(ok&&!swim)physics.riding=true
        return ok
      }finally{if(!water)physics.swimmable=original}
    }
    if(q.speed!==undefined)p.vz=-q.speed
    if(q.stick!==undefined)controls.stickY=q.stick
    if(q.grace!==undefined){p.elapsed=1;p.grounded=false;p.lastGround=1-q.grace}
    if(q.post&&!post){
      previous=physics.furniture
      post=physics.furniture=new Bounds()
      post.circle(p.x,p.z-1,.01,p.y,2,false).slender=true
    }
    if(q.grip){
      unhook?.()
      if(q.grip==='accept')place([{id:'grip',position:[0,.85,-1],half:[1,.05,.55]}])
      unhook=flight.registerGrip(r=>q.grip==='refuse'?undefined:{
        ...r,token:'lab-grip',generation:r.generation-Number(q.grip==='stale'),
        tx:p.x,ty:lab.origin[1]+.9,tz:p.z-.85})
    }
  }
  function cost(now:()=>number){
    const tick=solve,s=lab.service
    if(!active||!tick||s.tick||s.states().length)throw Error('Use a fresh empty field')
    off?.();untrace?.();off=untrace=undefined
    const [x,y,z]=lab.origin
    function batch(bound:boolean){
      p.teleport(x,y,z,0)
      physics.walkY=y;p.elapsed=p.phase=0
      c.frame()
      const input={forward:0,right:0,jump:true,run:false}
      if(!bound)flight.detach()
      try{
        const t=now()
        for(let i=1;i<=120;i++){c.collect(dt,input,0);tick!(i)}
        const duration=now()-t
        if(c.readMotion().step!==120||!p.grounded)throw Error('Incomplete jump')
        return duration
      }finally{if(!bound)flight.bind()}
    }
    const a:number[]=[],b:number[]=[]
    batch(false);batch(true)
    for(let i=0;i<21;i++){a.push(batch(false));b.push(batch(true))}
    const p95=(x:number[])=>x.slice().sort((u,v)=>u-v)[19]
    return {baseline:p95(a),bound:p95(b),paired:p95(b.map((n,i)=>n-a[i]))/120,batches:a.length,off:a,on:b}
  }
  const renderView=views.record
  function record(view:boolean|'shoe'){
    const library=Math.hypot(p.x+8,p.z-58)<15
    if(view!==true||!library&&p.y<=1.8645)return renderView(view)
    const {camera}=ctx,original=camera.clone()
    try{
      if(library){
        camera.position.set(-.904,10.7,54.193)
        camera.lookAt(-8,6.5,58)
      }else{
        camera.position.set(607,8,184)
        camera.lookAt(588.2,7,172.3)
      }
      return renderView(false)
    }finally{camera.copy(original);camera.updateMatrixWorld()}
  }
  return {flight,timingSolve(){
    if(!active||!solve||lab.service.tick)throw Error('Use a fresh fixture')
    off?.();untrace?.();off=untrace=undefined
    return solve
  },get ordinary(){return ordinary},reset,place,release,signal:set,move,pose,clear,cost,record,
    trace:()=>{
      const {ShinL,ShinR,Spine,Hips,Head,ForeL}=avatar.bones
      const pose={hips:Hips.quaternion.toArray(),chin:-Head.rotation.x*180/Math.PI,elbow:ForeL.rotation.x*180/Math.PI,
        knees:[ShinL,ShinR].map(b=>-b.rotation.x*180/Math.PI),lean:-Spine.rotation.x*180/Math.PI}
      return freeze({events:events.slice(),markers:markers.slice(),sample:c.readMotion(),pose,
        health:city.damage?.readBody(),ready:controls.permits('jump'),attack:controls.activity?.can('fight',{owner:'combat'}).allowed})
    },
    legacy:()=>flight.detach()}
}
