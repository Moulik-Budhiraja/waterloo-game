import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../game-clock/index.ts'
import {createSchedule,crowd,accepts} from './index.ts'
import {local,slot,minute,home} from './edition.ts'
import {allocate} from './recreation.ts'
const date='2026-10-03',t=local(date,780)
test('home rows have one disposition and a season across January',()=>{
 const rows=[...home(2026),...home(2027)].filter(r=>r.season==='2026')
 assert.equal(new Set(rows.map(r=>r.fixtureId)).size,132)
 assert.equal(rows.filter(r=>r.kind==='external').length,17)
 assert.equal(rows.filter(r=>r.roster.length).length,131)
 assert.deepEqual(rows.find(r=>r.fixtureId==='warriors-9666').resources,[])
})
test('spectator areas and whole minute ramps',()=>{
 for(const [i,n] of [0,1700,1701,4700,4701,5701].entries()){
  const f=crowd(n,30,[1700,3000,1000])
  assert.equal(f.areas[2],[0,0,0,0,1,1000][i]);assert.equal(f.excess,i===5?1:0)
 }
 assert.deepEqual([0,15,30].map(m=>crowd(600,m,[600]).target),[0,300,600])
})
test('a paired booking is atomic and free tails survive',()=>{
 const a=slot('blocked',date,'cif-gym-2','exam','academic',t,t+minute,0)
 const b=slot('pair',date,'cif-pair','league','league',t,t+minute,38)
 const c=slot('rec',date,'cif-gym-2','open','drop-in',t-minute,t+minute*2,20)
 const {accepted,rejected}=allocate([b,c,a])
 assert.equal(rejected.find(r=>r.id==='pair').winner,'blocked')
 assert.deepEqual(accepted.map(r=>[r.start,r.end]),[[t-minute,t],[t,t+minute],[t+minute,t+2*minute]])
})
test('clock preview, rollback, retries and skip delivery',()=>{
 let fail=false
 const c=createClock(t-minute,{fault(phase){if(fail&&phase==='commit')throw Error('rollback')}})
 const s=createSchedule(c),changes=[]
 s.bind('consumer',e=>changes.push(e))
 const request={owner:'qa',id:'first',reason:'wait',untilMs:t+240*minute}
 c.preview(request);assert.equal(changes.length,1)
 fail=true;assert.equal(c.skip(request).status,'failed');assert.equal(changes.length,1)
 fail=false;assert.equal(c.skip(request).status,'complete');c.skip(request)
 assert.equal(changes.length,2);assert.equal(s.session('warriors-9409').fans.target,0)
 s.stop()
})
test('reading week, rotations, pool closure and January overnight',()=>{
 const s=createSchedule(createClock(t))
 const {rows}=s.league(date)
 assert.deepEqual(rows.filter(r=>r.division.endsWith('/Basketball')&&r.round<=6).map(r=>r.date.slice(5)),['09-17','09-24','10-01','10-08','10-22','10-29'])
 assert.ok(!rows.some(r=>r.ground==='pac-pool'&&r.date>='2026-11-16'))
 assert.equal(s.snapshot(local('2027-01-12',10)).sessions.find(r=>r.ground==='pac-fitness').date,'2027-01-11')
 assert.equal(s.day('2026-12-11').accepted.find(r=>r.ground==='pac-main').kind,'academic')
 s.stop()
})
test('published hours keep targeted sessions separate and respect special dates',()=>{
 const s=createSchedule(createClock(t))
 const fitness=(day,m,g='cif-fitness')=>s.snapshot(local(day,m)).sessions.filter(r=>r.ground===g&&r.open)
 assert.equal(fitness('2027-01-04',899).length,0)
 assert.equal(fitness('2027-01-04',900).length,1)
 assert.equal(fitness('2027-04-07',1000,'pac-fitness').length,0)
 assert.equal(fitness('2027-04-07',1000).length,1)
 assert.equal(fitness('2027-03-26',1000).length,0)
 assert.equal(fitness('2027-05-08',1049).length,1)
 assert.equal(fitness('2027-05-08',1050).length,0)
 s.stop()
})
test('overrides survive restart and invalid updates preserve prior edition',()=>{
 const clock=createClock(t),s=createSchedule(clock)
 const edit={receipt:'first',provider:'arena',expected:0,instant:t,id:'icefield',ready:{ready:false,reason:'ice'}}
 assert.equal(s.reportReady(edit).status,'accepted')
 assert.equal(s.reportReady(edit).status,'accepted')
 assert.equal(s.amend({...edit,receipt:'stale'}).status,'stale')
 assert.equal(s.amend({...edit,receipt:'bad',expected:1,ready:{ready:true,usable:-1}}).status,'refused')
 const saved=s.save()
 assert.ok(accepts(saved))
 s.stop()
 const next=createSchedule(clock,{saved})
 assert.equal(next.snapshot(t+60*minute).sessions.find(r=>r.sport==='skate').reason,'ice')
 next.stop()
})
test('play continues after an estimated finish and delays the following booking',()=>{
 const s=createSchedule(createClock(t)),date='2026-10-30'
 const ends={'warriors-9481':local(date,1176)}
 const games=s.queryAt(local(date,1173),{ends}).sessions.filter(r=>r.ground==='pac-main')
 assert.equal(games[0].open,true);assert.equal(games[1].open,false)
 assert.equal(games[1].delay,6*minute)
 assert.equal(s.day(date).accepted.find(r=>r.fixtureId==='warriors-9481').end,local(date,1170))
 s.stop()
})
test('no exclusive resource overlaps across the entire competition season',()=>{
 const clock=createClock(t),s=createSchedule(clock)
 const through=new Map()
 for(const d of clock.calendar('uw','2026-07-01','2027-06-30')){
  for(const r of s.day(d.date).accepted){
   assert.ok(r.start<r.end,r.id)
   for(const g of r.resources){
    assert.ok((through.get(g)??0)<=r.start,r.id)
    through.set(g,r.end)
   }
  }
 }
 s.stop()
})
test('weather updates publish one change and indoor play continues',()=>{
 const weather={storm:false}
 const s=createSchedule(createClock(t),{weather:()=>({...weather})}),changes=[]
 s.bind('venue',event=>changes.push(event))
 weather.storm=true;s.update();s.update()
 assert.equal(changes.length,2)
 assert.equal(changes[1].flow.find(r=>r.site==='warrior-field').fans,-600)
 assert.equal(s.session('warriors-9409').remaining,0)
 assert.ok(s.snapshot().sessions.some(r=>r.ground==='pac-main'&&r.open))
 weather.storm=false;s.update()
 assert.equal(changes.at(-1).flow.find(r=>r.site==='warrior-field').fans,600)
 s.stop()
})
test('a complete public booking can replace inferred sessions without affecting another court',()=>{
 const s=createSchedule(createClock(t))
 const booking=slot('lesson',date,'cif-gym-1','lesson','practice',t,t+minute*45,10,'provider')
 const e={provider:'cif',receipt:'a',id:booking.id,instant:t,expected:0,booking,complete:true}
 assert.equal(s.amend(e).status,'accepted')
 assert.equal(s.amend(e).status,'accepted')
 assert.equal(s.slots('cif-gym-1',t,t+minute*200).length,1)
 assert.ok(s.slots('cif-gym-2',t,t+minute*200).some(r=>r.sport==='volleyball'))
 s.stop()
})
