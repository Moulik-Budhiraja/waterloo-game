import {freeze} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Historical} from './save.ts'
import {bind} from '../performance-budget/index.ts'
import {calendar,type Exception} from './calendar.ts'
import {allocate,catalogue,expand,use,resolveLabels,type Venue} from './allocate.ts'
import {ascii,terms,type Section,type Term} from './source.ts'
import {papers,type Block,type Finals} from './papers.ts'
import {arrange,type Writers} from './exams.ts'
export type {Venue,Section,Term,Exception}
export const owner='uw-course-timetable'
export type Input={revision:string,registry:string,term:Term,year:number,sections:Section[],venues:Venue[],changes?:Exception[],finals?:Finals}
export const free=Object.freeze({status:'free'} as const)
export const unknown=(reason:string)=>Object.freeze({status:'unknown',reason} as const)
export const absent=unknown('Unknown room')
export const outside=unknown('Outside indexed term')
type PaperInfo={id:string,source:string,issued:string,estimated:boolean,cohorts:string[]}
export function stage(clock:GameClock,input:Input,writers?:Writers){
  const {revision,term,year,venues,registry}=input
  if(!revision||!registry||!Object.hasOwn(terms,term))throw Error('Invalid release')
  const sections=resolveLabels(catalogue(term,input.sections,new Set(input.finals?.notices?.flatMap(n=>n.sections))),venues)
  const book=calendar(clock,term,year,input.changes)
  const groups=expand(sections,book)
  const reservations=allocate(groups,venues).flatMap(({v,g})=>g.slots.map(slot=>{
    const start=book.instant(slot.date,slot.start),end=book.instant(slot.date,slot.end)
    if(end<=start)throw Error('Collapsed interval '+g.meeting)
    const meeting=g.meeting+'@'+slot.date
    const members=g.members.map(({s},i)=>({key:s.key,number:s.number,component:s.component,total:s.total,cap:s.cap,
      confirmed:null as number|null,confirmation:null as string|null,contribution:g.contributions[i],source:s.source,date:s.sourceDate,estimated:s.total===null||year!==terms[term].year}))
    return {start,end,appointmentStart:start,date:slot.date,startMinute:slot.start,endMinute:slot.end,weekday:slot.weekday,
      term,year,revision,registry,group:g.id,meeting,allocation:meeting+'/0',component:use(g) as Section['component']|'EXAM',papers:[] as PaperInfo[],
      sections:members.map(m=>m.key),members,count:g.count,forecast:g.count,approach:start-600000,admit:true,dismiss:true,roomIds:[v.id],building:v.parent,number:v.number,
      level:v.floor,site:v.site,route:v.doors.length?v.doors:null,admission:v.admission,rule:v.rule,operator:v.teaching,
      capacity:v.limit,physical:v.physical,seats:[] as Block[],
      provenance:{time:{source:slot.timeSource,date:slot.timeDate,estimated:slot.estimated,provisional:slot.provisional,
        calendar:slot.calendarSource},placement:{source:slot.placementSource??registry,estimated:!slot.placementSource||slot.estimated}}}
  }))
  const finals=input.finals
  if(finals){
    const groups=papers(sections,finals)
    const exams=arrange(book,term,year,venues,finals,groups,reservations,writers)
    for(const {hall,time:t,seats,members,papers:booked,count} of exams){
      const {v,ids,capacity}=hall,start=t.instant,end=t.until
      const group=booked.map(p=>p.id).sort(ascii).join('+')
      const meeting='exam/'+group+'/'+v.id
      const estimated=booked.some(p=>p.estimated)
      reservations.push({start,end,appointmentStart:start,date:t.date,startMinute:t.start,endMinute:t.end,weekday:null,
        term,year,revision,registry,group,meeting,allocation:meeting+'/0',component:'EXAM',papers:booked,
        sections:members.map(m=>m.key),members,count,forecast:count,approach:start-600000,admit:true,dismiss:true,
        roomIds:ids,building:v.parent,number:v.number??v.exam!.registryName!,level:v.floor,site:v.site,
        route:v.doors.length?v.doors:null,admission:v.admission,rule:v.rule,operator:v.teaching,capacity,
        physical:hall.zones.every(z=>z.verified)?capacity:null,seats,
        provenance:{time:{source:booked[0].source,date:booked[0].issued,estimated,
          provisional:t.provisional||terms[term].provisional,calendar:t.calendar},
          placement:{source:seats[0].source,estimated:seats.some(s=>s.estimated)}}})
    }
  }
  freeze(sections)
  return {revision,registry,term,year,sections,finals:freeze(finals),history:[] as Historical[],carry:[] as typeof reservations,venues:new Map(venues.map(v=>[v.id,freeze(v)])),
    reservations,first:book.first,last:book.last,exclusions:freeze(book.exclusions)}
}
export type TermData=ReturnType<typeof stage>
export type Booking=TermData['reservations'][number]
export type Change={instant:number,revision:string,previous:Booking,next:Booking|null,reason:string,closure:boolean}
export function order(a:Booking,b:Booking){
  return a.start-b.start||a.end-b.end||ascii(a.roomIds[0],b.roomIds[0])||ascii(a.group,b.group)||ascii(a.meeting,b.meeting)
}
export function index(data:TermData,changes:Change[]=[]){
  const {sections,venues,reservations}=data
  const rooms=new Map([...venues.keys()].map(id=>[id,[] as Booking[]]))
  const bySection=new Map(sections.map(s=>[s.key,[] as Booking[]]))
  const keys=new Set<string>()
  for(const item of reservations.sort(order)){
    if(keys.has(item.allocation))throw Error('Duplicate allocation '+item.allocation)
    keys.add(item.allocation)
    for(const id of item.roomIds){
      const list=rooms.get(id)
      if(!list||(list.at(-1)?.end??0)>item.start)throw Error('Missing or overlapping room '+item.meeting)
      list.push(item)
    }
    for(const s of item.sections)bySection.get(s)!.push(item)
  }
  freeze(data.carry)
  freeze(reservations)
  freeze(changes)
  const result={...data,rooms,bySection,changes}
  bind(owner,result,'index')
  return result
}
export type Index=ReturnType<typeof index>
export function upper(list:Booking[],at:number){
  let l=0,r=list.length
  while(l<r){
    const i=(l+r)>>>1
    if(list[i].start<=at)l=i+1
    else r=i
  }
  return l
}
export function view(item:Booking,t:number){
  const phase=t<item.approach?'future':t<item.start?'approaching':
    t<item.end?'active':item.dismiss&&t<item.end+600000?'departing':'complete'
  return Object.freeze({...item,status:'booked' as const,phase})
}
