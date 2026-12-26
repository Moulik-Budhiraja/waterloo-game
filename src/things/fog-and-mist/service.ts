import {freeze,type EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem,Pair} from '../weather-system/index.ts'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import type {Status} from '../sky-and-atmosphere/recovery.ts'
import type {Reader} from '../sky-and-atmosphere/layers.ts'
import {point,type Point} from '../sky-and-atmosphere/optics.ts'
import {coefficients,field} from './basins.ts'
import {arriving,effects,rime} from './effects.ts'
import {k,path,weights} from './field.ts'

type Sky=Pick<Atmosphere['service'],'registerLayer'|'invalidateLayer'>&{subscribe:(fn:(s:Status)=>void)=>()=>void}
const id='fog-and-mist'
export function fog(weather:Pick<WeatherSystem,'current'|'subscribe'>,env:Pick<EnvironmentState,'at'>,
  sky:Sky,ground:(x:number,z:number)=>number,generation:number,renderer?:object,snow?:{value:number}){
  let stopped=false,ready=false,pair=weather.current()
  const {sample,integrate}=field(ground)
  const bank={grid:new Uint32Array(0),sample,version:0,strength:0,shallow:0,thaw:0}
  const link=renderer&&effects(renderer)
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
    const {shallow,thaw}=coefficients(ready?value.B:0,value.A,value.D)
    if(link){
      const {wind,celsius,visibilityM}=next.effective
      link.ice.value.set([ready?rime(value.B,celsius,visibilityM):0,...arriving(wind),snow?.value??0])
      link.halo=ready&&value.B?halo:undefined
    }
    if(shallow!==bank.shallow||thaw!==bank.thaw){
      Object.assign(bank,{strength:shallow+thaw,shallow,thaw})
      sky.invalidateLayer()
    }
    for(const [owner,fn] of [...observers])if(observers.get(owner)===fn)deliver(fn)
  }
  const read=(p:Point,d:Parameters<Reader>[1],l:number)=>integrate(p,d,l,bank.shallow,bank.thaw)
  const reader:Reader=(base,dir,[,length])=>read(base.origin,dir,length)
  sky.registerLayer(id,Object.assign(reader,{bank}),release.signal)
  const unweather=weather.subscribe(id,next=>publish(next,ready))
  const unsky=sky.subscribe(s=>publish(pair,s.event==='skyReady'))
  function local(p:Point){
    const q=sample(p.x,p.y,p.z),e=env.at(p)
    const exposed=e.exposure!=='inside'&&p.y>=q.floor
    const M=exposed?q.M:0,E=exposed?bank.shallow*M+bank.thaw*q.W:0
    const R=ready&&exposed?rime(snapshot.B,e.celsius,e.visibilityM):0
    return {...q,M,E,R,exposure:e.exposure,exposed,scattering:.98*E}
  }
  function halo(a:Point,b:Point){
    const length=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
    if(!length)return 0
    const n=Math.ceil(length/6)
    let depth=0
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,y=a.y+(b.y-a.y)*t
      const q=sample(a.x+(b.x-a.x)*t,y,a.z+(b.z-a.z)*t)
      if(y>=q.floor)depth+=(snapshot.B*k+bank.shallow*q.M+bank.thaw*q.W)*length/n
    }
    return -Math.expm1(-Math.min(80,depth))
  }
  const service={
    current(){guard();return snapshot},
    at(p:Point){
      guard();point(p)
      return freeze({...snapshot,...local(p)})
    },
    path(a:Point,b:Point){
      guard()
      return freeze(path(a,b,ready?snapshot.B:0,bank.strength,p=>local(p).exposed,ground,read))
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
    if(link){link.halo=undefined;link.ice.value.fill(0)}
    release.abort();unsky();unweather();observers.clear()
  }
  // Only published ground pages are visible here. The streaming owner
  // validates replacements and rejects cancelled arrivals before publication.
  let prior=new Map<string,unknown>()
  function refresh(pages?:ReadonlyMap<string,unknown>){
    if(stopped)return
    if(link)link.ice.value[3]=snow?.value??0
    if(!pages)return
    if(prior.size===pages.size&&[...pages].every(([key,page])=>prior.get(key)===page))return
    prior=new Map(pages)
    bank.version++
    if(bank.strength)sky.invalidateLayer()
  }
  return {service,stop,refresh}
}
