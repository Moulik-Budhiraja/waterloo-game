import {DataUtils,Float32BufferAttribute,WebGLRenderTarget,FloatType,Scene,Matrix4,Vector3,Mesh,InstancedMesh,PlaneGeometry,MeshBasicMaterial} from 'three'
import {clearGroup} from '../../mesh.ts'
import {geometry,type Sources} from './geometry.ts'
import type {surfaces} from './surface.ts'
import type {PerspectiveCamera,WebGLRenderer} from 'three'
import type {Waterloo} from '../../weather.ts'
import type {EnvironmentState,Pins} from '../environment-state/index.ts'
import {bridge} from '../game-clock/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Atmosphere} from './service.ts'
import type {Mode,SkyRenderer} from './renderer.ts'
import {point,unit,phase,type Point,type RGB} from './optics.ts'
import {ray} from './transport.ts'
import {reference,coveredReference} from '../../../tools/things/sky-and-atmosphere/reference.ts'

export function manualClock(){
  let t=0
  const timers=new Set<{at:number,fn:()=>void}>()
  return {after(ms:number,fn:()=>void){
    const entry={at:t+ms,fn};timers.add(entry)
    return ()=>{timers.delete(entry)}
  },advance(seconds:number){
    if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid elapsed time')
    const end=t+1000*seconds
    for(;;){
      const next=[...timers].sort((a,b)=>a.at-b.at)[0]
      if(!next||next.at>end)break
      t=next.at;timers.delete(next);next.fn()
    }
    t=end
  }}
}
const poses={wide:[57.8,74,58.1,-2.15,.045],zenith:[57.8,74,58.1,0,-Math.PI/2],
  west:[57.8,74,58.1,1.69,-.18],top:[57.8,545,58.1,1.438,Math.PI/2]}
type Pose=keyof typeof poses|'near'|number[]
type Weather=Pins&{minute?:number}
type Trial={weather?:Weather,pose?:Pose,mode?:Mode,isolate?:boolean,fault?:string}
type Walk=Sources&{freeze():void,update(dt:number,snap:boolean):void,render():void,
  materialQA?:{settled:()=>Promise<unknown>},
  atmosphere:{view(renderer:WebGLRenderer,c:PerspectiveCamera,force:boolean):void}}
export function controls(ctx:Context,renderer:WebGLRenderer,weather:Waterloo,env:EnvironmentState,world:Atmosphere,
  gpu:SkyRenderer,clock:ReturnType<typeof manualClock>,column:ReturnType<typeof surfaces>){
  const game=()=>(window as unknown as {walk:Walk}).walk
  const detail=geometry(game)
  const record:{flight?:(mix:number,redraw:()=>void,scene:Scene)=>void}={}
  const gates=new Set<()=>void>()
  ctx.onCleanup(()=>{for(const open of gates)open();record.flight=undefined})
  function gate(reject=false){
    const {terrain}=game()
    const load=terrain.loadStart
    let arrived!:()=>void,resume!:()=>void
    const ready=new Promise<void>(ok=>arrived=ok),wait=new Promise<void>(ok=>resume=ok)
    const held:typeof load=async function(...args){
      terrain.loadStart=load
      arrived()
      await wait
      if(reject)throw Error('Injected arrival failure')
      return load.apply(terrain,args)
    }
    terrain.loadStart=held
    const open=()=>{
      if(terrain.loadStart===held)terrain.loadStart=load
      gates.delete(open)
      resume()
    }
    gates.add(open)
    return {ready,open}
  }
  const original=ctx.camera.clone()
  let camera:PerspectiveCamera|undefined,saved:Waterloo['choice']|undefined
  let seeded=17,savedInstant=0
  const owner='sky-and-atmosphere'
  function reset(seed=17){
    game().freeze();ctx.controls.clear()
    seeded=seed>>>0
    if(!saved){saved={...weather.choice};savedInstant=env.current().instant;original.copy(ctx.camera)}
    env.clearPins(owner)
    gpu.select('automatic')
    camera=original.clone()
  }
  function pose(name:Pose){
    const c=original.clone()
    if(name!=='near'){
      const v=Array.isArray(name)?name:poses[name]
      if(!v||v.length!==5||!v.every(Number.isFinite))throw RangeError('Invalid recorder pose')
      c.position.set(v[0],v[1],v[2]);c.rotation.set(-v[4],v[3],0,'YXZ')
    }
    c.updateMatrixWorld(true)
    camera=c
    const {woods,atmosphere}=game()
    ctx.gfx.sky.position.copy(c.position)
    woods.update(c.position.x,c.position.z,c);atmosphere.view(renderer,c,true)
    return c.position.toArray()
  }
  function pin(options:Weather){
    const {minute,sky,...pins}=options
    env.clearPins(owner)
    weather.set({sky:sky??weather.choice.sky,minute:minute??weather.choice.minute},true,false)
    if(Object.keys(pins).length)env.replacePins(owner,pins)
    game().update(0,true)
  }
  function probe({from,dir,distance,mu,rayleigh=true,mie=true}:{from?:Point,dir:RGB,distance?:number,mu?:number,rayleigh?:boolean,mie?:boolean}){
    const origin=point(from??camera?.position??ctx.camera.position),direction=unit(dir)
    if(distance!==undefined&&(!Number.isFinite(distance)||distance<0))throw RangeError('Invalid distance')
    const frame=world.sample(origin),model={...world.profile(frame),rayleigh,mie}
    const path=distance===undefined?ray(origin.y,direction):{dir:direction,length:distance,h:origin.y,spherical:false}
    return {generation:frame.generation,revision:frame.revision,phase:phase(mu??0),m:model.m,
      gpu:gpu.probe(model,path),reference:reference(model,path),production:world.measure(frame,path,model)}
  }
  function observe(){
    const c=camera??ctx.camera
    const {origin,sun,moonDirection,moonPhase,visibilityM,cloud,revision,instant,zenith,horizon}=world.service.frame(c)
    const {T,I}=world.service.segment(origin,{...origin,x:origin.x+1000})
    return {...gpu.stats(),...world.providers.stats(),seed:seeded,origin,sun,moonDirection,moonPhase,visibilityM,cloud,revision,instant,zenith,horizon,T,I}
  }
  async function settled(){
    await Promise.all(game().terrain.pending.values())
    await game().materialQA?.settled()
    if(gpu.life.status.event==='skyBuilding')await new Promise<void>(resolve=>{
      const off=gpu.life.subscribe(s=>{if(s.event!=='skyBuilding'){off();resolve()}})
    })
    return gpu.life.status
  }
  function dispose(){
    detail.restore()
    if(!saved)return
    for(const open of gates)open()
    const choice=saved
    saved=undefined;camera=undefined
    env.clearPins(owner)
    // Capture advances by 1000/60 ms. Its fractional wall time must
    // never enter the civil clock when releasing a fixture.
    const live=bridge(ctx.city)
    if(choice.minute!==undefined)live?.api.pin(savedInstant,choice.sky??weather.value.sky)
    else live?.api.unpin()
    weather.set(choice,false,false)
    gpu.select('automatic')
    if(!ctx.signal.aborted)gpu.releaseFaults()
    ctx.camera.copy(original)
    ctx.gfx.sky.position.copy(original.position)
    game().woods.update(original.position.x,original.position.z,ctx.camera)
  }
  const adapter={
    prepare(params:unknown,seed:number){
      const t=params as Trial
      reset(seed)
      if(t.weather)pin(t.weather)
      pose(t.pose??'near')
      gpu.select(t.mode??'automatic',t.isolate)
      if(t.fault)gpu.fault(t.fault)
      return {seed,params}
    },
    async ready(){await settled()},
    target():[number,number,number]{return (camera??ctx.camera).position.toArray()},
    observe:()=>saved?observe():{},dispose
  }
  const audit={...column.inspection,clearGroup,DataUtils,Float32BufferAttribute,Matrix4,Vector3,Mesh,InstancedMesh,PlaneGeometry,MeshBasicMaterial,
    covered(){
      const origin=point((camera??ctx.camera).position)
      return coveredReference(world.profile(world.sample(origin)),origin.y)
    },
    scene(){
      const s=new Scene()
      column.worlds.add(s)
      return s
    },
    inspect(classify?:typeof column.inspection.classify){
      column.inspection.classify=classify
      column.inspection.probe.value=0
    },
    target:(w=1280,h=720)=>new WebGLRenderTarget(w,h,{type:FloatType})
  }
  return {gate,record,geometry:detail,audit,reset,pose,pin,mode:gpu.select,probe,phase,fault:gpu.fault,advance:clock.advance,settled,stats:observe,dispose,
    get camera(){return camera},service:{...world.service,subscribe:gpu.life.subscribe,retry:gpu.life.retry},resources:gpu.stats,adapter}
}
