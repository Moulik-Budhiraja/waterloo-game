import {freeze,type EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem,Pair} from '../weather-system/index.ts'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import type {Status} from '../sky-and-atmosphere/recovery.ts'
import type {Reader} from '../sky-and-atmosphere/layers.ts'
import {point,type Point} from '../sky-and-atmosphere/optics.ts'
import {k,lake,layers,path,vertical,weights} from './field.ts'
import {grid} from './column.ts'

type Sky=Pick<Atmosphere['service'],'registerLayer'|'invalidateLayer'>&{subscribe:(fn:(s:Status)=>void)=>()=>void}
const id='fog-and-mist'
export function fog(weather:Pick<WeatherSystem,'current'|'subscribe'>,env:Pick<EnvironmentState,'at'>,
  sky:Sky,ground:(x:number,z:number)=>number,generation:number){
  let stopped=false,ready=false,pair=weather.current()
  const bank={grid:grid(),strength:0}
  const release=new AbortController()
  function guard(){if(stopped)throw new DOMException('Fog released','AbortError')}
  function status(){
    const {B,A,D}=weights(pair)
    return freeze({generation,revision:pair.revision,instant:pair.effective.instant,ready,B,A,D})
  }
  let snapshot=status()
  type Listener=(value:typeof snapshot)=>void
  const observers=new Map<string,Listener>()
  function deliver(fn:Listener){
    try{fn(snapshot)}catch(error){console.warn('Fog listener failed',error)}
  }
  function publish(next:Pair,active:boolean){
    if(stopped)return
    pair=next;ready=active
    const value=status()
    if(value.revision===snapshot.revision&&value.ready===snapshot.ready&&value.instant===snapshot.instant)return
    snapshot=value
    const strength=ready?k*value.B*value.A*(1-value.D):0
    if(strength!==bank.strength){
      bank.strength=strength
      sky.invalidateLayer()
    }
    for(const [owner,fn] of [...observers])if(observers.get(owner)===fn)deliver(fn)
  }
  const reader:Reader=(base,dir,[,length])=>layers(base.origin,dir,length,bank.strength,ground)
  sky.registerLayer(id,Object.assign(reader,{bank}),release.signal)
  const unweather=weather.subscribe(id,next=>publish(next,ready))
  const unsky=sky.subscribe(s=>publish(pair,s.event==='skyReady'))
  function local(p:Point){
    const exposure=env.at(p).exposure
    const exposed=exposure!=='inside'&&p.y>=ground(p.x,p.z)&&(!lake.mask(p.x,p.z)||p.y>=lake.stage)
    return {exposure,exposed}
  }
  const service={
    current(){guard();return snapshot},
    at(p:Point){
      guard();point(p)
      const {exposure,exposed}=local(p)
      const P=lake.mask(p.x,p.z),U=vertical(p.y-lake.stage),M=exposed?P*U:0
      const E=bank.strength*M
      return freeze({...snapshot,P,U,M,E,scattering:.98*E,R:0,exposure,exposed,
        sourceIds:P?[55]:[],inferred:false,stage:lake.stage})
    },
    path(a:Point,b:Point){
      guard()
      return freeze(path(a,b,ready?snapshot.B:0,bank.strength,p=>local(p).exposed,ground))
    },
    subscribe(owner:string,fn:Listener){
      guard()
      if(!owner.trim()||observers.has(owner)||typeof fn!=='function')throw RangeError('Invalid fog subscriber')
      observers.set(owner,fn);deliver(fn)
      return ()=>{if(observers.get(owner)===fn)observers.delete(owner)}
    }
  }
  function stop(){
    if(stopped)return
    stopped=true;bank.strength=0
    release.abort();unsky();unweather();observers.clear()
  }
  return {service,stop}
}
