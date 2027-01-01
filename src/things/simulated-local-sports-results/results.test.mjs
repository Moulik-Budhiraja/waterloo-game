import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRules,accepts as sportsSave} from '../sports-rules/index.ts'
import {createCalendar} from '../sports-rules/fixtures.ts'
import {edition,verify,matchId} from './edition.ts'
import {createResults,accepts} from './index.ts'
const derby=edition.games.find(g=>g.row==='warriors-9409'),opener=edition.games.find(g=>g.row==='ohl-2026-5')
function trial(rows,at,save){
  const skill=()=>50
  let t=at
  const engine=createRules({now:()=>t,skill,saved:save?.sports,calendar:createCalendar({skill,rows:[]})})
  const owner=createResults(engine.service,()=>t,{rows,saved:save?.results,equal:true})
  return {engine,...owner,step(time,dt=.05){t=time;engine.update(dt)},dump(){
    const sports=engine.save(),results=owner.save()
    assert(sportsSave(sports));assert(accepts(results))
    return structuredClone({sports,results})
  }}
}
test('numbered draws, original years, calendar correction, audit and checksum',async()=>{
  await verify(edition)
  await assert.rejects(verify({...edition,fingerprint:'bad'}),/checksum/)
  const all=edition.games,ohl=all.filter(g=>g.competition==='ohl')
  assert.equal(ohl.length,684)
  assert.equal(ohl.filter(g=>g.home==='kitchener').length,34)
  assert.equal(ohl.filter(g=>g.away==='kitchener').length,34)
  assert.equal(all.filter(g=>g.sport==='football'&&g.counts).length,44)
  const city=all.find(g=>g.row==='cbl-2027-17')
  assert.equal(city.minute,1145)
  assert.equal(all.find(g=>g.row==='cbl-2027-40').minute,785)
  const g=ohl.find(g=>g.number===38)
  assert.equal(g.start-g.scheduled,14400000)
  assert.equal(new Date(g.start).toISOString(),'2026-09-27T22:00:00.000Z')
  assert.deepEqual(derby.names,['Waterloo Warriors','Laurier Golden Hawks'])
})
test('one derby through skip, step and restore',()=>{
  const start=derby.start
  let ref
  for(const mode of ['step','skip','restore']){
    let t=trial([derby],start-1000)
    t.step(start-1000)
    assert.equal(t.service.snapshot(derby.row).score,null)
    if(mode!=='skip'){
      t.step(start)
      assert.deepEqual(t.service.snapshot(derby.row).score,[0,0])
      t.step(start+60000)
      assert.deepEqual(t.service.snapshot(derby.row).score,[0,0])
      if(mode==='restore')t=trial([derby],start+60000,t.dump())
    }
    t.step(start+14400000)
    const finals=t.engine.service.finals()
    assert.equal(finals.length,1)
    assert.equal(finals[0].at,start+3606003)
    assert.deepEqual(finals[0].score,[3,6])
    const log=t.service.plays('laurier-10590')
    ref??=log
    assert.deepEqual(log,ref)
    const again=trial([derby],start+14400000,t.dump())
    again.step(start+14400000)
    assert.deepEqual(again.service.plays(derby.row),ref)
    assert.equal(again.engine.service.finals().length,1)
  }
})
test('OHL clock and single match through late entry',()=>{
  const {start,id}=opener
  let t=trial([opener],start-1)
  t.step(start-1)
  assert.equal(t.service.snapshot(id).score,null)
  t.step(start)
  assert.deepEqual(t.service.snapshot(id).score,[0,0])
  assert.throws(()=>t.service.plays(id,0,start+1))
  t.step(start+38*60000)
  assert.equal(t.service.snapshot(id).phase,'break')
  t.step(start+55*60000)
  assert.equal(t.service.snapshot(id).period,2)
  const prior=t.service.snapshot(id)
  t=trial([opener],start+55*60000,t.dump())
  t.step(start+55*60000)
  assert.deepEqual(t.service.snapshot(id),prior)
  t.step(start+148*60000-1)
  assert.equal(t.engine.service.finals().length,0)
  t.step(start+4*3600000)
  assert.equal(t.engine.service.finals().length,1)
})
test('full draw through the shared reducer',()=>{
  const at=Date.parse('2027-09-30T12:00Z'),all=edition.games
  const t=trial(all,at)
  t.step(at)
  const expected=all.filter(f=>f.status==='scheduled')
  const missing=expected.filter(g=>!t.service.snapshot(g.id).winner)
  assert.deepEqual(missing.map(g=>g.row).slice(0,10),[])
  // The playoffs that follow from these games have results of their own.
  const drawn=new Set(all.map(g=>g.id)),results=t.service.results(0,at)
  assert.equal(results.filter(r=>drawn.has(r.id)).length,expected.length)
  assert(results.every(r=>drawn.has(r.id)||r.id.includes('/playoffs/')))
  assert.equal(t.engine.service.results(0,at,{sport:'football'}).length,44+1)
  assert.equal(t.engine.service.table('oua/football/2026').length,11)
  assert.equal(matchId(derby),'warriors-9409/2026-10-03')
  console.log('save bytes',JSON.stringify(t.dump().results).length)
})

test('real clock, stale loads, reciprocal card and ten minutes with the world clock stopped',async()=>{
  const {probe}=await import('./qa.ts')
  const live=trial([derby],derby.start)
  live.step(derby.start)
  live.step(derby.start,600)
  assert.equal(live.service.snapshot(derby.id).remaining,900000)
  const q=probe(live.service)
  const generation=q.reset('legacy',derby.start-1000)
  q.advanceTo(derby.start)
  assert.equal(q.feed(derby.id,{alias:'test-copy'}),true)
  assert.equal(q.feed(derby.id,{alias:'test-copy'}),false)
  q.advanceTo(derby.start+60000)
  q.reload()
  q.advanceTo(derby.start+14400000)
  assert.equal((await q.drain('test-copy')).finals.length,1)
  assert.equal(await q.fault('checksum'),false)
  await q.fault('late')
  q.reload()
  assert.equal(q.feed(derby.id,{generation}),false)
  assert.equal((await q.drain('test-copy')).plays.filter(p=>p.type==='start').length,1)
  assert.equal(q.trace().find(e=>e.type==='late').value,false)
  q.stop()
})
test('Rangers correction preserves the calendar session and three-hour block',async()=>{
  const {correctCalendar}=await import('./thing.ts')
  const {createClock}=await import('../game-clock/index.ts')
  const {createCalendar}=await import('../events-calendar/index.ts')
  const clock=createClock(derby.start),events=createCalendar(clock)
  const row=edition.games.find(f=>f.row==='ohl-2026-38')
  assert.equal(correctCalendar(events),true)
  assert.equal(correctCalendar(events),false)
  const session=events.get(row.aliases[0])
  assert.equal(session.open,row.start)
  assert.equal(session.close-session.open,10800000)
  events.stop()
  clock.stop()
})

test('OHL regular OT and shootout follow the same rules as the live handle',async()=>{
  const {profiles}=await import('./profiles.ts')
  const {initial,gather,reduce,cross,pass}=await import('../sports-rules/families.ts')
  const {service}=createRules({now:()=>opener.start})
  profiles(service)
  const r=service.rules('ohl-varsity')
  const side=k=>({active:Array.from({length:6},(_,i)=>k+i),bench:[k+6]})
  let s=gather(r,initial({a:side('a'),b:side('b')},r),0,0)
  const event=(kind,actor,data)=>{
    s=reduce(r,s,{kind,actor,source:'test',instant:s.at,serial:1,data})
    assert.equal(typeof s,'object')
  }
  for(const period of [1,2,3,4]){
    if(period>1){
      assert.equal(s.phase,'break')
      assert.equal(s.clock,period===4?120000:1020000)
      s=cross(r,pass(r,s,s.at+s.clock))
    }
    assert.equal(s.period,period)
    assert.equal(s.clock,period===4?300000:1200000)
    assert.equal(s.line.a.active.length,period===4?4:6)
    event('restart','a0')
    s=cross(r,pass(r,s,s.at+s.clock))
  }
  for(const [i,draw] of [.349,.350,.349,.350].entries())event('shot',s.ball+Math.floor(i/2),{made:draw<.35,free:true})
  assert.equal(s.phase,'final')
  assert.deepEqual(s.score,{a:1,b:0})
  assert.deepEqual(s.shootout,{a:{taken:2,made:2},b:{taken:2,made:0}})
})

test('a failed save retries the same receipt and a detached provider stops scheduling',()=>{
  const t=trial([derby],derby.start)
  t.step(derby.start+14400000)
  const writes=[]
  t.update(()=>{writes.push(t.save());return false})
  t.update(()=>{writes.push(t.save());return true})
  t.update(()=>assert.fail('saved twice'))
  assert.equal(writes.length,2)
  assert.deepEqual(writes[0],writes[1])
  assert.equal(writes[0].finals.length,1)
  const previous=trial([opener],opener.start-1)
  previous.stop()
  previous.step(opener.start+14400000)
  assert.equal(previous.engine.service.finals().length,0)
})

test('Panthers doubleheaders, postponed slot and late entry after a save',()=>{
  const games=edition.games.filter(f=>f.competition==='cbl')
  const season=games.filter(f=>f.season===2027)
  assert.equal(season.length,216)
  assert.equal(season.filter(f=>f.home==='kitchener-panthers').length,24)
  for(const leg of games.filter(f=>f.leg>1)){
    const first=games.find(g=>g.date===leg.date&&[g.home,g.away].includes(leg.home)&&[g.home,g.away].includes(leg.away)&&g.leg===1)
    assert(first&&first.number<leg.number&&first.id!==leg.id)
  }
  const game=season.find(g=>g.row==='cbl-2027-17')
  const held=games.find(g=>g.row==='cbl-2026-215')
  const live=trial([held,game],game.start)
  live.step(game.start+35*60000)
  assert.equal(live.service.snapshot(held.id).score,null)
  const image=live.dump()
  const replay=trial([held,game],game.start+35*60000,image)
  for(const t of [35,240]){
    live.step(game.start+t*60000)
    replay.step(game.start+t*60000)
    assert.deepEqual(live.service.plays(game.id),replay.service.plays(game.id))
    assert.deepEqual(live.service.snapshot(game.id),replay.service.snapshot(game.id))
  }
  assert.equal(replay.engine.service.finals().length,1)
  for(const invalid of [{inputs:[null]},{inputs:[['slot',null]]},{aliases:[null]},{version:2},{fingerprint:'bad'}]){
    assert.equal(accepts({...image.results,...invalid}),false)
  }
})
