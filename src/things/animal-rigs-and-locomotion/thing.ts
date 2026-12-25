import {registerCapture} from '../capture-harness/thing.ts'
import {fixture} from './fixtures.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Mesh} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {dt,type Handle} from '../physics-and-ragdoll/body.ts'
import {service} from './service.ts'

export const labs=new WeakMap<object,ReturnType<typeof lab>>()
function lab(ctx:Context){
  let solver=new PhysicsService(),animals=service(ctx.scene,solver)
  let labCase:ReturnType<typeof fixture>|undefined,kind=''
  let platform:Handle|undefined
  let current:ReturnType<typeof animals.bind>|undefined,deck:Awaited<ReturnType<GLTFLoader['loadAsync']>>|undefined
  let pending:Promise<unknown>=Promise.resolve(),events:unknown[]=[],south=0,origin=[0,0,0]
  let atGate:(()=>void)|undefined,reached:Promise<void>|undefined,gate:Promise<void>|undefined,unlock:(()=>void)|undefined
  const masses:Record<string,number>={dog:20,cat:4,hoof:450,bird:3,small:.5}
  function dispose(){
    unlock?.();unlock=gate=undefined
    labCase?.dispose();labCase=undefined;platform=undefined;kind=''
    animals.dispose();solver.dispose();current=undefined
    deck?.scene.removeFromParent()
    deck?.scene.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})
    deck=undefined;events=[];south=0
  }
  async function reset(n:number,seed=138,scenario=""){
    if(![1,2,3,4,5,6].includes(n)||seed!==138)throw Error('Unknown case')
    dispose()
    solver=new PhysicsService();animals=service(ctx.scene,solver)
    const {x,y,z}=ctx.player
    origin=[x,y,z]
    deck=await new GLTFLoader().loadAsync('/assets/things/animal-rigs-and-locomotion/deck.glb')
    deck.scene.position.set(x,y+.25,z-5.5);ctx.scene.add(deck.scene)
    if(n>2){
      kind=scenario;labCase=fixture(solver,deck.scene,origin,kind);pending=Promise.resolve();return
    }
    const r=solver.registerBody({owner:'animal-lab',id:'deck',mode:'driven',position:[x,y+.20,z-5.5],
      parts:[{id:'slate',shape:{kind:'box',half:[6,.05,3.5]}}]})
    if(!r.ok)throw Error(r.reason)
    platform=r.handle
    solver.beforeStep(()=>{
      const from=solver.read(r.handle)!
      const result=solver.drive(r.handle,from,{position:[x,y+.2,z-5.5+south*(solver.tick+1)*dt]},(solver.tick+1)*dt)
      if(!result.ok)throw Error(result.reason)
    })
    solver.afterStep(()=>{deck!.scene.position.z=solver.read(r.handle)!.position[2]})
    if(!solver.ray([x,y+.4,z-5],[x,y,z-5]).length)throw Error('Missing deck')
    pending=Promise.resolve()
  }
  function bindGauge(asset:string,duplicate=false){
    const [x,y,z]=origin
    current=animals.bind('gauge',labCase?{asset,...labCase.rig}:{asset,position:[x-1,y+.25,z-5],yaw:Math.PI/2,support:[0,0,south],platform,gate,atGate,duplicate},masses[asset])
    current.subscribe(e=>events.push(e))
    pending=current.ready
    pending.catch(()=>{})
  }
  function observe(){
    const state=current?.read()
    const contacts=Object.keys(state?.locks??{}).map(id=>{
      const [x,y,z]=state!.sockets[id].position
      const H=state!.mass===20?.5:.25
      const edges=['east','west','steep'].includes(kind)?[[.06,0],[-.06,0],[0,.04],[0,-.04]].map(([dx,dz])=>
        solver.ray([x+dx*H,y+.04,z+dz*H],[x+dx*H,y-.04,z+dz*H])[0]?.point):undefined
      return {id,edges,face:state?.mode==='climb'?solver.ray([x-.04,y,z],[x+.04,y,z])[0]:solver.ray([x,y+.04,z],[x,y-.04,z])[0]}
    })
    return {state,events:events.splice(0),origin,contacts,deck:deck?.scene.position.toArray(),count:animals.count(),pending:animals.pending()}
  }
  let flightSerial=0
  return {flight(command:string){
      if(!labCase||!current)throw Error('No flight fixture')
      if(command==='fly'){
        if(kind==='open')labCase.barrier(false)
        const result=current.fly(labCase.path)
        flightSerial=result.serial
        return result
      }
      if(command==='pane')labCase.barrier(true)
      if(command==='cancel')return current.cancel(flightSerial)
    },reset,bindGauge,ready:()=>pending,dispose,observe,surface:(v:number)=>south=v,
    request(east:number,yaw=kind==='west'?-Math.PI/2:Math.PI/2,depth?:number){
      if(depth!==undefined)labCase?.depth(depth)
      if(kind==='drop'&&east===0)labCase?.remove()
      if(kind==='climb'||kind==='drop')return current?.move([0,east,0],yaw)
      if((kind==='hop'||kind==='cancel')&&east)current?.play('hop')
      return current?.move([east,0,south],yaw)
    },
    release:()=>current?.release(),
    forceFailure(which:string){
      if(which==='file'){
        gate=new Promise<void>(r=>unlock=r)
        reached=new Promise<void>(r=>atGate=r)
      }
      if(which==='reached')return reached
      if(which==='bypass'){atGate=undefined;gate=undefined}
      if(which==='resume')unlock?.()
    },
    advance(seconds:number){for(let i=0;i<Math.round(seconds/dt);i++)solver.advance(dt)},
    record(view:string,t=0){
      const [x,y,z]=origin,c=ctx.camera
      if(view==='wide'){c.position.set(x+6+t,y+6,z+5);c.fov=64;c.lookAt(x,y+.6,z-5)}
      if(view==='close'&&kind==='flight'){
        const [a,b,d]=current!.read()!.position
        c.position.set(a+1.5,b+.78,d+1.82);c.fov=40;c.lookAt(a,b+.35,d)
      }else if(view==='close'&&labCase){c.position.set(x+1.12,y+1.24,z-3.05);c.fov=42;c.lookAt(x+1.45,y+.99,z-5)}
      else if(view==='close'){c.position.set(x-.5,y+.79,z-3.25);c.fov=35;c.lookAt(x-.45,y+.58,z-5)}
      c.updateProjectionMatrix()
      return {position:c.position.toArray(),orientation:c.quaternion.toArray(),fov:c.fov}
    }}
}
export default {
  id:'animal-rigs-and-locomotion',requires:['asset-pipeline','physics-and-ragdoll'],scope:'world',
  setup(ctx){
    ctx.signal.throwIfAborted()
    const animals=service(ctx.scene,ctx.get<PhysicsService>('physics-and-ragdoll'))
    ctx.onCleanup(animals.dispose)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=lab(ctx)
      labs.set(ctx.physics,qa)
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
        async prepare(params,seed){
          const {scenario}=params as {scenario:string}
          await qa.reset(6,seed,scenario);qa.bindGauge('bird')
          return {scenario}
        },
        async ready(name){if(name!=='bird')throw Error('Unknown gauge');await qa.ready()},
        dispose:qa.dispose
      }))
      ctx.onCleanup(()=>{qa.dispose();labs.delete(ctx.physics)})
    }
    return {service:animals}
  }
} satisfies Thing
