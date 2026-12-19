import type {Change,Residents,Edge} from '../resident-model/index.ts'

const M=Number.MAX_SAFE_INTEGER, week=10080
export const fields=['familiarity','liking','trust','interest','favours'] as const
type Field=typeof fields[number]
type Row=Edge & {anchor:number,last:number|null,credit:boolean,partner:boolean,revision:number}
type Data={cursor:number,through:number,rows:[string,Row][],facts:string[],encounters:string[]}
export type Outcome={kind:'opening'|'promise',actor:string,subject:string,minute:number,receipt:string,fact:string,encounter?:string}
const key=(a:string,b:string)=>JSON.stringify([a,b])
const valid=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
function check(ok:unknown):asserts ok{if(!ok)throw Error('Invalid relationship')}
export function add(field:Field,n:number,d:number){
  const low=field==='liking'||field==='trust'?-M:0
  check(fields.includes(field)&&Number.isSafeInteger(n)&&n>=low&&Number.isSafeInteger(d)&&(d>0?n<=M-d:n>=low-d))
  return n+d
}
function initial(anchor:number,e:Edge={met:false,familiarity:0,liking:0,trust:0,interest:0,favours:0}):Row{
  return {...e,anchor,last:null,credit:e.label==='friend'&&e.liking>=0&&e.trust>=0,partner:e.label==='partners',revision:0}
}
export function stage(e:Row){
  if(e.liking<=-4||e.trust<=-3)return 'rival'
  if(e.partner)return 'partner'
  if(e.familiarity>=5&&e.liking>=6&&e.trust>=4)return 'close friend'
  if(e.familiarity>=2&&e.liking>=3&&e.trust>=1||e.credit&&e.liking>=0&&e.trust>=0)return 'friend'
  return e.met&&e.familiarity>=1?'acquaintance':'stranger'
}
export function settle(e:Row,minute:number){
  check(natural(minute)&&minute>=e.anchor)
  const elapsed=minute-e.anchor,steps=(elapsed-elapsed%week)/week
  if(!steps)return e
  const out={...e,anchor:e.anchor+steps*week,credit:false}
  for(const f of fields)if(f!=='favours'){
    const n=Math.max(0,Math.abs(e[f])-steps)
    out[f]=n&&e[f]<0?-n:n
  }
  return out
}
export function accepts(raw:unknown):raw is Data{
  try{
    const d=raw as Data
    check(natural(d.cursor)&&natural(d.through)&&Array.isArray(d.rows))
    for(const list of [d.facts,d.encounters])check(Array.isArray(list)&&list.every(valid)&&new Set(list).size===list.length)
    const rows=new Map(d.rows)
    check(rows.size===d.rows.length&&d.rows.every(entry=>Array.isArray(entry)&&entry.length===2))
    for(const [k,e] of rows){
      const [a,b]=JSON.parse(k)
      check(valid(a)&&valid(b)&&a!==b&&key(a,b)===k&&natural(e.anchor)&&e.anchor<=d.cursor&&natural(e.revision))
      check(e.revision<=d.through&&(e.label===undefined||valid(e.label)))
      check(e.last===null||natural(e.last)&&e.last<=e.anchor)
      check([e.met,e.partner,e.credit].every(x=>typeof x==='boolean'))
      check(!e.credit||e.label==='friend'&&e.liking>=0&&e.trust>=0)
      check(!e.partner||e.label==='partners'&&rows.get(key(b,a))?.partner!==false)
      for(const f of fields)add(f,e[f],0)
    }
    return true
  }catch{return false}
}

export function relationships(r:Residents,saved?:Data,checkpoint=()=>{}){
  const source=r.socialSource(),events=source.events
  check(!saved||accepts(saved))
  // An owner checkpoint can lag the projection. Replay only confirmed inputs.
  if(saved?.through&&!events.some(e=>e.sequence===saved!.through))saved=undefined
  const base=new Map<string,Row>(),rows=new Map<string,Row>(structuredClone(saved?.rows??[]))
  const facts=new Set(saved?.facts),encounters=new Set(saved?.encounters)
  let through=saved?.through??0,disposed=false
  function seed(entries:Map<string,Edge>,minute:number){
    for(const [k,e] of entries)if(!base.has(k))base.set(k,initial(minute,e))
  }
  seed(new Map(source.ties),source.origin)
  const pair=(a:string,b:string)=>a!==b&&r.participant(a)&&r.participant(b)
  function current(k:string,t:number){return settle(rows.get(k)??base.get(k)??initial(t),t)}
  function read(a:string,b:string){
    if(!pair(a,b))return
    const e=current(key(a,b),r.minute())
    return Object.freeze({...e,stage:stage(e),tuple:Object.freeze(fields.map(f=>e[f]))})
  }
  function prepare(changes:Change[],minute:number,sequence:number,producer:string){
    check(!disposed&&sequence>through)
    const draft=new Map<string,Row>(),added=new Set<string>(),opened=new Set<string>()
    function change(a:string,b:string,delta:Partial<Record<Field,number>>,met?:boolean,direct=false){
      check(pair(a,b))
      const k=key(a,b),e={...draft.get(k)??current(k,minute)}
      for(const f of Object.keys(delta) as Field[])e[f]=add(f,e[f],delta[f]!)
      e.met=met??e.met
      if(direct){e.anchor=minute;e.last=minute;e.met=true}
      if(e.liking<0||e.trust<0)e.credit=false
      e.revision=sequence
      draft.set(k,e)
    }
    function opening(a:string,b:string,id:string){
      check(valid(id))
      const k=JSON.stringify([...([a,b].sort()),id])
      if(encounters.has(k)||opened.has(k))return
      opened.add(k)
      change(a,b,{familiarity:1},true,true)
      change(b,a,{familiarity:1},true,true)
    }
    for(const c of changes){
      if(c.kind==='relationship'){
        if((producer==='household'||producer==='city')&&c.delta.familiarity===1){
          opening(c.id,c.to,JSON.stringify([producer,sequence]))
        }else change(c.id,c.to,c.delta,c.met??true)
      }else if(c.kind==='commitment'&&c.key==='books'){
        const value=c.value as {phase:string,revision:number}
        if(value.phase==='agreed'){
          const k=JSON.stringify([producer,c.id,c.key,value.revision,'player'])
          if(!facts.has(k)&&!added.has(k)){added.add(k);change(c.id,'player',{liking:1})}
        }
      }else if(c.kind==='fact'){
        check(Array.isArray(c.value)&&c.value.length>0)
        for(const o of c.value as Outcome[]){
          check(o.minute===minute&&valid(o.fact)&&valid(o.receipt)&&pair(o.actor,o.subject))
          const k=key(producer,o.fact)
          check(!facts.has(k)&&!added.has(k))
          added.add(k)
          if(o.kind==='opening')opening(o.actor,o.subject,o.encounter!)
          else if(o.kind==='promise')change(o.subject,o.actor,{liking:1})
          else check(false)
        }
      }
    }
    return ()=>{
      for(const [k,v] of draft)rows.set(k,v)
      for(const k of added)facts.add(k)
      for(const k of opened)encounters.add(k)
      through=sequence
    }
  }
  for(const event of events){
    if(event.sequence<=through)continue
    if(event.social)prepare(event.social,event.minute,event.sequence,event.producer)()
    else{
      for(const [k,e] of Object.entries(source.legacy)){
        const [a,b]=JSON.parse(k)
        if(event.ids.includes(a)&&pair(a,b))rows.set(k,initial(event.minute,e))
      }
      through=event.sequence
    }
  }
  const provider={seed,prepare,edge(a:string,b:string){
    if(!pair(a,b))return
    const {anchor,last,credit,partner,revision,...edge}=current(key(a,b),r.minute())
    return edge
  }}
  const detach=r.attachRelationships(provider)
  const off=r.subscribe(undefined,e=>{if(e.sequence===through)checkpoint()})
  function apply(producer:string,serial:number,expected:Record<string,number>,outcomes:Outcome[]){
    if(disposed)return {status:'disposed'} as const
    if(!Array.isArray(outcomes)||!outcomes.length||outcomes.some(o=>!o||!pair(o.actor,o.subject)))return {status:'invalid'} as const
    const ids=[...new Set(outcomes.flatMap(o=>[o.actor,o.subject]))].filter(id=>id!=='player')
    return r.commit(producer,serial,expected,ids.map((id,i)=>({id,kind:'fact',provider:producer,version:1,
      key:i?'relationships/participant':'relationships/outcomes',value:i?serial:outcomes})),outcomes[0].actor)
  }
  function obligations(from:string,to:string,after:number|null,limit:number){
    check((after===null||natural(after))&&Number.isInteger(limit)&&limit>=1&&limit<=100)
    const e=read(from,to)
    if(!e)return []
    const start=after??0
    return Array.from({length:Math.min(limit,Math.max(0,e.favours-start))},(_,i)=>({
      key:JSON.stringify([from,to,'import',start+i+1]),ordinal:start+i+1
    }))
  }
  function snapshot(){return [...new Map([...base,...rows]).keys()].sort().map(k=>{
    const [from,to]=JSON.parse(k)
    return {from,to,...read(from,to)}
  })}
  function contacts(from:string,filter:{stage?:string,met?:boolean,living?:boolean,outstanding?:boolean}={}){
    return snapshot().filter(e=>e.from===from&&e.stage&&(!filter.stage||filter.stage===e.stage)&&
      (filter.met===undefined||filter.met===e.met)&&(filter.outstanding===undefined||filter.outstanding===!!e.favours)&&
      (filter.living===undefined||filter.living===(r.get(e.to)?.death===undefined)))
  }
  return {read,contacts,obligations,apply,snapshot,
    save:():Data=>structuredClone({cursor:r.minute(),through,rows:[...rows],facts:[...facts],encounters:[...encounters]}),
    acknowledge:(n:number)=>r.acknowledge(provider,n),
    stop(){if(!disposed){disposed=true;off();detach()}}}
}
export type Relationships=ReturnType<typeof relationships>
