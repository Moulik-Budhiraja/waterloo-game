import test from 'node:test'
import '../src/things/grt-network-and-timetables/save.test.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {network,allows} from '../src/things/grt-network-and-timetables/index.ts'
import {project} from '../src/things/grt-network-and-timetables/shape.ts'
import {owner} from '../src/things/grt-network-and-timetables/owner.ts'
import {sample} from '../tools/things/grt-network-and-timetables/sample.mjs'
import {serviceInstant} from '../src/things/game-clock/calendar.ts'
import {pickups} from '../src/ion-day.ts'

const root='public/assets/things/grt-network-and-timetables/'
const packs=JSON.parse(readFileSync(root+'index.json')).map(m=>{
  const blob=readFileSync(root+m.digest+'.bin')
  assert.equal(createHash('sha256').update(blob).digest('hex'),m.digest)
  return JSON.parse(gunzipSync(blob))
})
const grt=network(packs)
test('pinned source, dated exceptions and region totals',()=>{
  const [p]=packs
  assert.equal(p.patterns.length,193)
  assert.equal(p.records.length,25232)
  assert.equal(p.records.reduce((n,t)=>n+p.templates[t[4]].length,0),738136)
  assert.equal(Object.values(p.shapes).flat().length,46443)
  assert.equal(Object.keys(p.routes).length,53)
  const days=Object.keys(p.dates).map(date=>grt.calendar(date))
  assert.equal(days.length,123)
  assert.equal(days.reduce((n,d)=>n+d.total,0),441457)
  assert.deepEqual(days.filter(d=>d.routes['3011']).map(d=>d.date).sort(),[17,18,24,25].map(d=>'2027-04-'+d))
  assert(!grt.calendar('2028-04-17').routes['3011'])
  assert.equal(grt.calendar('2027-12-25').sourceDate,'2026-12-25')
  assert.equal(grt.calendar('2026-12-25').total,476)
  assert.equal(grt.calendar('2026-12-26').total,1453)
})
test('city stands and directed shape order',()=>{
  const date='2026-12-24',instant=serviceInstant(date,0)
  const uw=grt.station('UW',instant)
  assert.equal(uw.bays.length,5)
  assert.equal(uw.gaps.length,148)
  assert.equal(grt.station('charles-street-terminal',instant).bays.length,0)
  assert.equal(grt.station('place_FVM',instant).gaps.length,549)
  const routes=grt.patterns('13',date)
  assert(routes.some(p=>p.stops.slice(0,3).join()==='1262,2531,1096'))
  for(const p of routes)assert(p.approaches.every((a,i)=>!i||a.metres>=p.approaches[i-1].metres))
  const departures=grt.departures('1262',instant,instant+86399999).filter(c=>c.route==='13')
  assert.equal(departures.length,37)
  assert.equal(departures.filter(c=>c.departure<instant+29820000).length,5)
  assert.equal(pickups.length,33)
  assert(!grt.departures('1260',instant,instant+86399999).some(c=>c.route==='13'))
  assert(Object.isFrozen(uw.bays[0].anchor))
})
test('loop and least squares for two calls on a reversed approach',()=>{
  assert.deepEqual(project([[0,0],[10,0],[0,0]],[[0,0],[10,0],[0,0]]).map(p=>p.metres),[0,10,20])
  const pair=project([[0,0],[10,0]],[[8,0],[2,0]])
  assert(pair.every(p=>p.metres===5&&p.ambiguous))
})
test('one overnight arrival, no boarding there, exact boundaries and ordered ties',()=>{
  const service=network([sample()]),date='2026-12-17',at=serviceInstant(date,95640)
  assert.equal(service.arrivals('1223',at,at).length,1)
  assert.equal(service.arrivals('1223',at,at)[0].date,date)
  assert.equal(service.departures('1223',at,at).length,0)
  assert.deepEqual(service.trip('4235941',date).filter(c=>c.departure===serviceInstant(date,30540)).map(c=>c.stop),['4081','4082'])
  assert.equal(service.trip('4235941',date,{wheelchair:true})[0].boardable,false)
  assert.deepEqual([0,1,2,3].map(n=>allows(n)),[true,false,false,false])
  assert(allows(2,{booked:true})&&allows(3,{confirmed:true}))
})
test('replacement owns whole dates, including empty dates',()=>{
  const old=sample(),date='2026-12-17'
  const empty={...sample(),meta:{...old.meta,first:date,last:date,revision:'next'},dates:{}}
  const service=network([empty,old])
  assert.equal(service.calendar(date).total,0)
  assert.equal(service.calendar('2026-12-16').revision,old.meta.revision)
})
test('shared pending generation, timeout, retry and late rejection',async()=>{
  const o=owner({serviceInstant})
  let reject
  const a=o.refresh('A',()=>new Promise((_,fail)=>reject=fail))
  assert.equal(o.refresh('A',()=>assert.fail()),a)
  await Promise.resolve()
  o.advance(44999)
  assert.equal(o.stats().reads,1)
  o.advance(1)
  await o.refresh('B',async()=>[sample()])
  reject(Error('late'))
  await a
  assert.deepEqual(o.trace().map(e=>e.state),['failed','ready'])
  o.stop();o.stop()
  assert(!o.current)
})

import {advance,queue,withdraw,stage,forecast,confirm,handoff,speedLimit,remainingLeg} from '../src/things/grt-network-and-timetables/block.ts'
const fixture=network([sample()])
const dateUW='2026-12-17',zeroUW=serviceInstant(dateUW,29760)
const uw=(aboard=[])=>stage(fixture.trip('4235941',dateUW),'2706',zeroUW,fixture.trip('4236054',dateUW).at(-1),0,40,aboard)
const stepUW=(b,s)=>advance(b,zeroUW+s*1000)
test('UW interline, ordered admission, traffic and prediction',()=>{
  const b=uw()
  for(const id of ['B','A'])assert(queue(b,{id,ready:b.at,to:'2531'}))
  assert.equal(forecast(b).arrival,zeroUW+180000)
  stepUW(b,16)
  assert.equal(b.active.id,'A')
  assert.equal(handoff(b,1,true),false)
  stepUW(b,20)
  assert.deepEqual(b.aboard,['A','B'])
  b.merge=false;stepUW(b,72)
  assert.equal(forecast(b),null)
  b.merge=true;stepUW(b,72)
  assert.equal(forecast(b).arrival,zeroUW+192000)
  assert.equal(b.delay,12000)
  assert(handoff(b,1,true));assert(!handoff(b,1,true))
  stepUW(b,82)
  assert(b.distance>23&&b.speed===4)
})
test('blocked crossing survives serialization without repeat fare',()=>{
  const b=uw()
  queue(b,{id:'A',ready:b.at+58000})
  stepUW(b,59);b.blocked=true;stepUW(b,60)
  const copy=JSON.parse(JSON.stringify(b))
  assert(!confirm(copy,'A',1))
  stepUW(copy,62);copy.blocked=false;stepUW(copy,64)
  assert.equal(copy.delay,4000)
  assert.deepEqual(copy.aboard,['A'])
  assert.equal(copy.receipts.length,1)
  assert(!confirm(copy,'A',1))
})
test('withdrawal, support, accessibility, cutoff and closure obstruction',()=>{
  const b=uw()
  for(const r of [{id:'A'},{id:'B',support:'1260'},{id:'C',assisted:true},{id:'D',ready:b.at+59000}])
    queue(b,{ready:b.at,...r})
  stepUW(b,15.5);assert(withdraw(b,'A'))
  stepUW(b,59.5);b.blocked=true;stepUW(b,61)
  assert.equal(b.phase,'opened')
  b.blocked=false;stepUW(b,62)
  assert.equal(b.delay,2000)
  assert.equal(b.receipts.length,0)
  assert.deepEqual(b.events.filter(e=>e.state==='denied').map(e=>e.reason),['support','ramp','closed'])
})
test('coach clearance and remaining leg lower bound',()=>{
  assert.deepEqual([-1,0,1,4,50].map(d=>speedLimit(d,false)),[0,0,2,4,13.89])
  assert.equal(remainingLeg(0,138.9,0),10000)
  assert.equal(remainingLeg(120,1200,.5),60000)
})

import {progress} from '../src/things/grt-network-and-timetables/block.ts'
test('receiving owner accepts just the next call and updates arrival once',()=>{
  const b=uw()
  b.merge=false;stepUW(b,72);b.merge=true;stepUW(b,72)
  assert.equal(handoff(b,1,false),false)
  assert(handoff(b,1,true))
  const saved=JSON.parse(JSON.stringify(b)),next=b.calls[1].call
  assert(!progress(saved,1,next,b.at,0,120000))
  assert(!progress(saved,2,b.calls[2].call,b.at,0,120000))
  assert(progress(saved,2,next,b.at,0,120000))
  assert(!progress(saved,2,next,b.at,0,120000))
  assert.equal(forecast(saved).arrival,zeroUW+192000)
  assert(progress(saved,2,next,b.at+60000,.5,60000))
  assert(progress(saved,2,next,b.at+120000,1,0))
  assert.equal(saved.index,1)
  assert.equal(saved.events.filter(e=>e.state==='prediction').length,1)
})

async function atRoute13(check){
  const {createClock}=await import('../src/things/game-clock/index.ts')
  const {hosts}=await import('../src/things/vehicle-framework/providers.ts')
  const {terminal}=await import('../src/things/grt-network-and-timetables/terminal.ts')
  const {Shift}=await import('../src/ion.ts')
  const {reader13,boardingFloor}=await import('../src/terminal-plan.ts')
  const date='2026-12-24',midnight=serviceInstant(date,0)
  const departures=grt.departures('1262',midnight,midnight+86399999).filter(c=>c.route==='13'&&c.date===date)
  const i=departures.findIndex((c,i)=>c.departure>=midnight+60000&&departures[i+1]?.departure>c.departure+180000)
  assert.ok(i>=0)
  const trip=departures[i],clock=createClock(trip.departure-60000),shift=new Shift(),city={},cleanup=[]
  const [x,z]=reader13(),player={x,y:boardingFloor(x,z),z},rider=shift.resident.id
  const ctx={city,player,onCleanup:f=>cleanup.push(f),
    get:id=>id==='navigation'?{registerGate:()=>()=>{}}:{setDestination:()=>true}}
  const before=globalThis.location
  globalThis.location={search:''}
  hosts.set(city,{transit:{shift}})
  try{
    const stand=terminal(ctx,clock,()=>grt,false)
    stand.start()
    clock.step(20)
    assert.equal(shift.network.admit,true)
    await check({stand,clock,shift,player,rider,trip,next:departures[i+1]})
  }finally{
    for(const stop of cleanup.reverse())stop()
    clock.stop()
    hosts.delete(city)
    if(before===undefined)delete globalThis.location
    else globalThis.location=before
  }
}

function aboardRoute13(check){
  return atRoute13(state=>{
    state.shift.platform(state.player)
    assert.equal(state.shift.aboard,Number(state.trip.trip))
    return check(state)
  })
}

for(const obstruction of ['none','deploy','stow'])test(`scheduled Route 13 ramp completes and clears for departure (obstruction: ${obstruction})`,async()=>{
  const {site}=await import('./world.mjs')
  const {local}=await import('../src/geo.ts')
  const {accessDecks,boardingFloor,route13:bus}=await import('../src/terminal-plan.ts')
  const {access,rampControl}=await import('../src/things/grt-bus-fleet/access.ts')
  await atRoute13(({stand,clock,shift,player,trip})=>{
    const previous=accessDecks.get(bus),closed=bus.closed,eq=access(1.295)
    const frame=(u,v)=>{
      const [x,z]=local(bus.x,bus.z,bus.angle,u,v)
      Object.assign(player,{x,z,y:boardingFloor(x,z)??bus.y+.16})
      shift.platform(player)
      site.route13(shift,player)
      eq.boxes.splice(0,eq.boxes.length,{u,v,h:player.y-bus.y+.88,du:.56,dv:.42,dh:1.76})
      const offer=rampControl(eq,shift,player,u,v)
      eq.tick(1/60);clock.step(1/60)
      return offer
    }
    const wait=(u,v,n)=>{for(let i=0;i<n;i++)frame(u,v)}
    accessDecks.set(bus,eq)
    try{
      const blocked=obstruction==='deploy',u=blocked?4.59:4.4,v=blocked?1.9:2.1
      wait(u,v,100)
      assert.ok(frame(u,v))
      assert.ok(eq.operate('deploy'))
      for(let i=1;i<=130;i++)frame(blocked?Math.min(5.278,u+i*.05):u,v)
      assert.equal(eq.read().deploy,true)
      assert.equal(shift.boarding(),undefined)
      assert.equal(eq.read().blocked,blocked?'ramp':'')
      if(blocked){
        const stopped=eq.read().ramp
        wait(5.278,v,15)
        assert.equal(eq.read().ramp,stopped)
      }
      wait(4.4,2.1,110)
      assert.equal(eq.read().ramp,1)
      assert.ok(eq.passage())
      assert.equal(shift.boarding()?.id,Number(trip.trip))
      if(obstruction==='stow'){
        wait(5.278,.46,190)
        assert.equal(shift.aboard,Number(trip.trip))
        assert.equal(eq.read().deploy,false)
        assert.equal(eq.read().blocked,'ramp')
        wait(4.4,.089,200)
        assert.equal(eq.read().blocked,'')
        assert.equal(eq.read().ramp,0)
      }
      // Leave the ramp unused until service ends, or stay aboard after stow.
      clock.step(40)
      const inside=obstruction==='stow'
      for(let i=0;i<360&&stand.save().phase!=='departed';i++)frame(4.4,inside?.089:2.1)
      assert.equal(eq.read().ready,true)
      assert.equal(stand.save().phase,'departed')
    }finally{
      if(previous)accessDecks.set(bus,previous);else accessDecks.delete(bus)
      shift.network={...shift.network,distance:0,open:!closed}
      site.route13(shift,player)
    }
  })
})

test('Route 13 shows the fast travel hint only aboard the matching departed scheduled trip',async()=>{
  await aboardRoute13(({clock,shift,player,next})=>{
    const hint='map.trip.pullout'
    shift.resident.stage=5
    assert.equal(shift.titleText().key,'map.trip.boardwalk')
    clock.step(45)
    assert.equal(shift.titleText().key,hint)
    const network=shift.network
    shift.network={...network,id:Number(next.trip)}
    assert.equal(shift.titleText().key,'map.trip.boardwalk')
    shift.network=undefined
    assert.equal(shift.titleText().key,'map.trip.boardwalk')
    shift.network=network
    shift.resident.stage=0
    assert.equal(shift.titleText().key,hint)
    player.x+=500
    shift.platform(player)
    assert.equal(shift.aboard,0)
    assert.equal(shift.titleText().key,'map.trip.fairway')
  })
})

for(const obstruction of ['none','player','other'])test(`waiting at Bay 3 gets the next scheduled Route 13 only on a clear stand (${obstruction})`,async()=>{
  const {local}=await import('../src/geo.ts')
  const {route13:bus}=await import('../src/terminal-plan.ts')
  await atRoute13(({stand,clock,shift,player,trip,next,rider})=>{
    const reader={...player}
    const [x,z]=local(bus.x,bus.z,bus.angle,4.4,2.4)
    const curb={x,y:bus.y+.16,z}
    Object.assign(player,curb)
    shift.people=[player]
    shift.resident.stage=4
    shift.platform(player)
    assert.equal(shift.aboard,0)
    const until=instant=>{
      for(let ms=instant-clock.now().instant;ms>0;ms-=1000)clock.step(Math.min(1,ms/1000))
      assert.equal(clock.now().instant,instant)
    }
    until(next.departure-46000)
    const old=stand.save()
    assert.equal(old.phase,'departed')
    assert.equal(old.speed,0)
    assert.ok(old.distance>=23)
    assert.deepEqual(old.aboard,[])
    assert.deepEqual(old.receipts,[])
    assert.equal(shift.network.id,Number(trip.trip))
    assert.equal(shift.boarding(),undefined)
    if(obstruction==='player')Object.assign(player,reader)
    if(obstruction==='other')shift.people.push(reader)
    until(next.departure-40000)
    if(obstruction!=='none'){
      assert.equal(shift.network.id,Number(trip.trip))
      assert.equal(stand.save().distance,old.distance)
      assert.equal(shift.network.admit,false)
      Object.assign(player,curb)
      shift.people=[player]
      clock.step(1);clock.step(1)
    }
    assert.equal(stand.save().calls[0].run,next.run)
    assert.equal(shift.network.distance,0)
    assert.equal(shift.network.admit,true)
    assert.equal(shift.boarding().id,Number(next.trip))
    Object.assign(player,reader)
    shift.platform(player)
    assert.equal(shift.aboard,Number(next.trip))
    assert.ok(shift.act(player))
    assert.equal(shift.resident.ticket,Number(next.trip))
    clock.step(1)
    assert.deepEqual(stand.save().aboard,[rider])
    assert.equal(stand.save().receipts.length,1)
  })
})

test('leaving a departed Route 13 by map travel frees the next UW departure without losing the receipt',async()=>{
  await aboardRoute13(({stand,clock,shift,player,rider,trip,next})=>{
    clock.step(45)
    const departed=stand.save()
    assert.equal(departed.phase,'departed')
    assert.deepEqual(departed.aboard,[rider])
    const receipts=[...departed.receipts]
    assert.equal(receipts.length,1)
    player.x+=500
    shift.platform(player)
    assert.equal(shift.aboard,0)
    clock.step(1)
    assert.deepEqual(stand.save().aboard,[])
    assert.equal(shift.passengers.get(Number(trip.trip)).has(rider),false)
    assert.deepEqual(stand.save().receipts,receipts)
    clock.step(120)
    assert.equal(stand.save().calls[0].run,next.run)
    assert.equal(shift.network.id,Number(next.trip))
  })
})

test('stepping off Route 13 through a held doorway after admission closes removes only the exiting rider',async()=>{
  const {site}=await import('./world.mjs')
  const {local}=await import('../src/geo.ts')
  const {accessDecks,boardingFloor,route13:bus}=await import('../src/terminal-plan.ts')
  const {access}=await import('../src/things/grt-bus-fleet/access.ts')
  await aboardRoute13(({stand,clock,shift,player,rider,trip})=>{
    const previous=accessDecks.get(bus),closed=bus.closed,equipment=access(1.295),u=bus.doors[0]
    const place=v=>{
      const [x,z]=local(bus.x,bus.z,bus.angle,u,v)
      Object.assign(player,{x,z,y:boardingFloor(x,z)??bus.y+.16})
      equipment.boxes.splice(0,equipment.boxes.length,{u,v,h:player.y-bus.y+.88,du:.56,dv:.42,dh:1.76})
      shift.platform(player)
      site.route13(shift,player)
    }
    const step=(v,seconds)=>{place(v);equipment.tick(seconds);clock.step(seconds)}
    accessDecks.set(bus,equipment)
    try{
      assert.ok(stand.queue(trip.run,{id:'other',ready:stand.save().at}))
      place(.46);equipment.tick(2);place(.46);clock.step(38)
      assert.deepEqual(stand.save().aboard,[rider,'other'])
      const receipts=[...stand.save().receipts]
      assert.equal(receipts.length,2)
      step(1.2,1.1);step(1.2,.1)
      assert.equal(stand.save().phase,'closing')
      assert.equal(shift.network.admit,false)
      assert.ok(equipment.passage())
      assert.equal(shift.aboard,Number(trip.trip))
      step(1.45,.1)
      assert.equal(shift.aboard,0)
      assert.equal(shift.passengers.get(Number(trip.trip)).has(rider),false)
      step(2.2,.1);step(2.2,3);step(2.2,1)
      assert.equal(stand.save().phase,'departed')
      assert.deepEqual(stand.save().aboard,['other'])
      assert.deepEqual(stand.save().receipts,receipts)
    }finally{
      if(previous)accessDecks.set(bus,previous);else accessDecks.delete(bus)
      shift.network={...shift.network,distance:0,open:!closed}
      site.route13(shift,player)
    }
  })
})

test('committed game clock controls the UW stand, preview and restart preserve receipts',async()=>{
  const {createClock}=await import('../src/things/game-clock/index.ts')
  const {hosts}=await import('../src/things/vehicle-framework/providers.ts')
  const {terminal}=await import('../src/things/grt-network-and-timetables/terminal.ts')
  const {Shift}=await import('../src/ion.ts')
  const clock=createClock(zeroUW),shift=new Shift(),city={},cleanup=[]
  const signs=[]
  hosts.set(city,{transit:{shift}})
  const ctx={city,player:{x:85,z:-449},onCleanup:f=>cleanup.push(f),
    get:id=>id==='navigation'?{registerGate:()=>()=>{}}:{setDestination:(_,a)=>{signs.push(a);return true}}}
  const before=globalThis.location
  globalThis.location={search:''}
  try{
    const stand=terminal(ctx,clock,()=>fixture,false)
    stand.start()
    assert.equal(signs[0].route,'13')
    assert.equal(shift.network.id,4235941)
    assert.equal(clock.between('grt-network-and-timetables/uw',zeroUW,zeroUW+61000).length,1)
    assert(stand.queue(signs[0].run,{id:'A',ready:zeroUW,to:'2531'}))
    clock.preview({owner:'probe',id:'1',reason:'probe',durationMs:70000})
    assert.equal(stand.save().at,zeroUW)
    clock.step(17)
    const saved=JSON.parse(JSON.stringify({block:stand.save()}))
    assert.equal(saved.block.remaining,1000)
    for(const stop of cleanup.splice(0).reverse())stop()
    const resumed=terminal({...ctx,saved},clock,()=>fixture,false)
    resumed.start()
    clock.step(53)
    assert.equal(resumed.save().receipts.length,1)
    assert(shift.network.distance>23)
    assert.equal(resumed.assignment('393542',dateUW).delay,0)
  }finally{
    for(const stop of cleanup.reverse())stop()
    clock.stop()
    hosts.delete(city)
    if(before===undefined)delete globalThis.location
    else globalThis.location=before
  }
})
