import type {GameClock} from '../game-clock/index.ts'
import {halls,permitted} from './layouts.ts'
import type {Block} from './papers.ts'
import type {Booking,Index} from './schedule.ts'
import type {Edit} from './save.ts'

type Correction=Extract<Edit,{kind:'move'|'replace'}>
type Total=Extract<Edit,{kind:'total'}>

// Corrections operate on an exclusive venue reservation. Re-seat from the
// member ranges, never from the whole paper's total in each overflow room.
export function reseat(clock:GameClock,data:Index,p:Booking,instant:number,edit:Correction|undefined,
  totals:Map<string,Total>,revision:string,serial:string){
  const room=edit?.room??p.roomIds[0],active=p.start<=instant
  const hall=halls([...data.venues.values()],data.finals!.layouts).find(h=>h.v.id===room)
  if(!hall)throw Error('Missing exam layout '+room)
  const v=hall.v,start=edit?.kind==='replace'?edit.start:Math.max(p.start,instant)
  const end=edit?.kind==='replace'?edit.end:p.end
  const a=clock.at(start),b=clock.at(end)
  if(start<instant||end<=start||active&&start!==instant||start<data.first||end>=data.last||
    a.date!==b.date||a.phase!=='exams'||a.closed||!a.dayOfWeek)throw Error('Invalid exam replacement')
  const seats:Block[]=[]
  let first=0
  const members=p.members.map(m=>{
    const total=totals.get(m.key),old=p.seats.filter(s=>s.section===m.key)
    const s=data.sections.find(x=>x.key===m.key)!
    if(!permitted(hall,{id:p.group,parts:[{s,count:m.contribution}],site:s.site,count:m.contribution}))
      throw Error('Unauthorized exam destination')
    const from=old[0]?.from??0
    // Only the last portion can grow. Earlier portions retain their cut so
    // the same ordinal cannot appear again in a different room.
    const last=old.at(-1)?.until===(m.confirmed??m.total??m.cap)
    const maximum=last?Infinity:m.contribution
    const contribution=total?Math.min(maximum,Math.max(0,total.total-from)):m.contribution
    if(!old.length&&contribution)throw Error('New allocation required '+m.key)
    let offset=0
    while(offset<contribution){
      const zone=hall.zones.find(z=>first>=z.first&&first<z.limit)
      if(!zone)throw Error('Insufficient exam places '+room)
      const n=Math.min(contribution-offset,zone.limit-first)
      seats.push({...old[0],from:from+offset,until:from+offset+n,first,limit:first+n,venue:zone.room,
        zone:zone.zone,source:zone.layout.source,issued:zone.layout.issued,verified:zone.verified,
        estimated:edit?false:old[0].estimated,changedSite:v.site!==s.site})
      offset+=n;first+=n
    }
    return {...m,contribution,confirmed:total?.total??m.confirmed,confirmation:total?.providerRevision??m.confirmation}
  })
  if(!first)return null
  const time=edit?.kind==='replace'?{...p.provenance.time,source:edit.reason,date:clock.at(instant).date,
    calendar:a.sourceDate,estimated:false}:p.provenance.time
  return {...p,revision,members,count:first,seats,allocation:p.meeting+'/change/'+serial,roomIds:hall.ids,
    start,end,appointmentStart:active?p.appointmentStart:start,startMinute:a.minute,endMinute:b.minute,date:a.date,
    approach:active?instant:Math.max(instant,start-600000),admit:!active,building:v.parent,
    number:v.number??v.exam!.registryName!,level:v.floor,site:v.site,route:v.doors.length?v.doors:null,
    admission:v.admission,rule:v.rule,operator:v.teaching,capacity:hall.capacity,
    physical:hall.zones.every(z=>z.verified)?hall.capacity:null,
    provenance:{time,placement:edit?{source:edit.reason,estimated:false}:p.provenance.placement}}
}

// A correction may move a complete split sitting in one batch, but must
// never move just its overflow to a different instant or create a clash.
export function validateSittings(data:Index,reservations:Booking[],instant:number){
  const sessions=new Map<string,Booking>()
  const constraints=new Map<string,Set<string>>()
  const notices=new Map(data.finals?.notices?.map(n=>[n.id,n]))
  for(const b of reservations){
    if(b.component!=='EXAM'||b.end<=instant)continue
    for(const p of b.papers){
      if(!b.seats.some(s=>s.paper===p.id))continue
      const old=sessions.get(p.id)
      if(old){
        if(old.appointmentStart!==b.appointmentStart||old.end!==b.end)throw Error('Split sitting at different times '+p.id)
        continue
      }
      sessions.set(p.id,b)
      const notice=notices.get(p.id)
      for(const token of [...p.cohorts.map(k=>'cohort/'+k),...(notice?.writers??[]).map(k=>'writer/'+k)]){
        const list=constraints.get(token)??new Set<string>()
        for(const id of list){
          const other=sessions.get(id)!
          if(other.start<b.end&&b.start<other.end)throw Error('Exam conflict '+id+' and '+p.id)
        }
        list.add(p.id);constraints.set(token,list)
      }
    }
  }
}
