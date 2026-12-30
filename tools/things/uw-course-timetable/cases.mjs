import {readFileSync} from 'node:fs'
import {mc,other,day,fixture,section} from './fixtures.mjs'

export function options(n){
  const joint=fixture()
  joint.sections[1].total=20
  joint.sections[1].heldWith=['TEST C LEC 001']
  joint.sections.push(section('C',600,31))
  const town=JSON.parse(readFileSync('public/assets/population.json'))
  const household=town.households.find(h=>h.members.includes('p0161'))
  const people=town.people.filter(p=>household.members.includes(p.id))
  return {n,mc,other,day,input:fixture(),joint,town:{people,households:[{...household,vehicles:[]}],fleet:[],edges:[]}}
}

// Serialized into the frozen game by Playwright. All inputs are detached
// and run against the same service, clock and resident implementation.
export async function cases({n,mc,other,day,input,joint,town,qa}){
  const q=qa??walk.timetableQA
  const zero=q.pin(day,0),at=m=>zero+m*60000
  const resident='p0161'
  const assignment={section:'B',role:'student',from:zero,until:null,ordinal:15}
  const check=(condition,name)=>{if(!condition)throw Error('Timetable '+n+' '+name)}
  const equal=(a,b,name)=>check(JSON.stringify(a)===JSON.stringify(b),name+' '+JSON.stringify(a))
  const counts=f=>[f.departing,f.incoming,f.inside]
  const records=()=>q.inspect().events.flatMap(g=>g.records)
  const trace=()=>records().map(e=>[e.instant,e.kind,e.booking.meeting,e.booking.allocation,e.revision])
  const begin=(m,data=input)=>q.create(data,at(m),town)
  try{
    if(n===4){
      const t=q.create(input,at(590)-1)
      const readings=[],clients={}
      for(const [name,place] of [['room',mc],['building','MC'],['planner','campus'],['ambience','MC'],
        ['calendar','Waterloo'],['routines',mc]]){
        const groups=clients[name]=[]
        t.subscribe({place},g=>groups.push([g.instant,g.records.map(r=>r.kind),counts(g.flow),g.revision]))
      }
      for(const ms of [1,599999,1,4800000,600000]){
        check(q.advanceMs(ms).status==='complete','step')
        const time=q.inspect().instant
        const sample=counts(t.flow(mc,time))
        for(const id of ['MC','Waterloo','campus'])equal(counts(t.flow(id,time)),sample,'place '+id)
        readings.push(sample)
      }
      equal(readings,[[40,51,0],[40,51,0],[0,0,51],[51,0,0],[0,0,0]],'demand')
      for(const stream of Object.values(clients))equal(stream,clients.room,'observers')
      equal(clients.room.map(g=>g[1]),[['dismiss','approach'],['clear','begin'],['dismiss'],['clear']],'order')
      equal(clients.room.map(g=>g[0]),[590,600,680,690].map(at),'timestamps')
      const c=begin(589,joint)
      q.advanceMs(60000)
      const approaches=records().filter(e=>e.kind==='approach')
      equal(approaches.map(e=>[e.booking.sections,e.booking.count]),[[['B','C'],51]],'joint')
      const before=q.inspect()
      for(let i=0;i<20;i++){c.roomAt(mc);c.flow('MC');c.itinerary(resident,at(590),at(690))}
      equal(q.inspect(),before,'read effects')
      return {readings,clients,joint:approaches[0].booking.sections,writes:before.writes}
    }
    if(n===5){
      let t=begin(590)
      const itinerary=()=>t.itinerary(resident,at(500),at(700))
      const b=t.next(mc,at(590)),meeting=b.meeting
      const edits=[{kind:'move',meeting,room:other,reason:'Room correction'}]
      equal(itinerary(),[],'no inferred registration')
      check(q.assignments(resident,[assignment]).status==='committed','assign')
      const initial=itinerary()
      equal([initial.length,initial[0].ordinal,initial[0].role,t.flow(mc).remaining.incoming],[1,15,'student',50],'assignment')
      const facts=q.inspect(resident).facts
      equal(facts.map(([key])=>JSON.parse(key)[2]),['section/B'],'only enrolment')
      q.advanceMs(300000)
      const move=q.apply(input.revision,'m',edits)
      equal(move.status,'accepted','move')
      equal([t.roomAt(mc).status,t.flow(mc).incoming,t.flow(other).incoming,t.flow(other).remaining.incoming,
        t.flow(mc,at(594)).incoming],['free',0,51,50,51],'reroute')
      equal([itinerary().length,itinerary()[0].previous.roomIds[0],itinerary()[0].roomIds[0]],[1,mc,other],'changed reminder')
      const before=trace(),cancel=[{kind:'cancel',meeting,reason:'Called off'}]
      equal([q.apply(input.revision,'m',edits).status,q.apply(input.revision,'m',cancel).status,
        q.apply(input.revision,'stale',cancel).status],['duplicate','invalid','stale'],'serial')
      equal(trace(),before,'deduplication')
      q.advanceMs(300000)
      check(t.roomAt(other).meeting===meeting,'new lock')
      q.advanceMs(600000)
      const close=q.apply(move.revision,'c',[{kind:'close',room:other,date:day,reason:'Storm closure'}])
      equal([close.status,close.conflicts],['accepted',[meeting]],'closure')
      const [segment]=t.bookings(other,at(590),at(680))
      equal([segment.end-segment.start,t.roomAt(other).status,t.flow(other).departing],[600000,'free',51],'cut')
      check(itinerary()[0].cancelled,'cancelled reminder')
      q.advanceMs(300000)
      const emitted=trace()
      t=q.restore()
      equal([t.flow(other).departing,t.flow(other,at(620)-1).departing,t.flow(other,at(620)).departing],[51,51,0],'recovery')
      equal(trace(),emitted,'no replay')
      equal(q.inspect(resident).facts,facts,'no attendance')
      equal([records().filter(e=>e.reroute).length,records().filter(e=>e.kind==='dismiss').length],[1,1],'one reroute and release')
      const variants=[]
      for(const minute of [589,595]){
        t=begin(589)
        if(minute===595)q.advanceMs(360000)
        check(q.apply(input.revision,'cancel',cancel).status==='accepted','cancel')
        q.advanceMs((700-minute)*60000)
        variants.push([records().filter(e=>e.kind==='approach').length,records().filter(e=>e.withdrawn).length])
        check(t.roomAt(mc,at(600)).status==='free','cancelled lock')
      }
      equal(variants,[[0,0],[1,1]],'withdrawal')
      t=begin(590)
      q.assignments(resident,[{...assignment,blocked:true}])
      q.advanceMs(600000)
      equal([itinerary()[0].obstacle,t.roomAt(mc).meeting,q.inspect(resident).facts.length],['blocked',meeting,1],'no check-in')
      const blocked=itinerary()[0].obstacle
      // Extra case. Apply the same move after admission and compare the
      // calendar and both academic lock consumers with the earlier reroute.
      t=begin(590)
      q.assignments(resident,[assignment])
      const locks=[]
      t.subscribe({place:mc,kinds:['changed']},()=>locks.push(t.bookings(mc,at(610),at(680)).length))
      t.subscribe({place:other,kinds:['changed']},()=>locks.push(t.bookings(other,at(610),at(680)).length))
      q.advanceMs(1200000)
      check(q.apply(input.revision,'forced',edits).status==='accepted','forced move')
      equal(locks,[0,1],'exclusive lock transfer')
      equal([itinerary().length,itinerary()[0].segments.length,t.flow(mc).departing,t.flow(other).inside],
        [1,2,0,51],'continued class')
      q.advanceMs(4800000)
      const transfer=records().filter(e=>e.booking.meeting===meeting).map(e=>e.kind)
      equal(transfer,['changed','begin','changed','dismiss','clear'],'single admission and dismissal')
      return {emitted,variants,close,blocked,minutes:(segment.end-segment.start)/60000,transfer,locks}
    }
    if(n===6){
      let t=begin(589)
      q.interruptAt(at(600))
      const before=q.inspect(),preview=q.preview('1',at(690))
      equal([preview.status,preview.reached],['interrupted',at(600)],'preview')
      equal(q.inspect(),before,'preview isolation')
      const first=q.skip('1',at(690))
      equal([first.status,t.roomAt(mc).group,first.reached-first.old],['interrupted','B',660000],'stop')
      const second=q.skip('2',at(690))
      equal([second.status,second.reached-second.old],['complete',5400000],'resume')
      const skipped=trace(),state=counts(t.flow(mc)),stop=q.inspect()
      q.skip('1',at(690));q.skip('2',at(690))
      equal(q.inspect(),stop,'reused receipts')
      check(stop.events.every(e=>e.skipped),'skip flag')
      t=begin(589)
      let calls=0
      const off=t.subscribe({},()=>{calls++;off();off()})
      t.subscribe({},()=>{throw Error('observer fault')})
      const observed=[]
      t.subscribe({},e=>observed.push(e.instant))
      for(const ms of [60000,600000,4800000,600000])q.advanceMs(ms)
      equal([trace(),counts(t.flow(mc)),calls,observed.length],[skipped,state,1,4],'step equivalence')
      t=begin(599)
      const prior=q.inspect()
      q.fail('reduce')
      const failure=q.skip('3',at(600))
      check(failure.status==='failed','failed reducer')
      equal(q.inspect(),prior,'rollback')
      q.fail('')
      check(q.skip('3',at(600)).status==='complete'&&t.roomAt(mc).group==='B','retry')
      t=begin(589)
      q.fail('storage')
      const interrupted=q.skip('4',at(600))
      const interruptedState=q.inspect()
      check(interrupted.durable&&interruptedState.status.pending&&!interruptedState.durable&&
        interruptedState.clockWrites===1,'journal only')
      q.fail('')
      t=q.restart()
      const repaired=q.inspect()
      equal([repaired.status.recovered,repaired.saved.receipts.length,repaired.writes,t.roomAt(mc).group],[1,1,1,'B'],'receipt repair')
      q.skip('4',at(600))
      equal(q.inspect(),repaired,'durable dedup')
      t=q.restart()
      equal([q.inspect().status.recovered,q.inspect().writes],[0,1],'second restart')
      let corrupt=false
      const good=q.inspect()
      try{q.restore({...good.saved,transaction:-1})}catch{corrupt=true}
      check(corrupt,'corrupt rejection')
      equal(q.inspect(),good,'protected bytes')
      const life=await q.lifecycle()
      equal([life.failed,life.subscriptions,life.stale,life.status.revision],[true,1,false,input.revision],'generation')
      check(q.query(mc,at(600)).group==='B','restarted bookings')
      return {skipped,state,calls,observed,failure:failure.error,repair:repaired.saved.receipts,life,corrupt}
    }
    throw Error('Unknown check '+n)
  }finally{q.dispose()}
}
