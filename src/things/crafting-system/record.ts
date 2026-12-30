import {validate} from '../feature-modules/storage.ts'
import {check,integer,key,valid} from '../inventory-and-ownership/graph.ts'
import type {Request} from '../inventory-and-ownership/rights.ts'
import {award,disciplines,setup,tolerance,type Discipline} from './rules.ts'

type Unit={slot:string,id:string,revision:number}
export type Plan={actor:string,station:string,product:string,route:string,beneficiary:string,units:Unit[],versions:[number,number],terms:string,
  // A one-use permission to try something not yet learned.
  experiment?:string}
type Base={job:string,actor:string,start:number}
type Attempt=Base&{discipline:Discipline,ordinal:number,station:string,product:string,route:string,quality:number}
// Carried in the cause of the inventory batch, so the committed batch alone
// proves what the attempt used, lost, made and taught.
export type Evidence=Attempt&{
  phase:'terminal',outcome:'made'|'failed',before:number,points:number,grade:string,
  used:string[],waste:number,item?:string,lost?:string,operation?:string,
  // Parts still whole inside the result, and theft cases that came with the stock.
  kept?:string[],claims?:string[],drawing?:string
}
// Everything a machine needs to finish by itself after the worker leaves.
export type Deposit=Attempt&{phase:'setup',plan:Plan,tools:string[],run:number,failure:number,store:{unit:string,slot:string},compartment?:string}
export type Release=Base&{phase:'cancel',reason:string}
export type Cause=Evidence|Deposit|Release
export type Machine={id:string,deposit:Deposit,elapsed:number,phase:'setup'|'running'|'clearance',made?:boolean,paused?:string}
export type Practice={actor:string,discipline:Discipline,points:number,next:number}
export type Data={seed:number,applied:number,starts:Record<string,number>,practice:Practice[],results:(Evidence&{serial:number})[],intents:Request[],machines:Machine[]}
export const producer='crafting-system',kept=256

export const fresh=(seed:number):Data=>({seed,applied:0,starts:{},practice:[],results:[],intents:[],machines:[]})
// Records written before machines existed have no list of them.
export const restore=(saved:Omit<Data,'machines'>&{machines?:Machine[]}):Data=>({...structuredClone(saved),machines:structuredClone(saved.machines??[])})
export function progress(data:Data,actor:string,discipline:Discipline):Practice{
  return data.practice.find(p=>p.actor===actor&&p.discipline===discipline)??{actor,discipline,points:0,next:1}
}
const texts=(list:unknown)=>Array.isArray(list)&&list.length>0&&list.every(valid)
function checkCause(e:Cause){
  check(valid(e.job)&&valid(e.actor)&&e.job===key(e.actor,integer(e.start,1)))
  if(e.phase==='cancel'){check(valid(e.reason));return}
  check([e.station,e.product,e.route].every(valid)&&disciplines.includes(e.discipline)&&integer(e.quality)<=100)
  integer(e.ordinal,1)
  if(e.phase==='setup'){
    const {plan:p,store}=e
    check(p.actor===e.actor&&p.station===e.station&&p.product===e.product&&p.route===e.route&&valid(p.beneficiary)&&valid(p.terms))
    check(texts(e.tools)&&texts(p.units.map(u=>u.id))&&texts(p.units.map(u=>u.slot))&&p.versions.length===2)
    for(const n of [...p.units.map(u=>u.revision),...p.versions])integer(n)
    check(integer(e.run,1)<=86400&&integer(e.failure)<=100&&valid(store.unit)&&valid(store.slot)&&(e.compartment===undefined||valid(e.compartment)))
    return
  }
  check(e.drawing===undefined||valid(e.drawing))
  check(e.phase==='terminal'&&valid(e.grade));integer(e.before);integer(e.waste)
  check(e.before<=100&&e.points===award(e.before,e.outcome==='made')&&texts(e.used))
  check((e.kept===undefined||texts(e.kept))&&(e.claims===undefined||texts(e.claims)))
  check(e.outcome==='made'?valid(e.item!):e.outcome==='failed'&&valid(e.lost!))
}
export function evidence(q:Request):Cause{
  check(q.producer===producer)
  integer(q.serial,1)
  const e=JSON.parse(q.changes[0].cause!) as Cause
  checkCause(e)
  return e
}
// Returns false for a batch already counted. Throws when it does not follow this record.
export function apply(data:Data,e:Cause,serial:number){
  if(serial<=data.applied)return false
  const running=data.machines.find(m=>m.id===e.job)
  if(e.phase==='cancel')check(running,'mismatch')
  else{
    const row=progress(data,e.actor,e.discipline)
    check(row.next===e.ordinal&&(e.phase==='setup'?!running:row.points===e.before),'mismatch')
    if(!running){
      check(e.start>(data.starts[e.actor]??0),'mismatch')
      data.starts={...data.starts,[e.actor]:e.start}
    }
    if(e.phase==='terminal'){
      const next={...row,points:e.points,next:integer(row.next+1)}
      data.practice=[...data.practice.filter(p=>p.actor!==e.actor||p.discipline!==e.discipline),next]
      data.results=[...data.results,{...e,serial}].slice(-kept)
    }
  }
  data.machines=e.phase==='setup'?[...data.machines,{id:e.job,deposit:e,elapsed:setup.contact,phase:'setup'}]:data.machines.filter(m=>m!==running)
  data.applied=serial
  return true
}
export function accepts(input:unknown):input is Data{
  try{
    validate(input)
    const d=input as Data
    check(d&&/^applied,intents,(machines,)?practice,results,seed,starts$/.test(Object.keys(d).sort().join()))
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
      checkCause(r);check(r.phase==='terminal'&&integer(r.serial,1)>last&&r.serial<=d.applied&&r.start<=d.starts[r.actor]);last=r.serial
    }
    // One machine per actor and discipline, because each holds that actor's next attempt.
    const active=new Set<string>()
    for(const {id,deposit:e,elapsed,phase,made,paused} of d.machines??[]){
      checkCause(e);check(e.phase==='setup'&&id===e.job&&e.start<=d.starts[e.actor]&&!active.has(key(e.actor,e.discipline)))
      active.add(key(e.actor,e.discipline))
      check(progress(d,e.actor,e.discipline).next===e.ordinal&&Number.isFinite(elapsed)&&elapsed>=setup.contact-tolerance&&elapsed<=setup.end+e.run+tolerance)
      check(['setup','running','clearance'].includes(phase)&&(phase==='clearance')===(typeof made==='boolean')&&(paused===undefined||valid(paused)))
    }
    last=d.applied
    for(const q of d.intents){check(q.serial>last);last=q.serial;evidence(q)}
    return true
  }catch{return false}
}
