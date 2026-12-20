// Offline proof only. Keep all registry identities and course totals, but
// replace authorization and desk counts in the detached exam projection.
// Neither this module nor these overrides enter the release generator.
import {readTerm} from './audit.mjs'
import {gym,upstairs,dated,phr,fixture} from './fixtures.mjs'
import {terms} from '../../../src/things/uw-course-timetable/source.ts'

export function publicInput(term,registry,venues){
  const {revision,sections}=readTerm(term)
  return {term,year:terms[term].year,revision,registry,sections,venues,finals:{layouts:[]}}
}
export function projection(input){
  const {sections,venues}=structuredClone(input)
  const layouts=[]
  // PHR 1008 has no draft ID. Never attribute that sample to another room.
  venues.push(fixture().venues.find(v=>v.id===phr))
  for(const v of venues){
    const pac=v.id===gym?'GYM':v.id===upstairs?'AA':undefined
    if(!pac&&(!v.site||!v.limit||!['classroom','lecture hall'].includes(v.type)))continue
    const limit=pac==='GYM'?857:pac==='AA'?138:Math.floor(v.limit/2)
    v.exam={...v.exam,limit,physical:limit}
    v.teaching='test only/'+v.id;v.admission='yes';v.rule='QA only'
    layouts.push({room:v.id,pac,...dated})
  }
  const lectures=sections.filter(s=>s.component==='LEC'&&(s.total??s.cap)>0)
  const groups=new Map()
  for(const s of lectures){
    s.patterns=[]
    const id=[s.term,s.subject,s.catalogue].join('/')
    if(!groups.has(id))groups.set(id,{id,sections:[],...dated})
    groups.get(id).sections.push(s.key)
  }
  return {...input,revision:'projection/'+input.revision,registry:'projection/'+input.registry,
    sections:lectures,venues,finals:{layouts,notices:[...groups.values()]}}
}

// Serialized unchanged into the game. Build a second room list from section
// reads, not from roomAt or the internal room index. Drop all service handles
// before replaying it. The detached service has no scene or camera reference.
export function sweep({input,qa}){
  const q=qa??walk.timetableQA
  const check=(ok,label)=>{if(!ok)throw Error('Projection '+label)}
  const month={1265:'05',1269:'09',1271:'01',1275:'05'}[input.term]
  const last={1265:'08-31',1269:'12-31',1271:'04-30',1275:'08-31'}[input.term]
  const start=q.pin(input.year+'-'+month+'-01',0),end=q.pin(input.year+'-'+last,1439)
  const {clock,service:t,dispose}=q.isolated(input,start)
  const lists=new Map(input.venues.map(v=>[v.id,[]])),seen=new Set(),papers=new Map(),times=new Map()
  let writers=0,blocks=0,reads=0,expected=0
  const hit=(time)=>times.set(time,(times.get(time)??0)+1)
  try{
    for(const s of input.sections){
      const n=s.total??s.cap
      expected+=n
      const bookings=t.meetings(s.key,start,end)
      const ranges=[]
      for(const b of bookings){
        ranges.push(...b.seats.filter(x=>x.section===s.key))
        if(seen.has(b.allocation))continue
        seen.add(b.allocation)
        const d=clock.at(b.start)
        check(d.phase==='exams'&&!d.emergency&&d.dayOfWeek!==0&&!d.closed&&
          [540,750,960,1170].includes(d.minute)&&b.end-b.start===9000000,'calendar')
        for(const id of b.roomIds)lists.get(id).push(b)
        hit(b.approach);hit(b.start);hit(b.end);hit(b.end+600000)
        let cursor=0
        for(const x of b.seats){
          check(x.first===cursor&&x.until-x.from===x.limit-x.first&&x.limit>x.first,'desk reuse')
          if(papers.has(x.paper))check(papers.get(x.paper)===b.start,'split time')
          papers.set(x.paper,b.start)
          cursor=x.limit;blocks++
        }
        check(cursor===b.count&&cursor<=b.capacity,'capacity')
        writers+=b.count
      }
      let ordinal=0
      for(const r of ranges.sort((a,b)=>a.from-b.from)){
        check(r.from===ordinal&&r.until>ordinal,'writer reuse')
        for(const i of [r.from,r.until-1]){
          const seat=t.exam(s.key,i)
          check(seat.index===r.first+i-r.from&&seat.venue===r.venue,'writer mapping')
        }
        ordinal=r.until
      }
      check(ordinal===n&&t.exam(s.key,n)===null,'unmapped writer')
    }
    check(expected===writers&&papers.size===input.finals.notices.length,'phantom or missing final')
    const boundaries=[...times.keys()].sort((a,b)=>a-b)
    const peak=boundaries.reduce((a,b)=>!a||times.get(b)>times.get(a)?b:a,0)
    const summary={term:input.term,revision:input.revision,rooms:lists.size,papers:papers.size,writers,
      reservations:seen.size,blocks,peak,simultaneous:times.get(peak)??0,boundaries:boundaries.length}
    for(const [id,list] of lists){
      list.sort((a,b)=>a.start-b.start)
      for(let i=1;i<list.length;i++)check(list[i-1].end<=list[i].start,'room overlap')
      let i=0
      for(const time of boundaries)for(let ms=time-1;ms<=time+1;ms++){
        while(i<list.length&&list[i].end<=ms)i++
        const b=list[i],got=t.roomAt(id,ms)
        check(b&&b.start<=ms?got.allocation===b.allocation:got.status==='free','room '+id)
        reads++
      }
    }
    if(peak){
      const revisions=[]
      for(const name of ['calendar','ambience','planner','routines','booking','phone'])
        t.subscribe(undefined,e=>{if(e.instant===peak)revisions.push([name,e.revision,e.records.length])})
      const before=peak-1
      check(clock.skip({owner:'proof',reason:'boundary',id:'before',untilMs:before}).status==='complete','advance')
      check(clock.step(.001).status==='complete','peak')
      check(revisions.length===6&&revisions.every(([,rev,n])=>rev===input.revision&&n===summary.simultaneous),'consumers')
      summary.clients=revisions.length
      summary.counts=['departing','incoming','inside'].map(k=>t.flow('campus',peak)[k])
    }
    const instant=q.pin(input.term==='1269'?'2026-10-06':input.year+'-'+month+'-01',590)
    const mc=lists.get('room-000176').find(b=>b.start<=instant&&instant<b.end)
    return {...summary,reads,instant,expected:mc?.allocation??'free'}
  }finally{dispose()}
}
