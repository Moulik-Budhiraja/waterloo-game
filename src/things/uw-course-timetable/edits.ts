import {integer} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {reseat,validateSittings} from './reseat.ts'
import {ineligible} from './allocate.ts'
import {index,type Index,type TermData,type Booking,type Change} from './schedule.ts'
import {reference,type Batch,type Edit,type Historical} from './save.ts'

export class Conflict extends Error {}

// A single pass over the old allocations allows a swap without a transient
// double booking. Validate the complete replacement index before publication.
export function revise(clock:GameClock,data:Index,instant:number,serial:string,edits:Edit[],revision:string){
  const reservations:Booking[]=[],changes:Change[]=[]
  const sections=new Map(data.sections.map(s=>[s.key,s]))
  const touched=new Set<Edit>()
  const totals=new Map(edits.filter(e=>e.kind==='total').map(e=>[e.section,e]))
  const closed=edits.filter(e=>e.kind==='close')
  const corrections=new Map(edits.filter(e=>e.kind==='move'||e.kind==='replace'||e.kind==='cancel').map(e=>[e.meeting,e]))
  for(const previous of data.reservations){
    const p=previous
    if(p.end<=instant){reservations.push(p);continue}
    const closures=closed.filter(e=>p.roomIds.includes(e.room)&&e.date===p.date)
    const closure=closures[0]
    const edit=corrections.get(p.meeting)
    if(!closure&&!edit&&!p.sections.some(key=>totals.has(key))){reservations.push(p);continue}
    if(edit)touched.add(edit)
    for(const c of closures)touched.add(c)
    const active=p.start<=instant
    const cancel=edit?.kind==='cancel'||(!edit&&!!closure)
    const reason=edit?.reason??closure?.reason??'Confirmed enrolment'
    let next:Booking|null=null
    if(!cancel&&p.component==='EXAM'){
      for(const key of p.sections)if(totals.has(key))touched.add(totals.get(key)!)
      try{next=reseat(clock,data,p,instant,edit,totals,revision,serial)}
      catch(e){throw new Conflict(String(e))}
      if(next){
        if(closed.some(c=>c.date===next!.date&&next!.roomIds.includes(c.room))||
          data.changes.some(c=>c.closure&&c.previous.date===next!.date&&
            c.previous.roomIds.some(id=>next!.roomIds.includes(id))))throw new Conflict('Exam venue closed')
        reservations.push(next)
      }
    }else if(!cancel){
      const room=edit?.room??p.roomIds[0]
      const v=data.venues.get(room)
      const date=edit?.kind==='replace'?clock.at(edit.start).date:p.date
      if(!v||closed.some(e=>e.room===room&&e.date===date)||
        data.changes.some(c=>c.closure&&c.previous.date===date&&c.previous.roomIds.includes(room)))
        throw new Conflict('Missing or closed room '+room)
      const shared=new Map<string,number>()
      const members=p.members.map(m=>{
        const total=totals.get(m.key)
        if(total)touched.add(total)
        const confirmed=total?.total??m.confirmed
        let contribution=confirmed??m.total??m.cap!
        const group=sections.get(m.key)!.sharedTotal
        if(group){
          if(shared.has(group)){
            if(contribution!==shared.get(group))throw new Conflict('Inconsistent shared total '+group)
            contribution=0
          }else shared.set(group,contribution)
        }
        return {...m,confirmed,confirmation:total?.providerRevision??m.confirmation,contribution}
      })
      const count=integer(members.reduce((n,m)=>n+m.contribution,0),0,Number.MAX_SAFE_INTEGER)
      const issue=ineligible(v,{members:p.sections.map(key=>({s:sections.get(key)!,id:key})),count})
      if(issue)throw new Conflict(issue+' '+p.meeting)
      const start=edit?.kind==='replace'?edit.start:Math.max(instant,p.start)
      const end=edit?.kind==='replace'?edit.end:p.end
      const a=clock.at(start),b=clock.at(end)
      if(start<instant||end<=start||active&&start!==instant||start<data.first||end>=data.last||
        a.date!==b.date||a.closed&&a.date!==p.date)throw new Conflict('Invalid replacement interval')
      next={...p,revision,members,count,allocation:p.meeting+'/change/'+serial,roomIds:[room],start,end,
        appointmentStart:active?p.appointmentStart:start,startMinute:a.minute,endMinute:b.minute,date:a.date,weekday:a.teachingWeekday,
        approach:active?instant:Math.max(instant,start-600000),admit:!active,
        building:v.parent,number:v.number,level:v.floor,site:v.site,route:v.doors.length?v.doors:null,
        admission:v.admission,rule:v.rule,operator:v.teaching,capacity:v.limit,physical:v.physical,
        provenance:{time:edit?.kind==='replace'?{...p.provenance.time,source:reason,date:clock.at(instant).date,estimated:false}:p.provenance.time,
          placement:edit?{source:reason,estimated:false}:p.provenance.placement}}
      reservations.push(next)
    }
    // A forced move continues the same appointment. Only a cancellation
    // releases the group to the corridor at the cut.
    if(p.start<instant)reservations.push({...p,end:instant,endMinute:clock.at(instant).minute,dismiss:!next})
    changes.push({instant,revision,previous,next,reason,closure:!!closure})
  }
  if(touched.size!==edits.length)throw new Conflict('Unmapped or completed appointment')
  const batch:Batch={instant,serial,edits,revision,year:data.year,term:data.term,previous:changes.map(c=>reference(c.previous))}
  try{
    if(changes.some(c=>c.previous.component==='EXAM'))validateSittings(data,reservations,instant)
    return {data:index({...data,reservations,revision},[...data.changes,...changes]),batch,changes}
  }catch(e){throw new Conflict(String(e))}
}

export function replay(clock:GameClock,data:Index,batches:Batch[]){
  const source=data.revision
  for(const [i,batch] of batches.entries()){
    if(batch.term!==data.term||batch.year!==data.year)continue
    const result=revise(clock,data,batch.instant,batch.serial,batch.edits,source+'~'+(i+1))
    if(JSON.stringify(result.batch.previous)!==JSON.stringify(batch.previous))
      throw new Conflict('Unmappable prior allocation '+batch.serial)
    data=result.data
  }
  return data
}

// Keep only the sparse differences between an installed correction and
// committed history. Never serialize the term index. Replay edits on top of
// these original allocations so earlier segments survive a cold reload too.
export function reconcile(clock:GameClock,base:TermData,old?:Index,source?:string,saved?:Historical[]){
  const pinned=new Map((saved??old?.history??[]).filter(p=>p.start>=base.first&&p.start<base.last).map(p=>[p.meeting,p]))
  if(old?.first===base.first&&source!==base.revision){
    const now=clock.now().instant
    const originals=new Map(old.reservations.map(b=>[b.meeting,b]))
    for(const c of [...old.changes].reverse())originals.set(c.previous.meeting,c.previous)
    const replacements=new Map(base.reservations.map(b=>[b.meeting,b]))
    for(const b of originals.values()){
      if(b.start>=now)continue
      const replacement=replacements.get(b.meeting)
      if(!replacement)throw new Conflict('Missing past meeting '+b.meeting)
      if(b.start!==replacement.start||b.end!==replacement.end||b.roomIds[0]!==replacement.roomIds[0]||
        b.members.some((m,i)=>m.contribution!==replacement.members[i]?.contribution)){
        if(b.component==='EXAM')throw new Conflict('Changed historical exam '+b.meeting)
        pinned.set(b.meeting,{meeting:b.meeting,revision:b.revision,room:b.roomIds[0],start:b.start,end:b.end,
          counts:b.members.map(m=>m.contribution)})
      }
    }
  }
  if(!pinned.size)return
  base.history=[...pinned.values()]
  base.reservations=base.reservations.map(b=>{
    const p=pinned.get(b.meeting)
    if(!p)return b
    pinned.delete(b.meeting)
    const v=base.venues.get(p.room),a=clock.at(p.start),end=clock.at(p.end)
    if(b.component==='EXAM'||!v||p.counts.length!==b.members.length||a.date!==b.date||end.date!==b.date||v.site!==b.site)
      throw new Conflict('Unmappable historical allocation '+b.meeting)
    const count=integer(p.counts.reduce((sum,n)=>sum+n,0),0,Number.MAX_SAFE_INTEGER)
    return {...b,start:p.start,appointmentStart:p.start,approach:p.start-600000,end:p.end,revision:p.revision,
      startMinute:a.minute,endMinute:end.minute,roomIds:[v.id],building:v.parent,number:v.number,level:v.floor,
      admission:v.admission,rule:v.rule,operator:v.teaching,capacity:v.limit,physical:v.physical,
      route:v.doors.length?v.doors:null,count,forecast:count,
      members:b.members.map((m,i)=>({...m,contribution:p.counts[i]}))}
  })
  if(pinned.size)throw new Conflict('Unresolved historical allocations')
}
