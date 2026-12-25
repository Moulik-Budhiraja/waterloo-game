import {BoxGeometry,Group,Mesh,MeshStandardMaterial,Vector3 as V,type Object3D,type WebGLRenderer} from 'three'
import type {Resident} from '../../crowd.ts'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {PhysicsService,type Definition,type Event,type Handle,type State,type Vec,type Pose,type JointDef} from './service.ts'
import {audit} from './audit.ts'
import {dropGrid} from './grid-lab.ts'
import {fallLab} from './fall-lab.ts'
import {carLab,type CarFixture} from './car-lab.ts'
import {dt} from './body.ts'
import {check,vec} from './shapes.ts'

type View='normal'|'wide'|'hand'|'contact'
type Start='F'|'P'|[number,number,number,number]
const starts={F:[588.2,172.3,0,.18],P:[618.1712405714235,200.29719340594448,-2.232796326794905,.18]} as const
type Action={id:string}&(
  {kind:'impulse',vector:Vec,point?:Vec}|{kind:'force',vector:Vec,steps:number,point?:Vec}|
  {kind:'remove'|'wake'}|{kind:'drive',to:Pose,time:number}|
  {kind:'joint',joint:Omit<JointDef,'a'|'b'>,other:string})
type Fixture=Omit<Definition,'owner'|'writePose'>
type RecordStep={step:number,time:number,before:readonly State[],after:readonly State[],events:Event[]}
type Game={
  cabins:import('../../cabins.ts').Cabins
  go(x:number,z:number,yaw:number,pitch:number):Promise<boolean>
  freeze(value?:boolean):void
  update(dt:number,snap?:boolean):void
  render():void
  renderer:WebGLRenderer
  waterloo:{set(value:{sky:string,minute:number}):void}
  motors:{group:Group}
}
export const labs=new WeakMap<Context['physics'],ReturnType<typeof bodyLab>>()

export function bodyLab(ctx:Context,create:()=>PhysicsService){
  const {player:p,camera,scene,controls,physics,signal}=ctx
  const game=()=> (window as unknown as {walk:Game}).walk
  const live=physics.bodies
  let grid:ReturnType<typeof dropGrid>|undefined
  let retain=true,detach:(()=>void)|undefined
  let active=false,ready=false,generation=0,service:PhysicsService|undefined
  let cars:ReturnType<typeof carLab>|undefined
  let falls:ReturnType<typeof fallLab>|undefined
  let resident:Resident|undefined
  let ball:Mesh|undefined,origin=new V(),last:readonly State[]=[]
  let steps:RecordStep[]=[],events:Event[]=[],index=0
  const pending:{time:number,action:Action}[]=[]
  const items=new Map<string,{handle:Handle,remove:()=>void,mesh:Object3D}>()
  const visible=new Map<Object3D,boolean>()
  const root=new Group()
  root.name='Temporary body laboratory'
  let box:BoxGeometry|undefined,paint:MeshStandardMaterial|undefined
  const listeners=new Set<(service?:PhysicsService)=>void>()
  function clear(){
    if(active)for(const fn of listeners)fn()
    generation++;ready=active=false
    detach?.();detach=undefined;grid?.dispose();grid=undefined;retain=true
    falls?.clear();falls=undefined
    cars?.clear();cars=undefined
    if(resident){
      ctx.people.encounters.active.delete(resident.id)
      resident.actor!.used=false
      ctx.people.group.add(resident.actor!.person.group)
      resident.actor!.person.group.visible=false
      resident=undefined
    }
    root.removeFromParent();root.clear()
    for(const [o,value] of visible)o.visible=value
    visible.clear()
    box?.dispose();paint?.dispose()
    box=paint=ball=undefined
    items.clear();pending.length=0
    steps=[];events=[];last=[];index=0
    if(service&&physics.bodies===service)physics.bodies=live
    service?.dispose();service=undefined
  }
  function run(cmd:Action){
    const current=items.get(cmd.id),h=current?.handle??cars?.handle(cmd.id)
    check(h&&service,'missing fixture '+cmd.id)
    const state=service.read(h)!
    if(cmd.kind==='remove'){check(current,'missing prop');current.remove();current.mesh.removeFromParent();items.delete(cmd.id);return}
    const point='point' in cmd&&cmd.point?vec(cmd.point).add(origin).toArray():state.position
    const result=cmd.kind==='impulse'?service.impulseAt(h,point,cmd.vector):
      cmd.kind==='force'?service.forceAt(h,point,cmd.vector,cmd.steps):
      cmd.kind==='drive'?service.drive(h,state,{...cmd.to,position:vec(cmd.to.position).add(origin).toArray()},cmd.time):
      cmd.kind==='joint'?service.joint({...cmd.joint,a:h,b:items.get(cmd.other)!.handle}):service.wake(h)
    if(!result.ok)throw Error(result.reason)
  }
  const api={
    session(fn:(service?:PhysicsService)=>void){
      listeners.add(fn)
      if(active)fn(service)
      return ()=>listeners.delete(fn)
    },
    get active(){return active},
    get ready(){return ready},
    get service(){check(service,'reset first');return service},
    get origin(){return origin.toArray()},
    get tick(){return service?.tick??0},
    get time(){return service?.time??0},
    async reset(start:Start='F',seed=138){
      signal.throwIfAborted()
      clear()
      const token=generation,walk=game(),[x,z,yaw,pitch]=typeof start==='string'?starts[start]:start
      walk.freeze();controls.clear()
      const take=(window as unknown as {__take?:{seed:number}}).__take
      if(take)take.seed=seed>>>0
      walk.waterloo.set({sky:'Clear',minute:720})
      check(await walk.go(x,z,yaw,pitch),'arrival rejected')
      signal.throwIfAborted()
      check(token===generation,'cancelled reset')
      p.elapsed=p.phase=0
      controls.clear()
      walk.update(0,true)
      origin.set(p.x,p.y,p.z)
      ball=scene.getObjectByName('football ball') as Mesh|undefined
      check(ball?.isMesh,'park ball not loaded')
      for(const o of [ctx.people.group,walk.motors.group]){
        visible.set(o,o.visible);o.visible=false
      }
      scene.add(root)
      service=create()
      service.cars?.fixture()
      cars=carLab(ctx,service,origin,walk.cabins)
      falls=fallLab(ctx,service,origin)
      if(service.throws)service.throws.targets.residents=[]
      physics.bodies=service
      api.traceSteps(true)
      ready=active=true
      for(const fn of listeners)fn(service)
      return origin.toArray()
    },
    // Timed replays need the real solve without retaining two deep copies of
    // every inertia tensor, bone and contact at every tick.
    traceSteps(enable:boolean,keepSnapshots=enable){
      retain=keepSnapshots
      detach?.()
      if(!enable){detach=undefined;return}
      const off=service!.on('*',e=>{
        if(retain||!['support','roll','slide'].includes(e.kind))events.push(e)
      })
      if(!retain){detach=off;return}
      const stop=service!.beforeStep((states,tick)=>{
        last=states
        while(pending.length&&pending[0].time<=(tick-1)*dt+1e-9)run(pending.shift()!.action)
      })
      detach=()=>{stop();off()}
    },
    grid(){
      check(ready&&service,'reset first')
      grid??=dropGrid(ctx,service,origin,root)
      for(let i=0;i<16;i++){
        const id='cube-'+i,old=items.get(id)
        if(old)run({kind:'remove',id})
        const r=api.place({id,position:[-3+2*(i%4),1,-3-2*Math.floor(i/4)],mass:1,
          parts:[{id,shape:{kind:'box',half:[.2,.2,.2]}}]})
        if('reason' in r)throw Error(r.reason)
      }
      grid.reset()
    },
    audit(){return audit(ctx,api.service)},
    get cars(){return cars},
    get falls(){return falls},
    place(def:Fixture|CarFixture){
      check(ready&&ball&&service,'reset first')
      if('car' in def)return cars!.place(def)
      const shape=def.parts[0].shape
      let mesh:Mesh
      if(shape.kind==='box'){
        box??=new BoxGeometry()
        paint??=new MeshStandardMaterial({color:0xc7a073,roughness:.87})
        mesh=new Mesh(box,paint)
        mesh.scale.fromArray(shape.half).multiplyScalar(2)
      }else{
        mesh=ball.clone()
        mesh.scale.setScalar(shape.kind==='hull'?Math.max(...shape.vertices.map(v=>vec(v).length())):shape.radius)
      }
      mesh.name='Fixture '+def.id
      mesh.castShadow=mesh.receiveShadow=true
      const syncMesh=(pose:Pose)=>{
        mesh.position.fromArray(pose.position)
        if(pose.orientation)mesh.quaternion.fromArray(pose.orientation)
      }
      const result=service.registerBody({...def,owner:'lab',position:vec(def.position).add(origin).toArray(),writePose:syncMesh})
      if(!result.ok)return result
      syncMesh(service.read(result.handle)!)
      root.add(mesh)
      items.set(def.id,{...result,mesh})
      return {ok:true,handle:result.handle}
    },
    resident(east:number,south=-3,height?:number){
      check(service?.throws&&ready&&!resident,'reset first')
      const x=origin.x+east,z=origin.z+south,y=height===undefined?physics.height(x,z):origin.y+height
      resident={x,y,z,id:321,a:Math.PI,rank:0,action:'walk'}
      ctx.people.actor(resident)
      const npc=resident.actor!.person
      root.add(npc.group);npc.group.visible=true
      npc.resident(['city',resident.id])
      npc.pose({x,y,z,heading:Math.PI,elapsed:0,phase:0,moving:0,land:0,vy:0,grounded:true,running:0},()=>y)
      service.throws.targets.residents=[resident]
      return !!npc.body
    },
    handle(id:string){return items.get(id)?.handle??cars?.handle(id)},
    command(time:number,action:Action){
      check(ready&&Number.isFinite(time)&&time+1e-9>=api.tick*dt,'past command')
      pending.push({time,action:structuredClone(action)})
      pending.sort((a,b)=>a.time-b.time)
    },
    advance(seconds:number,hz=60){
      check(ready&&Number.isFinite(seconds)&&seconds>=0&&Number.isFinite(hz)&&hz>0,'invalid clock')
      const frame=Math.min(.4,1/hz)
      while(seconds>1e-12){
        const h=Math.min(seconds,frame)
        game().update(h)
        seconds-=h
      }
      return api.time
    },
    step(seconds:number){
      if(!retain){service!.advance(seconds);return}
      service!.advance(seconds,(after,step)=>{
        steps.push({before:last,after,events:events.slice(index),step,time:step*dt})
        index=events.length
      })
    },
    trace(){return {steps:steps.slice(),events:events.slice(),states:api.service.states(),origin:api.origin,time:api.time}},
    record(view:View='normal'){
      const walk=game(),original=camera.clone()
      try{
        if(view==='wide'){
          camera.fov=72
          camera.position.set(10+Math.min(1,api.time),9,9).add(origin)
          camera.lookAt(new V(0,.7,-3).add(origin))
        }else if(view==='contact'){
          const hit=events.find(e=>e.kind==='impact')
          check(hit?.point&&hit.normal,'no recorded impact')
          const focus=vec(hit.point),n=vec(hit.normal)
          const side=new V(-n.z,0,n.x).normalize()
          const distance=hit.b?.owner==='world'?.75:1.42
          camera.fov=55
          camera.position.copy(focus).addScaledVector(side,distance).addScaledVector(n,-distance*.26)
          camera.position.y+=distance*.28
          camera.lookAt(focus)
        }else if(view==='hand'){
          camera.fov=55
          camera.position.set(2,1.5,-1).add(origin)
          camera.lookAt(new V(0,1.1,-.4).add(origin))
        }
        camera.updateProjectionMatrix()
        walk.render()
        return walk.renderer.domElement.toDataURL('image/jpeg',.94)
      }finally{camera.copy(original);camera.updateMatrixWorld()}
    },
    clear
  }
  labs.set(physics,api)
  ctx.onCleanup(()=>{clear();labs.delete(physics)})
  if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
    async prepare(params,seed){
      const {pose,fixtures=[]}=params as {pose:Start,fixtures?:Fixture[]}
      await api.reset(pose,seed)
      signal.throwIfAborted()
      for(const d of fixtures)check(api.place(d).ok,'placement failed')
      return api.origin
    },
    async ready(){check(ready,'body lab unavailable')},
    target(name){return api.service.read(items.get(name)!.handle)!.position},
    observe(){return JSON.parse(JSON.stringify({tick:api.tick,states:service?.states()??[],events:steps.at(-1)?.events??[]}))},
    dispose:clear
  }))
  return api
}
