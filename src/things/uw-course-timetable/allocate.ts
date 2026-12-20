import type {Room} from '../campus-room-registry/index.ts'
import {integer,key} from '../game-clock/calendar.ts'
import type {calendar} from './calendar.ts'
import {ascii,type Section,type Site,type Term} from './source.ts'

export type Venue=Pick<Room,'id'|'parent'|'number'|'floor'|'admission'|'rule'|'type'|'doors'> & {
  exam?:{limit:number|null,physical:number|null,members?:string[],use?:boolean,registryName?:string},
  site:Site|null,code?:string|null,teaching?:string,limit:number|null,physical:number|null,equipment?:string[],closed?:boolean
}
export function venue(r:Room,site:Site|null,code?:string|null):Venue{
  if(r.retired)throw Error('Retired '+r.id)
  const {id,parent,number,floor,admission,rule,type,doors}=r
  return {id,parent,number,floor,admission,rule,type,doors:doors.filter(d=>d.verified),
    exam:{limit:r.capacity.exam,physical:r.physical.exam,members:r.members,use:r.uses.includes('exam'),registryName:r.label},
    site,code,teaching:r.booking.teaching,limit:r.capacity.normal,physical:r.physical.normal}
}
// Only explicit building-qualified public labels may establish a lock. Keep
// spelling and suffixes intact. Never bind an ambiguous label by capacity.
export function resolveLabels(sections:Section[],venues:Venue[]){
  return sections.map(s=>!s.patterns.some(p=>p.roomLabel)?s:({...s,patterns:s.patterns.map(p=>{
    if(!p.roomLabel)return p
    const [code,...rest]=p.roomLabel.trim().split(/\s+/)
    const hits=venues.filter(v=>v.code===code&&v.number===rest.join(' '))
    if(hits.length!==1||p.room&&hits[0].id!==p.room)throw Error('Unresolved room label '+p.roomLabel)
    return {...p,room:hits[0].id,placementSource:s.source}
  })}))
}
type Calendar=ReturnType<typeof calendar>
type Slot=ReturnType<Calendar['expand']>[number]
type Member={s:Section,id:string}
export type Group={members:Member[],id:string,meeting:string,slots:Slot[],count:number,contributions:number[]}
export type Conflict={meeting:string,room?:string,site:Site,required:number,reason:string,occurrences:number}
export class AllocationError extends Error{
  conflicts:Conflict[]
  constructor(conflicts:Conflict[]){
    super('Unresolved teaching bookings: '+conflicts.length+' '+JSON.stringify(conflicts[0]))
    this.conflicts=conflicts
  }
}
export function catalogue(term:Term,sections:Section[],linked=new Set<string>()){
  const keys=new Map<string,Section>(),numbers=new Map<string,string>()
  for(const s of sections){
    if(s.term!==term||!s.key||!s.number||!s.source||!s.patterns.length&&!linked.has(s.key)||
      !['LEC','TUT','LAB'].includes(s.component)||!['Waterloo','Kitchener'].includes(s.site))
      throw Error('Invalid section '+s.key)
    key(s.sourceDate)
    for(const v of [s.cap,s.total])if(v!==null)integer(v,0,Number.MAX_SAFE_INTEGER)
    if(s.cap===null&&s.total===null)throw Error('No count '+s.key)
    const prior=keys.get(s.key)
    if(prior&&JSON.stringify(s)!==JSON.stringify(prior)||numbers.has(s.number)&&numbers.get(s.number)!==s.key)
      throw Error('Conflicting class '+s.number)
    keys.set(s.key,s);numbers.set(s.number,s.key)
  }
  return [...keys.values()].sort((a,b)=>ascii(a.key,b.key))
}

function joint(members:Member[],slots:Slot[]):Group{
  const shared=new Map<string,number>()
  const contributions=members.map(({s})=>{
    const n=s.total??s.cap!
    if(s.sharedTotal){
      if(shared.has(s.sharedTotal)){
        if(shared.get(s.sharedTotal)!==n)throw Error('Contradictory shared total '+s.key)
        return 0
      }
      shared.set(s.sharedTotal,n)
    }
    return n
  })
  const count=integer(contributions.reduce((a,b)=>a+b,0),0,Number.MAX_SAFE_INTEGER)
  const id=members.map(m=>m.s.key).join('+'),meeting=members.map(m=>m.s.key+'#'+m.id).join('+')
  return {members,id,meeting,slots,count,contributions}
}

// An explicit Held With edge is necessary even for identical recurrences.
// Resolve each service date before grouping. Held With sometimes connects a
// tutorial to a lecture, or meets for only part of a longer recurrence.
export function expand(sections:Section[],book:Calendar){
  const buckets=new Map<string,Map<Member,Slot>>()
  const name=(s:Section)=>[s.subject,s.catalogue,s.component,s.section].join(' ')
  const names=new Map<string,string>()
  for(const s of sections){
    names.set(name(s),names.has(name(s))?'':s.key)
  }
  for(const s of sections){
    for(const alias of s.heldWith)if(names.get(alias)==='')throw Error('Ambiguous section reference '+alias)
    const seen=new Set<string>(),ids=new Set<string>()
    for(const p of s.patterns){
      if(ids.has(p.id))throw Error('Duplicate pattern '+s.key+'#'+p.id)
      ids.add(p.id)
      if(p.roomLabel&&!p.room)throw Error('Unresolved room label '+p.roomLabel)
      const slots=book.expand(s,p)
      if(!slots.length)continue
      const signature=JSON.stringify([s.site,s.component,p.roomLabel,slots.map(d=>[d.date,d.start,d.end,d.room])])
      if(seen.has(signature))continue
      seen.add(signature)
      for(const slot of slots){
        const key=JSON.stringify([s.site,slot.date,slot.start,slot.end,slot.room])
        if(!buckets.has(key))buckets.set(key,new Map())
        buckets.get(key)!.set({s,id:p.id},slot)
      }
    }
  }
  book.validate()
  const groups=new Map<string,Group>()
  for(const bucket of buckets.values()){
    const remaining=new Set(bucket.keys())
    for(const first of remaining){
      remaining.delete(first)
      const connected=[first]
      for(const {s} of connected)for(const other of remaining){
        if(s.heldWith.includes(name(other.s))||other.s.heldWith.includes(name(s))){
          connected.push(other)
          remaining.delete(other)
        }
      }
      connected.sort((a,b)=>ascii(a.s.key,b.s.key))
      const slot=bucket.get(connected[0])!
      const key=JSON.stringify([connected.map(m=>[m.s.key,m.id]),slot.room])
      const found=groups.get(key)
      if(found)found.slots.push(slot)
      else groups.set(key,joint(connected,[slot]))
    }
  }
  return [...groups.values()]
}

export function use(g:Pick<Group,'members'>){
  const types=g.members.map(({s})=>s.component)
  return types.includes('LAB')?'LAB':types.includes('LEC')?'LEC':'TUT'
}
export function ineligible(v:Venue,g:Pick<Group,'members'|'count'>){
  if(!v.teaching)return 'missing teaching operator key'
  if(v.closed||!v.number)return 'closed or unnumbered'
  if(g.members.some(({s})=>v.site!==s.site))return 'wrong site'
  if(v.limit===null||v.limit<Math.max(1,g.count))return 'insufficient capacity'
  if(use(g)==='LAB'?v.type!=='lab':v.type!=='classroom'&&v.type!=='lecture hall')return 'incompatible room type'
  for(const {s} of g.members){
    if(v.admission!=='yes'&&!(v.admission==='conditional'&&s.authorized?.includes(v.teaching)&&v.doors.some(d=>d.corridor)))
      return 'missing course authorization'
    if(s.component==='LAB'&&(!s.equipment||!v.equipment?.includes(s.equipment)))return 'missing lab equipment'
  }
}
type Work={g:Group,choices:Venue[],lock?:string}
function conflict({g,lock}:Work,reason:string):Conflict{
  return {meeting:g.meeting,room:lock,site:g.members[0].s.site,required:Math.max(1,g.count),reason,occurrences:g.slots.length}
}
export function allocate(groups:Group[],venues:Venue[]){
  const rooms=new Map<string,Venue>()
  for(const v of venues){
    if(!v.id||rooms.has(v.id))throw Error('Duplicate venue '+v.id)
    for(const n of [v.limit,v.physical])if(n!==null)integer(n,0,Number.MAX_SAFE_INTEGER)
    rooms.set(v.id,v)
  }
  const work=groups.map(g=>{
    const lock=g.slots[0].room
    const preferred=g.members[0].s.preferredBuilding
    const choices=venues.filter(v=>(!lock||lock===v.id)&&!ineligible(v,g)).sort((a,b)=>
      Number(b.parent===preferred)-Number(a.parent===preferred)||a.limit!-b.limit!||ascii(a.id,b.id))
    return {g,lock,choices}
  }).sort((a,b)=>Number(!!b.lock)-Number(!!a.lock)||a.choices.length-b.choices.length||
    b.g.count-a.g.count||ascii(a.g.meeting,b.g.meeting))
  const missing=work.filter(w=>!w.choices.length).map(w=>{
    if(w.lock){
      const v=rooms.get(w.lock)
      return conflict(w,v?ineligible(v,w.g)!:'missing room')
    }
    const reasons=new Set(venues.filter(v=>v.site===w.g.members[0].s.site).map(v=>ineligible(v,w.g)))
    return conflict(w,[...reasons].sort().join(', ')||'no rooms at site')
  })
  if(missing.length)throw new AllocationError(missing)
  // A lock collision is conclusive. Report the two conflicting witnesses
  // before exploring unrelated flexible room choices.
  const locks=new Map<string,{w:Work,d:Slot}[]>()
  for(const w of work){
    if(!w.lock)continue
    for(const d of w.g.slots){
      const key=w.lock+'/'+d.date,list=locks.get(key)??[]
      const hit=list.find(p=>d.start<p.d.end&&p.d.start<d.end)
      if(hit)throw new AllocationError([hit.w,w].map(row=>conflict(row,'exclusive overlap '+d.date)))
      list.push({w,d})
      locks.set(key,list)
    }
  }
  // Iterative search keeps large terms off the call stack. Release the entire
  // preceding recurrence on backtrack, including all of its dated slots.
  function search(queue:Work[]){
    const held=new Map<string,Set<Slot>>(),answer:{g:Group,v:Venue}[]=[]
    const cursor=new Uint32Array(queue.length)
    const busy=(v:Venue,d:Slot)=>{
      const key=v.id+'/'+d.date
      if(!held.has(key))held.set(key,new Set())
      return held.get(key)!
    }
    let i=0
    while(i<queue.length){
      const {g,choices}=queue[i]
      const v=choices[cursor[i]++]
      if(!v){
        if(!i)return
        cursor[i--]=0
        const previous=answer.pop()!
        for(const d of previous.g.slots)busy(previous.v,d).delete(d)
      }else if(g.slots.every(d=>![...busy(v,d)].some(p=>d.start<p.end&&p.start<d.end))){
        answer.push({g,v})
        for(const d of g.slots)busy(v,d).add(d)
        i++
      }
    }
    return answer
  }
  const whole=search(work)
  if(whole)return whole
  const split=work.flatMap(w=>w.g.slots.map(d=>({...w,g:{...w.g,slots:[d]}})))
  const dated=search(split.sort((a,b)=>Number(!!b.lock)-Number(!!a.lock)||ascii(a.g.slots[0].date,b.g.slots[0].date)))
  if(!dated)throw new AllocationError(work.map(w=>conflict(w,'exclusive overlap')))
  return dated
}
