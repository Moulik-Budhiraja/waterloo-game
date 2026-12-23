import {validate} from '../feature-modules/storage.ts'
import {check,integer,key,valid} from '../inventory-and-ownership/graph.ts'
import type {Request} from '../inventory-and-ownership/rights.ts'
import {award,disciplines,type Discipline} from './rules.ts'

// Carried in the cause of the inventory batch, so the committed batch alone
// proves what the attempt used, lost, made and taught.
export type Evidence={
  phase:'terminal',job:string,actor:string,start:number,discipline:Discipline,ordinal:number,outcome:'made'|'failed',
  before:number,points:number,station:string,product:string,route:string,quality:number,grade:string,
  used:string[],waste:number,item?:string,lost?:string,operation?:string
}
export type Practice={actor:string,discipline:Discipline,points:number,next:number}
export type Data={seed:number,applied:number,starts:Record<string,number>,practice:Practice[],results:(Evidence&{serial:number})[],intents:Request[]}
export const producer='crafting-system',kept=256

export const fresh=(seed:number):Data=>({seed,applied:0,starts:{},practice:[],results:[],intents:[]})
export function progress(data:Data,actor:string,discipline:Discipline):Practice{
  return data.practice.find(p=>p.actor===actor&&p.discipline===discipline)??{actor,discipline,points:0,next:1}
}
function checkEvidence(e:Evidence){
  check(e.phase==='terminal'&&[e.job,e.actor,e.station,e.product,e.route,e.grade].every(valid)&&disciplines.includes(e.discipline))
  integer(e.start,1);integer(e.ordinal,1);integer(e.before);integer(e.waste);integer(e.quality)
  check(e.before<=100&&e.quality<=100&&e.job===key(e.actor,e.start)&&e.points===award(e.before,e.outcome==='made'))
  check(Array.isArray(e.used)&&e.used.length&&e.used.every(valid))
  check(e.outcome==='made'?valid(e.item!):e.outcome==='failed'&&valid(e.lost!))
}
export function evidence(q:Request):Evidence{
  check(q.producer===producer)
  integer(q.serial,1)
  const e=JSON.parse(q.changes[0].cause!) as Evidence
  checkEvidence(e)
  return e
}
// Returns false for an attempt already counted. Throws when it does not follow this record.
export function apply(data:Data,e:Evidence,serial:number){
  if(serial<=data.applied)return false
  const row=progress(data,e.actor,e.discipline)
  check(row.next===e.ordinal&&row.points===e.before&&e.start>(data.starts[e.actor]??0),'mismatch')
  const next={...row,points:e.points,next:integer(row.next+1)}
  data.practice=[...data.practice.filter(p=>p.actor!==e.actor||p.discipline!==e.discipline),next]
  data.starts={...data.starts,[e.actor]:e.start}
  data.applied=serial
  data.results=[...data.results,{...e,serial}].slice(-kept)
  return true
}
export function accepts(input:unknown):input is Data{
  try{
    validate(input)
    const d=input as Data
    check(d&&Object.keys(d).sort().join()==='applied,intents,practice,results,seed,starts')
    check(integer(d.seed)<2**32);integer(d.applied)
    for(const [actor,n] of Object.entries(d.starts)){check(valid(actor));integer(n,1)}
    const seen=new Set<string>()
    for(const p of d.practice){
      check(valid(p.actor)&&disciplines.includes(p.discipline)&&integer(p.points)<=100&&!seen.has(key(p.actor,p.discipline)))
      integer(p.next,1);seen.add(key(p.actor,p.discipline))
    }
    let last=0
    check(d.results.length<=kept)
    for(const r of d.results){
      checkEvidence(r);check(integer(r.serial,1)>last&&r.serial<=d.applied&&r.start<=d.starts[r.actor]);last=r.serial
    }
    last=d.applied
    for(const q of d.intents){check(q.serial>last);last=q.serial;evidence(q)}
    return true
  }catch{return false}
}
