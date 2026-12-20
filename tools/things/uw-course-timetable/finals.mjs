import {examFixture,december,mc,other,phr,main,small,gym,upstairs,dated,section} from './fixtures.mjs'
import {options} from './cases.mjs'

export function finalOptions(n){
  const four=[540,750,960,1170]
  const periods=['2026-04-09','2026-08-07',december].map(d=>examFixture([10,10,10,10],['MC'],d,four))
  const joint=examFixture([20,31,51,75],['GYM','MC'])
  joint.sections[2].component='LAB'
  joint.finals.notices=[{...dated,id:'joint',sections:['F0','F1']},{...dated,id:'exempt',sections:['F3'],status:'exempt'}]
  // A linked lab contributes no additional writers.
  joint.sections[2]={...section('F2',510,51),component:'LAB',equipment:'flex',related:['001','']}
  joint.venues.push({...joint.venues.find(v=>v.id===mc),id:'fixture/lab',number:'test',type:'lab',equipment:['flex']})
  delete joint.sections[2].patterns[0].room
  const pharmacy=examFixture([37,86],['PHR','MC','GYM'])
  for(const s of pharmacy.sections)s.site='Kitchener'
  const short=examFixture([20,30],['MC'])
  short.finals.notices[1].when.end=600
  return {n,mc,other,phr,main,small,gym,upstairs,december,town:options(5).town,periods,joint,pharmacy,short,
    split:examFixture(),shared:examFixture([20,30],['MC']),full:examFixture([995],['GYM','AA'])}
}

// Run the same checks in Node and inside the frozen game. No globals other
// than the loopback bridge are needed after Playwright serializes this function.
export function finalCases({n,mc,phr,main,small,gym,upstairs,december,town,periods,joint,pharmacy,short,split,shared,full,qa}){
  const q=qa??walk.timetableQA,at=(m,d=december)=>q.pin(d,m)
  const check=(ok,message)=>{if(!ok)throw Error('Finals '+n+' '+message)}
  const same=(got,want,name)=>check(JSON.stringify(got)===JSON.stringify(want),name+' '+JSON.stringify(got))
  const make=(input,m=500)=>q.examFixture(input,at(m,input.finals.notices[0]?.when?.date??december),town)
  const change=(input,total)=>{
    const copy=structuredClone(input)
    copy.sections[0].total=copy.sections[0].cap=total
    return copy
  }
  const reject=(input,reason)=>{
    let problem
    try{q.install(input)}catch(e){problem=String(e)}
    check(problem?.includes(reason),'unexpected rejection '+problem)
    return problem
  }
  const snapshot=(t,place,m)=>t.flow(place,at(m))
  const readings=(t,place,m)=>{
    const f=snapshot(t,place,m)
    return [f.incoming,f.inside,f.departing]
  }
  try{
    if(n===7){
      let t=make(split)
      const a=at(540),b=at(690),book=t.roomAt(main,a)
      same([book.count,t.roomAt(small,a).allocation,t.roomAt(gym,a).allocation],[857,book.allocation,book.allocation],'one gym')
      const overflow=t.roomAt(mc,a)
      same([overflow.count,overflow.capacity,overflow.capacity-overflow.count],[43,50,7],'hall')
      const places=[0,856,857,899,900].map(i=>{
        const answer=t.exam('F0',i)
        return answer&&[answer.venue,answer.zone,answer.index]
      })
      same(places,[[gym,1,0],[gym,8,856],[mc,null,0],[mc,null,42],null],'ordinals')
      same(book.seats.map(s=>s.limit-s.first),[104,107,108,108,95,95,120,120],'main sections')
      const counts=[529,530,540,690,700].map(m=>readings(t,'campus',m))
      same(counts,[[0,0,0],[900,0,0],[0,900,0],[0,0,900],[0,0,0]],'flows')
      for(const id of [main,small]){
        const exclusive=(from,until)=>t.bookings(id,from,until).length===0
        same([exclusive(a-1,a),exclusive(a,b),exclusive(b,b+1)],[true,false,true],'gym lock')
      }
      const resident='p0161'
      q.assignments(resident,[{section:'F0',role:'student',from:at(0),until:null,ordinal:857}])
      same(t.itinerary(resident,a,b).map(it=>it.roomIds[0]),[mc],'split itinerary')
      same([snapshot(t,gym,530).remaining.incoming,snapshot(t,mc,530).remaining.incoming],[857,42],'split ambient')
      q.interruptAt(a)
      const pause=q.skip('pause',b)
      check(pause.status==='interrupted'&&pause.reached===a,'interruption')
      t=q.restore()
      check(t.exam('F0',857).booking.phase==='active','restore at admission')
      check(q.skip('continue',b).status==='complete','resume')
      same(t.roomAt(gym,b).status,'free','release')
      t=make(change(split,907))
      same(t.exam('F0',906).index,49,'last hall seat')
      const tooMany=reject(change(split,908),'Insufficient exam places')
      same(t.roomAt(mc,a).count,50,'atomic rejection')
      t=make(full)
      same(t.roomAt(upstairs,a).seats.map(s=>s.limit-s.first).slice(-2),[66,72],'upstairs zones')
      same([t.exam('F0',994).venue,t.exam('F0',994).zone,snapshot(t,'PAC',540).inside],[upstairs,10,995],'whole building')
      const extra=reject(change(full,996),'Insufficient exam places')
      t=make(shared)
      const hall=t.roomAt(mc,a),ranges=hall.seats.map(s=>[s.first,s.limit])
      same(ranges,[[0,20],[20,50]],'shared')
      same([hall.papers.length,t.bookings(mc,a,b).length,t.exam('F1',0).index],[2,1,20],'same lock')
      reject(change(shared,21),'Insufficient exam places')
      reject(short,'Insufficient exam places')
      t=make(pharmacy)
      const local=t.exam('F1',0),remote=t.exam('F1',50)
      same([local.origin,local.venue,local.changedSite,remote.origin,remote.changedSite,remote.booking.site],
        ['Kitchener',phr,false,'Kitchener',true,'Waterloo'],'Pharmacy overflow')
      same([snapshot(t,'Kitchener',540).inside,snapshot(t,'Waterloo',540).inside],[50,73],'site totals')
      return {places,counts,ranges,tooMany,extra,interruption:pause.status,pharmacy:[local.venue,remote.venue]}
    }
    if(n===8){
      const results=[]
      for(const data of periods){
        const t=make(data),d=data.finals.notices[0].when.date
        const list=t.bookings(mc,at(0,d),at(1439,d))
        const result=[list.reduce((n,b)=>n+b.endMinute-b.startMinute,0),
          ...list.slice(1).map((b,i)=>b.startMinute-list[i].endMinute),list.at(-1).endMinute]
        same(result,[600,60,60,60,1320],'slots '+d)
        for(const b of list){
          same([t.roomAt(mc,b.start-1).status,t.roomAt(mc,b.start).status,t.roomAt(mc,b.end-1).status,
            t.roomAt(mc,b.end).status],['free','booked','booked','free'],'endpoints')
        }
        results.push({d,result})
      }
      let t=make(periods[2])
      const emergency='2026-12-23',sunday='2026-12-13'
      const count=d=>t.bookings(mc,at(0,d),at(1439,d)).length
      for(const d of [sunday,emergency]){
        same(count(d),0,'no ordinary exams')
        const invalid=structuredClone(periods[2])
        invalid.finals.notices[0].when.date=d
        reject(invalid,'Ineligible exam day')
      }
      const edit={kind:'replace',meeting:t.exam('F0',0).booking.meeting,room:mc,reason:'Emergency replacement',
        start:at(540,emergency),end:at(690,emergency)}
      same(q.apply(t.status().revision,'emergency',[edit]).status,'accepted','emergency edit')
      t=q.restore()
      same([count(december),count(emergency),count(sunday)],[3,1,0],'one replacement after reload')
      const estimated=input=>{
        const s=make(input),b=s.exam('F0',0).booking
        same([b.count,b.papers.length,b.provenance.time.estimated,s.exam('F2',0),s.exam('F3',0)],[51,1,true,null,null],'joint')
        return [b.group,b.date,b.startMinute,b.roomIds,b.seats.map(x=>[x.section,x.first,x.limit])]
      }
      const original=estimated(joint)
      const flipped=structuredClone(joint)
      flipped.sections.reverse();flipped.venues.reverse();flipped.finals.notices.reverse()
      same(estimated(flipped),original,'stable order')
      return {results,emergency:[3,1,0],original}
    }
    throw Error('Unknown finals case')
  }finally{q.dispose()}
}

export function registryCases({data,next,mc,qa}){
  const q=qa??walk.timetableQA
  const check=(ok,label)=>{if(!ok)throw Error('Registry '+label)}
  const instant=q.pin('2026-12-10',540)
  const original=q.examFixture(data,instant-60000)
  const b=original.roomAt(mc,instant)
  const split=structuredClone(data),room=split.venues.find(v=>v.id===mc)
  split.venues=[{...room,id:'successor-left'},{...room,id:'successor-right'}]
  let denied=false
  try{q.install(split)}catch(e){denied=String(e).includes('Unknown or duplicate exam venue')}
  check(denied&&original.roomAt(mc,instant).allocation===b.allocation,'no automatic transfer')
  const renumbered=structuredClone(data)
  renumbered.venues[0].number='2065X'
  q.install(renumbered)
  const same=original.roomAt(mc,instant)
  check(same.allocation===b.allocation&&same.number==='2065X','renumber')
  q.dispose()
  const fallback={...data,year:2032}
  const future=q.examFixture(fallback,q.pin('2032-09-01',0))
  const estimate=future.exam('F0',0).booking
  check(estimate.date.startsWith('2032-12-')&&estimate.provenance.time.estimated&&estimate.provenance.placement.estimated,'fallback')
  q.dispose()
  const rollover=q.pin('2027-01-01',0)
  const {clock,service,dispose}=q.isolated(data,rollover-1,next)
  try{
    check(clock.step(.001).status==='complete'&&service.status().term==='1271'&&
      service.roomAt(mc,rollover).status==='free'&&service.roomAt(mc,instant).status==='unknown','rollover')
    return {denied,number:same.number,estimatedDate:estimate.date,rollover:service.status().term}
  }finally{dispose()}
}
