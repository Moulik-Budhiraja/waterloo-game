import {Vector3,type WebGLRenderer} from 'three'
import type {Terrain} from '../../terrain.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {sides,sole} from '../character-animation/rig.ts'
import {stoneAt} from './feet.ts'
import {capsule} from './sweep.ts'
import type {MotionEvent,PlayerController} from './controller.ts'

type Box={id:string,position:Vec,half:Vec,angle?:number}
type Game={renderer:WebGLRenderer,terrain:Terrain,render():void,update(dt:number,snap?:boolean):void,
  activityTest:{isolate(on:boolean):void},things:{ready:boolean}}
const plate:Box={id:'plate',position:[0,.35,-5],half:[5,.05,9]}

export function fixture(ctx:Context,controller:PlayerController){
  const {player:p,physics,controls,camera,avatar}=ctx
  const game=()=> (window as unknown as {walk:Game}).walk
  const lab=labs.get(physics)!
  let arts=false,unhook:(()=>void)|undefined
  let active=false,events:MotionEvent[]=[],off:(()=>void)|undefined
  function clear(){
    off?.();off=undefined;unhook?.();unhook=undefined
    events=[]
    if(!active)return
    active=false
    controls.clear()
    game().activityTest.isolate(false)
    lab.clear()
    if(physics.bodies)controller.connect(physics.bodies)
  }
  function scene(boxes:Box[]){
    const [x,y,z]=lab.origin
    for(const {id,position,half,angle=0} of boxes){
      const result=lab.place({id,position,orientation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],mode:'static',parts:[{id,shape:{kind:'box',half}}]})
      if(!result.ok)throw Error(id+' placement failed')
      const [u,v,w]=position
      const hits=lab.service.ray([x+u,y+v+half[1]/Math.cos(angle)+.01,z+w],[x+u,y+v,z+w],{owner:'lab'})
      if(!hits.some(q=>q.body.id===id))throw Error('Missing fixture '+id)
    }
  }
  async function reset(start:'P'|'F'|'A'|'B'='P',boxes:Box[]=[],feet?:Vec){
    clear()
    try{
      const walk=game()
      arts=start==='A'||start==='B'
      const yaw=start==='A'?-Math.PI/2:start==='B'?Math.PI/2:0
      const [x,y,z]=await lab.reset(arts?[start==='A'?-13.25:-5.65,105,yaw,.18]:'F',138)
      active=true
      lab.traceSteps(false)
      controller.connect(lab.service)
      await walk.terrain.loadStart(x,z,410)
      await (window as unknown as {__take?:{drain:()=>Promise<void>}}).__take?.drain()
      ctx.signal.throwIfAborted()
      if(!lab.ready||!walk.things.ready||!avatar.body||Math.abs(y-(arts?(start==='A'?4.294641:5.271565):-2.1355))>.001)throw Error('Field not ready')
      walk.activityTest.isolate(true)
      walk.update(0,true)
      scene(start==='P'?[plate,...boxes]:boxes)
      const [dx,dy,dz]=feet??[0,start==='P'?.4:0,0]
      p.teleport(x+dx,y+dy,z+dz,yaw)
      physics.walkY=p.y
      controls.binding?.sample()
      ctx.city.cam.tick(0,p,physics,true)
      avatar.pose(p,()=>p.y)
      off=controller.onMotion(e=>events.push(e))
      walk.render()
      return lab.origin
    }catch(error){clear();throw error}
  }
  function record(wide:boolean|'shoe'=false){
    const walk=game(),original=camera.clone()
    try{
      if(wide==='shoe'){
        camera.position.set(p.x+2.45,p.y+1.18,p.z+.85)
        camera.lookAt(p.x,p.y+.67,p.z-.20)
      }else if(wide){
        if(arts){
          camera.position.set(-9.5,10.5,112.5);camera.lookAt(-9.5,5.5,105)
        }else{
          camera.position.set(595.2,3.8645,177.3);camera.lookAt(588.2,-1.1355,170.3)
        }
      }
      camera.fov=55;camera.updateProjectionMatrix()
      walk.render()
      return walk.renderer.domElement.toDataURL('image/jpeg',.94)
    }finally{camera.copy(original);camera.updateMatrixWorld()}
  }
  function measure(now:()=>number){
    off?.();off=undefined
    const [x,y,z]=lab.origin,s=lab.service
    if(s.states().length)throw Error('Expected empty field')
    function batch(bound:boolean){
      p.teleport(x,y,z,0)
      p.elapsed=p.phase=0
      physics.walkY=y
      const start=s.tick
      const input={forward:1,right:0,run:false,jump:false}
      const t=now()
      for(let i=0;i<120;i++){
        if(i===90)input.forward=0
        if(bound){
          controller.frame()
          controller.collect(dt,input,0)
          s.advance(dt)
        }else p.tick(dt,input,0,physics)
      }
      const duration=now()-t
      if(bound&&s.tick-start!==120)throw Error('Missing step')
      return {duration,distance:z-p.z}
    }
    const legacy=[],managed=[]
    batch(false);batch(true)
    for(let i=0;i<21;i++){
      legacy.push(batch(false))
      managed.push(batch(true))
    }
    function summary(values:{duration:number,distance:number}[]){
      const sorted=values.map(q=>q.duration).sort((a,b)=>a-b)
      return {median:sorted[10],p95:sorted[19],distance:values[0].distance,steps:120*values.length}
    }
    return {legacy:summary(legacy),managed:summary(managed)}
  }
  function shoes(){
    avatar.group.updateWorldMatrix(true,true)
    return sides.map((s,i)=>{
      const lock=avatar.feet.locks[s]
      const points=sole.map(v=>new Vector3(i?.004:-.004,-.094,v).applyMatrix4(avatar.bones['Foot'+s].matrixWorld))
      const gap=points.map(v=>v.y-(stoneAt(v.x,v.z)??physics.height(v.x,v.z)))
      return {side:s,gap,pivot:lock?.pivot,drift:lock?points[lock.pivot].distanceTo(lock.point):null}
    })
  }
  function signal(value:number|{grace?:number,roll?:boolean},right=0){
    if(typeof value==='number'){controls.stickY=value;controls.stickX=right;return}
    if(value.grace!==undefined){
      p.elapsed=1;p.grounded=false;p.lastGround=1-value.grace*dt
    }
    if(value.roll)unhook=controller.bindFlight('jump-and-landing',{
      beforeSupport:({generation,step,flight,contact})=>({generation,step,flight,contact,outcome:'roll'})
    })
  }
  const api={get active(){return active&&!lab.falls?.active},reset,scene,clear,record,measure,
    read:()=>controller.readMotion(),
    trace:()=>events.slice(),
    cast:(distance:number)=>controller.probeMove(capsule,[p.x,p.y,p.z],[p.x,p.y,p.z-distance]),
    signal,shoes}
  ctx.onCleanup(clear)
  if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
    prepare:params=>reset((params as {start?:'F'|'P'}).start),
    async ready(){ctx.signal.throwIfAborted();if(!active)throw Error('Controller not ready')},
    observe:()=>JSON.parse(JSON.stringify(controller.readMotion())),dispose:clear
  }))
  return api
}
