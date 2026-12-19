import {directory,digits,format,listings,manifest,normalize,generated,type Source} from './directory.ts'
import type {Residents} from '../resident-model/index.ts'

export type Decision='give'|'accept'|'refuse'|'withdraw'
export type Command={producer:string,serial:number,event:string,instant:number,expected:number,from:string,to:string,
  kind:'trade'|'offer'|'callback'|'remove'|'block'|'unblock',left:Decision,right:Decision,origin:'meeting'|'books'|'job'|'identified'}
export type Receipt=Readonly<Command>
type Branch={key:string,name:string,aliases?:string[],state:'open'|'closed'|'retired'|'absent'}
type Registration={source:string,revision:number,rows:Branch[]}
type Data={sources?:Source[],branches?:Registration[],manifest:typeof manifest,extra:string[],events:Command[]}
const pair=(a:string,b:string)=>JSON.stringify([a,b])
const keyOf=(c:Command)=>JSON.stringify(c,Object.keys(c).sort())
const valid=(v:string)=>typeof v==='string'&&!!v.trim()
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
const owner=(c:Command)=>c.origin==='books'||c.origin==='job'
const accepted=(c:Command)=>c.left==='give'&&c.right==='accept'
export const willing=(trust:number,familiarity:number,commitment=false)=>trust>0||trust===0&&(commitment||familiarity>=2)
function shape(c:Command){
  return c&&Object.keys(c).length===11&&[c.producer,c.event,c.from,c.to].every(valid)&&c.from!==c.to&&
    natural(c.instant)&&natural(c.expected)&&natural(c.serial)&&c.serial>0&&
    ['trade','offer','callback','remove','block','unblock'].includes(c.kind)&&
    ['give','refuse','withdraw'].includes(c.left)&&['accept','refuse','withdraw'].includes(c.right)&&
    ['meeting','books','job','identified'].includes(c.origin)&&(c.kind==='callback')===(c.origin==='identified')&&
    (!owner(c)||c.kind==='trade'&&c.to==='player'&&(c.origin!=='books'||c.from==='p0003'))
}
export function accepts(raw:unknown):raw is Data{
  try{
    const d=raw as Data
    if(Object.keys(d).some(k=>!['sources','branches','events','manifest','extra'].includes(k))||d.manifest.revision!==1||d.manifest.start!==0||d.manifest.count!==manifest.count||
      !Array.isArray(d.extra)||!Array.isArray(d.events))return false
    const {dir,shops}=restore(d)
    const reserved=new Set<string>(),retired=new Set<string>()
    if(d.branches){
      const revisions=new Map<string,number>()
      for(const b of d.branches){
        if(!validBatch(b)||(revisions.get(b.source)??0)+1!==b.revision||b.rows.some(row=>!dir.slots.has(row.key)))return false
        for(const row of b.rows){
          if(retired.has(row.key))return false
          if(row.state==='retired')retired.add(row.key)
          reserved.add(row.key)
          for(const alias of row.aliases??[])if(dir.slots.has(alias))return false
        }
        revisions.set(b.source,b.revision)
      }
    }
    const seen=new Set<string>(),marks=new Map<string,number>()
    return d.events.every((c,i)=>{
      if(!shape(c)||seen.has(c.event)||c.expected!==i||c.serial!==(marks.get(c.producer)??0)+1||
        ![c.from,c.to].every(k=>dir.slots.has(k)&&!listings.has(k)&&!reserved.has(k)&&!shops.has(k)))return false
      seen.add(c.event);marks.set(c.producer,c.serial)
      return true
    })
  }catch{return false}
}
function restore(d:Data){
  if(!d.sources)return {dir:directory(d.extra),shops:new Set<string>()}
  const result=generated(d.sources)
  if(result.dir.append(d.extra)!=='ok')throw Error('Invalid exceptions')
  return result
}
function validBatch(b:Registration){
  return valid(b.source)&&natural(b.revision)&&Array.isArray(b.rows)&&new Set(b.rows.map(row=>row.key)).size===b.rows.length&&
    b.rows.every(row=>{
      try{
        const fields=JSON.parse(row.key)
        return Array.isArray(fields)&&fields.length===4&&fields[0]===b.source&&fields.every(v=>valid(v)||Number.isSafeInteger(v))&&
          (!row.aliases||Array.isArray(row.aliases)&&row.aliases.every(a=>valid(a)&&Array.isArray(JSON.parse(a))&&JSON.parse(a).length===4))&&
          valid(row.name)&&['open','closed','retired','absent'].includes(row.state)
      }catch{return false}
    })
}
type Listener=(change:Readonly<{type:'contactsChanged',instant:number,revision:number,reason:string,holder:string}>)=>void
export function network(r:Residents,saved:Data|undefined,proofs:readonly Receipt[],checkpoint:()=>void,protectedSave=false,sources?:Source[]){
  const data:Data=structuredClone(saved??{manifest,extra:[],events:[]})
  if(!saved&&sources)data.sources=structuredClone(sources)
  const {dir,shops}=restore(data)
  const branches=new Map<string,Branch>()
  const aliases=new Map<string,string>()
  function install(row:Branch){
    branches.set(row.key,row)
    for(const alias of row.aliases??[])aliases.set(alias,row.key)
  }
  for(const b of data.branches??[])for(const row of b.rows)install(row)
  function listing(key:string){
    const row=branches.get(key)
    if(row)return row.state==='open'||row.state==='closed'?row.name:undefined
    return data.sources?shops.has(key)?key:undefined:listings.get(key)
  }
  function registerBranches(batch:Registration){
    if(stopped||busy||!validBatch(batch))return false
    const prior=data.branches?.filter(b=>b.source===batch.source).at(-1)
    if(prior?.revision===batch.revision)return JSON.stringify(batch)===JSON.stringify(prior)
    if(batch.revision!==(prior?.revision??0)+1||batch.rows.some(row=>branches.get(row.key)?.state==='retired'))return false
    const newAliases=new Set<string>(),primary=new Set(batch.rows.map(row=>row.key))
    for(const row of batch.rows){
      if(aliases.has(row.key))return false
      for(const alias of row.aliases??[]){
        if(dir.slots.has(alias)||primary.has(alias)||newAliases.has(alias)||aliases.has(alias)&&aliases.get(alias)!==row.key)return false
        newAliases.add(alias)
      }
    }
    const keys=batch.rows.map(row=>row.key).filter(key=>!dir.slots.has(key)).sort()
    if(dir.append(keys)!=='ok')return false
    const copy=structuredClone(batch)
    for(const key of keys)data.extra.push(key)
    for(const row of copy.rows)install(row)
    ;(data.branches??=[]).push(copy)
    checkpoint()
    return true
  }
  const grants=new Map<string,Receipt>(),blocks=new Set<string>()
  const marks=new Map<string,number>(),seen=new Map<string,Receipt>(),confirmed=new Set<string>()
  const listeners=new Map<Listener,string>()
  let stopped=false,busy=false
  function sync(){
    if(stopped||busy)return
    const ids=(r.walletOwners?.()??r.snapshot().people.map(p=>p!.id)).filter(k=>!dir.slots.has(k)).sort()
    if(dir.append(ids)!=='ok')throw Error('Phone directory capacity')
    for(const id of ids)data.extra.push(id)
  }
  sync()
  function slotOf(key:string){
    if(!dir.slots.has(key)&&r.participant?.(key))sync()
    return dir.slots.get(key)
  }
  const alive=(k:string)=>k==='player'||!!r.get(k)&&r.get(k)?.death===undefined&&!r.current(k)?.absent
  const blocked=(a:string,b:string)=>blocks.has(pair(a,b))||blocks.has(pair(b,a))
  function contact(holder:string,subject:string){
    subject=aliases.get(subject)??subject
    const slot=slotOf(subject),name=listing(subject),grant=grants.get(pair(holder,subject))
    if(stopped||slot===undefined||!alive(holder)||!name&&(branches.has(subject)||!alive(subject))||blocked(holder,subject)||
      !name&&(protectedSave||holder!==subject&&!grant))return
    return Object.freeze({id:subject,type:name?'business':subject==='player'?'player':'resident',
      name:name??(subject==='player'?'You':r.get(subject)?.name),digits:digits(slot),number:format(digits(slot)),
      origin:name?'listing':holder===subject?'self':grant?.origin})
  }
  function contacts(holder:string){
    return Object.freeze([...grants.keys()].flatMap(k=>{
      const [a,b]=JSON.parse(k),entry=a===holder&&contact(a,b)
      return entry?[entry]:[]
    }))
  }
  function resolveDial(holder:string,raw:string){
    if(stopped||!alive(holder))return
    const d=normalize(raw)
    if(d==='911'||d==='5197412345')return Object.freeze({type:'service',id:d==='911'?'emergency':'Kitchener',digits:d})
    if(d)return contact(holder,dir.reverse.get(d)??'')
  }
  function apply(c:Receipt){
    const {from:a,to:b,kind}=c,ab=pair(a,b),ba=pair(b,a)
    seen.set(c.event,c);marks.set(c.producer,c.serial)
    if(owner(c)&&!confirmed.has(keyOf(c)))return false
    if(kind==='block'){if(blocks.has(ab))return false;blocks.add(ab);return true}
    if(kind==='unblock')return blocks.delete(ab)
    if(kind==='remove')return grants.delete(ab)
    if(!accepted(c))return false
    const before=grants.size
    if(!grants.has(ba))grants.set(ba,c)
    if(kind==='trade'&&!grants.has(ab))grants.set(ab,c)
    return before!==grants.size
  }
  function observe(c:Receipt){
    if(!accepted(c)||!['trade','offer','callback'].includes(c.kind))return
    for(const id of new Set([c.from,c.to])){
      if(id==='player'||!alive(id)||r.fact(id,'phone',c.event))continue
      const person=r.get(id)!
      r.commit('phone',r.serial('phone')+1,{[id]:person.revision},[
        {kind:'fact',id,provider:'phone',key:c.event,version:1,value:true},
        {kind:'observation',id,actor:id===c.from?c.to:c.from,subject:id,source:id,channel:'direct',
          event:'phone',place:c.origin,outcome:c.event,objects:[],consequential:true}])
    }
  }
  function exchange(input:Command){
    if(stopped||busy||protectedSave)return 'unavailable'
    if(!shape(input))return 'invalid'
    const old=seen.get(input.event)
    if(old)return keyOf(old)===keyOf(input)?old:'conflict'
    const {from:a,to:b,producer,serial,expected,kind}=input
    if(expected!==data.events.length||serial!==(marks.get(producer)??0)+1)return 'stale'
    if(!alive(a)||!alive(b)||!dir.slots.has(a)||!dir.slots.has(b)||
       (blocked(a,b)&&!['block','unblock','remove'].includes(kind)))return 'unavailable'
    const c=Object.freeze({...input})
    busy=true
    try{
      data.events.push(c)
      const changed=apply(c)
      if(changed)observe(c)
      checkpoint()
      if(changed)for(const [fn,holder] of [...listeners])if(listeners.has(fn)&&(holder===a||holder===b)){
        try{fn(Object.freeze({type:'contactsChanged',instant:c.instant,revision:data.events.length,reason:kind,holder}))}catch{/* independent consumers */}
      }
      return c
    }finally{busy=false}
  }
  function conversation(input:Omit<Command,'left'|'right'|'kind'|'origin'>,commitment=false){
    const {from,to}=input
    if(from==='player'||to==='player')return 'invalid'
    const a=r.edge(from,to),b=r.edge(to,from)
    if(!a||!b)return 'unavailable'
    const previous=seen.get(input.event)
    if(previous)return exchange({...previous,...input})
    return exchange({...input,kind:'trade',origin:'meeting',
      left:willing(a.trust,a.familiarity,commitment)?'give':'refuse',
      right:willing(b.trust,b.familiarity,commitment)?'accept':'refuse'})
  }
  function prepare(from:string,origin:'books'|'job'|'meeting',instant:number){
    const edge=r.edge(from,'player')
    if(stopped||protectedSave||!edge||!alive(from)||blocked(from,'player')||!dir.slots.has(from))return
    const serial=(marks.get('conversation')??0)+1
    return Object.freeze({from,to:'player',kind:'trade',origin,instant,expected:data.events.length,producer:'conversation',
      serial,event:JSON.stringify([origin,from,instant,serial]),left:willing(edge.trust,edge.familiarity,origin!=='meeting')?'give':'refuse',right:'accept'} as Command)
  }
  function confirm(c:Receipt){
    if(!shape(c)||!owner(c)||stopped||busy||protectedSave)return
    const old=seen.get(c.event)
    if(old&&keyOf(old)===keyOf(c)&&!confirmed.has(keyOf(c))){
      confirmed.add(keyOf(c))
      grants.clear();blocks.clear()
      for(const item of data.events)apply(item)
      observe(c)
      return old
    }
    confirmed.add(keyOf(c))
    return exchange(c)
  }
  if(!protectedSave){
    const receipts=proofs.filter(c=>shape(c)&&owner(c)).sort((a,b)=>a.expected-b.expected)
    for(const c of receipts)confirmed.add(keyOf(c))
    for(const c of data.events){
      if(owner(c)&&receipts.some(proof=>proof.event===c.event&&keyOf({...proof,serial:c.serial,expected:c.expected})===keyOf(c)))confirmed.add(keyOf(c))
    }
    for(const c of data.events)if(apply(Object.freeze(c)))observe(c)
    for(const c of receipts)if(!seen.has(c.event)){
      // The owner's receipt may outlive an entire earlier phone journal.
      const recovered={...c,expected:data.events.length,serial:(marks.get(c.producer)??0)+1}
      confirm(recovered)
    }
  }
  return {registerBranches,open:(key:string)=>branches.get(key)?.state!=='closed',
    businesses:()=>[...new Set([...(data.sources?shops:listings.keys()),...branches.keys()])].flatMap(k=>{const name=listing(k);return name?[[k,name] as const]:[]}),
    available:(a:string,b:string)=>!stopped&&!protectedSave&&alive(a)&&alive(b)&&!blocked(a,b),slot:slotOf,contact,contacts,resolveDial,exchange,conversation,prepare,confirm,sync,
    self:(id:string)=>contact(id,id),business:(key:string)=>listing(aliases.get(key)??key)?contact('player',key):undefined,
    removeContact:(c:Command)=>c.kind==='remove'?exchange(c):'invalid',
    block:(c:Command)=>c.kind==='block'||c.kind==='unblock'?exchange(c):'invalid',
    subscribe(holder:string,fn:Listener){if(!stopped)listeners.set(fn,holder);return ()=>{listeners.delete(fn)}},
    save:()=>structuredClone(data),revision:()=>data.events.length,
    stop(){stopped=true;listeners.clear();dir.slots.clear();dir.reverse.clear();grants.clear();blocks.clear()}}
}
export type PhoneNetwork=Omit<ReturnType<typeof network>,'save'|'stop'|'confirm'|'prepare'|'sync'|'slot'>
