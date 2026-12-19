import {random} from '../../geo.ts'
import {character} from '../../encounters.ts'
import type {Town,Save} from '../../household.ts'
import {validate} from '../feature-modules/storage.ts'

export const limits={hunger:360,thirst:180,bladder:240,fatigue:960,hygiene:1440,social:2880}
type Need=keyof typeof limits
const names=Object.keys(limits) as Need[]
type Person=Town['people'][number]&{age?:number}
type Family=Town['households'][number]&{home?:number|null,tenure?:string,capacity?:number}
type Item={id:string,owner:string,holder:string|null,location?:string,permitted:string[],revision:number}
type Edge={label?:string,met:boolean,trust:number,liking:number,interest:number,familiarity:number,favours:number}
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
type Data={origin:number,cursor:number,sequence:number,marks:Record<string,number>,rows:Record<string,Delta>,
  items:Record<string,Item>,edges:Record<string,Edge>,events:{sequence:number,minute:number,producer:string,serial:number,ids:string[],kinds:string[],initiator:string}[],
  sources:Record<string,number>,keys:string[]}
type Event=Data['events'][number]
const key=(...parts:(string|number)[])=>JSON.stringify(parts)
const valid=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()&&!Object.hasOwn(Object.prototype,x)
const natural=(x:number)=>Number.isSafeInteger(x)&&x>=0
function check(ok:unknown,msg='Invalid resident data'):asserts ok{if(!ok)throw Error(msg)}
function freeze<T>(x:T):T{
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);for(const v of Object.values(x))freeze(v)}
  return x
}
const copy=<T>(x:T)=>freeze(structuredClone(x))
const order=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0
export function seed(id:string){
  let n=2166136261
  for(const b of new TextEncoder().encode(id))n=Math.imul(n^b,16777619)>>>0
  return n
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
export function accepts(raw:unknown):raw is Data{
  try{
    validate(raw)
    const s=raw as Data,keys=new Set(s.keys),has=(id:string)=>id==='player'||keys.has(id)
    check(Array.isArray(s.keys)&&s.keys.every(valid)&&keys.size===s.keys.length&&!keys.has('player'))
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
    for(const [k,e] of Object.entries(s.edges)){const pair=JSON.parse(k);check(pair.length===2&&pair.every(has));scores(e)}
    return true
  }catch{return false}
}

export function createResidents(origin:number,town?:Town,saved?:Data,checkpoint=()=>{},books?:Save){
  check(natural(origin))
  const people=new Map<string,ReturnType<typeof profile>>(),families=new Map<string,Family>()
  const items=new Map<string,Item>(),ties=new Map<string,Edge>(),aliases=new Map<string,string>()
  const signatures=new Map<string,string>(),bindings=new Map<string,{body:object,role:string}>(),bodies=new Map<object,string>()
  const listeners=new Set<(event:Omit<Event,'initiator'>)=>void>()
  let stopped=false,notifying=false
  let state:Data={origin,cursor:origin,sequence:0,marks:{},rows:{},items:{},edges:{},events:[],sources:{},keys:[]}
  const human=(id:string)=>people.has(id)||Object.hasOwn(state.rows,id)
  const endpoint=(id:string)=>id==='player'||human(id)||families.has(id)
  const item=(id:string)=>state.items[id]??items.get(id)
  function register(source:string,revision:number,batch:Town){
    check(!stopped&&!notifying&&valid(source)&&natural(revision)&&revision>0)
    const sorted={people:[...batch.people].sort(order),households:[...batch.households].sort(order),fleet:[...batch.fleet].sort(order),edges:[...batch.edges].sort()}
    const signature=JSON.stringify(sorted)
    if(revision===state.sources[source]){check(signature===signatures.get(source));return false}
    check(revision===(state.sources[source]??0)+1)
    const ids=new Set<string>(),persons=new Map<string,Person>(),homes=new Map<string,Family>(),cars=new Map<string,Item>(),edges=new Map<string,Edge>()
    function add(id:string){
      check(valid(id)&&!ids.has(id)&&id!=='player'&&(!endpoint(id)&&!items.has(id)||aliases.has(key(source,id))),'Duplicate or invalid '+id)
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
    const profiles=[...persons.values()].map(profile)
    for(const p of profiles)people.set(p.id,p)
    for(const [id,h] of homes)families.set(id,h)
    for(const [id,v] of cars)items.set(id,copy(v))
    for(const [id,e] of edges)ties.set(id,e)
    for(const id of ids)aliases.set(key(source,id),id)
    signatures.set(source,signature);state.sources[source]=revision
    state.keys=[...new Set([...state.keys,...ids])].sort()
    return true
  }
  if(town)register('town',1,town)
  function role(namespace:string,k:string|number,name:string,duty:string){
    const id=key(namespace,k),household=key('home-role',namespace,k)
    if(!people.has(id)){
      const age=18+Math.floor(random(seed(id))()*48)
      const p={id,name,age,household,languages:['English'],role:'tenant',duty,work:'offsite',shift:null,
        appearance:{[typeof k==='number'?'numeric':'seed']:typeof k==='number'?k:seed(id)},fallback:['age','languages','household','work']}
      const h={id:household,members:[id],incomeBand:0,tenure:'tenant',vehicles:[]}
      register(id,1,{people:[p],households:[h],edges:[],fleet:[]})
    }
    aliases.set(key(namespace,k),id)
    return id
  }
  if(saved){
    check(accepts(saved))
    for(const id of Object.keys(saved.sources)){
      if(!id.startsWith('['))continue
      const [ns,k]=JSON.parse(id)
      if(ns==='city'||ns==='response')role(ns,k,saved.rows[id]?.profile.name??String(k),ns==='response'&&k==='unit'?'public safety':'office')
    }
    state=structuredClone(saved)
    for(const d of Object.values(state.rows))people.set(d.profile.id,profile(d.profile))
    state.cursor=Math.max(origin,state.cursor)
  }
  function get(id:string){
    const p=people.get(id)
    if(!p)return
    const d=state.rows[id]
    if(!d)return p
    return copy({...p,revision:d?.revision??0,death:d?.death,conditions:d?.conditions??[],assignments:d?.assignments??[],values:d?.values??{}})
  }
  function household(id:string){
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
    return copy(state.edges[key(from,to)]??ties.get(key(from,to))??edge())
  }
  const confirmed=new Set<string>()
  function recall(id:string,f:{person?:string,kind?:string,case?:string,object?:string,from?:number,to?:number}={}){
    return copy((state.rows[id]?.memories??[]).filter(m=>(!f.person||m.actor===f.person||m.subject===f.person)&&(!f.kind||m.event===f.kind)&&
      (!f.case||m.case===f.case)&&(!f.object||m.objects.includes(f.object))&&m.minute>=(f.from??0)&&m.minute<=(f.to??Infinity)).reverse().map(m=>m.case?.startsWith('city/')&&!confirmed.has(m.case)?{...m,pending:true}:m))
  }
  function bind(id:string,role:string,body:object){
    check(!stopped&&human(id)&&state.rows[id]?.death===undefined&&valid(role)&&body&&!bindings.has(id)&&!bodies.has(body),id)
    const token={body,role}
    bindings.set(id,token);bodies.set(body,id)
    return ()=>{if(bindings.get(id)===token){bindings.delete(id);bodies.delete(body)}}
  }
  function advanceTo(minute:number){
    check(!stopped&&!notifying&&natural(minute))
    state.cursor=Math.max(state.cursor,minute)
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
    try{
      validate(changes);check(natural(sequence),'Sequence exhausted')
      for(const id of ids){
        const p=people.get(id)!
        const {wallet,workplace,personality,death,revision,conditions,assignments,values:fields,...original}=p
        const d=rows[id]=structuredClone(state.rows[id]??{profile:original,revision:0,memories:[],anchors:{},history:[],assignments:[],conditions:[],values:{}})
        check(natural(++d.revision),'Revision exhausted')
      }
      for(const c of structuredClone(changes)){
        const d=rows[c.id]
        check(d.death===undefined)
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
    }catch{return {status:'invalid'} as const}
    Object.assign(state.items,changed);Object.assign(state.rows,rows);Object.assign(state.edges,edges)
    for(const id of ids){
      const d=rows[id]
      if(d.profile.household!==people.get(id)?.household)people.set(id,profile(d.profile))
      if(d.death!==undefined){const b=bindings.get(id);if(b)bodies.delete(b.body);bindings.delete(id)}
    }
    const event={sequence,minute,producer,serial,ids,kinds:changes.map(c=>c.kind)}
    state.sequence=sequence;state.marks[producer]=serial;state.events.push({...event,initiator})
    notifying=true
    try{for(const fn of [...listeners])try{fn(copy(event))}catch{ /* Independent subscribers. */ }}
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
    return copy({present:bindings.has(id),role:bindings.get(id)?.role,activity,duty:active?.duty??p.duty,
      destination:activity?.place??active?.place??p.workplace,reason:activity?.reason,obstacle:activity?.obstacle})
  }
  function subscribe(filter:string|undefined,fn:(e:Omit<Event,'initiator'>)=>void){
    check(!stopped)
    const listener=(e:Omit<Event,'initiator'>)=>{if(!filter||e.ids.includes(filter))fn(e)}
    listeners.add(listener);return ()=>{listeners.delete(listener)}
  }
  return {role,confirmReceipt:(id:string)=>confirmed.add(id),serial:(owner:string)=>state.marks[owner]??0,minute:()=>state.cursor,
    fact:(id:string,provider:string,k:string,kind='fact')=>(state.rows[id]?.values[key(kind,provider,k)] as {value:unknown}|undefined)?.value,
    register,get,household,needs,possessions,edge:relationship,recall,bind,advanceTo,commit,current,subscribe,
    resolve:(namespace:string,k:string|number)=>aliases.get(key(namespace,k)),
    forBody:(body:object)=>bodies.get(body),
    members:(id:string)=>household(id)?.members??[],
    at:(place:string|number,role?:string)=>freeze([...people.values()].filter(p=>(families.get(p.household)?.home===place||p.workplace===place)&&(!role||p.role===role)).map(p=>p.id).sort()),
    facts:(id:string,provider:string)=>copy(Object.entries(state.rows[id]?.values??{}).filter(([k])=>{const [type,p]=JSON.parse(k);return type==='fact'&&p===provider}).sort()),
    known:(from:string,to:string)=>relationship(from,to)?.met?copy({id:to,name:people.get(to)?.name}):undefined,
    snapshot:()=>copy({people:[...people.keys()].sort().map(get),households:[...families.keys()].sort().map(household),
      items:[...items.keys()].sort().map(item),edges:[...new Map([...ties,...Object.entries(state.edges)])].sort(),bindings:bindings.size}),
    save:()=>structuredClone(state),
    stop(){stopped=true;listeners.clear();bindings.clear();bodies.clear()}
  }
}
export type Residents=ReturnType<typeof createResidents>
