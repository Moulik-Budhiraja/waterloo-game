import {validate} from '../feature-modules/storage.ts'
import {check,freeze,graph,integer,key,profiles,valid,type Definition,type Place,type Unit,type View} from './graph.ts'
export * from './graph.ts'
export const itemId=(provider:string,source:string,issue=0)=>key(provider,source,issue)
export const walletId=(person:string)=>itemId('resident-model',key('wallet',person))
type Source={key:string,owner:string,def:Definition,place:Place,permitted?:string[],grants?:Grant[]}
export type Batch={units:Source[],remove?:string[]}
import {transfer,allowed,reachable,type Request,type Access,type Ledger,type Grant,type Change} from './rights.ts'
export type {Request,Change,Ledger} from './rights.ts'
type Event={producer:string,serial:number,minute:number,actor:string,sequence:number,ids:string[],revisions:Record<string,number>,
  before:Record<string,Place>,after:Record<string,Place>,cause:string[],victims:Record<string,string>,custodians:Record<string,string|null>,terms:Request}
type Filter={object?:string,owner?:string,actor?:string,place?:string,lock?:string,kind?:string}
type Import={fleet?:{id:string,household:string,permitted:string[],parked:string}[],people:string[],marks:string[],items:{id:string,owner:string,holder:string|null,location?:string,revision:number,permitted:string[]}[]}
type RecordEntry={source:string,revision:number,batch:Batch}|{request:Request}|{adopt:Import}
// What history() still tells about an event folded into the base.
type Past=Pick<Event,'producer'|'serial'|'minute'|'actor'|'sequence'|'ids'|'revisions'|'victims'|'cause'|'terms'>
type Row=Pick<Past,'sequence'|'minute'|'revisions'|'victims'|'terms'>
// What the food journal counts in the city's folded requests: how many changed a
// serving, and each diner's last serial. A city put back from an older copy, or
// one that starts over, no longer has those receipts to count.
export type Served={through:number,serials:[string,number][]}
// The state after the first `entries` entries, in place of replaying them.
export type Base={entries:number,sequence:number,minute:number,units:Unit[],people:string[],ranges:[string,number,number][],
  removed:string[],retired:string[],marks:string[],selected:[string,string][],epochs:[string,number][],issued:[string,number][],
  revisions:[string,number][],sources:[string,{revision:number,terms:string}][],digests:[string,string][],events:Row[],served:Served}
export type Data={base?:Base,entries:RecordEntry[]}
/** How many entries a saved record stands for, folded ones included. */
export const count=(data:Data)=>(data.base?.entries??0)+data.entries.length
/** The saved requests other records replay. Folding keeps all of crafting's and every sale the economy settled. */
export function* requests(data:Data):Generator<Request>{
  for(const row of data.base?.events??[])yield row.terms
  for(const entry of data.entries)if('request' in entry)yield entry.request
}
/** The last folded serial of each producer. */
export const folded=(data:Data)=>new Map(data.base?.digests.map(([producer,list])=>[producer,list.length/width]))
function canonical(x:unknown):string{
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']'
  if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical((x as Record<string,unknown>)[k])).join(',')+'}'
  return JSON.stringify(x)
}
// 53 bits stand in for the exact terms of a folded request. They are only ever
// compared with another request that claims the same producer and serial.
const width=11
function digest(terms:string){
  let a=0xdeadbeef,b=0x41c6ce57
  for(let i=0;i<terms.length;i++){
    const c=terms.charCodeAt(i)
    a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)
  }
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909)
  b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909)
  return (4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(width,'0')
}
type Result={terms:string,entry:number,event?:Past}
const same=(row:Result,terms:string)=>row.terms===(row.terms.length===width?digest(terms):terms)

// Folding keeps whole requests that another record replays or compares.
const city='city-property'
const whole=(q:Request)=>q.producer==='crafting-system'||!!q.receipt&&q.receipt!==city
// The unit carries its serving record (food-and-drink-items/state.ts), so a
// folded event doesn't repeat it.
const prefix='food/1/',serving=(text?:string)=>!!text?.startsWith(prefix)
// Only the latest of these tells anything about where or what a unit is now.
const plain=(c:Change)=>['hold','stow','move','drop','throw','settle','attach','detach'].includes(c.kind)||
  c.kind==='update'&&!c.cause||c.kind==='issue'&&serving(c.def?.condition)
function past(row:Row):Past{
  const {producer,serial,actor,changes}=row.terms
  return freeze({...row,ids:Object.keys(row.revisions),producer,serial,actor,cause:changes.map(c=>c.cause??c.kind)})
}
function outline(e:Past,kept:(id:string)=>boolean,bare=false):Row{
  const {sequence,minute,terms}=e,ids=e.ids.filter(kept)
  const pick=<T>(map:Record<string,T>)=>Object.fromEntries(ids.filter(id=>Object.hasOwn(map,id)).map(id=>[id,map[id]]))
  return {sequence,minute,revisions:pick(e.revisions),victims:pick(e.victims),terms:whole(terms)?terms:{...terms,expected:{},
    changes:terms.changes.map(({def,cause,...c})=>{
      const {condition,...rest}=def??{}
      return {...c,...(def&&!bare?{def:serving(condition)?rest as Definition:def}:{}),...(cause&&!serving(cause)?{cause}:{})}
    })}}
}
// Residents numbered in a row are stored as a range. Each arrival in traffic is a new one.
function ranges(names:Iterable<string>){
  const people:string[]=[],numbered=new Map<string,number[]>(),out:Base['ranges']=[]
  for(const name of names){
    let row
    try{row=JSON.parse(name)}catch{/* A plain name. */}
    if(Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&Number.isSafeInteger(row[1])&&key(row[0],row[1])===name){
      const list=numbered.get(row[0])??[]
      list.push(row[1]);numbered.set(row[0],list)
    }else people.push(name)
  }
  for(const [space,list] of [...numbered].sort(([a],[b])=>a<b?-1:1))for(const n of list.sort((a,b)=>a-b)){
    const last=out.at(-1)
    if(last?.[0]===space&&last[2]===n-1)last[2]=n
    else out.push([space,n,n])
  }
  return {people:people.sort(),ranges:out}
}
// Entries gathered since the last fold. Every save writes them all.
export const tail=64
const sorted=(ids:Iterable<string>)=>[...new Set(ids)].sort()
function identity(id:string){
  const tuple=JSON.parse(id)
  check(Array.isArray(tuple)&&tuple.length===3&&valid(tuple[0])&&valid(tuple[1])&&key(...tuple)===id)
  integer(tuple[2])
  return tuple as [string,string,number]
}
// The host and store both validate detached copies of the just-published journal.
// Only reuse an exact match. Unrecognized bytes always run through the full replay.
let validated:string|undefined
const empty=()=>new Map<string,Unit>()
export function createInventory(saved?:Data,checkpoint=()=>{},signal=new AbortController().signal){
  let units=empty(),index=graph(units),busy=false,paused=false,restoring=true,minute=0
  const entries:RecordEntry[]=[],sources=new Map<string,{revision:number,terms:string}>(),marks=new Set<string>()
  const revisions=new Map<string,number>(),issued=new Map<string,number>(),removed=new Set<string>(),retired=new Set<string>()
  const events:Event[]=[],results=new Map<string,Result[]>(),selected=new Map<string,string>()
  // Everything before `entries` and `events`, once folded.
  let base:Base|undefined,older:Past[]=[],orders=0,stuck=false
  const through=()=>base?.entries??0
  // Untouched wallets have a known load and no children. Expand them into the
  // graph on first interaction, including changes to the owner's other pockets.
  const defaults=new Map<string,string>(),cache=new Map<string,View>()
  function wallet(id:string,person:string):Unit{
    return {id,def:profiles.wallet,owner:person,place:{actor:person,slot:'pocket1'},revision:0,version:1,permitted:[person]}
  }
  function expand(ids:Iterable<string>){
    let next:Map<string,Unit>|undefined
    for(const id of ids){
      const actor=defaults.get(id)
      if(actor)(next??=new Map(units)).set(id,wallet(id,actor))
    }
    if(!next)return
    const fresh=graph(next)
    for(const [id,view] of index.views)fresh.views.set(id,view)
    for(const id of next.keys())if(defaults.delete(id)){
      const view=cache.get(id)
      if(view)fresh.views.set(id,view)
      cache.delete(id)
    }
    units=next;index=fresh
  }
  function related(place?:Place){
    return place?'actor' in place?walletId(place.actor):'parent' in place?place.parent:'':''
  }
  let epochs=new Map<string,number>()
  const pending=new Map<string,number>(),quarantine=new Set<string>()
  const uses=new Map<string,(unit:string)=>void>()
  const listeners=new Set<{filter:Filter,fn:(event:Event)=>void}>()
  const live=()=>signal.throwIfAborted()
  const ready=()=>{live();check(!busy&&!paused,'busy')}
  // A city order is named after the serial that issued it, and its empty after
  // the order. Once folded, one that is gone needs no entry of its own to stay
  // gone: the next order always takes a later serial.
  function finished(id:string):boolean{
    if(!orders||units.has(id))return false
    const [provider,source]=JSON.parse(id)
    if(provider!==city||!source.startsWith('["'))return false
    try{
      const [name,n]=JSON.parse(source)
      if(key(name,n)!==source)return false
      return name==='residue'?finished(n):name==='order'&&n<=orders
    }catch{return false}
  }
  const gone=(id:string)=>retired.has(id)||finished(id)
  function fold(){
    // A pending sale may still be refused, and the base has no way back.
    if(entries.length<tail||pending.size||stuck)return
    const all:Past[]=[...older,...events],alive=new Set(units.keys()),latest=new Set<string>()
    // Crafted things name the stock they used up.
    for(const {terms} of all)if(whole(terms))for(const c of terms.changes)alive.add(c.id)
    const first=(...parts:string[])=>{const k=key(...parts);return !latest.has(k)&&!!latest.add(k)}
    const kept=new Map<number,Past>()
    // What a gone thing became, for as long as the last of its line is there.
    // A car card is reissued for every car. A dish follows its own record.
    const line=new Set(alive)
    for(const e of all.reverse()){
      let keep=whole(e.terms)||Object.keys(e.victims).some(id=>alive.has(id)),became=false
      for(const id of e.ids)if(units.has(id)&&first(id))keep=true
      for(const c of e.terms.changes)if(alive.has(c.id)){
        // What a serving went through is in its record. Only a drop is looked up again.
        const last=first(c.id,c.kind),told=c.kind!=='drop'&&serving(units.get(c.id)?.def.condition)
        if(last&&!told||!plain(c))keep=true
      }
      for(const c of e.terms.changes)if(!serving(c.cause)&&c.successors?.some(id=>line.has(id))){line.add(c.id);became=true}
      if(keep||became){
        const changed=new Set(e.terms.changes.map(c=>c.id))
        kept.set(e.sequence,past(outline(e,id=>alive.has(id)||changed.has(id),!keep)))
      }
    }
    const rows=[...kept.values()].reverse(),prior=orders
    orders=results.get(city)?.length??0
    const serials=new Map(base?.served.serials)
    let meals=base?.served.through??0
    for(const {terms} of events)if(terms.receipt===city){
      const records=terms.changes.map(c=>c.def?.condition??c.cause).filter(serving).map(text=>JSON.parse(text!.slice(prefix.length)))
      if(records.length)meals++
      for(const {command} of records)if(command)serials.set(command.producer,command.serial)
    }
    const next:Base=freeze(structuredClone({entries:through()+entries.length,sequence:(base?.sequence??0)+events.length,minute,
      units:[...units.values()],...ranges(defaults.values()),removed:[...removed],retired:[...retired].filter(id=>!finished(id)),
      marks:[...marks],selected:[...selected],epochs:[...epochs],sources:[...sources],
      issued:[...issued].filter(([k,n])=>{
        const source=JSON.parse(k) as [string,string]
        return !units.has(key(...source,n))&&!finished(key(...source,1))
      }),
      revisions:[...revisions].filter(([id])=>!units.has(id)&&!finished(id)),
      digests:[...results].map(([producer,list]):[string,string]=>[producer,list.map(r=>r.terms.length===width?r.terms:digest(r.terms)).join('')]),
      served:{through:meals,serials:[...serials]},
      events:rows.map(({sequence,minute,revisions,victims,terms})=>({sequence,minute,revisions,victims,terms}))}))
    // The entries are the player's only other record of their things. Keep them
    // unless the base that replaces them loads.
    try{createInventory({base:next,entries:[]})}
    catch(error){console.warn('Inventory history not folded',error);orders=prior;stuck=true;return}
    base=next;older=rows;events.length=entries.length=0
    for(const list of results.values())for(const row of list){
      if(row.terms.length!==width)row.terms=digest(row.terms)
      row.event=row.event&&kept.get(row.event.sequence);row.entry=-1
    }
  }
  function restore(saved:Base){
    const b=freeze(structuredClone(saved))
    integer(b.entries,1);integer(b.sequence);integer(b.minute)
    for(const u of b.units){
      const [provider,source,issue]=identity(u.id),k=key(provider,source)
      check(!units.has(u.id));units.set(u.id,u)
      if(issue)issued.set(k,Math.max(issue,issued.get(k)??0))
    }
    index=graph(units)
    const people=[...b.people]
    for(const [space,from,to] of b.ranges){
      check(valid(space)&&integer(to-from)<1e7&&Number.isSafeInteger(from))
      for(let n=from;n<=to;n++)people.push(key(space,n))
    }
    for(const person of people){
      const id=walletId(person)
      check(valid(person)&&!units.has(id)&&!defaults.has(id)&&!index.holders.has(person))
      defaults.set(id,person)
    }
    for(const id of b.removed){check(units.has(id));removed.add(id)}
    for(const id of b.retired){identity(id);check(!units.has(id));retired.add(id)}
    for(const m of b.marks){check(valid(m));marks.add(m)}
    for(const [who,id] of b.selected){check(index.views.get(id)?.holder===who);selected.set(who,id)}
    epochs=new Map(b.epochs.map(([lock,n])=>[lock,integer(n,1)]))
    for(const [k,n] of b.issued)issued.set(k,integer(n,1))
    for(const [id,n] of b.revisions){check(valid(id));revisions.set(id,integer(n))}
    for(const [name,row] of b.sources){check(valid(name)&&typeof row.terms==='string');integer(row.revision,1);sources.set(name,row)}
    integer(b.served.through);for(const [diner,n] of b.served.serials){check(valid(diner));integer(n,1)}
    let total=0
    for(const [producer,list] of b.digests){
      check(valid(producer)&&!results.has(producer)&&/^[0-9a-z]+$/.test(list)&&list.length%width===0)
      const rows:Result[]=[]
      for(let i=0;i<list.length;i+=width)rows.push({terms:list.slice(i,i+width),entry:-1})
      results.set(producer,rows);total+=rows.length
    }
    check(total===b.sequence)
    let last=0
    older=b.events.map(row=>{
      const e=past(row),result=results.get(e.producer)?.[e.serial-1]
      check(integer(e.sequence)>last&&e.sequence<=b.sequence&&result&&!result.event)
      if(whole(row.terms))check(same(result,canonical(row.terms)))
      last=e.sequence;result.event=e
      return e
    })
    minute=b.minute;base=b;orders=results.get(city)?.length??0
  }
  function publish(next:Map<string,Unit>,fresh:ReturnType<typeof graph>,entry:RecordEntry){
    // Registration changes container loads without revising the ancestors themselves.
    let ancestors:Set<string>|undefined
    if('batch' in entry){
      ancestors=new Set<string>()
      for(const row of entry.batch.units){
        const view=fresh.views.get(itemId(entry.source,row.key))!
        for(const parent of view.path)ancestors.add(parent)
      }
    }
    for(const [id,v] of fresh.views){
      const old=index.views.get(id)
      if(old&&old.revision===v.revision&&units.get(id)===next.get(id)&&!ancestors?.has(id))fresh.views.set(id,old)
    }
    units=next;index=fresh;entries.push(freeze(entry))
  }
  function register(source:string,revision:number,input:Batch){
    ready();check(valid(source)&&source!=='resident-model');integer(revision,1);validate(input)
    const batch=structuredClone(input),old=sources.get(source)
    batch.units.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);batch.remove?.sort()
    const terms=canonical(batch)
    if(old?.revision===revision){check(old.terms===terms,'conflict');return false}
    check(revision===(old?.revision??0)+1,'gap')
    expand(batch.units.map(u=>related(u.place)))
    const next=new Map(units),seen=new Set<string>(),absent=new Set(removed)
    for(const k of batch.remove??[]){
      const id=itemId(source,k)
      check(valid(k)&&next.has(id)&&!absent.has(id));absent.add(id)
    }
    for(const row of batch.units){
      const id=itemId(source,row.key),prior=next.get(id)
      check(!retired.has(id)&&valid(row.key)&&!seen.has(id)&&!batch.remove?.includes(row.key))
      seen.add(id);absent.delete(id)
      if(prior)check(prior.owner===row.owner&&prior.def.kind===row.def.kind,'replacement')
      next.set(id,{...prior,id,owner:row.owner,def:row.def,place:prior?.place??row.place,
        version:revision,revision:prior?integer(prior.revision+1):0,...(row.grants?{grants:row.grants}:{}),...(row.permitted?{permitted:row.permitted}:{})})
    }
    publish(next,graph(next),{source,revision,batch})
    removed.clear();for(const id of absent)removed.add(id)
    sources.set(source,{revision,terms})
    if(!restoring)checkpoint()
    return true
  }
  function adopt(input:Import){
    ready();validate(input)
    const batch=structuredClone(input),newMarks=batch.marks.filter(m=>!marks.has(m))
    check(batch.marks.every(m=>{const [person,n]=JSON.parse(m);return valid(person)&&integer(n,1)&&key(person,n)===m}))
    check(new Set(batch.people).size===batch.people.length&&new Set(batch.marks).size===batch.marks.length)
    expand(batch.items.flatMap(row=>[itemId('resident-model',row.id),row.holder?walletId(row.holder):'']))
    const next=new Map(units),lazy=new Map<string,string>()
    if(batch.fleet)batch.fleet=batch.fleet.filter(v=>{
      const id=itemId('resident-model',v.id)
      check(valid(v.id)&&valid(v.parked)&&Array.isArray(v.permitted)&&new Set(v.permitted).size===v.permitted.length)
      if(next.has(id)||retired.has(id))return false
      next.set(id,{id,def:profiles.car,owner:v.household,permitted:v.permitted,place:{anchor:v.parked,offsite:true},revision:0,version:1})
      return true
    })
    const touched=new Set(batch.items.flatMap(row=>[row.owner,row.holder]))
    batch.people=batch.people.filter(person=>{
      check(valid(person))
      const id=walletId(person)
      if(next.has(id)||defaults.has(id)||retired.has(id))return false
      if(index.holders.has(person)||touched.has(person))next.set(id,wallet(id,person))
      else lazy.set(id,person)
      return true
    })
    if(!batch.people.length&&!batch.fleet?.length&&!newMarks.length)return false
    const seen=new Map<string,string>()
    for(const row of batch.items){
      const id=itemId('resident-model',row.id),old=next.get(id)
      check(old&&old.owner===row.owner&&row.permitted.every(valid)&&(!seen.has(id)||seen.get(id)===canonical(row)),'history')
      seen.set(id,canonical(row))
      if(newMarks.length){
        check(integer(row.revision)>=old.revision)
        const place:Place=row.holder===null?{anchor:row.location!,offsite:true}:{actor:row.holder,slot:old.def.kind==='car'?'control':'pocket1'}
        next.set(id,{...old,place,revision:row.revision,permitted:row.permitted})
      }
    }
    publish(next,graph(next),{adopt:batch})
    for(const [id,person] of lazy)defaults.set(id,person)
    for(const m of newMarks)marks.add(m)
    if(!restoring)checkpoint()
    return true
  }
  function stage(request:Request,replaying:boolean){
    const {actor,producer,serial,changes,expected}=request
    check(valid(actor)&&valid(producer)&&changes.length&&Array.isArray(changes))
    integer(serial,1);integer(request.minute)
    if(request.marks)check(producer==='resident-model'&&request.marks.every(m=>{
      const [person,n]=JSON.parse(m);return valid(person)&&integer(n,1)&&key(person,n)===m
    }))
    const previous=results.get(producer)??[],terms=canonical(request)
    if(serial<=previous.length){
      const old=previous[serial-1]
      check(same(old,terms),'conflict')
      return {duplicate:old.event??past({sequence:0,minute:request.minute,revisions:{},victims:{},terms:request})} as const
    }
    check(serial===previous.length+1,'gap')
    expand([walletId(actor),...changes.flatMap(c=>[c.id,related(c.place)])])
    const locks=new Map(epochs),victims:Record<string,string>={},time=Math.max(request.minute,minute)
    if(request.receipt!==undefined)check(valid(request.receipt))
    if(restoring&&request.sale)check(request.receipt,'receipt')
    if(changes.some(c=>c.kind==='sell')){
      const sale=request.sale
      check(sale&&sale.seller===actor&&valid(sale.buyer)&&/^[A-Z]{3}$/.test(sale.currency)&&
        (sale.illicit===undefined||typeof sale.illicit==='boolean'),'sale')
      integer(sale.cents)
    }else check(!request.sale)
    const next=new Map(units),chosen=new Map(selected),numbers=new Map(issued),affected=new Set<string>(),actors=new Set<string>()
    const rev=(id:string)=>units.get(id)?.revision??(finished(id)?-1:revisions.get(id)??0)
    for(const [id,n] of Object.entries(expected))check(integer(n)===rev(id),'stale')
    for(const change of changes){
      const {id,kind}=change,[provider,source,issue]=identity(id),old=next.get(id)
      check(!removed.has(id)&&!gone(id)&&!quarantine.has(id),'absent')
      affected.add(id)
      if(kind==='issue'){
        const k=key(provider,source)
        check(!old&&provider===producer&&issue===(numbers.get(k)??0)+1&&change.def&&change.owner&&change.place)
        numbers.set(k,issue)
        let {claims}=change
        // Older food receipts linked a container to its predecessor but
        // omitted its claims. Rebuild them at issue time so a subsequent
        // recovery still clears them and the original receipt stays exact.
        if(replaying&&!claims&&provider==='city-property'&&change.def.kind.startsWith('empty-')&&change.owner!==actor){
          const end=changes.find(c=>c.kind==='retire'&&c.successors?.includes(id)&&source===key('residue',c.id))
          const prior=end&&units.get(end.id)
          if(prior?.owner===change.owner&&prior.thefts?.length)claims=prior.thefts
        }
        if(claims)check(Array.isArray(claims)&&claims.length&&new Set(claims).size===claims.length&&change.owner!==actor&&claims.every(n=>
          changes.some(r=>r.kind==='retire'&&r.successors?.includes(id)&&units.get(r.id)?.thefts?.includes(n))),'claims')
        next.set(id,{id,def:change.def,owner:change.owner,place:change.place,revision:0,version:1,...(claims?{thefts:[...claims]}:{})})
        continue
      }
      check(old,'missing')
      const view=index.views.get(id)
      if('holder' in change)check(view?.holder===change.holder,'stale')
      check(!view?.path.some(k=>removed.has(k)),'absent')
      check(!view?.path.some(k=>next.get(k)?.sealedBy||quarantine.has(k))&&(!old.sealedBy||kind==='release'),'sealed')
      if(!['retire','update','detach','attach','hold','move','stow','drop','throw','settle'].includes(kind)){
        check(producer===provider,'authority')
        transfer(next,change,request,time,locks,victims,affected)
        continue
      }
      check(producer===provider||view?.holder===actor||
        (!view?.holder&&old.owner===actor),'authority')
      if(kind==='retire'){
        check(provider===producer&&change.cause&&valid(change.cause));next.delete(id);continue
      }
      if(kind==='update'||kind==='detach'||kind==='attach'){
        check(provider===producer)
        const def=kind==='update'?change.def:{...old.def,fixed:kind==='attach'}
        check(def&&def.kind===old.def.kind)
        next.set(id,{...old,def,version:integer(old.version+1),place:change.place??old.place});continue
      }
      check(!old.def.fixed&&['hold','move','stow','drop','throw','settle'].includes(kind),'fixed')
      let place=change.place
      if(kind==='hold'){
        const right=[...next.values()].some(u=>u.id!==id&&'actor' in u.place&&u.place.actor===actor&&u.place.slot==='right')
        place={actor,slot:right?'left':'right'}
        chosen.set(actor,id)
      }
      check(place)
      if(kind==='drop'||kind==='throw'||kind==='settle')check('anchor' in place)
      if('actor' in place)check(place.actor===actor||producer===provider,'authority')
      if('parent' in place)check(!removed.has(place.parent)&&(!index.views.get(place.parent)?.holder||
        index.views.get(place.parent)?.holder===actor||producer===provider),'authority')
      next.set(id,{...old,place})
    }
    for(const c of changes)if(c.successors)check(c.kind==='retire'&&c.successors.every(k=>next.has(k)))
    const fresh=graph(next)
    for(const c of changes){
      const v=fresh.views.get(c.id)
      if(c.kind==='take')check(v?.holder===actor,'custody')
      if(v&&['give','sell'].includes(c.kind))check(!v.holder||v.holder===(c.kind==='sell'?request.sale?.buyer:c.recipient),'recipient')
      // Explicit buyer placement must never select the sale on the seller.
      if(v?.grip&&v.holder&&v.def.use==='life'&&['sell','issue','take','release'].includes(c.kind))chosen.set(v.holder,c.id)
      if(v&&c.place)check(!v.path.some(k=>next.get(k)?.sealedBy||removed.has(k)||quarantine.has(k)),'sealed')
    }
    for(const id of [...affected]){
      for(const g of [index,fresh]){
        const v=g.views.get(id)
        if(!v)continue
        for(const k of v.path)affected.add(k)
        if(v.holder)actors.add(key('actor',v.holder))
        const stack=[id]
        while(stack.length){
          const child=stack.pop()!
          affected.add(child)
          for(const k of g.children.get(child)??[])stack.push(k)
        }
      }
    }
    const ids=sorted(affected),required:Record<string,number>={},after:Record<string,Place>={},before:Record<string,Place>={}
    for(const id of [...ids,...actors]){
      check(!quarantine.has(id),'quarantine')
      required[id]=rev(id)
      const v=fresh.views.get(id),old=units.get(id)
      if(old)before[id]=old.place
      if(v){
        after[id]=v.place
        const updated={...next.get(id)!,revision:old?integer(old.revision+1):0}
        next.set(id,updated);fresh.views.set(id,freeze({...v,revision:updated.revision}))
      }
    }
    for(const [who,id] of chosen){
      const v=fresh.views.get(id)
      if(!v?.grip||v.holder!==who)chosen.delete(who)
    }
    const updated=Object.fromEntries([...ids,...actors].map(k=>[k,next.get(k)?.revision??integer(rev(k)+1)]))
    const event=freeze({actor,producer,serial,ids,minute:Math.max(minute,request.minute),sequence:integer((base?.sequence??0)+events.length+1),
      before,after,victims,custodians:Object.fromEntries(ids.map(id=>[id,index.views.get(id)?.holder??null])),terms:request,revisions:updated,cause:changes.map(c=>c.cause??c.kind)})
    return {event,required,fresh,apply(){
      publish(next,fresh,{request})
      for(const id of ids)if(!next.has(id))retired.add(id)
      epochs=locks;minute=event.minute
      for(const mark of request.marks??[])marks.add(mark)
      for(const [k,v] of Object.entries(updated))revisions.set(k,v)
      selected.clear();for(const [k,v] of chosen)selected.set(k,v)
      for(const [k,v] of numbers)issued.set(k,v)
      previous.push({terms,event,entry:through()+entries.length-1});results.set(producer,previous);events.push(event)
    }}
  }
  function execute(input:Request,preview=false,ledger?:Ledger,replay=false){
    live()
    try{
      ready();validate(input)
      const request=structuredClone(input),plan=stage(request,restoring||replay)
      if(plan.duplicate)return {status:'duplicate',...plan.duplicate} as const
      const {event,required,fresh}=plan
      if(preview)return {status:'valid',expected:required,loads:event.ids.map(k=>fresh.views.get(k)?.loads),...event} as const
      check(Object.keys(required).every(k=>request.expected[k]===required[k]),'stale')
      busy=true
      try{
        if(!restoring&&!replay&&(request.sale||request.receipt))check(ledger&&request.receipt===ledger.source,'receipt')
        if(ledger){
          const status=ledger.confirm(freeze(request))
          check(status==='pending'||status==='durable','payment')
          if(status==='pending')pending.set(key(ledger.source,request.producer,request.serial),through()+entries.length)
        }
        const old=index
        plan.apply()
        if(!restoring){
          checkpoint()
          for(const sub of [...listeners]){
            if(!listeners.has(sub))continue
            const f=sub.filter
            if(f.actor&&f.actor!==event.actor)continue
            if(!event.ids.some(k=>[old,index].some(g=>{
              const v=g.views.get(k)
              return v&&(!f.object||k===f.object)&&(!f.owner||f.owner===v.owner)&&(!f.kind||f.kind===v.def.kind)
                &&(!f.place||'anchor' in v.root&&v.root.anchor===f.place)&&(!f.lock||g.locks.get(f.lock)?.includes(k))
            })))continue
            try{sub.fn(event)}catch{ /* isolate observers */ }
          }
        }
      }finally{busy=false}
      return {status:'committed',...event} as const
    }catch(e){return {status:'refused',reason:(e as Error).message} as const}
  }
  if(saved!==undefined){
    validate(saved);check(Array.isArray(saved.entries)&&Object.keys(saved).length===(saved.base?2:1))
    if(saved.base)restore(saved.base)
    for(const entry of saved.entries){
      if('adopt' in entry)check(adopt(entry.adopt))
      else if('source' in entry)check(register(entry.source,entry.revision,entry.batch))
      else check(execute(entry.request).status==='committed')
    }
  }
  restoring=false
  function get(id:string){
    live()
    const cached=cache.get(id)
    if(cached)return cached
    const person=defaults.get(id)
    if(person){
      const u=wallet(id,person)
      const v=freeze({...u,holder:person,root:u.place,path:[],gross:120,grip:0,
          loads:{insert:{mass:0,count:0,volume:0,free:74100,remaining:100,slots:12}}})
      cache.set(id,v)
      return v
    }
    const v=index.views.get(id)
    if(!quarantine.has(id)&&!removed.has(id)&&!v?.path.some(k=>quarantine.has(k)||removed.has(k)))return v
  }
  // `pruned` holds each producer's last serial whose receipt the owner let go of
  // after this inventory had folded it into storage.
  function reconcile(source:string,receipts:Request[],pruned?:ReadonlyMap<string,number>){
    ready();check(valid(source)&&Array.isArray(receipts))
    const known=[...older,...events].filter(e=>e.terms.receipt===source&&e.serial>(pruned?.get(e.producer)??0))
    const ref=(q:Request)=>key(source,q.producer,q.serial)
    const seen=new Map<string,string>()
    for(const q of receipts){
      if(!q||q.receipt!==source||!Array.isArray(q.changes)||q.changes.some(c=>!c||!valid(c.id)))continue
      const k=ref(q),terms=canonical(q)
      if(seen.get(k)===terms)continue
      seen.set(k,terms)
      const result=execute(q,false,undefined,true)
      if(result.status==='refused'){
        for(const c of q.changes)quarantine.add(c.id)
        // A folded request with no event left only touched things that are gone.
        const old=results.get(q.producer)?.[q.serial-1]?.event
        if(old)for(const c of old.terms.changes)quarantine.add(c.id)
      }else pending.delete(k)
    }
    for(const e of known)if(!same(results.get(e.producer)![e.serial-1],seen.get(ref(e.terms))??''))
      for(const c of e.terms.changes)quarantine.add(c.id)
    if(!restoring)checkpoint()
    return sorted(quarantine)
  }
  function access(actor:string,id:string,lock:string,use:string,ctx:Access){
    live()
    const v=get(id),time=Math.max(minute,integer(ctx.minute))
    const permission=!!v&&!!v.def.credentials?.some(k=>k.lock===lock&&k.uses.includes(use))&&allowed(v,actor,use,time)
    const credential=v?.def.credentials?.find(k=>k.lock===lock&&k.uses.includes(use)&&!k.revoked&&k.version===(epochs.get(lock)??1))
    const near=v&&reachable(v,actor,get,use==='ignition'?ctx.inside:undefined)
    const physical=!!(near&&credential)
    return freeze({physical,permission,entry:physical||!!ctx.open,locks:[lock],
      reason:!near?'unreachable':!credential?'credential':permission?'allowed':'unauthorised'})
  }
  function view(observer:string,id:string){
    const v=get(id)
    if(!v)return
    const known=observer===v.owner,near=reachable(v,observer,get)
    if(!known&&!near&&(v.path.length||v.holder||'offsite' in v.root))return
    return freeze({id,kind:v.def.kind,gross:v.gross,...(known?{owner:v.owner}:{}),
      stolen:!!v.thefts?.length,actions:near?['move',...(v.def.use?['use']:[])]:[]})
  }
  function list(ids:string[]=[]){live();return freeze(sorted(ids).map(get).filter(v=>!!v))}
  function selection(actor:string){live();return selected.get(actor)??'fists'}
  return {get,view,access,reconcile,
    byProvider(name:string){return list([...units.keys()].filter(k=>JSON.parse(k)[0]===name))},
    settleSale:(q:Request,ledger:Ledger)=>execute({...q,receipt:ledger.source},false,ledger),
    register,adopt,selection,save():Data{
      live()
      const data:Data={...(base?{base}:{}),entries:entries.slice(0,Math.min(entries.length,...[...pending.values()].map(n=>n-through())))}
      validated=JSON.stringify(data)
      return data
    },
    // Only the owner of the player's own record folds it. Smaller inventories
    // inside other records keep the format those records were saved with.
    fold(){live();fold()},
    folded(producer:string){live();return (base?.digests.find(([name])=>name===producer)?.[1].length??0)/width},
    /** Whether this exact request was applied, and whether save() already includes it or waits for a payment. */
    recorded(q:Request){
      live()
      const row=results.get(q.producer)?.[q.serial-1]
      if(row&&same(row,canonical(q)))return [...pending.values()].every(n=>row.entry<n)?'saved' as const:'pending' as const
    },
    preview:(q:Request)=>execute(q,true),commit:(q:Request)=>execute(q),
    serial(producer:string){live();return (results.get(producer)?.length??0)+1},
    owned:(k:string)=>list([...(index.owners.get(k)??[]),...defaults.has(walletId(k))?[walletId(k)]:[]]),
    held:(k:string)=>list([...(index.holders.get(k)??[]),...defaults.has(walletId(k))?[walletId(k)]:[]]),
    contents:(k:string)=>list(index.children.get(k)),at:(k:string)=>list(index.anchors.get(k)),keysFor:(k:string)=>list(index.locks.get(k)),
    history(id:string){live();return freeze<Past[]>([...older,...events].filter(e=>e.ids.includes(id)))},
    load(id:string){live();expand([walletId(id)]);return get(id)?.loads??(index.carried.has(id)?freeze({gross:index.carried.get(id),bins:index.loads.get(key(id))}):undefined)},
    subscribe(filter:Filter,fn:(event:Event)=>void){live();const sub={filter,fn};listeners.add(sub);return ()=>{listeners.delete(sub)}},
    marked(m:string){live();return marks.has(m)},
    audit(){live();return {count:units.size+defaults.size,marks:marks.size,sequence:(base?.sequence??0)+events.length,subscriptions:listeners.size}},
    pause(value:boolean){live();paused=value},get paused(){return paused},
    bindUse(provider:string,use:(unit:string)=>void){
      ready();check(valid(provider)&&!uses.has(provider))
      uses.set(provider,use)
      return ()=>{if(uses.get(provider)===use)uses.delete(provider)}
    },
    dispatch(actor:string,punch:()=>void){
      ready()
      const id=selection(actor),provider=get(id)?.def.use
      const use=provider&&uses.get(provider)
      if(use)use(id)
      else if(id==='fists')punch()
    }
  }
}
export type Inventory=ReturnType<typeof createInventory>
export function accepts(data:unknown){
  try{
    if(!data)return false
    validate(data)
    const bytes=JSON.stringify(data)
    if(bytes!==validated)createInventory(data as Data)
    validated=bytes
    return true
  }catch{return false}
}
