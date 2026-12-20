import type {PerspectiveCamera,WebGLRenderer} from 'three'
import type {Waterloo} from '../../weather.ts'
import type {EnvironmentState,Pins} from '../environment-state/index.ts'
import {bridge} from '../game-clock/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Atmosphere} from './service.ts'
import type {Mode,SkyRenderer} from './renderer.ts'
import {point,unit,phase,type Point,type RGB} from './optics.ts'
import {ray} from './transport.ts'
import {reference} from '../../../tools/things/sky-and-atmosphere/reference.ts'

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
type Walk={freeze():void,update(dt:number,snap:boolean):void,render():void,terrain:{pending:Map<string,Promise<unknown>>},
  materialQA?:{settled:()=>Promise<unknown>},woods:{update(x:number,z:number,c:PerspectiveCamera):void},
  atmosphere:{view(renderer:WebGLRenderer,c:PerspectiveCamera,force:boolean):void}}
export function controls(ctx:Context,renderer:WebGLRenderer,weather:Waterloo,env:EnvironmentState,world:Atmosphere,
  gpu:SkyRenderer,clock:ReturnType<typeof manualClock>){
  const game=()=>(window as unknown as {walk:Walk}).walk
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
    if(!saved)return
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
  return {reset,pose,pin,mode:gpu.select,probe,phase,fault:gpu.fault,advance:clock.advance,settled,stats:observe,dispose,
    get camera(){return camera},service:{...world.service,subscribe:gpu.life.subscribe,retry:gpu.life.retry},resources:gpu.stats,adapter}
}
