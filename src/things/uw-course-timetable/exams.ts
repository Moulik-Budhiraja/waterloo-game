import type {calendar} from './calendar.ts'
import {endpoints} from './calendar.ts'
import type {Venue} from './allocate.ts'
import {ascii,terms,type Term} from './source.ts'
import {starts,type Block,type Finals,type Paper,type Sitting} from './papers.ts'
import {halls,permitted,preferred,type Hall} from './layouts.ts'

type Calendar=ReturnType<typeof calendar>
type Time=Required<Pick<Sitting,'date'|'start'|'end'>>&{instant:number,until:number,calendar:string|null,provisional:boolean}
export type Writers=(section:string,instant:number)=>string[]
type Hold={roomIds:string[],start:number,end:number}
type Part={paper:Paper,hall:Hall,time:Time,count:number,offset:number}
type Choice={paper:Paper,time:Time,parts:Part[],writers:Set<string>}
const overlap=(a:number,b:number,x:number,y:number)=>a<y&&x<b

export function examTimes(book:Calendar){
  const days=new Map(book.examDays.map(d=>[d.date,d]))
  function time(s:Sitting){
    const {date,start,end=start+150}=s,d=days.get(date)
    endpoints(start,end)
    if(!d||d.closed||!d.dayOfWeek||d.emergency!==!!s.emergency)throw Error('Ineligible exam day '+date)
    return {date,start,end,instant:book.instant(date,start),until:book.instant(date,end),
      calendar:d.sourceDate,provisional:d.source==='provisional'}
  }
  const slots=book.examDays.filter(d=>!d.closed&&d.dayOfWeek&&!d.emergency)
    .flatMap(d=>starts.map(start=>time({date:d.date,start})))
  return {time,slots}
}

// Keep choices reversible. Published times and venue locks are resolved
// before flexible papers. Refreshing a roster never moves a fixed sitting.
export function arrange(book:Calendar,term:Term,year:number,venues:Venue[],spec:Finals,groups:Paper[],
  teaching:Hold[],writers:Writers=()=>[]){
  const rooms=halls(venues,spec.layouts)
  const {time,slots}=examTimes(book)
  const reuse=year!==terms[term].year
  const fixed=(p:Paper)=>p.notice?.when&&(!reuse||p.notice.when.date.startsWith(year+'-'))?p.notice.when:undefined
  const locks=(p:Paper)=>!reuse||fixed(p)?p.notice?.venues:undefined
  const rank=(p:Paper)=>fixed(p)?locks(p)?.length?0:1:2
  const queue=[...groups].sort((a,b)=>rank(a)-rank(b)||b.count-a.count||ascii(a.id,b.id))
  const firstExam=book.examDays.length?book.instant(book.examDays[0].date,0):book.last
  const holds=teaching.filter(h=>h.end>firstExam)
  const chosen:Choice[]=[],loads=new Map<number,number>()
  const byDay=new Map<string,Set<Choice>>()
  const available=rooms.reduce((n,h)=>n+h.capacity,0)
  for(const p of queue){
    const capacity=rooms.reduce((n,h)=>n+(permitted(h,p)?h.capacity:0),0)
    if(p.count>capacity)throw Error('Insufficient exam places for '+p.id+' (short '+(p.count-capacity)+')')
  }
  if(queue.reduce((n,p)=>n+(fixed(p)?0:p.count),0)>slots.length*available)
    throw Error('Insufficient exam places across the term')
  const held=(t:Time)=>{
    if(!byDay.has(t.date))byDay.set(t.date,new Set())
    return byDay.get(t.date)!
  }
  let conflict=''
  function pick(p:Paper,t:Time):Choice|undefined{
    const used=new Map<Hall,number>()
    const people=new Set(p.notice?.writers)
    for(const {s} of p.parts)for(const id of writers(s.key,t.instant)){
      if(people.has(id)&&!p.notice?.writers?.includes(id))throw Error('Duplicate writer on '+p.id)
      people.add(id)
    }
    for(const old of held(t)){
      const {time:a,paper:q}=old
      if(!overlap(a.instant,a.until,t.instant,t.until))continue
      // Two fixed university rows cannot be moved by a new registration.
      // Retain both and let examConflicts report the provider's collision.
      const constrained=q.notice?.cohorts?.some(c=>p.notice?.cohorts?.includes(c))||
        p.notice?.writers?.some(id=>q.notice?.writers?.includes(id))
      if(constrained||people.size&&!(fixed(p)&&fixed(q))&&[...people].some(id=>old.writers.has(id))){
        conflict='Writer or cohort clash: '+p.id+' and '+q.id
        return
      }
      for(const {hall,count} of old.parts){
        used.set(hall,a.instant===t.instant&&a.until===t.until?(used.get(hall)??0)+count:hall.capacity)
      }
    }
    const free=rooms.map(hall=>({hall,left:holds.length&&holds.some(b=>overlap(t.instant,t.until,b.start,b.end)&&
      b.roomIds.some(id=>hall.ids.includes(id)))?0:hall.capacity-(used.get(hall)??0)}))
    const locked=locks(p)
    const order=locked?.length?locked.map(id=>{
      const found=free.find(x=>x.hall.v.id===id)
      if(!found||!permitted(found.hall,p))throw Error('Unresolved assigned exam venue '+id)
      return found
    }):preferred(p,free)
    const parts:Part[]=[]
    let offset=0
    for(const {hall,left} of order){
      const count=Math.min(left,p.count-offset)
      if(!count)continue
      parts.push({paper:p,hall,time:t,offset,count})
      offset+=count
      if(offset===p.count)return {paper:p,time:t,parts,writers:people}
    }
    conflict='Insufficient exam places for '+p.id+' (short '+(p.count-offset)+')'
  }
  const candidates:Time[][]=[]
  let i=0
  while(i<queue.length){
    const p=queue[i],when=fixed(p)
    if(!candidates[i])candidates[i]=when?[time(when)]:[...slots].sort((a,b)=>
      (loads.get(a.instant)??0)-(loads.get(b.instant)??0)||a.instant-b.instant)
    const t=candidates[i].shift()
    if(t){
      const choice=pick(p,t)
      if(choice){
        chosen.push(choice);held(t).add(choice)
        loads.set(t.instant,(loads.get(t.instant)??0)+p.count)
        i++
      }
    }else{
      candidates.pop()
      if(!i||when)throw Error(conflict||'No eligible exam period '+p.id)
      const old=chosen.pop()!
      held(old.time).delete(old)
      loads.set(old.time.instant,loads.get(old.time.instant)!-old.paper.count)
      i--
    }
  }
  const reservations=new Map<string,Part[]>()
  for(const {parts} of chosen)for(const part of parts){
    const id=[part.hall.v.id,part.time.instant,part.time.until].join('/')
    if(!reservations.has(id))reservations.set(id,[])
    reservations.get(id)!.push(part)
  }
  return [...reservations.values()].map(parts=>blocks(parts,reuse))
}

function blocks(parts:Part[],reuse:boolean){
  const {hall,time}=parts[0],seats:Block[]=[]
  const slices=parts.flatMap(({paper,offset,count})=>{
    let cursor=0
    return paper.parts.flatMap(({s,count:n})=>{
      const from=Math.max(0,offset-cursor),until=Math.min(n,offset+count-cursor)
      cursor+=n
      return from<until?[{s,paper,from,until}]:[]
    })
  }).sort((a,b)=>ascii(a.s.key,b.s.key))
  let first=0
  const members=slices.map(({s,paper,from,until})=>{
    const contribution=until-from
    while(from<until){
      const z=hall.zones.find(zone=>zone.first<=first&&zone.limit>first)
      if(!z)throw Error('Exam layout overflow '+hall.v.id)
      const size=Math.min(until-from,z.limit-first)
      seats.push({section:s.key,paper:paper.id,origin:s.site,changedSite:s.site!==hall.v.site,
        from,until:from+size,first,limit:first+size,venue:z.room,zone:z.zone,verified:z.verified,
        source:z.layout.source,issued:z.layout.issued,estimated:reuse||!paper.notice?.venues?.length})
      first+=size;from+=size
    }
    return {key:s.key,number:s.number,component:s.component,total:s.total,cap:s.cap,
      confirmed:null as number|null,confirmation:null as string|null,contribution,source:s.source,date:s.sourceDate,
      estimated:s.total===null||reuse}
  })
  const papers=parts.map(({paper:p})=>({id:p.id,source:p.notice?.source??p.parts[0].s.source,
    issued:p.notice?.issued??p.parts[0].s.sourceDate,estimated:reuse||!p.notice?.when,
    cohorts:p.notice?.cohorts??[]}))
  return {hall,time,seats,members,papers,count:first}
}
