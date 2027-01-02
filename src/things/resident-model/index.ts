import {firstName,named} from '../../city-state.ts'
import {random} from '../../geo.ts'
import {character} from '../../encounters.ts'
import type {Town,Save} from '../../household.ts'
import {jsonGuard,readonlyGuard,validate} from '../feature-modules/storage.ts'

export const limits={hunger:360,thirst:180,bladder:240,fatigue:960,hygiene:1440,social:2880}
type Need=keyof typeof limits
const names=Object.keys(limits) as Need[]
type Person=Town['people'][number]&{age?:number}
type Family=Town['households'][number]&{home?:number|null,tenure?:string,capacity?:number,city?:string}
type Item={id:string,owner:string,holder:string|null,location?:string,permitted:string[],revision:number}
export type Edge={label?:string,met:boolean,trust:number,liking:number,interest:number,familiarity:number,favours:number}
type Assignment={provider:string,key:string,start:number,end:number|null,primary:boolean,duty:string,place:string}
type Activity={decision:string,reason:string,place:string,goal:string,obstacle:string,start:number,end:number|null}
export type Observation={kind:'observation'|'correction',id:string,subject:string,actor:string|null,source:string,channel:'direct'|'sight'|'hearing'|'retelling',event:string,place:string,outcome:string,objects:string[],case?:string,quest?:string,corrects?:number,consequential?:boolean}
export type Change=Observation|
 {kind:'relief',id:string,need:Need,amount?:number}|
 {kind:'relationship',id:string,to:string,met?:boolean,delta:Partial<Omit<Edge,'met'|'label'>>}|
 {kind:'possession',id:string,item:string,from:string|null,holder:string|null,location?:string,revision:number,buyer?:string,receipt?:string}|
 {kind:'move',id:string,household:string}|
 {kind:'assignment',id:string,value:Assignment}|
 {kind:'activity',id:string,value:Activity}|
 {kind:'condition',id:string,key:string,end:number|null}|
 {kind:'death',id:string}|
 {kind:'trait'|'skill'|'mood',id:string,key:string,value:number}|
 {kind:'commitment'|'fact',id:string,provider:string,key:string,version:number,value:unknown}
type Memory=Observation&{sequence:number,minute:number,retained:boolean}
type Delta={profile:Person,revision:number,anchors:Partial<Record<Need,[number,number]>>,memories:Memory[],death?:number,
  history:Activity[],conditions:{key:string,start:number,end:number|null}[],assignments:Assignment[],
  values:Record<string,unknown>}
type Range={city:string,count:number}
export type Batch=Town&{remove?:string[],aliases?:[string,string|number,string][]}
type Owner='relationships'|'inventory-and-ownership'|'damage-model'|'quest-system'
const owners={relationship:'relationships',possession:'inventory-and-ownership',condition:'damage-model',commitment:'quest-system'} as const
type Data={legacyEdges?:Record<string,Edge>,adopted?:Partial<Record<Owner,number>>,absent?:string[],links?:Record<string,string>,units?:(Family&{city:string})[],ranges?:Range[],spawn?:number,crosswalk?:Record<string,string>,origin:number,cursor:number,sequence:number,marks:Record<string,number>,rows:Record<string,Delta>,
  items:Record<string,Item>,edges:Record<string,Edge>,events:{sequence:number,minute:number,producer:string,serial:number,ids:string[],kinds:string[],initiator:string,social?:Change[]}[],
  sources:Record<string,number>,keys:string[]}
type Event=Data['events'][number]
const key=(...parts:(string|number)[])=>JSON.stringify(parts)
// Keep city numbers distinct from string slots, without serialising a key
// every time a visible resident is matched to their route.
const aliasSlot=(ns:string,slot:string|number,encoded:string)=>ns==='city'&&typeof slot==='number'?slot:encoded
const valid=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()&&!Object.hasOwn(Object.prototype,x)
const natural=(x:number)=>Number.isSafeInteger(x)&&x>=0
function check(ok:unknown,msg='Invalid resident data'):asserts ok{if(!ok)throw Error(msg)}
function freeze<T>(x:T):T{
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);for(const v of Object.values(x))freeze(v)}
  return x
}
const copy=<T>(x:T)=>freeze(structuredClone(x))
// A population source can include extra fields. Freezing a Map or Date
// does not make its contents immutable, so keep copying those profiles.
function plainTree(value:object){
  const seen=new Set([value])
  for(const item of seen){
    const proto=Object.getPrototypeOf(item)
    if(proto!==Object.prototype&&proto!==Array.prototype)return false
    for(const field of Object.values(item))if(field&&typeof field==='object'){
      if(seen.has(field))return false
      seen.add(field)
    }
  }
  return true
}
const order=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0
export function seed(id:string){
  let n=2166136261
  // ASCII game IDs already have one UTF-8 byte per code unit.
  if(typeof id==='string'&&!/[^\x00-\x7f]/.test(id)){
    for(let i=0;i<id.length;i++)n=Math.imul(n^id.charCodeAt(i),16777619)
  }else for(const b of new TextEncoder().encode(id))n=Math.imul(n^b,16777619)
  return n>>>0
}
function validateProfile(p:Person){
  check(valid(p.id)&&valid(p.household)&&valid(p.name)&&valid(p.duty)&&valid(p.role)&&natural(p.age!)&&
    Array.isArray(p.languages)&&p.languages.length&&p.languages.every(valid)&&p.appearance&&typeof p.appearance==='object'&&
    !Array.isArray(p.appearance)&&(p.work===null||valid(p.work))&&
    (p.shift===null||Array.isArray(p.shift)&&p.shift.length===2&&p.shift.every(natural)&&p.shift[1]>p.shift[0]),p.id)
}
function profile(p:Person){
  const workplace=p.work==='home'||['retired','between jobs'].includes(p.duty)?key('home',p.household):
    ['student','school','preschool'].includes(p.duty)?key('school',p.id):p.work==='offsite'?key('work',p.id):p.work
  return copy({...p,revision:0,death:undefined as number|undefined,conditions:[] as Delta['conditions'],assignments:[] as Assignment[],values:{} as Delta['values'],workplace,personality:character(typeof p.appearance.numeric==='number'?p.appearance.numeric:seed(p.id)),wallet:key('wallet',p.id)})
}
function edge(label?:string):Edge{
  return {met:!!label,trust:0,liking:0,interest:0,familiarity:label?1:0,favours:0,...(label?{label}:{})}
}
function scores(e:Edge){
  check(typeof e.met==='boolean'&&Number.isSafeInteger(e.trust)&&Number.isSafeInteger(e.liking)&&natural(e.interest)&&natural(e.familiarity)&&natural(e.favours))
}
function values(d:Delta|undefined,origin:number,cursor:number){
  const result={} as Record<Need,number>
  for(const n of names){
    const [at,v]=d?.anchors[n]??[origin,limits[n]/2],elapsed=(d?.death??cursor)-at
    result[n]=elapsed>=limits[n]-v?limits[n]:v+elapsed
  }
  return result
}
function observation(o:Observation,has:(id:string)=>boolean){
  check(has(o.subject)&&(o.actor===null||has(o.actor))&&valid(o.source)&&valid(o.event)&&valid(o.outcome)&&valid(o.place)
    &&['direct','sight','hearing','retelling'].includes(o.channel)&&Array.isArray(o.objects)&&o.objects.every(valid))
  if(o.kind==='correction')check(!!o.corrects&&natural(o.corrects))
}
function assignment(a:Assignment){
  check(valid(a.provider)&&valid(a.key)&&valid(a.duty)&&valid(a.place)&&natural(a.start)&&typeof a.primary==='boolean'&&(a.end===null||natural(a.end)&&a.end>a.start))
}
function activity(a:Activity){
  check([a.decision,a.reason,a.place,a.goal].every(valid)&&typeof a.obstacle==='string'&&natural(a.start)&&(a.end===null||natural(a.end)&&a.end>=a.start))
}
function custody(i:Item,has:(id:string)=>boolean,lookup:(id:string)=>Item|undefined){
  check(natural(i.revision)&&has(i.owner)&&Array.isArray(i.permitted)&&i.permitted.every(has)&&new Set(i.permitted).size===i.permitted.length)
  if(i.holder===null){check(valid(i.location));return}
  check(i.location===undefined)
  const seen=new Set([i.id])
  let h:string|null=i.holder
  while(h!==null&&!has(h)){
    check(!seen.has(h));seen.add(h)
    const parent=lookup(h);check(parent);h=parent.holder
  }
}
export const accepts=readonlyGuard(jsonGuard((raw:unknown):raw is Data=>{
  try{
    const s=raw as Data,keys=new Set(s.keys),has=(id:string)=>id==='player'||keys.has(id)
    check(Array.isArray(s.keys)&&s.keys.every(valid)&&keys.size===s.keys.length&&!keys.has('player'))
    check(natural(s.spawn??0))
    check(new Set(s.absent??[]).size===(s.absent??[]).length&&(s.absent??[]).every(id=>keys.has(id)))
    for(const [k,id] of Object.entries(s.links??{})){
      const [ns,slot]=JSON.parse(k)
      check(valid(ns)&&(valid(slot)||Number.isSafeInteger(slot))&&k===key(ns,slot)&&keys.has(id))
    }
    for(const [owner,n] of Object.entries(s.adopted??{}))check(Object.values(owners).some(o=>o===owner)&&natural(n)&&n<=s.sequence)
    const units=new Set<string>()
    for(const h of s.units??[]){check(valid(h.id)&&valid(h.city)&&!units.has(h.id)&&natural(h.capacity!)&&h.capacity!>0&&Number.isSafeInteger(h.home)&&!h.members.length);units.add(h.id)}
    const cities=new Set<string>()
    for(const {city,count} of s.ranges??[]){check(valid(city)&&!cities.has(city)&&natural(count));cities.add(city)}
    for(const [n,id] of Object.entries(s.crosswalk??{}))check(natural(Number(n))&&valid(id))
    check(natural(s.origin)&&natural(s.cursor)&&s.cursor>=s.origin&&s.sequence===s.events.length&&Array.isArray(s.events))
    for(const r of [s.rows,s.items,s.edges,s.sources,s.marks])check(r&&typeof r==='object'&&!Array.isArray(r))
    const marks:Record<string,number>={},counts=new Map<string,number>()
    let minute=s.origin
    for(const [index,e] of s.events.entries()){
      check(e.sequence===index+1&&natural(e.minute)&&e.minute>=minute&&e.minute<=s.cursor&&valid(e.producer)&&has(e.initiator))
      check(new Set(e.ids).size===e.ids.length&&e.serial===(marks[e.producer]??0)+1&&e.ids.length&&e.ids.every(has)&&e.kinds.length&&e.kinds.every(valid))
      for(const id of new Set(e.ids))counts.set(id,(counts.get(id)??0)+1)
      marks[e.producer]=e.serial;minute=e.minute
    }
    check(Object.keys(marks).length===Object.keys(s.marks).length&&Object.keys(marks).every(k=>marks[k]===s.marks[k]))
    for(const [k,v] of Object.entries(s.sources))check(valid(k)&&natural(v)&&v>0)
    for(const [id,d] of Object.entries(s.rows)){
      check(keys.has(id)&&id===d.profile.id&&keys.has(d.profile.household)&&valid(d.profile.name)&&d.revision===counts.get(id))
      validateProfile(d.profile)
      if(d.death!==undefined)check(natural(d.death)&&d.death>=s.origin&&d.death<=s.cursor)
      for(const [k,[at,v]] of Object.entries(d.anchors))check(names.includes(k as Need)&&natural(at)&&at>=s.origin&&at<=(d.death??s.cursor)&&natural(v)&&v<=limits[k as Need])
      let prev=0,ordinary=0
      for(const m of d.memories){
        check((m.kind==='observation'||m.kind==='correction')&&m.objects.every(x=>x==='books'||keys.has(x)))
        observation(m,has)
        check(m.id===id&&natural(m.sequence)&&m.sequence>=prev&&m.minute===s.events[m.sequence-1].minute&&typeof m.retained==='boolean')
        prev=m.sequence;if(!m.retained)ordinary++
      }
      check(ordinary<=32&&d.values&&typeof d.values==='object')
      for(const [field,value] of Object.entries(d.values)){
        const parts=JSON.parse(field)
        check(Array.isArray(parts)&&parts.every(valid))
        if(['trait','skill','mood'].includes(parts[0])){
          check(parts.length===2&&typeof value==='number'&&Number.isFinite(value))
          if(parts[0]==='mood')check(value>=0&&value<=1)
        }else{
          const fact=value as {version:number,value:unknown}
          check(parts.length===3&&['fact','commitment'].includes(parts[0])&&natural(fact.version)&&fact.version>0&&Object.hasOwn(fact,'value'))
        }
      }
      d.assignments.forEach(assignment);d.history.forEach(activity)
      for(const c of d.conditions)check(valid(c.key)&&natural(c.start)&&(c.end===null||natural(c.end)&&c.end>=c.start))
    }
    for(const id of counts.keys())check(Object.hasOwn(s.rows,id))
    for(const [id,i] of Object.entries(s.items)){check(i.id===id&&keys.has(id));custody(i,x=>has(x)&&!s.items[x],x=>s.items[x])}
    for(const [k,e] of [...Object.entries(s.edges),...Object.entries(s.legacyEdges??{})]){const pair=JSON.parse(k);check(pair.length===2&&pair.every(has));scores(e)}
    return true
  }catch{return false}
}))

export function createResidents(origin:number,town?:Town,saved?:Data,checkpoint=()=>{},books?:Save){
  check(natural(origin))
  type Profile=ReturnType<typeof profile>
  const people=new Map<string,Profile>(),families=new Map<string,Family>()
  const items=new Map<string,Item>(),ties=new Map<string,Edge>(),aliases=new Map<number|string,string>()
  const signatures=new Map<string,string>(),bindings=new Map<string,{body:object,role:string}>(),bodies=new Map<object,string>()
  const listeners=new Set<(event:Omit<Event,'initiator'>)=>void>()
  let stopped=false,notifying=false
  let state:Data={origin,cursor:origin,sequence:0,marks:{},rows:{},items:{},edges:{},events:[],sources:{},keys:[]}
  const ranges=new Map<string,number>()
  /** People known from the save alone, whose family's page has not been read again yet. */
  const restored=new Set<string>()
  const human=(id:string):boolean=>people.has(id)||Object.hasOwn(state.rows,id)||!!generated(id)
  const endpoint=(id:string)=>id==='player'||human(id)||families.has(id)
  type Projection={edge?:(from:string,to:string)=>Edge|undefined,item?:(id:string)=>Item|undefined,
    conditions?:(id:string)=>Delta['conditions']|undefined,commitment?:(id:string,provider:string,k:string)=>unknown}
  type Social={
    edge(from:string,to:string):Edge|undefined
    prepare(changes:Change[],minute:number,sequence:number,producer:string):()=>void
    advance?(before:number,after:number):void
    seed(entries:Map<string,Edge>,minute:number):void
  }
  let social:Social|undefined
  const projectionsChanged=new Set<()=>void>()
  function onProjection(fn:()=>void){
    projectionsChanged.add(fn)
    return ()=>{projectionsChanged.delete(fn)}
  }
  function refreshProjection(){
    for(const fn of projectionsChanged)fn()
  }
  function attachRelationships(provider:Social){
    check(!stopped&&!notifying&&!social&&!activeOwners.has('relationships'))
    social=provider
    try{refreshProjection()}catch(error){social=undefined;throw error}
    return ()=>{if(social===provider)social=undefined}
  }
  function acknowledge(provider:Social,through:number){
    if(stopped||provider!==social||through>(state.sequence)||through<=(state.adopted?.relationships??0))return
    ;(state.adopted??={}).relationships=through
    if(!notifying)checkpoint()
  }
  const activeOwners=new Map<Owner,Projection>()
  type Possessions={arrive?:(people:string[])=>void,item:(id:string)=>Item|undefined,prepare:(items:Item[],marks:string[],minute:number)=>()=>void}
  let projection:Possessions|undefined
  function attachPossessions(next:Possessions){
    check(!stopped&&!projection&&!notifying)
    projection=next
    return ()=>{if(projection===next)projection=undefined}
  }
  function acknowledgePossessions(through:number){
    check(!stopped&&projection&&natural(through)&&through<=state.sequence)
    if((state.adopted?.['inventory-and-ownership']??0)>=through)return
    ;(state.adopted??={})['inventory-and-ownership']=through
    checkpoint()
  }
  const item=(id:string)=>projection?.item(id)??activeOwners.get('inventory-and-ownership')?.item?.(id)??state.items[id]??items.get(id)
  function register(source:string,revision:number,batch:Batch){
    check(!stopped&&!notifying&&valid(source)&&natural(revision)&&revision>0)
    const sorted={people:[...batch.people].sort(order),households:[...batch.households].sort(order),fleet:[...batch.fleet].sort(order),edges:[...batch.edges].sort()}
    const remove=batch.remove??[],links=batch.aliases??[]
    const signature=JSON.stringify([sorted,[...remove].sort(),[...links].sort()])
    if(revision===state.sources[source]){check(signature===signatures.get(source));return false}
    check(revision===(state.sources[source]??0)+1)
    const ids=new Set<string>(),persons=new Map<string,Person>(),homes=new Map<string,Family>(),cars=new Map<string,Item>(),edges=new Map<string,Edge>()
    function add(id:string){
      check(valid(id)&&!ids.has(id)&&id!=='player'&&(!endpoint(id)&&!items.has(id)||aliases.has(key(source,id))||restored.has(id)),'Duplicate or invalid '+id)
      ids.add(id)
    }
    for(const p of sorted.people as Person[]){
      add(p.id);add(key('wallet',p.id))
      validateProfile(p)
      persons.set(p.id,p)
      const wallet=key('wallet',p.id)
      cars.set(wallet,{id:wallet,owner:p.id,holder:p.id,permitted:[p.id],revision:0})
    }
    for(const h of sorted.households as Family[]){
      add(h.id)
      check(h.members.length&&new Set(h.members).size===h.members.length&&h.members.every(id=>persons.get(id)?.household===h.id)&&
        new Set(h.vehicles).size===h.vehicles.length&&natural(h.incomeBand)&&(h.home==null||Number.isSafeInteger(h.home)),h.id)
      homes.set(h.id,copy(h))
    }
    for(const p of persons.values())check(homes.get(p.household)?.members.includes(p.id),p.id)
    for(const v of sorted.fleet){
      add(v.id)
      const h=homes.get(v.household)
      check(h?.vehicles.includes(v.id)&&new Set(v.permitted).size===v.permitted.length&&v.permitted.every(id=>h.members.includes(id)),v.id)
      cars.set(v.id,{...v,owner:v.household,holder:null,location:v.parked,revision:0})
    }
    for(const h of homes.values())check(h.vehicles.every(id=>cars.get(id)?.owner===h.id),h.id)
    for(const [a,label,b] of sorted.edges){
      check(a!==b&&persons.has(a)&&persons.has(b)&&valid(label)&&!edges.has(key(a,b)),a+' '+b)
      edges.set(key(a,b),edge(label));edges.set(key(b,a),edge(label==='parentOf'?'childOf':label==='lodgesWith'?'hosts':label))
    }
    const declared=new Map<string,{slot:string|number,id:string}>()
    check(new Set(remove).size===remove.length)
    for(const id of remove)check(aliases.get(key(source,id))===id&&people.has(id)&&!persons.has(id))
    for(const [ns,slot,id] of links){
      const k=key(ns,slot),index=aliasSlot(ns,slot,k)
      const old=aliases.get(index)??(people.has(k)?k:undefined)
      check(valid(ns)&&(Number.isSafeInteger(slot)||valid(slot))&&!declared.has(k)&&(persons.has(id)||human(id))&&!remove.includes(id))
      check(!old||old===id||!state.rows[old]&&!bindings.has(old),'Conflicting resident crosswalk')
      declared.set(k,{slot:index,id})
    }
    const profiles=[...persons.values()].map(profile)
    social?.seed(edges,state.cursor)
    // What the save has of somebody is newer than the page they came from.
    for(const p of profiles)if(!restored.delete(p.id))people.set(p.id,p)
    for(const [id,h] of homes)families.set(id,h)
    for(const [id,v] of cars)items.set(id,copy(v))
    for(const [id,e] of edges)ties.set(id,e)
    for(const id of ids)aliases.set(key(source,id),id)
    for(const [k,{slot,id}] of declared){aliases.set(slot,id);(state.links??={})[k]=id}
    if(remove.length||state.absent){
      state.absent=[...new Set([...(state.absent??[]).filter(id=>!persons.has(id)),...remove])].sort()
      for(const id of remove){
        const entry=bindings.get(id)
        if(entry)bodies.delete(entry.body)
        bindings.delete(id)
      }
    }
    signatures.set(source,signature);state.sources[source]=revision
    state.keys=[...new Set([...state.keys,...ids])].sort()
    return true
  }
  function identityPage(batch:Town){
    const id=batch.households[0]?.id
    check(town&&valid(id)&&!stopped&&!notifying)
    if(batch.people.every(p=>aliases.has(key('town',p.id))))return false
    const source='family/'+id
    // Recreate the source index after reload without replaying owner edits.
    const old=state.sources[source]
    if(old&&!signatures.has(source))delete state.sources[source]
    try{
      if(!register(source,1,batch))return false
    }catch(e){if(old)state.sources[source]=old;throw e}
    for(const p of batch.people)aliases.set(key('town',p.id),p.id)
    projection?.arrive?.(batch.people.map(p=>p.id))
    for(const k of ['people','households','fleet','edges'] as const)(town![k] as unknown[]).push(...batch[k])
    return true
  }
  if(town)register('town',1,town)
  // Untouched generated people need no event or save row. Persist the source
  // ranges and materialize the household and wallet indexes on demand.

  function range(city:string,count:number){
    check(!stopped&&!notifying&&valid(city)&&natural(count))
    if(ranges.has(city)){check(ranges.get(city)===count);return false}
    ranges.set(city,count)
    ;(state.ranges??=[]).push({city,count})
    return true
  }
  function generated(id:string){
    if(!ranges.size||!id.startsWith('['))return
    let parts
    try{parts=JSON.parse(id)}catch{return}
    if(!Array.isArray(parts))return
    const [city,k]=parts
    if(natural(k)&&k<(ranges.get(city)??0)&&key(city,k)===id)return {city,k}
  }
  function role(namespace:string,k:string|number,name?:string,duty='office',numeric?:number,home?:number,shared?:string){
    check(!stopped&&!notifying&&valid(namespace)&&(typeof k==='number'?Number.isSafeInteger(k):valid(k)))
    const id=key(namespace,k),household=shared??key('home-role',namespace,k)
    const assigned=state.links?.[id]
    if(assigned&&human(assigned))return assigned
    if(people.has(id)&&families.has(people.get(id)!.household)&&items.has(key('wallet',id))){
      const h=families.get(people.get(id)!.household)!
      if(home!==undefined&&h.id===household)h.home=home
      return id
    }
    if(!people.has(id)){
      const n=seed(id),draw=random(n)(),age=duty==='school'?5+Math.floor(draw*13):18+Math.floor(draw*48)
      const p={id,name:name??firstName(numeric??n),age,household,languages:['English'],role:'tenant',duty,work:'offsite',shift:null,
        appearance:numeric===undefined?{seed:n} as Record<string,number>:{numeric},fallback:['age','languages','household','work',...(!name?['name']:[])]}
      people.set(id,profile(p))
    }
    const h=people.get(id)!.household
    if(!families.has(h))families.set(h,{id:h,city:ranges.has(namespace)?namespace:'Waterloo',members:[],incomeBand:0,tenure:'tenant',vehicles:[],...(home!==undefined?{home}:{})})
    if(home!==undefined)families.get(h)!.home=home
    const members=families.get(h)!.members
    if(h===household&&!members.includes(id))members.push(id)
    const wallet=key('wallet',id)
    if(!items.has(wallet))items.set(wallet,{id:wallet,owner:id,holder:id,permitted:[id],revision:0})
    return id
  }
  function alias(n:number,id:string){
    check(!stopped&&natural(n)&&human(id))
    aliases.set(n,id)
  }
  // The one number somebody goes out under. The city remembers people by it, so
  // whoever has no place of their own in the crowd is given one that is saved.
  // A walking group's or a court's number lasts only until the game closes.
  const staff=(n:number)=>n>=9_000_000_000&&n<9_100_000_000
  function outing(id:string){
    check(!stopped&&human(id))
    for(const [n,owner] of aliases)if(owner===id&&typeof n==='number'&&(state.links?.[key('city',n)]===id||staff(n)))return n
    let n=86000000+seed(id)%1000000
    while(aliases.has(n)||human(key('city',n)))n++
    aliases.set(n,id);(state.links??={})[key('city',n)]=id
    named.set(n,people.get(id)!.name)
    checkpoint()
    return n
  }
  function driver(n:number,previous?:number){
    check(natural(n)&&!notifying&&!stopped)
    const next=previous??(state.spawn??0)+1
    check(natural(next)&&next>0)
    const id=role('traffic',next,firstName(n),'driver',n)
    state.spawn=Math.max(next,state.spawn??0);alias(n,id)
    return id
  }
  function migrate(n:number,id:string){
    const table=state.crosswalk??={}
    const old=table[n]
    table[n]=id
    return old
  }
  if(saved){
    check(accepts(saved))
    for(const id of Object.keys(saved.sources)){
      if(!id.startsWith('['))continue
      const [ns,k]=JSON.parse(id)
      if(ns==='city'||ns==='response')role(ns,k,saved.rows[id]?.profile.name??String(k),ns==='response'&&k==='unit'?'public safety':'office')
    }
    for(const row of saved.ranges??[])range(row.city,row.count)
    state=structuredClone(saved)
    for(const [k,id] of Object.entries(state.links??{})){
      const [ns,slot]=JSON.parse(k),name=state.rows[id]?.profile.name
      aliases.set(aliasSlot(ns,slot,k),id)
      if(ns==='city'&&name)named.set(slot,name)
    }
    for(const h of state.units??[])families.set(h.id,structuredClone(h))
    for(const d of Object.values(state.rows)){
      if(!people.has(d.profile.id)&&!d.profile.id.startsWith('['))restored.add(d.profile.id)
      people.set(d.profile.id,profile(d.profile))
    }
    for(const id of Object.keys(state.rows))if(id.startsWith('[')){
      const [ns,k]=JSON.parse(id)
      role(ns,k)
    }
    state.cursor=Math.max(origin,state.cursor)
  }
  // Commits replace the whole delta. A new population page can replace
  // its profile independently, even at the same revision.
  // Direct restores can share a fact with another mutable save table.
  // Keep reading those graphs live, even after unrelated commits.
  const views=saved&&!plainTree(state)?undefined:new WeakMap<Delta,{base:Profile,view:Profile}>()
  function get(id:string){
    let p=people.get(id)
    if(!p){
      if(stopped)return
      const g=generated(id)
      if(!g)return
      role(g.city,g.k)
      p=people.get(id)!
    }
    const d=Object.hasOwn(state.rows,id)?state.rows[id]:undefined
    const conditions=activeOwners.get('damage-model')?.conditions?.(id)
    if(!d&&!conditions)return p
    // A live projection can change on any call, including within a minute.
    if(views&&d&&conditions===undefined){
      const cached=views.get(d)
      if(cached?.base===p)return cached.view
    }
    const view=copy({...p,revision:d?.revision??0,death:d?.death,conditions:conditions??d?.conditions??[],assignments:d?.assignments??[],values:d?.values??{}})
    if(views&&d&&conditions===undefined&&plainTree(view))views.set(d,{base:p,view})
    return view
  }
  function household(id:string){
    if(!families.has(id)&&ranges.size&&id.startsWith('["home-role",')){
      try{
        const [,city,k]=JSON.parse(id)
        if(generated(key(city,k)))role(city,k)
      }catch{return}
    }
    const h=families.get(id)
    if(!h)return
    const members=new Set(h.members)
    for(const d of Object.values(state.rows)){
      if(d.profile.household===id)members.add(d.profile.id)
      else members.delete(d.profile.id)
    }
    return copy({...h,members:[...members].sort(),unit:key('home',id),offMap:h.home==null})
  }
  function needs(id:string){
    if(!human(id))return
    const v=values(state.rows[id],state.origin,state.cursor)
    const ranked=names.map(name=>({name,value:v[name],fraction:v[name]/limits[name],
      status:v[name]===limits[name]?'urgent':v[name]*4>=limits[name]*3?'due':'ordinary'})).sort((a,b)=>b.fraction-a.fraction)
    return freeze({...v,ranked,first:ranked.find(n=>n.status!=='ordinary')?.name})
  }
  function possessions(id:string){
    if(!endpoint(id))return []
    if(!people.has(id)&&generated(id))get(id)
    const list:Item[]=[]
    for(const k of items.keys()){
      const i=item(k)!
      if(i.owner===id||i.holder===id||i.permitted.includes(id))list.push(i)
    }
    if(books&&(books.owner.books===id||books.inventory.books===id)){
      const holder=books.inventory.books
      list.push({id:'books',owner:books.owner.books,holder:holder==='porch'?null:holder,...(holder==='porch'?{location:'porch'}:{}),permitted:[],revision:books.revision})
    }
    return copy(list.sort(order))
  }
  function relationship(from:string,to:string){
    if(!endpoint(from)||!endpoint(to))return
    return copy(social?.edge(from,to)??activeOwners.get('relationships')?.edge?.(from,to)??state.edges[key(from,to)]??ties.get(key(from,to))??edge())
  }
  const confirmed=new Set<string>()
  function recall(id:string,f:{person?:string,kind?:string,case?:string,object?:string,from?:number,to?:number}={}){
    return copy((state.rows[id]?.memories??[]).filter(m=>(!f.person||m.actor===f.person||m.subject===f.person)&&(!f.kind||m.event===f.kind)&&
      (!f.case||m.case===f.case)&&(!f.object||m.objects.includes(f.object))&&m.minute>=(f.from??0)&&m.minute<=(f.to??Infinity)).reverse().map(m=>m.case?.startsWith('city/')&&!confirmed.has(m.case)?{...m,pending:true}:m))
  }
  const handles=new WeakMap<object,string>()
  function reference(id:string,handle:object){
    check(!stopped&&human(id))
    handles.set(handle,id)
    return ()=>{handles.delete(handle)}
  }
  function bind(id:string,role:string,body:object){
    check(!stopped&&human(id)&&!state.absent?.includes(id)&&state.rows[id]?.death===undefined&&valid(role)&&body&&!bindings.has(id)&&!bodies.has(body),id)
    const token={body,role}
    bindings.set(id,token);bodies.set(body,id)
    return ()=>{if(bindings.get(id)===token){bindings.delete(id);bodies.delete(body)}}
  }
  function advanceTo(minute:number){
    check(!stopped&&!notifying&&natural(minute))
    const before=state.cursor
    state.cursor=Math.max(state.cursor,minute)
    if(before!==state.cursor&&social?.advance){
      notifying=true
      try{social.advance(before,state.cursor);refreshProjection()}finally{notifying=false}
    }
    return state.cursor
  }
  function commit(producer:string,serial:number,expected:Record<string,number>,changes:Change[],initiator=changes[0]?.id){
    if(stopped)return {status:'disposed'} as const
    if(notifying||!valid(producer)||!natural(serial)||!serial||!changes.length)return {status:'invalid'} as const
    const last=state.marks[producer]??0
    if(serial<=last)return {status:'duplicate'} as const
    if(serial!==last+1||!endpoint(initiator))return {status:'invalid'} as const
    const sequence=state.sequence+1,minute=state.cursor
    const ids=[...new Set(changes.map(c=>c.id))].sort()
    if(ids.some(id=>!human(id)))return {status:'invalid'} as const
    if(ids.some(id=>expected[id]!== (state.rows[id]?.revision??0)))return {status:'stale'} as const
    const rows:Record<string,Delta>={},changed:Record<string,Item>={},edges:Record<string,Edge>={}
    let publishSocial:(()=>void)|undefined
    const receipts=changes.filter(c=>c.kind==='relationship'||
      c.kind==='observation'&&producer==='city'&&(c.event==='incident'||['share','handoff','warning','apology'].includes(c.outcome))||c.kind==='commitment'&&producer==='household'||c.kind==='fact'&&c.key==='relationships/outcomes')
    try{
      validate(changes);check(natural(sequence),'Sequence exhausted')
      for(const id of ids){
        const p=people.get(id)??get(id)!
        const {wallet,workplace,personality,death,revision,conditions,assignments,values:fields,...original}=p
        const d=rows[id]=structuredClone(state.rows[id]??{profile:original,revision:0,memories:[],anchors:{},history:[],assignments:[],conditions:[],values:{}})
        check(natural(++d.revision),'Revision exhausted')
      }
      for(const c of structuredClone(changes)){
        const d=rows[c.id]
        check(d.death===undefined)
        if(Object.hasOwn(owners,c.kind)){
          const owner=owners[c.kind as keyof typeof owners]
          check(!activeOwners.has(owner)||owner===producer)
        }
        switch(c.kind){
          case 'relief':{
            const amount=c.amount??limits[c.need]
            check(names.includes(c.need)&&natural(amount)&&amount<=limits[c.need])
            d.anchors[c.need]=[minute,Math.max(0,values(d,state.origin,minute)[c.need]-amount)]
            break
          }
          case 'relationship':{
            check(endpoint(c.to)&&c.to!==c.id)
            const k=key(c.id,c.to),e={...edges[k]??relationship(c.id,c.to)!}
            for(const field of Object.keys(c.delta) as (keyof typeof c.delta)[]){
              check(['trust','liking','interest','familiarity','favours'].includes(field)&&Number.isSafeInteger(c.delta[field]))
              e[field]+=c.delta[field]!
            }
            e.met=c.met??true;scores(e);edges[k]=e;break
          }
          case 'possession':{
            const i=changed[c.item]??item(c.item)
            check(i&&i.holder===c.from&&i.revision===c.revision&&[i.owner,i.holder,c.holder].includes(c.id))
            const next={...i,holder:c.holder,revision:i.revision+1}
            delete next.location
            if(c.location!==undefined)next.location=c.location
            if(c.buyer!==undefined){check(valid(c.receipt)&&endpoint(c.buyer)&&producer==='inventory-and-ownership');next.owner=c.buyer}
            changed[c.item]=next
            custody(next,endpoint,x=>changed[x]??item(x))
            break
          }
          case 'observation':case 'correction':{
            observation(c,endpoint)
            check(c.objects.every(id=>id==='books'||items.has(id)))
            if(c.kind==='correction')check(d.memories.some(m=>m.sequence===c.corrects)||!!c.case&&Object.values(state.rows).some(row=>row.memories.some(m=>m.sequence===c.corrects&&m.case===c.case)))
            const retained=!!(c.consequential||c.case||c.quest||c.corrects||initiator==='player'||c.subject==='player'||c.actor==='player')
            d.memories.push({...c,minute,sequence,retained})
            if(!retained&&d.memories.filter(m=>!m.retained).length>32)d.memories.splice(d.memories.findIndex(m=>!m.retained),1)
            break
          }
          case 'move':{
            const h=families.get(c.household);check(h)
            const members=new Set(household(h.id)!.members)
            for(const r of Object.values(rows))if(r.profile.household===h.id)members.add(r.profile.id);else members.delete(r.profile.id)
            check(!members.has(c.id)&&members.size<(h.capacity??Infinity))
            d.profile.household=h.id;break
          }
          case 'assignment':{
            const a=c.value;assignment(a);check(producer===a.provider)
            d.assignments=d.assignments.filter(b=>b.key!==a.key||b.provider!==a.provider)
            check(!a.primary||!d.assignments.some(b=>b.primary&&a.start<(b.end??Infinity)&&b.start<(a.end??Infinity)))
            d.assignments.push(a);break
          }
          case 'condition':
            check(valid(c.key)&&(c.end===null||natural(c.end)&&c.end>=minute))
            d.conditions.push({key:c.key,start:minute,end:c.end});break
          case 'death':case 'activity':{
            const old=d.history.at(-1)
            if(old&&(old.end===null||old.end>minute))old.end=minute
            if(c.kind==='death')d.death=minute
            else {activity(c.value);check(c.value.start===minute);d.history.push(c.value)}
            break
          }
          case 'trait':case 'skill':case 'mood':
            check(valid(c.key)&&Number.isFinite(c.value)&&(c.kind!=='mood'||c.value>=0&&c.value<=1))
            d.values[key(c.kind,c.key)]=c.value;break
          case 'commitment':case 'fact':
            check(valid(c.key)&&c.provider===producer&&natural(c.version)&&c.version>0)
            d.values[key(c.kind,producer,c.key)]={version:c.version,value:c.value};break
          default:throw Error('Unknown operation')
        }
      }
      if(receipts.length)publishSocial=social?.prepare(receipts,minute,sequence,producer)
    }catch{return {status:'invalid'} as const}
    let publish:(()=>void)|undefined
    if(projection&&Object.keys(changed).length){
      try{publish=projection.prepare(Object.values(changed),ids.map(id=>key(id,sequence)),minute)}
      catch{return {status:'invalid'} as const}
    }
    // Preserve the last pre-journal scores for recovery if the projection save is lost.
    if(receipts.length&&!state.legacyEdges)state.legacyEdges={...state.edges}
    publishSocial?.()
    Object.assign(state.items,changed);Object.assign(state.rows,rows);Object.assign(state.edges,edges)
    for(const id of ids){
      const d=rows[id]
      if(d.profile.household!==people.get(id)?.household)people.set(id,profile(d.profile))
      if(d.death!==undefined){const b=bindings.get(id);if(b)bodies.delete(b.body);bindings.delete(id)}
    }
    const event={sequence,minute,producer,serial,ids,kinds:changes.map(c=>c.kind)}
    state.sequence=sequence;state.marks[producer]=serial;state.events.push({...event,initiator,...(receipts.length?{social:structuredClone(receipts)}:{})})
    notifying=true
    try{publish?.();for(const fn of [...listeners])try{fn(copy(event))}catch{ /* Independent subscribers. */ }}
    finally{notifying=false}
    checkpoint()
    return {status:'committed',sequence,revisions:Object.fromEntries(ids.map(id=>[id,rows[id].revision]))} as const
  }
  function current(id:string){
    const p=get(id);if(!p)return
    const active=p.assignments.filter(a=>a.start<=state.cursor&&(a.end===null||a.end>state.cursor))
      .sort((a,b)=>Number(b.primary)-Number(a.primary)||order({id:key(a.provider,a.key)},{id:key(b.provider,b.key)}))[0]
    const last=state.rows[id]?.history.at(-1)
    const activity=last&&(last.end===null||last.end>state.cursor)?last:undefined
    const status={absent:!!state.absent?.includes(id),present:bindings.has(id),role:bindings.get(id)?.role,activity,duty:active?.duty??p.duty,
      destination:activity?.place??active?.place??p.workplace,reason:activity?.reason,obstacle:activity?.obstacle}
    // When the result holds only scalars it is already detached.
    if(activity||typeof status.duty!=='string'||status.destination!=null&&typeof status.destination!=='string')return copy(status)
    Object.freeze(status)
    return status
  }
  type Filter=string|{group?:string,object?:string,place?:number|string}
  function subscribe(filter:Filter|undefined,fn:(e:Omit<Event,'initiator'>)=>void){
    check(!stopped)
    const listener=(e:Omit<Event,'initiator'>)=>{
      if(!filter)return fn(e)
      if(typeof filter==='string'){if(e.ids.includes(filter))fn(e);return}
      const {group,place,object}=filter
      if(e.ids.some(id=>{
        const p=people.get(id)!
        return group!==undefined&&(p.household===group||members(group).includes(id))||
          place!==undefined&&(families.get(p.household)?.home===place||current(id)?.destination===place)||
          object!==undefined&&(item(object)?.owner===id||item(object)?.holder===id||state.rows[id].memories.some(m=>m.sequence===e.sequence&&m.objects.includes(object)))
      }))fn(e)
    }
    listeners.add(listener);return ()=>{listeners.delete(listener)}
  }
  const projections=new Map<string,()=>unknown>()
  function project(id:string,owner:string,read:()=>unknown){
    const k=key(id,owner)
    check(!stopped&&human(id)&&valid(owner)&&!projections.has(k))
    projections.set(k,read)
    return ()=>{if(projections.get(k)===read)projections.delete(k)}
  }
  function fact(id:string,provider:string,k:string,kind='fact'){
    if(kind==='commitment'&&activeOwners.has('quest-system'))return copy(activeOwners.get('quest-system')?.commitment?.(id,provider,k))
    const read=projections.get(key(id,provider))
    if(read&&k==='current'&&kind==='fact')return copy(read())
    const value=(state.rows[id]?.values?.[key(kind,provider,k)] as {value:unknown}|undefined)?.value
    return value&&typeof value==='object'?copy(value):value
  }
  function adoption(owner:Owner){
    check(!stopped&&Object.values(owners).includes(owner))
    const through=state.adopted?.[owner]??0
    const records=state.events.filter(e=>e.sequence>through&&e.kinds.some(k=>owners[k as keyof typeof owners]===owner))
      .flatMap(e=>e.ids.map(id=>({id,sequence:e.sequence})))
    const ids=new Set(records.map(e=>e.id))
    const values=owner==='relationships'?Object.entries(state.edges).filter(([k])=>ids.has(JSON.parse(k)[0])):
      owner==='inventory-and-ownership'?Object.values(state.items):
      [...ids].map(id=>[id,owner==='damage-model'?state.rows[id].conditions:
        Object.entries(state.rows[id].values).filter(([k])=>JSON.parse(k)[0]==='commitment')])
    return copy({through:state.sequence,records,values})
  }
  function attach(owner:Owner,through:number,status:string,projection:Projection){
    check(!stopped&&!notifying&&status==='durable'&&through===state.sequence&&!activeOwners.has(owner))
    const method=({'relationships':'edge','inventory-and-ownership':'item','damage-model':'conditions','quest-system':'commitment'} as const)[owner]
    check(typeof projection[method]==='function')
    activeOwners.set(owner,projection)
    ;(state.adopted??={})[owner]=through
    checkpoint()
    return ()=>{if(activeOwners.get(owner)===projection)activeOwners.delete(owner)}
  }
  function members(group:string){
    if(families.has(group))return household(group)!.members
    return freeze(Object.keys(state.rows).filter(id=>fact(id,'group-walking-and-formations',group)).sort())
  }
  function save(){
    // Registration produces sorted, unique strings. Reuse those values but
    // detach the list itself. Restored records may have a different order.
    const base=state.keys
    const ordered=!saved||base.every((id,i)=>typeof id==='string'&&id!=='player'&&(!i||base[i-1]<id))
    const out:Data=ordered?structuredClone({...state,keys:[]}):structuredClone(state)
    const keys=new Set(out.keys)
    for(const d of Object.values(out.rows)){
      const p=d.profile
      keys.add(p.id);keys.add(p.household);keys.add(key('wallet',p.id))
      for(const m of d.memories){keys.add(m.subject);if(m.actor)keys.add(m.actor);for(const o of m.objects)keys.add(o)}
    }
    for(const id of Object.values(out.links??{}))keys.add(id)
    for(const e of out.events)keys.add(e.initiator)
    for(const k of Object.keys(out.edges))for(const id of JSON.parse(k))keys.add(id)
    for(const i of Object.values(out.items)){keys.add(i.id);keys.add(i.owner);if(i.holder)keys.add(i.holder)}
    keys.delete('player')
    if(ordered){
      out.keys=base.slice()
      for(const id of keys){
        let left=0,right=base.length
        while(left<right){
          const mid=Math.floor((left+right)/2)
          if(base[mid]<id)left=mid+1
          else right=mid
        }
        if(left===base.length||base[left]!==id)out.keys.push(id)
      }
      if(out.keys.length!==base.length)out.keys.sort()
    }else out.keys=[...keys].sort()
    return out
  }
  function unit(id:string,home:number,capacity:number,city:string){
    check(!stopped&&!notifying&&valid(id)&&valid(city)&&Number.isSafeInteger(home)&&natural(capacity)&&capacity>0&&!families.has(id))
    const h={id,home,capacity,city,members:[],vehicles:[],incomeBand:0}
    families.set(id,h);(state.units??=[]).push(h)
  }
  return {loadIdentity:async(id:string)=>get(id),identityPage,unit,role,alias,outing,driver,migrate,range,size:()=>people.size,confirmReceipt:(id:string)=>confirmed.add(id),serial:(owner:string)=>state.marks[owner]??0,minute:()=>state.cursor,
    onProjection,fact,project,adoption,attach,attachRelationships,acknowledge,
    participant:(id:string)=>typeof id==='string'&&(id==='player'||human(id)),
    socialSource:()=>copy({origin:state.origin,ties:[...ties],legacy:state.legacyEdges??state.edges,events:state.events.filter(e=>e.social||e.kinds.includes('relationship'))}),
    attachPossessions,acknowledgePossessions,
    walletOwners:()=>[...people.keys()].sort(),
    register,get,household,needs,possessions,edge:relationship,recall,bind,advanceTo,commit,current,subscribe,
    resolve(namespace:string,k:string|number){
      if(namespace==='city'&&typeof k==='number'){
        const id=aliases.get(k)
        if(id!==undefined)return id
      }
      if(!valid(namespace)||!(valid(k)||Number.isSafeInteger(k)))return
      const id=key(namespace,k)
      return aliases.get(id)??(human(id)?id:undefined)
    },
    reference,forBody:(body:object)=>stopped?undefined:bodies.get(body)??handles.get(body),
    members,
    at:(place:string|number,role?:string)=>freeze([...people.values()].filter(p=>(families.get(p.household)?.home===place||p.workplace===place)&&(!role||p.role===role)).map(p=>p.id).sort()),
    facts:(id:string,provider:string)=>copy(Object.entries(state.rows[id]?.values??{}).filter(([k])=>{const [type,p]=JSON.parse(k);return type==='fact'&&p===provider}).sort()),
    known:(from:string,to:string)=>relationship(from,to)?.met?copy({id:to,name:people.get(to)?.name}):undefined,
    // Everyone in ID order, and the home of each household that has one here.
    // These are the same frozen records that get returns, so nothing is copied.
    roster(){
      const homes=new Map<string,string>()
      for(const h of families.values())if(h.home!=null)homes.set(h.id,key('home',h.id))
      return {people:[...people.keys()].sort().map(id=>get(id)!),homes}
    },
    snapshot:()=>copy({people:[...people.keys()].sort().map(get),households:[...families.keys()].sort().map(household),
      items:[...items.keys()].sort().map(item),edges:[...new Map([...ties,...Object.entries(state.edges)])].sort(),bindings:bindings.size}),
    save,
    stop(){stopped=true;projectionsChanged.clear();social=undefined;projection=undefined;activeOwners.clear();projections.clear();listeners.clear();bindings.clear();bodies.clear()}
  }
}
export type Residents=ReturnType<typeof createResidents>
