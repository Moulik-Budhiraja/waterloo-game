import type {Controller} from './index.ts'
import {validRail} from './rail.ts'
import {bauer,caroline} from './layout.ts'
import {movements,installed} from './plan.ts'
import {validateLeft} from './turns.ts'
import type {Phase} from './fixed.ts'

type State=ReturnType<Controller['save']>
export type Save={version:1,cursor:number,transaction:number,sites:State[]}
const integer=Number.isSafeInteger
function actor(key:string){
 const row=JSON.parse(key)
 return Array.isArray(row)&&row.length===6&&row.slice(0,2).every(v=>typeof v==='string'&&!!v)&&
  ['walk','drive','ride'].includes(row[2])&&[1,-1].includes(row[3])&&row.slice(4).every(integer)
}
function valid(p:Phase,id:string){
 const crossing=id===caroline?11:id===bauer?12:null
 if(crossing===null?p.rail!==undefined:!p.rail||!validRail(p.rail,crossing))return false
 validateLeft(p.lefts)
 return ['fixed','semi','full'].includes(p.mode)&&[0,1].includes(p.group)&&
  [null,'dark','flash','recovering'].includes(p.failure)&&
  [p.instant,p.start,p.greenStart,p.walkStart,p.lead,p.gap,p.floor,p.extension,p.bands].every(integer)&&
  p.start<=p.instant&&p.lead>=0&&[4000,4200,4600].includes(p.change)&&
  (p.end===null||integer(p.end)&&p.end>=p.start&&p.end<=p.instant)&&
  (p.restart===null||integer(p.restart)&&p.restart>=p.instant)&&
  [p.held,p.recall,p.peak,p.pending,p.lag].every(b=>typeof b==='boolean')&&
  p.serving.every(id=>movements.has(id)&&integer(p.walkTimes[id]))&&
  p.arrows.every(id=>p.lefts.some(r=>r.id===id))&&Array.isArray(p.done)&&
  Object.entries(p.calls).every(([key,id])=>actor(key)&&movements.has(id)&&integer(p.ages[key]))&&Object.values(p.ages).every(integer)&&
  Object.entries(p.presence).every(([key,a])=>actor(key)&&movements.has(a.movement)&&integer(a.since))&&
  Object.values(p.versions).every(integer)&&Object.values(p.failed).every(b=>typeof b==='boolean')
}
export function accepts(value:unknown){
 try{
  const s=value as Save
  return s.version===1&&integer(s.cursor)&&integer(s.transaction)&&s.transaction>=0&&Array.isArray(s.sites)&&(s.sites.length===2||s.sites.length===installed.length)&&
   s.sites.every((r,i)=>r.site===installed[i]&&integer(r.revision)&&r.revision>=2&&integer(r.tick)&&r.tick>=0&&
    Number.isFinite(r.residual)&&Math.abs(r.residual)<=.5&&Number.isFinite(r.compensation)&&integer(r.failureAt)&&
    valid(r.phase,r.site)&&(!r.projection||integer(r.projection.instant)&&valid(r.projection.phase,r.site))&&
    r.held.every(([key,id])=>actor(key)&&movements.has(id))&&r.blocked.every(id=>movements.has(id))&&
    r.waiting.every(([key,a])=>actor(key)&&movements.has(a.stage)&&typeof a.latched==='boolean')&&
    r.devices.every(([id,v])=>typeof id==='string'&&integer(v.since)&&typeof v.ready==='boolean')&&
    Array.isArray(r.channels)&&Array.isArray(r.turns))
 }catch{return false}
}
