import {check,freeze,integer,valid,type Definition,type Place} from '../inventory-and-ownership/graph.ts'
import {folded,portion,recipes,type Recipe,type XYZ} from './catalogue.ts'

export type Exposure={until:number,celsius?:number,service?:boolean,recall?:boolean}
export type Motion={id:string,city:string,room:string,level:number,xyz:XYZ,q:number[],velocity:XYZ,remaining:number}
export type Food={
 id:string,key:string,revision:number,batch:string,source:string,inferred:boolean,receipt:number,
 count:number,left:number,net:number,tare:number,size:XYZ,opened:boolean,lines:number,
 cursor:number,age:number,gaps:boolean,deadline?:number,recalled:boolean,
 profile:string,quality:string,recipient?:number,from?:string,successor?:string,
 outcome?:'consumed'|'spent'|'spilled'|'dirty'|'shell'|'discarded'|'ingredient'|'retired',
 loss?:number,stolen?:string[],ingredients?:string[],landing?:Place,flight?:Motion
}
export type Dose={key:string,unit:string,index:number,actor:string,instant:number,numerator:1,denominator:number,
 profile:string,freshness:string,quality:string,grams:number,ml:number|null,caffeineMg:number|null,abv:number|null}
export type RecordChange={version:1,unit:Food,dose?:Dose,command?:{producer:string,serial:number,terms:string,evidence:string}}
export type Snapshot={flight?:Motion,highWater?:[string,number][],units:Food[],doses:Dose[],timers:[string,number][],through:number}

export const recipe=(key:string)=>recipes.find(r=>r.key===key)!
export const loadOf=(u:Food)=>portion(u.net,u.count,u.left,u.tare)
export function create(id:string,r:Recipe,now:number,source:string,receipt:number,count=r.count):Food{
 integer(now);integer(receipt);check(valid(source)&&valid(id))
 portion(r.net,count,count,r.tare)
 return {id,key:r.key,revision:r.revision,batch:id,source,inferred:false,receipt,
  count,left:count,net:r.net,tare:r.tare,size:r.size,opened:false,lines:0,
  cursor:now,age:0,gaps:false,recalled:false,profile:r.effect,quality:'standard'}
}
export function rate(celsius:number){
 check(Number.isFinite(celsius),'temperature')
 return celsius<=-18?0:celsius<=4?1:celsius<=30?4:8
}
function limit(u:Food){
 const r=recipe(u.key)
 return ((u.opened?r.opened:r.minutes)??Infinity)*240000
}
// Intervals describe the reading at the start of every elapsed millisecond.
// Clamp before multiplying so even a maximal clock correction stays exact.
export function advance(u:Food,intervals:Exposure[]){
 const out={...u}
 for(const i of intervals){
  const dt=Math.max(0,integer(i.until)-out.cursor)
  const factor=i.service?4:rate(i.celsius??21),max=limit(out)
  if(dt&&out.left){
   if(i.celsius===undefined&&!i.service)out.gaps=true
   if(max!==Infinity)out.age=Math.min(max,out.age+Math.min(dt,max)*factor)
   out.cursor=i.until
  }
  if(i.recall)out.recalled=true
 }
 return out
}
export function condition(u:Food){
 if(u.recalled)return 'recalled'
 if(u.outcome)return u.outcome
 if(u.cursor>=(u.deadline??Infinity)||u.age>=limit(u))return 'spent'
 return 4*u.age>=3*limit(u)?'fading':'fresh'
}
export function eligible(u:Food){
 return !!u.left&&['fresh','fading'].includes(condition(u))
}
export function edible(u:Food){
 return !recipe(u.key).raw&&eligible(u)
}
export function consume(u:Food,actor:string){
 check(edible(u),'unusable')
 const r=recipe(u.key),index=u.count-u.left+1
 const next:Food={...u,opened:true,left:u.left-1}
 const dose:Dose={key:JSON.stringify([u.id,index]),unit:u.id,index,instant:u.cursor,actor,
  numerator:1,denominator:u.count,profile:u.profile,freshness:condition(u),quality:u.quality,
  grams:loadOf(u).remaining-loadOf(next).remaining,ml:r.drink?r.net:null,abv:r.abv,caffeineMg:r.caffeineMg}
 return {next,dose}
}

const prefix='food/1/'
export const encode=(change:RecordChange)=>prefix+JSON.stringify(change)
export function decode(value?:string):RecordChange|undefined{
 if(!value?.startsWith(prefix))return
 const data=JSON.parse(value.slice(prefix.length)) as RecordChange
 check(data.version===1&&validUnit(data.unit)&&(!data.dose||validDose(data.dose,data.unit)),'invalid serving')
 return data
}
export function definition(change:RecordChange,kind:string,use?:string,refill=false):Definition{
 const u=change.unit,r=recipe(u.key)
 return {kind,mass:loadOf(u).gross,size:!u.left&&r.fold?folded:r.size,hands:r.hands as 1|2,
  condition:encode(change),...(u.left?{portions:u.left,...(use?{use}:{}),refill}:{})}
}
function validFlight(f:Motion){
 return valid(f.id)&&valid(f.city)&&valid(f.room)&&Number.isSafeInteger(f.level)&&
  f.remaining>=0&&f.remaining<=3.001&&f.xyz.length===3&&f.velocity.length===3&&f.q.length===4&&
  [...f.xyz,...f.velocity,...f.q].every(Number.isFinite)&&Math.abs(Math.hypot(...f.q)-1)<1e-6
}
function validUnit(u:Food){
 const r=recipe(u.key)
 return (!u.flight||validFlight(u.flight)&&u.flight.id===u.id)&&r&&r.revision===u.revision&&r.net===u.net&&r.tare===u.tare&&r.effect===u.profile&&
  [u.id,u.source,u.batch,u.quality].every(valid)&&JSON.stringify(r.size)===JSON.stringify(u.size)&&
  [u.opened,u.gaps,u.recalled,u.inferred].every(v=>typeof v==='boolean')&&
  [u.cursor,u.receipt,u.age,u.lines,u.recipient??0,u.deadline??0].every(n=>Number.isSafeInteger(n)&&n>=0)&&
  u.lines<=10&&u.age<=limit(u)&&loadOf(u).gross>=u.tare&&
  (!u.outcome||['consumed','spent','spilled','dirty','shell','discarded','ingredient','retired'].includes(u.outcome))&&
  (!!u.left||!!u.outcome)
}
function validDose(d:Dose,u:Food){
 return d.unit===u.id&&d.profile===u.profile&&d.key===JSON.stringify([u.id,d.index])&&d.numerator===1&&
  d.denominator===u.count&&integer(d.index,1)<=u.count-u.left&&integer(d.instant)<=u.cursor&&valid(d.actor)&&
  d.grams===portion(u.net,u.count,u.count-d.index+1).remaining-portion(u.net,u.count,u.count-d.index).remaining
}
export function accepts(data:unknown){
 try{
  const {units,doses,timers,through,flight,highWater}=data as Snapshot
  const ids=new Map(units.map(u=>[u.id,u]))
  return (highWater??[]).every(([id,t])=>!!ids.get(id)?.left&&integer(t)>=ids.get(id)!.cursor)&&(!flight||validFlight(flight)&&!!ids.get(flight.id)?.flight)&&integer(through)>=0&&ids.size===units.length&&units.every(validUnit)&&
   new Set(doses.map(d=>d.key)).size===doses.length&&doses.every(d=>validDose(d,ids.get(d.unit)!))&&
   new Set(timers.map(t=>t[0])).size===timers.length&&timers.every(([id,t])=>ids.get(id)?.recipient!==undefined&&
    Number.isFinite(t)&&t>=0&&t<=6.75)
 }catch{return false}
}
export const snapshot=(u:Food)=>freeze({...u,...loadOf(u),condition:condition(u),edible:edible(u),qualityAllowsSale:eligible(u)})
