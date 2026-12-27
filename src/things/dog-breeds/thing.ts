import {passes,freezeLight} from './proof.ts'
import {type WebGLRenderer,Mesh,Group,SkinnedMesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context,Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from '../animal-rigs-and-locomotion/service.ts'
import {gauge} from '../animal-rigs-and-locomotion/pose.ts'
import {kennel,type Placement} from './service.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {detail} from './detail.ts'
import {library,type fit} from './skin.ts'
import {fixture} from './fixture.ts'
import {walks} from './walk.ts'
import {resolve,type Choices,type Dog} from './profile.ts'

function recordTrace(dog:Dog){
  return {...dog,row:dog.row??null,ownerMass:dog.ownerMass??null}
}
function eventTrace(e:unknown){
  if(e&&typeof e==='object'){
    if('reason' in e)return {...e,reason:e.reason??null}
    if('point' in e)return {...e,point:e.point??null}
  }
  return e
}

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
  let walker:Awaited<ReturnType<typeof fixture>>|undefined,timing=false
  const skins=new Map<string,ReturnType<typeof fit>>(),levels=new Map<string,ReturnType<typeof detail>>()
  function register(dog:Dog,skin:ReturnType<typeof fit>){
    skins.set(dog.id,skin)
    levels.set(dog.id,detail(dog.id,skin))
  }
  const gates:{register:typeof register,mobile?:boolean,beforeLoad?:()=>Promise<void>,missingJaw?:boolean}={register}
  let dogs=kennel(animals,gates),platform:Placement['platform'],deck:Group|undefined,legacy:Group|undefined
  let calibration:Awaited<ReturnType<typeof gauge>>|undefined
  let unlock:(()=>void)|undefined,origin=[0,0,0],fraction=1,time=0,seed=138,draws:Record<string,number>={}
  const handles=new Map<string,ReturnType<typeof dogs.acquire>>(),records=new Map<string,Dog>()
  const events:unknown[]=[]
  function dispose(){
    if(walker)discard(walker.dispose())
    walker=undefined
    timing=false
    gates.mobile=false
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
    skins.clear();levels.clear()
    handles.clear()
    records.clear()
    events.length=0
  }
  async function reset(n:number,worldSeed=138){
    if(![1,2,3,4,5,6,7,8].includes(n))throw Error('Unknown case')
    dispose()
    seed=worldSeed
    time=0
    fraction=1
    draws={size:4,tone:6,pigment:0,poodle:0}
    solver=new PhysicsService()
    animals=service(ctx.scene,solver)
    dogs=kennel(animals,gates)
    dogs.subscribe(e=>{
      events.push({...e,time})
      if(e.kind==='ready'){
        const h=dogs.current(e.id)!
        handles.set(e.id,h)
        records.set(e.id,dogs.snapshot(e.id)!.record)
        h.rig?.subscribe(event=>events.push(event))
      }
    })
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
      const d=resolve(id,seed,{months:48,...options,draws:{...draws,...options.draws}})
      const place=placements[i],offset=place?.position??[-1,.25,-5]
      const h=dogs.acquire(d,{yaw:Math.PI/2,...place,platform,accept:()=>fraction,
        position:[origin[0]+offset[0],origin[1]+offset[1],origin[2]+offset[2]]})
      handles.set(id,h)
      records.set(id,d)
    }
  }
  function observe(){
    return {origin,time,walk:walker?.read(),events:events.slice(),records:[...records.values()],state:handles.get('proof')?.read(),
      states:[...handles.values()].map(h=>h.read()),...dogs.audit(),owners:animals.count(),binding:animals.pending(),
      handles:solver.states().filter(s=>s.owner.startsWith('animal/')).length,
      roots:ctx.scene.children.filter(o=>o.name.startsWith('companion/')).length}
  }
  function record(view:string,t=0){
    const [x,y,z]=origin,c=ctx.camera
    if(view==='profile'||view==='portrait'){
      const box=handles.get('proof')!.bounds()!,centre=box.getCenter(new Vector3()),size=box.getSize(new Vector3())
      const distance=Math.max(size.x/1.6,size.y)*1.95+size.z*.55
      c.fov=35
      c.position.copy(centre).add(new Vector3(view==='portrait'?.78:0,.12,view==='portrait'?.68:1).multiplyScalar(distance))
      c.lookAt(centre)
    }
    if(view==='flight'){c.position.set(x,y+55,z+5);c.fov=64;c.lookAt(x,y+.6,z-5)}
    if(view==='wide'){c.position.set(x+6+t,y+6,z+5);c.fov=64;c.lookAt(x,y+.6,z-5)}
    if(view==='close'){c.position.set(x-.5,y+.79,z-3.25);c.fov=35;c.lookAt(x-.45,y+.58,z-5)}
    if(view==='pair'){c.position.set(x,y+1.05,z-1.9);c.fov=40;c.lookAt(x,y+.62,z-5)}
    if(view==='face'){c.position.set(x+.85,y+1.02,z-4.12);c.fov=37;c.lookAt(x-.45,y+.75,z-5)}
    c.updateProjectionMatrix()
    return {position:c.position.toArray(),orientation:c.quaternion.toArray(),fov:c.fov}
  }
  // Inspect the posed skin as well as the solver locks. A planted socket alone
  // cannot tell us if a toe tuft is below the platform or a knee bent backwards.
  function anatomy(id='proof'){
    const root=ctx.scene.getObjectByName('companion/'+id)!
    const mesh=root.getObjectByName('part__body__fur__l0') as SkinnedMesh
    root.updateMatrixWorld(true)
    const {position,_zone}=mesh.geometry.attributes
    let lowest=Infinity
    const point=new Vector3()
    for(let i=0;i<position.count;i++){
      if(_zone.getX(i)>=14)continue
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld)
      lowest=Math.min(lowest,point.y-origin[1]-.25)
    }
    const at=(name:string)=>root.worldToLocal(root.getObjectByName(name)!.getWorldPosition(new Vector3()))
    const bends=['lf','rf','lh','rh'].map(key=>{
      const fore=key[1]==='f',start=at(key+(fore?'arm':'thigh'))
      const axis=at(key+'foot').sub(start).normalize()
      const bend=at(key+(fore?'forearm':'shin')).sub(start)
      return bend.addScaledVector(axis,-axis.dot(bend)).z*(fore?-1:1)
    })
    return {lowest,bends}
  }
  function advance(seconds:number){
    for(let i=0;i<Math.round(seconds*120);i++){
      time+=1/120
      dogs.update(1/120)
      walker?.tick(time)
      if(timing||animals.count())solver.advance(1/120)
    }
  }
  return {reset,stage,observe,record,dispose,reference,anatomy,advance,
    passes:(r:WebGLRenderer)=>passes(r,ctx.camera,skins,records),
    freezeLight:(r:WebGLRenderer)=>freezeLight(r,ctx.camera,skins,levels,origin),
    setLevel(level?:number){for(const l of levels.values())l.force(level)},
    mobile(value:boolean){gates.mobile=value},
    timing(value:boolean){timing=value},
    update(dt:number){if(timing)advance(dt)},
    status:(id:string)=>handles.get(id)?.status,
    cost:(id:string)=>handles.get(id)?.cost(),
    async walkSlot(options:Parameters<Awaited<ReturnType<typeof fixture>>['show']>[1]={}){
      walker??=await fixture(ctx.scene,origin,()=>({months:48,draws}),async()=>{await gates.beforeLoad?.()})
      return walker.show(time,options)
    },
    save:(id='proof')=>dogs.snapshot(id),
    restore(save:NonNullable<ReturnType<typeof dogs.snapshot>>){
      const h=dogs.restore(save,{position:save.rig.position,yaw:save.rig.yaw,platform,accept:()=>fraction})
      handles.set(save.record.id,h)
    },
    setAge:(id:string,months:number)=>dogs.setAge(id,months),describe:(id:string)=>dogs.describe(id),
    bounds:(id='proof')=>handles.get(id)?.bounds(),
    resolve:(options:Choices)=>resolve('proof',seed,options),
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
    ready:(id='proof')=>(dogs.current(id)??handles.get(id))!.ready,
    move:(id:string,velocity:[number,number,number])=>handles.get(id)?.rig?.move(velocity),
    cancel:(serial:number)=>handles.get('proof')?.rig?.cancel(serial),
    release:(id='proof')=>dogs.release(id)}
}

export default {
  id:'dog-breeds',requires:['animal-rigs-and-locomotion','level-of-detail'],scope:'world',
  setup(ctx){
    ctx.signal.throwIfAborted()
    const borrow=library()
    const host=ctx.get<Detail>('level-of-detail')
    const parts=new Map<string,ReturnType<typeof detail>>()
    function register(dog:Dog,skin:ReturnType<typeof fit>){
      const part=detail(dog.id,skin,host)
      parts.set(dog.id,part)
      const release=skin.release
      skin.release=()=>{
        if(parts.get(dog.id)===part)parts.delete(dog.id)
        release()
      }
    }
    const adapter:ReturnType<typeof walks>=walks(ctx.physics,{borrow,register,blocked:(id):boolean=>{
      const counts=dogs.audit()
      return !!dogs.current(id)||(!adapter.active.has(id)&&counts.users+adapter.active.size>=(ctx.people.mobile?7:8))
    }})
    const dogs=kennel(ctx.get<ReturnType<typeof service>>('animal-rigs-and-locomotion'),{
      borrow,register,mobile:ctx.people.mobile,walkers:()=>adapter.active.size,ambient:id=>adapter.active.get(id)?.dog})
    ctx.onCleanup(adapter.dispose)
    ctx.onCleanup(dogs.dispose)
    let clock:((dt:number)=>void)|undefined
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=lab(ctx),host=window as Window & {dogBreedsQA?:typeof qa}
      host.dogBreedsQA=qa
      clock=qa.update
      ctx.onCleanup(()=>{qa.dispose();delete host.dogBreedsQA})
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{
        async prepare(params,seed){
          const {check=1,row=1}=params as {check?:number,row?:number}
          await qa.reset(check,seed)
          qa.stage([{row}])
          return {row}
        },
        ready:id=>qa.ready(id||'proof'),
        observe(){
          const v=qa.observe(),w=v.walk
          const walk=w?.record?{...w,record:recordTrace(w.record),reason:w.reason??null,
            lead:w.lead??null,root:w.root??null,state:w.state??null}:w??null
          return {...v,walk,state:v.state??null,events:v.events.map(eventTrace),records:v.records.map(recordTrace)}
        },
        dispose:qa.dispose
      }))
    }
    // The behaviour owner must first withdraw its legacy contact writer
    // and route eligibility. No second body exists during the transfer.
    function handoff(id:string,withdraw:(id:string)=>boolean,place:Omit<Placement,'position'|'yaw'>={}){
      const w=adapter.active.get(id)
      if(!w?.seen||!w.skin?.root.visible||!withdraw(id))return null
      const {slot,x,y,z,a}=w.frame
      adapter.release(id)
      slot.root.visible=false
      return dogs.acquire(w.dog,{collar:true,...place,position:[x,y,z],yaw:a})
    }
    return {service:{...dogs,handoff},update({dt}){
      adapter.update(dt)
      dogs.update(dt)
      for(const part of parts.values())part.refit()
      clock?.(dt)}}
  }
} satisfies Thing
