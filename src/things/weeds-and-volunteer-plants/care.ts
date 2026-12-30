import {day,integer} from '../game-clock/calendar.ts'
import {distSq,inRing,type Ring} from '../../geo.ts'
import type {Root} from './sites.ts'

export type Receipt={id:string,owner:string,instant:number,level:string,kind:'cut'|'pull'|'spray',targets:string[],heightM?:number}
type Saved={seed:number,receipts:(Receipt & {starts:number[]})[]}
type Contact={work:Receipt,start:number}
const clean=(v:string)=>typeof v==='string'&&!!v.trim()
const order=(a:Receipt,b:Receipt)=>a.instant-b.instant||(a.id<b.id?-1:a.id>b.id?1:0)
function validate(r:Receipt){
 integer(r.instant)
 if(!clean(r.id)||!clean(r.owner)||r.level!=='ground'||!['pull','spray','cut'].includes(r.kind)||
  !Array.isArray(r.targets)||!r.targets.length||!r.targets.every((v,i)=>clean(v)&&(!i||v>r.targets[i-1]))||
  (r.kind==='cut'?!Number.isFinite(r.heightM)||r.heightM!<0:r.heightM!==undefined))throw Error('Invalid care receipt')
 return {id:r.id,owner:r.owner,instant:r.instant,level:r.level,kind:r.kind,targets:[...r.targets],
  ...r.kind==='cut'?{heightM:r.heightM}:{}}
}
export function reached(rows:Root[],outer:Ring,holes:Ring[]=[]){
 return rows.filter(({x,z,reason})=>{
  const inside=(p:Ring)=>inRing(x,z,p)||p.some((a,i)=>distSq(x,z,a,p[(i+1)%p.length])<=1e-18)
  return reason==='occupied'&&inside(outer)&&!holes.some(inside)
 }).map(r=>r.id).sort()
}
function project(contacts:Contact[]|undefined,instant:number){
 let recovery=1,brown=0,ceiling=Infinity,collapse=false
 for(const {work,start} of contacts??[]){
  const age=(instant-work.instant)/day
  if(age<0)break
  if(work.kind==='cut'){
   if(age<7)ceiling=Math.min(ceiling,work.heightM!)
  }else if(work.kind==='spray'&&age<2){
   collapse=true;brown=Math.max(brown,age/2)
   recovery=Math.min(recovery,start*(1-age/2))
  }else recovery=Math.min(recovery,Math.max(0,(age-(work.kind==='pull'?14:28))/7))
 }
 return {recovery,brown,ceiling,collapse}
}
const target=(owner:string,id:string)=>JSON.stringify([owner,id])
function index(receipts:Receipt[]){
 const byRoot=new Map<string,Contact[]>()
 const rows=receipts.sort(order).map(work=>{
  const starts=work.targets.map(id=>{
   const key=target(work.owner,id),list=byRoot.get(key)??[],start=project(list,work.instant).recovery
   list.push({work,start});byRoot.set(key,list)
   return start
  })
  return {...work,starts}
 })
 return {rows,byRoot}
}
export function accepts(value:unknown):value is Saved{
 try{
  const {seed,receipts}=value as Saved
  if(seed!==17||!Array.isArray(receipts)||new Set(receipts.map(r=>r.id)).size!==receipts.length)return false
  const {rows}=index(receipts.map(validate))
  return rows.every((r,i)=>r.id===receipts[i].id&&JSON.stringify(r.starts)===JSON.stringify(receipts[i].starts))
 }catch{return false}
}
export function journal(saved?:unknown){
 if(saved!==undefined&&!accepts(saved))throw Error('Invalid care snapshot')
 let log=index((saved as Saved|undefined)?.receipts.map(validate)??[])
 return {
  save:():Saved=>structuredClone({seed:17,receipts:log.rows}),
  at:(owner:string,id:string,time:number)=>project(log.byRoot.size?log.byRoot.get(target(owner,id)):undefined,time),
  apply(input:Receipt,now:number,roots:Root[]){
   const work=validate(input),existing=log.rows.find(r=>r.id===work.id)
   if(existing){
    if(JSON.stringify(validate(existing))!==JSON.stringify(work))throw Error('Conflicting receipt')
    return false
   }
   if(work.instant>now)throw Error('Future receipt')
   const eligible=new Set(roots.filter(r=>r.reason==='occupied'&&r.owner===work.owner).map(r=>r.id))
   if(work.targets.some(id=>!eligible.has(id)))throw Error('Unresolved target')
   log=index([...log.rows.map(validate),work])
   return true
  }
 }
}
export type Care=ReturnType<typeof journal>
