import type {Species} from './species.ts'
import type {Layer,Perception,Pose,Sound,Vec} from '../perception/index.ts'
import {range} from '../perception/senses.ts'
export * from './species.ts'

const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x))
export const speedFactor=(v:number)=>clamp(.6+.3*v,.6,2.4)
export const nerves=(z:number)=>clamp(1+.4*z,.3,2)
export function normal(seed:number){
 function next(){
  seed=(seed+0x6d2b79f5)|0
  let t=Math.imul(seed^seed>>>15,1|seed)
  t^=t+Math.imul(t^t>>>7,61|t)
  return ((t^t>>>14)>>>0)/4294967296
 }
 return Math.sqrt(-2*Math.log(1-next()))*Math.cos(Math.PI*2*next())
}
const factors:Record<string,number>={child:1.2,leashedDog:1.5,looseDog:2,dog:2,cat:1.5,coyote:2.5,fox:2.5,deer:.5,largeHerbivore:.5}
export type Approach={kind:string,speed:number,onPath?:boolean,gaze?:number,pathDistance?:number,miss?:number,wariness?:number,memory?:number}
export function flight(r:Species,p:Approach){
 const {kind,speed,miss=0}=p
 const vehicle=['car','bus','train','bicycle','cyclist','vehicle'].includes(kind)
 if(r.harmless.includes(kind)||vehicle&&(speed<=0||miss>10))return {F:0,A:0}
 const path=p.onPath&&['player','adult','person','child','resident'].includes(kind)?.45:1
 const gaze=Math.abs(p.gaze??0)>20?.45:1
 const place=1+.77*clamp(((p.pathDistance??0)-10)/40,0,1)
 const factor=Object.hasOwn(r.factors,kind)?r.factors[kind]:Object.hasOwn(factors,kind)?factors[kind]:1
 const base=vehicle?speed*(miss<=3?r.direct:r.passing):r.base*speedFactor(speed)*path*gaze*place*factor
 const F=clamp(base*clamp(p.wariness??1,.3,2)*clamp(p.memory??1,.6,1.6),.5,40)
 return {F,A:Math.min(40,1.284*F)}
}
export function reach(S:number,w:number,c:number,wet=false){
 const k=clamp(w,0,1)
 return S*(.4*(1-k)+k*Math.max(0,c)**2)*6/Math.max(w,6)*(wet?.5:1)
}
type Scent='person'|'dog'|'predator'|'prey'|'food'|'carrion'
export type Presence=Vec & Approach & {id:string,scent?:Scent,R?:number,level?:number,height?:number}
export type Air={wind:readonly number[],wet:boolean}
export function smell(r:Species,o:Vec,p:Presence,air:Air){
 const [u,v]=air.wind,w=Math.hypot(u,v),x=o.x-p.x,z=o.z-p.z,d=Math.hypot(x,z)
 const c=w&&d?(u*x+v*z)/(w*d):1
 if(!p.scent||!r.smell||d>reach(r.smell,w,c,air.wet)+1e-9)return
 const sector=Math.floor(Math.atan2(w?-u:-x,w?v:z)*4/Math.PI+8.5)%8
 return Object.freeze({class:p.scent,sector})
}
export const footsteps=(v:number)=>v<=0?0:v<.8?2:v<3?6:12
export function hearing(r:Species,s:Sound){return {...s,R:Math.min(512,range(s)*r.hearing)}}
export function sense(service:Pick<Perception,'probe'>,r:Species,o:Pose,p:Presence,air:Air){
 const d=Math.hypot(o.x-p.x,o.z-p.z),base={world:o.world,revision:o.revision??0}
 // Use perception's standing torso unless the provider specifies its own body sample.
 const target={x:p.x,y:p.y+(p.height??1.38),z:p.z}
 const rays:{layers:Layer[]}[]=[]
 // Keep the optical ray even for blind or sleeping animals: solids stop touch and scent.
 const seen=!!service.probe({...o,max:40},{...base,points:[{...target,role:'torso'}]},undefined,rays).visible
 const layers=rays[0]?.layers
 const closed=!layers||layers.some(l=>!['open','leaves','person'].includes(l.kind))
 const glass=layers?.some(l=>['clear','tinted'].includes(l.kind))
 const R=p.R??footsteps(p.speed)
 const heard=R>0?service.probe({...o,max:512},{...base,points:[],sound:hearing(r,{...target,kind:'step',R})}).heard:undefined
 const sameFloor=(o.level??0)===(p.level??0)&&!layers?.some(l=>l.kind==='floor')
 const touched=sameFloor&&!closed&&d<=.5&&Math.abs(o.y-p.y)<=.5
 const scent=closed?undefined:smell(r,o,p,air)
 return Object.freeze({seen,heard,touched,scent,canFlee:sameFloor&&(!glass||p.speed>2.2)})
}
export const acts=['disabled','claimed','stand','flight','alert','follow','hunt','routine'] as const
type Act=typeof acts[number]
export function decide(input:Partial<Record<Act,boolean>>&{hit?:boolean,sound?:number}){
 const R=input.sound??0
 const act=acts.find(a=>{
  if(a==='claimed'&&input.hit||a==='stand'&&R>=256)return false
  return input[a]||a==='flight'&&R>=32||a==='alert'&&R>0
 })??'routine'
 return Object.freeze({act,distanceScale:act==='flight'&&R>=32?.5:1})
}
export type Threat={id:string,F:number,d:number,x:number,z:number}
export function pressure(threats:Threat[],current?:string){
 let best:Threat|undefined,held:Threat|undefined,x=0,z=0
 const weight=(t:Threat)=>t.F/Math.max(.001,t.d)
 for(const t of threats){
  if(t.F<=0)continue
  if(!best||weight(t)>weight(best))best=t
  if(t.id===current)held=t
  if(t.d){x-=weight(t)*t.x/t.d;z-=weight(t)*t.z/t.d}
 }
 if(best&&held&&weight(best)<1.2*weight(held))best=held
 return Object.freeze({id:best?.id,x,z})
}
