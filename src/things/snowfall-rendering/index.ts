import {freeze,requireValid,validate,type EnvironmentState} from '../environment-state/index.ts'
import type {Point} from '../environment-state/local.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {WindField} from '../wind-field/index.ts'

export const capacity=18600
const unit=(x:number)=>Math.min(1,Math.max(0,x))
export function smooth(x:number){
  const u=unit(x)
  return u*u*(3-2*u)
}
export function field(family:string,rate:number,gain:number){
  const active=family==='snow'&&rate>0
  const S=active?Math.min(1,Math.max(.27,.204+.342*Math.sqrt(rate))):0
  const A=active?gain*Math.min(1,.14+S):0
  const q=unit((rate-.25)/3.75)
  return {active,S,A,q,M:A?capacity*(1+7*q)/8:0}
}

export function publish(env:EnvironmentState,weather:WeatherSystem,wind:WindField,ready:()=>boolean,preview=()=>false){
  let stopped=false
  function live(){if(stopped)throw new DOMException('Snow stopped','AbortError')}
  function read(){
    const {instant,revision,precipitation,rateMmH,visibilityM,celsius,origins}=env.current()
    const {natural}=weather.current()
    const simulated=origins.precipitation==='provider'&&origins.rateMmH==='provider'
    const {active,A,M}=field(precipitation,rateMmH,simulated?natural.gain:1)
    return freeze({instant,revision,active,rateMmH,visibilityM,celsius,A,M,ready:ready(),
      phaseId:simulated?natural.phaseId:null,stage:simulated?natural.stage:null})
  }
  type Reading=ReturnType<typeof read>
  type Listener=(previous:Reading,current:Reading)=>void
  const listeners=new Map<string,Listener>()
  let cache=read(),last=cache,previewed=false
  function current(){
    live()
    if(cache.revision!==env.current().revision||cache.ready!==ready())cache=read()
    return cache
  }
  function at(point:Point){
    const s=current(),local=env.at(point),{exposure}=local
    const inferred=exposure==='unknown'
    const reach=inferred?null:exposure==='open'&&local.precipitation==='snow'&&local.rateMmH>0
    return freeze({...s,exposure,inferred,reach,wind:wind.sample(point).wind,
      rateMmH:reach===false||local.precipitation!=='snow'?0:local.rateMmH})
  }
  function subscribe(owner:string,fn:Listener){
    live()
    requireValid(typeof owner==='string'&&owner.trim()&&!listeners.has(owner)&&typeof fn==='function')
    const listener:Listener=(a,b)=>fn(a,b)
    listeners.set(owner,listener)
    return ()=>{if(listeners.get(owner)===listener)listeners.delete(owner)}
  }
  const off=weather.subscribe('snowfall-rendering',()=>{
    const previous=last,next=current()
    if(previous.revision===next.revision)return
    if(preview()){previewed=true;return}
    last=next
    if(previewed){
      previewed=false
      if((Object.keys(next) as (keyof Reading)[]).every(k=>k==='revision'||k==='ready'||next[k]===previous[k]))return
    }
    for(const [id,fn] of [...listeners])if(listeners.get(id)===fn){
      try{fn(previous,next)}catch{/* Keep delivering this revision. */}
    }
  })
  return {service:Object.freeze({current,at,subscribe}),stop(){
    if(stopped)return
    stopped=true
    off()
    listeners.clear()
  }}
}
export type Snowfall=ReturnType<typeof publish>['service']

type Input={family?:string,rate?:number,gain?:number,temperature?:number,speed?:number,index?:number,
  seed?:number[],position?:number[],eye?:number[],exposure?:string,roof?:number,map?:boolean,twilight?:number,
  light?:number[],coverage?:number,time?:number,snowDepthM?:number}
export function probe(input:Input={}){
  requireValid(input&&typeof input==='object'&&Object.getPrototypeOf(input)===Object.prototype&&
    Object.keys(input).every(k=>['family','rate','gain','temperature','speed','index','seed','position','eye',
      'exposure','roof','map','twilight','coverage','light','time','snowDepthM'].includes(k)))
  const {family='snow',rate=.25,gain=1,temperature=-6,speed=0,index=0,seed=[0,0,0,.5],
    position=[0,0,-10],eye=[0,0,0],exposure='open',roof=-36,map=true,twilight=0,light=[0,0,0],coverage=1,time=0,snowDepthM=0}=input
  requireValid(Array.isArray(light)&&light.length===3&&Array.from(light).every(v=>Number.isFinite(v)&&v>=0))
  validate({precipitation:family,rateMmH:rate,celsius:temperature,wind:[speed,0],snowDepthM})
  requireValid([seed,position,eye].every((v,i)=>Array.isArray(v)&&v.length===(i?3:4)&&Array.from(v).every(Number.isFinite)))
  requireValid([gain,twilight,coverage,...seed].every(x=>x>=0&&x<=1&&Number.isFinite(x))&&
    Number.isInteger(index)&&index>=0&&index<capacity&&Number.isFinite(roof)&&Number.isFinite(time)&&speed>=0&&
    typeof map==='boolean'&&['open','covered','inside','unknown'].includes(exposure))
  const f=field(family,rate,gain),weight=unit(f.M-index),u=seed[3]
  const wrapped=position.map((x,i)=>x-eye[i]-(i===1?23:43)*Math.floor((x-eye[i]+(i===1?8:21.5))/(i===1?23:43)))
  const d=Math.hypot(...wrapped),y=wrapped[1]
  const W=smooth((temperature+4)/3),B=smooth((speed-5)/5),wet=(1-B)*W,dry=(1-B)*(1-W)
  const radius=(dry*(5+7*u)+wet*(12+14*u)+B*(3+4*u)+.48*d)/1000
  const drift=.415*speed,vx=drift+.7866*Math.cos(1.38*time+100*u),vy=-.64-1.03*u
  const stretch=Math.min(1.5*radius,.003*Math.hypot(vx,vy))
  const near=smooth((d-.8)/1.2),far=1-smooth((d-14)/7),flight=1-smooth((eye[1]-112)/48)
  const vertical=smooth((y+8)/1.5)*smooth((15-y)/1.5)
  const exposed=map&&y+eye[1]>=roof+.05&&(exposure==='open'||exposure==='unknown')
  const alpha=exposed?coverage*weight*f.A*(.42+.42*u)*near*far*vertical*flight:0
  const colour=[.834,.914,.977].map((v,i)=>v*(1-twilight)+twilight*([.045,.062,.09][i]+.8*(light[i]/(1+light[i]))))
  return {...f,wrapped,weight,dry,wet,fine:B,radius,stretch,near,far,flight,vertical,exposed,alpha,colour,drift}
}
