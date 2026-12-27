import {Mesh,Group,SkinnedMesh} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context,Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from '../animal-rigs-and-locomotion/service.ts'
import {gauge} from '../animal-rigs-and-locomotion/pose.ts'
import {kennel,type Placement} from './service.ts'
import {resolve,type Choices,type Dog} from './profile.ts'

function discard(group?:Group){
  group?.removeFromParent()
  group?.traverse(o=>{
    if(o instanceof Mesh){
      o.geometry.dispose()
      if(o instanceof SkinnedMesh)o.skeleton.dispose()
      for(const m of [o.material].flat())m.dispose()
    }
  })
}

function lab(ctx:Context){
  let solver=new PhysicsService(),animals=service(ctx.scene,solver)
  const gates:{beforeLoad?:()=>Promise<void>,missingJaw?:boolean}={}
  let dogs=kennel(animals,gates),platform:Placement['platform'],deck:Group|undefined,legacy:Group|undefined
  let calibration:Awaited<ReturnType<typeof gauge>>|undefined
  let unlock:(()=>void)|undefined,origin=[0,0,0],fraction=1,time=0,seed=138,draws:Record<string,number>={}
  const handles=new Map<string,ReturnType<typeof dogs.acquire>>(),records=new Map<string,Dog>()
  const events:unknown[]=[]
  function dispose(){
    dogs.dispose()
    unlock?.()
    unlock=gates.beforeLoad=undefined
    gates.missingJaw=false
    animals.dispose()
    solver.dispose()
    discard(deck)
    discard(legacy)
    calibration?.release()
    deck=legacy=calibration=platform=undefined
    handles.clear()
    records.clear()
    events.length=0
  }
  async function reset(n:number,worldSeed=138){
    if(![1,2].includes(n))throw Error('Unknown case')
    dispose()
    seed=worldSeed
    time=0
    fraction=1
    draws={size:4,tone:6,pigment:0,poodle:0}
    solver=new PhysicsService()
    animals=service(ctx.scene,solver)
    dogs=kennel(animals,gates)
    dogs.subscribe(e=>events.push({...e,time}))
    ctx.controls.clear()
    const {x,y,z}=ctx.player
    origin=[x,y,z]
    deck=(await new GLTFLoader().loadAsync('/assets/things/animal-rigs-and-locomotion/deck.glb')).scene
    deck.position.set(x,y+.25,z-5.5)
    ctx.scene.add(deck)
    const body=solver.registerBody({owner:'dog-lab',id:'deck',mode:'driven',position:[x,y+.20,z-5.5],
      parts:[{id:'slate',shape:{kind:'box',half:[6,.05,3.5]}}]})
    if(!body.ok)throw Error(body.reason)
    platform=body.handle
    const hit=solver.ray([x,y+.4,z-5],[x,y,z-5])[0]
    if(!hit||Math.abs(hit.point[1]-y-.25)>.001)throw Error('Missing deck')
  }
  async function reference(which:string){
    const [x,y,z]=origin
    if(which==='gauge')calibration=await gauge('dog',ctx.signal)
    else legacy=(await new GLTFLoader().loadAsync('/assets/dog.glb')).scene
    const root=calibration?.root??legacy!
    root.position.set(x+1,y+.25,z-5)
    root.rotation.y=Math.PI/2
    ctx.scene.add(root)
  }
  function stage(input:(Choices&{id?:string})[],placements:Partial<Placement>[]=[]){
    for(const [i,options] of input.entries()){
      const id=options.id??'proof'
      const d=resolve(id,seed,{...options,draws:{...draws,...options.draws}})
      const place=placements[i],offset=place?.position??[-1,.25,-5]
      const h=dogs.acquire(d,{yaw:Math.PI/2,...place,platform,accept:()=>fraction,
        position:[origin[0]+offset[0],origin[1]+offset[1],origin[2]+offset[2]]})
      handles.set(id,h)
      records.set(id,d)
      h.ready.then(()=>h.rig?.subscribe(e=>events.push(e)),()=>{})
    }
  }
  function observe(){
    return {origin,time,events:events.slice(),records:[...records.values()],state:handles.get('proof')?.read(),
      states:[...handles.values()].map(h=>h.read()),...dogs.audit(),owners:animals.count(),binding:animals.pending(),
      handles:solver.states().filter(s=>s.owner.startsWith('animal/')).length,
      roots:ctx.scene.children.filter(o=>o.name.startsWith('companion/')).length}
  }
  function record(view:string,t=0){
    const [x,y,z]=origin,c=ctx.camera
    if(view==='wide'){c.position.set(x+6+t,y+6,z+5);c.fov=64;c.lookAt(x,y+.6,z-5)}
    if(view==='close'){c.position.set(x-.5,y+.79,z-3.25);c.fov=35;c.lookAt(x-.45,y+.58,z-5)}
    if(view==='pair'){c.position.set(x,y+1.05,z-1.9);c.fov=40;c.lookAt(x,y+.62,z-5)}
    if(view==='face'){c.position.set(x+.85,y+1.02,z-4.12);c.fov=37;c.lookAt(x-.45,y+.75,z-5)}
    c.updateProjectionMatrix()
    return {position:c.position.toArray(),orientation:c.quaternion.toArray(),fov:c.fov}
  }
  return {reset,stage,observe,record,dispose,reference,
    force(values:Record<string,number>){Object.assign(draws,values)},
    gate(stage:string,result:string|number){
      if(stage==='accept')fraction=Number(result)
      else if(stage==='jaw')gates.missingJaw=result==='missing'
      else if(result==='hold'){
        const wait=new Promise<void>(r=>unlock=r)
        gates.beforeLoad=()=>wait
      }else{
        gates.beforeLoad=undefined
        if(result==='resume')unlock?.()
      }
    },
    ready:(id='proof')=>handles.get(id)!.ready,
    advance(seconds:number){
      for(let i=0;i<Math.round(seconds*120);i++){
        time+=1/120
        dogs.update(1/120)
        if(animals.count())solver.advance(1/120)
      }
    },
    move:(id:string,velocity:[number,number,number])=>handles.get(id)?.rig?.move(velocity),
    cancel:(serial:number)=>handles.get('proof')?.rig?.cancel(serial),
    release:(id='proof')=>dogs.release(id)}
}

export default {
  id:'dog-breeds',requires:['animal-rigs-and-locomotion'],scope:'world',
  setup(ctx){
    ctx.signal.throwIfAborted()
    const dogs=kennel(ctx.get<ReturnType<typeof service>>('animal-rigs-and-locomotion'))
    ctx.onCleanup(dogs.dispose)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=lab(ctx),host=window as Window & {dogBreedsQA?:typeof qa}
      host.dogBreedsQA=qa
      ctx.onCleanup(()=>{qa.dispose();delete host.dogBreedsQA})
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
        async prepare(params,seed){
          const {check=1,row=1}=params as {check?:number,row?:number}
          await qa.reset(check,seed)
          qa.stage([{row}])
          return {row}
        },
        ready:id=>qa.ready(id||'proof'),observe:qa.observe,dispose:qa.dispose
      }))
    }
    return {service:dogs,update({dt}){dogs.update(dt)}}
  }
} satisfies Thing
