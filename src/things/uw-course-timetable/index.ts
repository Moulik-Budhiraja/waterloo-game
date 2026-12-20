import {integer,freeze} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {bind,scope} from '../performance-budget/index.ts'
import {calendar,type Exception} from './calendar.ts'
import {allocate,catalogue,expand,use,resolveLabels,type Venue} from './allocate.ts'
import {ascii,terms,type Section,type Term} from './source.ts'
export type {Venue,Section,Term,Exception}
export const owner='uw-course-timetable'
export type Input={revision:string,registry:string,term:Term,year:number,sections:Section[],venues:Venue[],changes?:Exception[]}
const free=Object.freeze({status:'free'} as const)
const unknown=(reason:string)=>Object.freeze({status:'unknown',reason} as const)
const absent=unknown('Unknown room')
const outside=unknown('Outside indexed term')
function stage(clock:GameClock,input:Input){
  const {revision,term,year,venues,registry}=input
  if(!revision||!registry||!Object.hasOwn(terms,term))throw Error('Invalid release')
  const sections=resolveLabels(catalogue(term,input.sections),venues)
  const book=calendar(clock,term,year,input.changes)
  const groups=expand(sections,book)
  const reservations=allocate(groups,venues).flatMap(({v,g})=>g.slots.map(slot=>{
    const start=book.instant(slot.date,slot.start),end=book.instant(slot.date,slot.end)
    if(end<=start)throw Error('Collapsed interval '+g.meeting)
    const meeting=g.meeting+'@'+slot.date
    const members=g.members.map(({s},i)=>({key:s.key,number:s.number,component:s.component,total:s.total,cap:s.cap,
      contribution:g.contributions[i],source:s.source,date:s.sourceDate,estimated:s.total===null||year!==terms[term].year}))
    return {start,end,date:slot.date,startMinute:slot.start,endMinute:slot.end,weekday:slot.weekday,
      term,year,revision,registry,group:g.id,meeting,allocation:meeting+'/0',component:use(g),
      sections:members.map(m=>m.key),members,count:g.count,roomIds:[v.id],building:v.parent,number:v.number,
      level:v.floor,site:v.site,route:v.doors.length?v.doors:null,admission:v.admission,rule:v.rule,operator:v.teaching,
      capacity:v.limit,physical:v.physical,seats:[] as never[],
      provenance:{time:{source:slot.timeSource,date:slot.timeDate,estimated:slot.estimated,provisional:slot.provisional,
        calendar:slot.calendarSource},placement:{source:slot.placementSource??registry,estimated:!slot.placementSource||slot.estimated}}}
  })).sort((a,b)=>a.start-b.start||a.end-b.end||ascii(a.roomIds[0],b.roomIds[0])||ascii(a.group,b.group))
  type Entry=typeof reservations[number]
  const rooms=new Map(venues.map(v=>[v.id,[] as Entry[]]))
  const bySection=new Map(sections.map(s=>[s.key,[] as Entry[]]))
  for(const item of reservations){
    const list=rooms.get(item.roomIds[0])!
    if((list.at(-1)?.end??0)>item.start)throw Error('Overlapping room '+item.meeting)
    list.push(item)
    for(const s of item.sections)bySection.get(s)!.push(item)
  }
  freeze(sections);freeze(reservations)
  const index={revision,registry,term,year,rooms,bySection,sections,reservations,exclusions:freeze(book.exclusions),
    first:book.first,last:book.last}
  bind(owner,index,'index')
  return index
}
type Index=ReturnType<typeof stage>
export type Booking=Index['reservations'][number]
function upper(list:Booking[],at:number){
  let l=0,r=list.length
  while(l<r){
    const i=(l+r)>>>1
    if(list[i].start<=at)l=i+1
    else r=i
  }
  return l
}
function view(item:Booking,t:number){
  const phase=t<item.start-600000?'future':t<item.start?'approaching':
    t<item.end?'active':t<item.end+600000?'departing':'complete'
  return Object.freeze({...item,status:'booked' as const,phase})
}

// One immutable term is visible at a time. An unavailable release cannot answer
// "free", even for a room we know exists. Only a fully staged join may do that.
export function createTimetable(clock:GameClock,coverage:()=>string|undefined,reason='No validated teaching release'){
  let live:Index|undefined,stopped=false,generation=0,fault:string|undefined
  let unavailable=unknown(reason)
  function publish(data:Input){
    if(stopped)throw Error('Disposed')
    if(!data.registry||coverage()!==data.registry)throw Error('Mismatched room revision')
    const next=scope(owner,'resolve',()=>stage(clock,structuredClone(data)))
    if(coverage()!==next.registry)throw Error('Stale room revision')
    live=next;fault=undefined
  }
  function reject(error:unknown):never{
    fault=String(error)
    if(!live)unavailable=unknown(fault)
    throw error
  }
  function install(data:Input){
    generation++
    try{publish(data)}catch(e){reject(e)}
  }
  async function refresh(load:()=>Promise<Input>,signal:AbortSignal){
    const token=++generation
    try{
      signal.throwIfAborted()
      const input=await load()
      signal.throwIfAborted()
      if(stopped||generation!==token)return false
      publish(input)
      return true
    }catch(e){
      if(stopped||generation!==token)return false
      return reject(e)
    }
  }
  function current(){
    if(live&&coverage()!==live.registry){
      live=undefined;unavailable=unknown('Room revision changed')
    }
    return live
  }
  function roomAt(id:string,t=clock.now().instant){
    integer(t)
    const index=current()
    if(!index)return unavailable
    if(t<index.first||t>=index.last)return outside
    const list=index.rooms.get(id)
    if(!list)return absent
    const item=list[upper(list,t)-1]
    return item&&t<item.end?view(item,t):free
  }
  function next(id:string,after=clock.now().instant){
    integer(after)
    const index=current()
    if(!index)return unavailable
    if(after<index.first||after>=index.last)return outside
    const list=index.rooms.get(id)
    if(!list)return absent
    const item=list[upper(list,after)]
    return item?view(item,after):null
  }
  function range(section:boolean,id:string,from:number,until:number){
    integer(from);integer(until)
    if(until<from)throw RangeError('Reversed interval')
    const index=current()
    if(!index)return unavailable
    const list=(section?index.bySection:index.rooms).get(id)
    if(!list)return section?unknown('Unknown section'):absent
    if(from===until)return Object.freeze([])
    if(from<index.first||until>index.last)return outside
    const result=[]
    // Room intervals are disjoint. A section may have multiple components or concurrent meetings.
    for(let i=section?0:Math.max(0,upper(list,from)-1);i<list.length&&list[i].start<until;i++){
      if(list[i].end>from)result.push(view(list[i],from))
    }
    return Object.freeze(result)
  }
  const service=Object.freeze({
    roomAt,next,
    bookings:(id:string,from:number,until:number)=>range(false,id,from,until),
    meetings:(id:string,from:number,until:number)=>range(true,id,from,until),
    sections(term:Term){
      const data=current()
      return !data?unavailable:data.term===term?data.sections:outside
    },
    status(){
      const data=current()
      return Object.freeze({ready:!!data,revision:data?.revision,registry:data?.registry,term:data?.term,
        year:data?.year,bookings:data?.reservations.length,reason:data?undefined:unavailable.reason,fault})
    }
  })
  function stop(){
    if(stopped)return
    generation++;stopped=true;live=undefined;unavailable=unknown('Disposed')
  }
  return {service,install,refresh,stop}
}
export type Timetable=ReturnType<typeof createTimetable>['service']
