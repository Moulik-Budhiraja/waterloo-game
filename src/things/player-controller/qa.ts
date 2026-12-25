import {Vector3,type WebGLRenderer} from 'three'
import type {Terrain} from '../../terrain.ts'
import {sessions} from '../world-streaming/ground.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {sides,sole} from '../character-animation/rig.ts'
import {stoneAt} from './feet.ts'
import {capsule} from './sweep.ts'
import type {MotionEvent,PlayerController} from './controller.ts'

type Box={id:string,position:Vec,half:Vec,angle?:number,driven?:boolean}
type Game={renderer:WebGLRenderer,terrain:Terrain,render():void,update(dt:number,snap?:boolean):void,
  activityTest:{isolate(on:boolean):void},things:{ready:boolean}}
const plate:Box={id:'plate',position:[0,.35,-5],half:[5,.05,9]}

export function fixture(ctx:Context,controller:PlayerController,without:(draw:()=>void)=>void){
  const {player:p,physics,controls,camera,avatar}=ctx
  const game=()=> (window as unknown as {walk:Game}).walk
  const lab=labs.get(physics)!
  let controlled:ReturnType<PlayerController['connect']>
  let arts=false,unhook:(()=>void)|undefined
  let active=false,events:MotionEvent[]=[],off:(()=>void)|undefined
  function clear(){
    off?.();off=undefined;unhook?.();unhook=undefined
    events=[]
    if(!active)return
    active=false
    controlled=undefined
    // Host teardown can remove the activity fixture before our cleanup.
    // Retire our laboratory even then, without reconnecting a stopped host.
    if(!ctx.signal.aborted){
      controls.clear()
      game().activityTest?.isolate(false)
    }
    lab.clear()
    if(!ctx.signal.aborted&&physics.bodies)controller.connect(physics.bodies)
  }
  function scene(boxes:Box[]){
    const [x,y,z]=lab.origin
    for(const {id,position,half,angle=0,driven} of boxes){
      const result=lab.place({id,position,orientation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],mode:driven?'driven':'static',parts:[{id,shape:{kind:'box',half}}]})
      if(!result.ok)throw Error(id+' placement failed')
      const [u,v,w]=position
      const hits=lab.service.ray([x+u,y+v+half[1]/Math.cos(angle)+.01,z+w],[x+u,y+v,z+w],{owner:'lab'})
      if(!hits.some(q=>q.body.id===id))throw Error('Missing fixture '+id)
    }
  }
  async function reset(start:'P'|'F'|'A'|'B'='P',boxes:Box[]=[],feet?:Vec,driven=false){
    clear()
    try{
      const walk=game()
      arts=start==='A'||start==='B'
      const yaw=start==='A'?-Math.PI/2:start==='B'?Math.PI/2:0
      const [x,y,z]=await lab.reset(arts?[start==='A'?-13.25:-5.65,105,yaw,.18]:'F',138)
      active=true
      lab.traceSteps(false)
      controlled=controller.connect(lab.service)
      await walk.terrain.loadStart(x,z,410)
      await (window as unknown as {__take?:{drain:()=>Promise<void>}}).__take?.drain()
      ctx.signal.throwIfAborted()
      if(!lab.ready||!walk.things.ready||!avatar.body||Math.abs(y-(arts?(start==='A'?4.294641:5.271565):-2.1355))>.001)throw Error('Field not ready')
      walk.activityTest.isolate(true)
      walk.update(0,true)
      scene(start==='P'?[{...plate,driven},...boxes]:boxes)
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
  function renderView(wide:boolean|'shoe'=false){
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
  function compare(wide:boolean){
    const {renderer}=game(),gl=renderer.getContext()
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const detail=(window as unknown as {courtDetail:{full:boolean}}).courtDetail,ground=ctx.ground.surfaces!
    const old=[detail.full,ground.full],root=ctx.scene.getObjectByName('Temporary body laboratory')
    const visible=root?.visible,before=events.length
    function draw(full:boolean,disabled=false){
      detail.full=ground.full=full
      if(disabled)without(()=>renderView(wide))
      else renderView(wide)
      const data=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
      if(gl.isContextLost()||gl.getError())throw Error('Cannot read the drawing buffer')
      const {render,memory}=renderer.info
      return {data,stats:[render.calls,render.triangles,memory.textures]}
    }
    try{
      if(root)root.visible=false
      // Freeze the existing full student pose. No pose, simulation,
      // animation time, shadow or input update between the two eyes.
      draw(false);draw(true)
      const a=draw(false),b=draw(true),base=draw(false,true)
      let max=0,changed=0,control=0,lit=0
      for(let i=0;i<a.data.length;i++)if(i%4!==3){
        const delta=Math.abs(a.data[i]-b.data[i])
        if(delta)changed++
        if(a.data[i])lit++
        max=Math.max(max,delta)
        control=Math.max(control,Math.abs(a.data[i]-base.data[i]))
      }
      return {max,changed,control,lit,w,h,events:events.length-before,
        reduced:a.stats,full:b.stats,disabled:base.stats}
    }finally{
      ;[detail.full,ground.full]=old
      if(root)root.visible=!!visible
    }
  }
  function measure(now:()=>number){
    off?.();off=undefined
    const [x,y,z]=lab.origin,s=lab.service
    const solve=controlled
    if(!solve||s.states().length)throw Error('Expected empty field')
    function batch(bound:boolean){
      p.teleport(x,y,z,0)
      p.elapsed=p.phase=0
      physics.walkY=y
      controller.frame()
      const start=s.tick
      const input={forward:1,right:0,run:false,jump:false}
      const t=now()
      for(let i=0;i<120;i++){
        if(i===90)input.forward=0
        if(bound){
          controller.collect(dt,input,0)
          solve!(start+i+1)
        }else p.tick(dt,input,0,physics)
      }
      const duration=now()-t
      if(bound&&controller.readMotion().step-start!==120)throw Error('Missing step')
      return {duration,distance:z-p.z}
    }
    const legacy:ReturnType<typeof batch>[]=[],managed:ReturnType<typeof batch>[]=[]
    batch(false);batch(true)
    for(let i=0;i<21;i++){
      legacy.push(batch(false))
      managed.push(batch(true))
    }
    function summary(values:{duration:number,distance:number}[]){
      const sorted=values.map(q=>q.duration).sort((a,b)=>a-b)
      return {median:sorted[10],p95:sorted[19],distance:values[0].distance,steps:120*values.length}
    }
    const differences=managed.map((v,i)=>(v.duration-legacy[i].duration)/120).sort((a,b)=>a-b)
    return {legacy:summary(legacy),managed:summary(managed),
      paired:{median:differences[10],p95:differences[19],batches:differences.length}}
  }
  function shoes(plate=false){
    avatar.group.updateWorldMatrix(true,true)
    return sides.map((s,i)=>{
      const lock=avatar.feet.locks[s]
      const points=sole.map(v=>new Vector3(i?.004:-.004,-.094,v).applyMatrix4(avatar.bones['Foot'+s].matrixWorld))
      const gap=points.map(v=>v.y-(plate?lab.service.ray([v.x,p.y+.25,v.z],[v.x,p.y-.25,v.z],{owner:'lab'}).find(hit=>hit.body.id==='plate')?.point[1]??NaN:stoneAt(v.x,v.z)??physics.height(v.x,v.z)))
      return {side:s,gap,pivot:lock?.pivot,drift:lock?points[lock.pivot].distanceTo(lock.point):null}
    })
  }
  function signal(value:number|{grace?:number,roll?:boolean,candidate?:Vec,grounded?:boolean},right=0){
    if(typeof value==='number'){controls.stickY=value;controls.stickX=right;return}
    if(value.candidate)return controller.validateCandidate(value.candidate,value.grounded??true)
    if(value.grace!==undefined){
      p.elapsed=1;p.grounded=false;p.lastGround=1-value.grace*dt
    }
    if(value.roll)unhook=controller.bindFlight('jump-and-landing',{
      beforeSupport:({generation,step,flight,contact})=>({generation,step,flight,contact,outcome:'roll'})
    })
  }
  const api={get active(){return active&&!lab.falls?.active},reset,scene,clear,record:renderView,measure,
    read:()=>controller.readMotion(),
    trace:()=>events.slice(),
    cast:(distance:number)=>controller.probeMove(capsule,[p.x,p.y,p.z],[p.x,p.y,p.z-distance]),
    async load(x:number,z:number){
      const session=sessions.get(ctx.plan)
      if(!session)throw Error('Missing world stream')
      await session.move({x,z})
      ctx.signal.throwIfAborted()
      await game().terrain.loadStart(x,z,410)
      arts=x===-13.25&&z===105
    },
    signal,shoes,compare,controller,
    legacyGaits(on:boolean){
      const qa=(window as unknown as {walk:{gaitTest?:{legacy(on:boolean):void}}}).walk.gaitTest
      if(!qa)throw Error('Gait fixture not ready')
      qa.legacy(on)
    }}
  ctx.onCleanup(clear)
  if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
    prepare:params=>reset((params as {start?:'F'|'P'}).start),
    async ready(){ctx.signal.throwIfAborted();if(!active)throw Error('Controller not ready')},
    observe:()=>JSON.parse(JSON.stringify(controller.readMotion())),dispose:clear
  }))
  return api
}
