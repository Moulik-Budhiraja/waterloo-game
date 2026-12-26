import {columns} from './column.ts'
import {reference} from '../../../tools/things/clouds/reference.ts'
import {probe} from '../../../tools/things/clouds/probe.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import {freeze,boundary} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {EnvironmentState,Pins} from '../environment-state/index.ts'
import type {WindField} from '../wind-field/index.ts'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import {aerosol,rgb,point,unit,type Point,type RGB} from '../sky-and-atmosphere/optics.ts'
import {diffuseTable} from '../sky-and-atmosphere/diffuse.ts'
import {manualClock} from '../sky-and-atmosphere/qa.ts'
import {recovery,wall} from '../sky-and-atmosphere/recovery.ts'
import {skyQA} from '../sky-and-atmosphere/thing.ts'
import {weatherQA} from '../weather-system/thing.ts'
import {bridge} from '../game-clock/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bindings} from './binding.ts'
import {uniforms,upload,volume} from './shader.ts'
import {forecast,bounds,density,drift,type Pair2,type Field} from './field.ts'
import {march,solar,type Emit} from './transport.ts'

type Options={slab?:boolean,fixed?:number,emission?:RGB,wind?:Pair2}
type Snapshot=Field&{revision:number,generation:number,readiness:string}
type Emitter=(p:Point,d:RGB,s:Snapshot,fractions:readonly number[])=>RGB
const probes=new WeakMap<object,ReturnType<typeof install>['qa']>()
export const cloudsQA=(gfx:object)=>probes.get(gfx)
function install(ctx:Context){
  const renderer=graphics.get(ctx.gfx)!.renderer
  const weather=ctx.get<WeatherSystem>('weather-system'),env=ctx.get<EnvironmentState>('environment-state')
  const clock=ctx.get<GameClock>('game-clock'),wind=ctx.get<WindField>('wind-field')
  const sky=ctx.get<Atmosphere['service']>('sky-and-atmosphere')
  const recorder=skyQA(ctx.gfx),timer=recorder?manualClock():undefined
  const un=uniforms(),saved=weather.save().seed??17
  let seed=saved,offset:Pair2=[0,0],elapsed=0,previous=wind.current().sky,options:Options={}
  let last=ctx.player.elapsed,instant=env.current().instant,revision=0,mode='automatic',held=false,disabled=false
  let texture:ReturnType<typeof volume>|undefined,uploaded:number|undefined
  let release:(()=>void)|undefined,obsolete:(()=>void)|undefined
  const emitters=new Map<string,{reader:Emitter,version:number,failed?:number}>()
  const subscribers=new Map<string,(s:Snapshot)=>void>()
  const live=()=>ctx.signal.throwIfAborted()
  const life=recovery(async signal=>{
    if(held)await new Promise<void>(resolve=>{
      release=resolve
      signal.addEventListener('abort',()=>{obsolete=resolve;release=undefined},{once:true})
    })
    signal.throwIfAborted()
    if(disabled)throw Error('Cloud evaluator unavailable')
    prepare()
    return {dispose(){}}
  },timer??wall)
  function prepare(){
    if(uploaded===seed)return
    texture?.dispose()
    texture=volume(seed)
    renderer.initTexture(texture)
    un.vapourNoise.value=texture
    uploaded=seed
  }
  let cached:Snapshot|undefined
  function current():Snapshot{
    live()
    if(cached)return cached
    const pair=weather.current(),n=pair.natural,plan=weather.plan(n.date)
    const phase=plan.phases.find(p=>p.id===n.phaseId)
    const reading=forecast(pair,phase,clock,plan.start,plan.end)
    const {generation,event}=life.status
    return cached=freeze({...reading,...options,seed,offset,elapsed,wind:options.wind??wind.current().sky,
      revision,generation,readiness:event.replace('sky','clouds')})
  }
  function projected(base:{instant:number,cloud:number}){
    const f=current()
    if(base.instant===f.instant&&base.cloud===f.C)return f
    const natural=weather.at(base.instant),plan=weather.plan(natural.date)
    const e=weather.effectiveAt(base.instant,weather.snapshotOverrides())
    const effective={...e,cloud:base.cloud}
    const phase=plan.phases.find(p=>p.id===natural.phaseId)
    return freeze({...f,...forecast({natural,effective},phase,clock,plan.start,plan.end)})
  }
  function changed(){
    revision++;cached=undefined
    for(const [name,fn] of subscribers){
      try{fn(current())}catch{console.warn('Cloud observer failed',name)}
    }
  }
  const active=()=>!disabled&&mode!=='legacy'&&!!texture&&life.status.mode!=='original'
  function resetMotion(){
    elapsed=0;offset=[0,0];last=ctx.player.elapsed
    previous=options.wind??wind.current().sky;instant=env.current().instant
  }
  function advance(seconds:number){
    live()
    if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid cloud time')
    const next=options.wind??wind.current().sky
    offset=drift(offset,previous,next,seconds)
    previous=next;elapsed+=seconds
    timer?.advance(seconds)
    if(seconds)changed()
  }
  const emit:Emit=(p,d,fractions)=>{
    const sum=[0,0,0]
    for(const owner of [...emitters.keys()].sort()){
      const item=emitters.get(owner)!
      try{
        const value=item.reader(point(p),Object.freeze([...d] as const),current(),Object.freeze([...fractions]))
        if(!Array.isArray(value)||value.length!==3||![0,1,2].every(i=>Number.isFinite(value[i])&&value[i]>=0))throw RangeError()
        for(let i=0;i<3;i++)sum[i]+=value[i]
      }catch{
        if(item.failed!==revision){item.failed=revision;console.warn('Cloud emission ignored',owner,revision)}
      }
    }
    return rgb(i=>sum[i])
  }
  let air:{m:number,table:Float32Array}|undefined
  function model(base:{visibilityM:number,sun:RGB,cloud:number}){
    const m=aerosol(base.visibilityM)
    if(air?.m!==m)air={m,table:diffuseTable(m)}
    return {...air,sun:base.sun,cloud:base.cloud}
  }
  const version=()=>[revision,life.status.generation,mode==='legacy'].join(':')
  const column=columns(renderer,un)
  ctx.onCleanup(column.dispose)
  const binding={map:column.map,uniforms:un,version,bind(base:Parameters<typeof model>[0]&{instant:number,origin?:Point},profile:ReturnType<typeof model>){
    if(!active())return false
    prepare()
    const f=projected(base),p={x:0,y:600,z:0}
    const glow=emit(p,base.sun,density(f,p).d)
    upload(un,f,profile,rgb(i=>glow[i]+(f.emission?.[i]??0)))
    if(base.origin)column.prepare(base.origin,[version(),base.cloud,base.instant,...base.sun,profile.m].join('/'),
      Math.min(...bounds(f).map(b=>b[0])))
    return true
  }}
  bindings.set(renderer,binding)
  sky.cloudVersion(version)
  ctx.onCleanup(()=>{bindings.delete(renderer);sky.cloudVersion();un.vapourActive.value=0;texture?.dispose();texture=undefined})
  ctx.onCleanup(sky.registerLayer('clouds',(base,d,[,end],sphere=true)=>{
    if(!active())return
    const f=projected(base)
    return march(f,model(base),base.origin,d,end,sphere,emitters.size?emit:undefined,40,true).sheets
  },ctx.signal))
  ctx.onCleanup(weather.subscribe('clouds',()=>{
    const now=env.current().instant
    if(now<instant||now-instant>30000)resetMotion()
    instant=now;changed()
  }))
  ctx.onCleanup(life.subscribe(changed))
  ctx.onCleanup(()=>{life.stop();release=obsolete=undefined;subscribers.clear();emitters.clear()})
  const canvas=renderer.domElement
  canvas.addEventListener('webglcontextlost',()=>{uploaded=undefined;life.lost()},{signal:ctx.signal})
  canvas.addEventListener('webglcontextrestored',()=>{held=disabled=false;life.retry()},{signal:ctx.signal})
  function query(p:Point,d:RGB,length:number,step=8){
    const from=point(p),dir=unit(d)
    if(!Number.isFinite(length)||length<0)throw RangeError('Invalid cloud distance')
    const base=env.at(from),f=projected(base),{sheets,...result}=march(f,model(base),from,dir,length,false,emitters.size?emit:undefined,step)
    return freeze({...result,generation:f.generation,revision:f.revision,instant:f.instant})
  }
  const service={current,
    densityAt(p:Point){
      const q=point(p),f=projected(env.at(q)),{d,k}=density(f,q)
      return freeze({generation:f.generation,revision:f.revision,instant:f.instant,families:d,extinction:k})
    },
    bounds:()=>freeze(bounds(current())),ray:(p:Point,d:RGB,length:number)=>query(p,d,length),
    sunAt(p:Point){
      const q=point(p),base=env.at(q),f=projected(base),T=solar(f,q,base.sun)
      return freeze({generation:f.generation,revision:f.revision,instant:f.instant,T:rgb(()=>T)})
    },
    subscribe(owner:string,fn:(s:Snapshot)=>void){
      live()
      if(!owner.trim()||subscribers.has(owner)||typeof fn!=='function')throw RangeError('Invalid cloud subscriber')
      fn(current());subscribers.set(owner,fn)
      return ()=>{if(subscribers.get(owner)===fn)subscribers.delete(owner)}
    },
    registerEmission(owner:string,reader:Emitter){
      live()
      if(!owner.trim()||emitters.has(owner)||typeof reader!=='function')throw RangeError('Invalid cloud emission')
      const item={reader,version:-1}
      emitters.set(owner,item);changed()
      return ()=>{if(emitters.get(owner)===item){emitters.delete(owner);changed()}}
    },
    invalidate(owner:string,v:number){
      live()
      const e=emitters.get(owner)
      if(!e||!Number.isSafeInteger(v)||v<=e.version)return false
      e.version=v;changed();return true
    },
    retry(){live();held=disabled=false;life.retry()}
  }
  life.retry()
  const weatherControl=weatherQA(ctx.city),clockControl=bridge(ctx.city)?.api
  const game=()=> (window as unknown as {walk:{update:(dt:number,snap:boolean)=>void}}).walk
  let taking=false
  function reset(value=17){
    live()
    if(!Number.isSafeInteger(value)||value<0||value>0xffffffff)throw RangeError('Invalid cloud seed')
    recorder?.reset(value);taking=true;seed=value;options={};mode='automatic';resetMotion();changed()
  }
  function fixture(month:number,minute:number,row:Record<string,number>,pins:Pins={},probe:Options={}){
    live()
    weatherControl?.unbind()
    clockControl?.pin(boundary('2026-'+String(month).padStart(2,'0')+'-06',minute),'Clear')
    weatherControl?.bind({'*':row})
    env.replacePins('clouds',pins)
    game().update(0,true)
    options=structuredClone(probe);resetMotion();changed()
    return current()
  }
  function dispose(){
    if(!taking)return
    taking=false;seed=saved;options={};mode='automatic'
    weatherControl?.unbind();env.clearPins('clouds');clockControl?.unpin();recorder?.dispose()
    if(!ctx.signal.aborted){resetMotion();service.retry();changed()}
  }
  let diagnostic:ReturnType<typeof probe>|undefined
  ctx.onCleanup(()=>diagnostic?.dispose())
  const qa={...service,reset,fixture,pose:recorder?.pose,advance,
    mode(value:string){live();if(!['legacy','full','automatic','constrained'].includes(value))throw RangeError();const switching=(value==='legacy')!==(mode==='legacy')
      mode=value
      if(switching)changed()},
    sample:service.densityAt,
    reference(p:Point,d:RGB,length:number){
      const from=point(p),dir=unit(d)
      if(!Number.isFinite(length)||length<0)throw RangeError('Invalid cloud distance')
      return reference(current(),model(env.at(from)),from,dir,length,emitters.size?emit:undefined)
    },
    gpu(p:Point,d:RGB,length:number){
      const from=point(p),dir=unit(d)
      if(!Number.isFinite(length)||length<0)throw RangeError('Invalid cloud distance')
      live()
      const base=env.at(from)
      un.vapourActive.value=Number(binding.bind(base,model(base)))
      return (diagnostic??=probe(renderer,un)).read(from,dir,length)
    },
    fault(name:string){
      live()
      if(name==='late'){obsolete?.();obsolete=undefined}
      else if(name==='release'){release?.();held=false}
      else if(name==='analytic'){disabled=true;life.lost('analytic unavailable')}
      else if(name==='hold'){held=true;life.retry()}
      else if(name==='invalid')life.invalid('shader invalid')
      else if(name==='retry')service.retry()
      else throw RangeError('Invalid cloud fault')
    },
    stats:()=>({...current(),...life.stats(),active:active(),mode,emitters:emitters.size,subscribers:subscribers.size}),
    async settled(){await recorder?.settled();return current()},dispose}
  if(recorder){
    probes.set(ctx.gfx,qa)
    ctx.onCleanup(()=>{probes.delete(ctx.gfx);dispose()})
    if('__take' in window)ctx.onCleanup(registerCapture('clouds',{
      prepare(params,seed){reset(seed);const t=params as {month:number,minute:number,row:Record<string,number>,pins?:Pins,probe?:Options}
        return t.month?fixture(t.month,t.minute,t.row,t.pins,t.probe):current()},
      async ready(){await qa.settled()},observe:()=>taking?qa.stats():{},target:recorder.adapter.target,dispose
    }))
  }
  return {qa,service,update({elapsed:now}:{elapsed:number}){
    if(!taking&&now>last)advance(now-last)
    last=now
  }}
}
export default {id:'clouds',requires:['sky-and-atmosphere','weather-system','wind-field','game-clock','environment-state'],
  setup(ctx){return graphics.has(ctx.gfx)?install(ctx):{}}
} satisfies Thing
