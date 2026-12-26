import type {EnvironmentState} from '../environment-state/index.ts'
import {freeze} from '../environment-state/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import type {Status} from './recovery.ts'
import {aerosol,black,limits,point,rgb,sunlight,unit,white,type Point,type RGB} from './optics.ts'
import {diffuseTable} from './diffuse.ts'
import {display,groundReturn,ray,transport,type Model,type Ray} from './transport.ts'
import {layers,type Base,type Reader} from './layers.ts'

type Camera={position:Point}
type Options={environment:Pick<EnvironmentState,'current'|'at'|'subscribe'>,ephemeris:Pick<Ephemeris,'at'>,
  status:()=>Status,instant:()=>number,observer:(camera:Camera)=>Point}
const cross=(a:RGB,b:RGB):RGB=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function atmosphere({environment,ephemeris,status,instant,observer}:Options){
  const providers=layers()
  let cloudVersion:(()=>string)|undefined
  let last:Base|undefined,closed=false
  let cached:{m:number,table:Float32Array}|undefined
  let flux:{u:number,m:number,cloud:number,ground:RGB}|undefined
  const unsubscribe=environment.subscribe('sky-and-atmosphere',()=>{frameCache=undefined})
  function guard(){
    if(closed)throw new DOMException('Atmosphere released','AbortError')
    providers.guard()
  }
  function sample(origin:Point,where=origin):Base{
    guard()
    const generation=status().generation
    try{
      const t=instant(),orbit=ephemeris.at(where,t),local=environment.at(where)
      const {sun,moonDirection,moonPhase,altitude}=t===local.instant?local:orbit
      const {revision,visibilityM,cloud}=local
      if(![visibilityM,cloud,moonPhase,altitude].every(Number.isFinite))throw RangeError('Invalid sky inputs')
      return last=freeze({origin,instant:t,generation,revision,sun:unit(sun),moonDirection:unit(moonDirection),moonPhase,altitude,visibilityM,cloud})
    }catch{
      if(last)return freeze({...last,generation,origin})
      const t=instant(),{sun,moonDirection,moonPhase,altitude}=ephemeris.at(where,t)
      return freeze({origin,generation,instant:t,revision:0,sun,moonDirection,moonPhase,altitude,visibilityM:25000,cloud:.45})
    }
  }
  function profile(base:Base):Model{
    const m=aerosol(base.visibilityM)
    if(!cached||cached.m!==m)cached={m,table:diffuseTable(m)}
    const model={...cached,sun:base.sun,cloud:base.cloud}
    if(!flux||flux.u!==base.sun[1]||flux.m!==m||flux.cloud!==base.cloud)
      flux={u:base.sun[1],m,cloud:base.cloud,ground:groundReturn(model)}
    return {...model,ground:flux.ground}
  }
  function measure(base:Base,path:Ray,model=profile(base),skip?:string){
    guard()
    const layers=providers.collect(base,path.dir,path.length,skip,path.spherical)
    return transport(model,path,layers)
  }
  function sky(base:Base,dir:RGB,model=profile(base),skip?:string){
    const path=ray(base.origin.y,dir),result=measure(base,path,model,skip)
    return display(result.I,base.sun[1])
  }
  function direct(base:Base){
    const h=Math.max(0,base.origin.y)
    return limits(h,base.sun[1]).ground?black:sunlight(h,base.sun[1],aerosol(base.visibilityM))
  }
  function frameOf(base:Base){
    const {sun}=base
    const opposite:RGB=Math.hypot(sun[0],sun[2])>1e-10?unit([-sun[0],0,-sun[2]]):[0,0,-1]
    const model=profile(base),sampleSky=(dir:RGB)=>Object.freeze(sky(base,unit(dir),model))
    const ready=status()
    return freeze({...base,zenith:sampleSky([0,1,0]),horizon:sampleSky(opposite),direct:direct(base),
      sampleSky,ready,sky:sampleSky,reflectionProbe:sampleSky})
  }
  let frameCache:{key:string,value:ReturnType<typeof frameOf>}|undefined
  function frame(camera:Camera,anchor=observer(camera)){
    const p=point(camera.position),q=point(anchor)
    guard()
    const s=status()
    let revision:number|undefined
    try{revision=environment.current().revision}catch{}
    const key=[p.x,p.y,p.z,q.x,q.y,q.z,instant(),revision,providers.version,cloudVersion?.(),s.generation,s.mode,s.event].join('/')
    if(revision!==undefined&&frameCache?.key===key)return frameCache.value
    const value=frameOf(sample(p,q))
    frameCache={key,value}
    return value
  }
  function skyAt(p:Point,d:RGB){
    const origin=point(p),dir=unit(d),base=sample(origin)
    const {generation,revision}=base
    const T=direct(base)
    return freeze({generation,revision,rgb:sky(base,dir),direct:T,discVisible:!limits(Math.max(0,p.y),base.sun[1]).ground})
  }
  function segment(from:Point,to:Point){
    const a=point(from),b=point(to),delta:RGB=[b.x-a.x,b.y-a.y,b.z-a.z]
    const length=Math.hypot(...delta)
    if(!Number.isFinite(length))throw RangeError('Invalid air segment')
    const base=sample(a),{generation,revision}=base
    const path={dir:length?unit(delta):[0,1,0] as RGB,h:a.y,length,spherical:false}
    return freeze({generation,revision,...(length?measure(base,path):{T:white,I:black})})
  }
  function irradianceAt(p:Point,normal:RGB){
    const origin=point(p),n=unit(normal),base=sample(origin)
    const a=unit(cross(n,Math.abs(n[1])>.99?[1,0,0]:[0,1,0])),b=cross(n,a)
    const sum=[0,0,0],count=64
    for(let i=0;i<count;i++){
      const r=Math.sqrt((i+.5)/count),angle=i*2.39996323
      const d=rgb(j=>r*(a[j]*Math.cos(angle)+b[j]*Math.sin(angle))+n[j]*Math.sqrt(1-r*r))
      const sample=sky(base,d)
      for(let j=0;j<3;j++)sum[j]+=sample[j]
    }
    return freeze({generation:base.generation,revision:base.revision,rgb:rgb(i=>Math.PI*sum[i]/count)})
  }
  return {providers,profile,sample,measure,sky,
    service:{cloudVersion(fn?:()=>string){cloudVersion=fn;frameCache=undefined},frame,skyAt,segment,irradianceAt,invalidateLayer:providers.invalidate,registerLayer(owner:string,reader:Reader,signal?:AbortSignal){
      guard()
      return providers.register(owner,reader,signal)
    }},
    stop(){if(!closed){closed=true;unsubscribe();providers.stop();frameCache=cached=undefined}}}
}
export type Atmosphere=ReturnType<typeof atmosphere>
export type Frame=ReturnType<Atmosphere['service']['frame']>

type Library=Pick<typeof import('../material-library/index.ts'),'surfaceAt'|'setEnvironment'>
type Inputs=Partial<Record<'sky'|'reflectionProbe',Frame['sky']>>

// surfaceAt exposes the owner's current environment on every surface.
// setEnvironment replaces the whole object. Copy its latest values, and
// withdraw only our own functions if the owner changes it between draws.
export function materialInputs(library:Library,object:object){
  let installed:Frame['sky']|undefined
  const prior:Inputs={}
  return (frame?:Frame)=>{
    if(!installed&&!frame)return
    const current:ReturnType<Library['surfaceAt']>['coating']&Inputs=library.surfaceAt({object}).coating
    const next={...current}
    let changed=false
    for(const k of ['sky','reflectionProbe'] as const){
      const ours=installed&&installed===current[k]
      if(frame){
        if(ours&&current[k]===frame[k])continue
        if(!ours)prior[k]=current[k]
        next[k]=frame[k]
      }else if(ours){
        if(prior[k])next[k]=prior[k]
        else delete next[k]
      }else continue
      changed=true
    }
    if(changed)library.setEnvironment(next)
    installed=frame?.sky
  }
}
