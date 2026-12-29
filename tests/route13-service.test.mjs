import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Shift} from '../src/ion.ts'
import {rail} from '../src/ion-day.ts'
import {local} from '../src/geo.ts'
import {access} from '../src/things/grt-bus-fleet/access.ts'
import {reader13,boardingFloor,route13 as coach,accessDecks,fittedCoaches} from '../src/terminal-plan.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {serviceInstant} from '../src/things/game-clock/calendar.ts'
import {network} from '../src/things/grt-network-and-timetables/index.ts'
import {terminal,clearance} from '../src/things/grt-network-and-timetables/terminal.ts'
import {hosts} from '../src/things/vehicle-framework/providers.ts'

const root='public/assets/things/grt-network-and-timetables/'
const grt=network(JSON.parse(readFileSync(root+'index.json')).map(({digest})=>
  JSON.parse(gunzipSync(readFileSync(root+digest+'.bin')))))

function atStand(t,date,seconds){
  const clock=createClock(serviceInstant(date,seconds)),shift=new Shift(),city={},cleanup=[]
  const player={x:85,z:-449}
  const before=globalThis.location
  globalThis.location={search:''}
  hosts.set(city,{transit:{shift}})
  t.after(()=>{
    for(const stop of cleanup.reverse())stop()
    clock.stop()
    hosts.delete(city)
    if(before===undefined)delete globalThis.location
    else globalThis.location=before
  })
  const stand=terminal({city,player,onCleanup:f=>cleanup.push(f),
    get:id=>id==='navigation'?{registerGate:()=>()=>{}}:{setDestination:()=>true}},clock,()=>grt,false)
  shift.now=seconds
  stand.start()
  return {clock,shift,stand,player}
}

test('UW does not open a weekday Route 13 on Christmas Day, then serves the Boxing Day timetable',t=>{
  const {clock,shift}=atStand(t,'2026-12-25',8*3600+16*60+30)
  assert.equal(grt.calendar('2026-12-25').routes['13'],undefined)
  assert.equal(shift.boarding(),undefined)
  assert.equal(shift.connection(),undefined)
  assert.equal(shift.network.open,false)

  const first=grt.departures('1262',serviceInstant('2026-12-26',0),serviceInstant('2026-12-26',43200))
    .find(c=>c.route==='13')
  assert.equal(clock.skip({owner:'game',id:'wait',reason:'manual',untilMs:first.departure-30000}).status,'complete')
  shift.now=(clock.now().instant-serviceInstant('2026-12-26',0))/1000
  assert.equal(shift.boarding().id,Number(first.trip))
})

test('a late ION rider who missed the last bus can tap EasyGO on the first Route 13 next morning',t=>{
  // Last southbound train to Laurier, then a northbound train back to UW after midnight.
  const south=rail[0].at(-1),north=rail[1].find(c=>c[1]>86400)
  const {clock,shift,player}=atStand(t,'2026-12-28',south[1])
  const day=clock.now().dayKey,origin=serviceInstant('2026-12-28',0)
  function stepTo(seconds){
    clock.step(seconds-(clock.now().instant-origin)/1000)
    shift.synchronize(clock.now().dayKey,seconds%86400,seconds<86400?seconds+86400:seconds,false)
  }
  for(const [side,call] of [south,north].entries()){
    stepTo(call[1]+3)
    shift.ride({side,call,state:{at:side,open:1}},true)
    player.x+=side?-700:700
    stepTo(call[3]+3)
    shift.ride({side,call,state:{at:1-side,open:1},arrived:call[3]},false)
  }
  assert.equal(shift.resident.stage,4)
  assert.equal(shift.resident.ready,north[3]+300)
  assert.equal(shift.connection(),undefined)

  const midnight=serviceInstant('2026-12-29',0)
  const first=grt.departures('1262',midnight,midnight+43200000).find(c=>c.route==='13')
  assert.equal(clock.skip({owner:'game',id:'wait',reason:'manual',untilMs:first.departure-30000}).status,'complete')
  const now=(clock.now().instant-midnight)/1000
  shift.synchronize(day+1,now,now+86400,false)
  const [x,z]=reader13(),rider={x,z,y:boardingFloor(x,z)}
  shift.platform(rider)
  assert.equal(shift.aboard,Number(first.trip))
  assert.equal(shift.act(rider),true)
  assert.equal(shift.resident.ticket,Number(first.trip))
})

test('Route 13 riders can walk onto the UW curb at the end of the live pullout, never at a traffic stop',async t=>{
  const {phys,site}=await import('./world.mjs')
  const {clock,shift,stand,player}=atStand(t,'2026-12-29',8*3600+16*60)
  const eq=access(1.295),end=clearance(0,[])
  accessDecks.set(coach,eq)
  fittedCoaches.add(coach)
  t.after(()=>{
    accessDecks.delete(coach);fittedCoaches.delete(coach)
    site.route13(new Shift(),player)
  })
  const point=(u,v)=>{
    const [x,z]=local(coach.x,coach.z,coach.angle,u,v)
    return {x,z,y:phys.height(x,z)}
  }
  function tick(dt){
    clock.step(dt)
    shift.now+=dt
    shift.platform(player)
    site.route13(shift,player)
    eq.tick(dt)
  }
  const door=coach.doors[0]
  const blocked=()=>{
    const {x,z}=point(door,1.274)
    return phys.blocked(x,coach.y+.42,z,.3,1.54)
  }
  site.route13(shift,player)
  tick(20);tick(2);tick(.05)
  assert.equal(blocked(),false)
  Object.assign(player,point(door,.46))
  tick(.05);tick(.05)
  assert.equal(shift.aboard,shift.network.id)
  shift.people=[player,point(coach.w+9,0)]
  tick(38);tick(2);tick(2)
  assert.ok(stand.save().speed>0)
  assert.ok(blocked())
  tick(20);tick(2)
  assert.equal(stand.save().speed,0)
  assert.ok(stand.save().distance<end)
  assert.ok(blocked())
  shift.people=[player]
  tick(20);tick(2);tick(.05)
  assert.equal(stand.save().speed,0)
  assert.equal(stand.save().distance,end)
  assert.equal(shift.boarding(),undefined)
  assert.equal(blocked(),false,'the stopped coach must let its passenger off')
  assert.equal(eq.read().rearDoor,0,'rear doors still require the exit strip')
  for(let v=.46;v<=2.3;v+=.05){
    const {x,y,z}=point(door,v)
    assert.ok(!phys.blocked(x,y+.08,z,.30,1.74))
    assert.ok(Math.abs(y-player.y)<.03)
    Object.assign(player,{x,y,z})
    eq.boxes[0]={u:door,v,h:y-coach.y+.88,du:.56,dv:.42,dh:1.76}
    tick(.05)
  }
  tick(.05)
  assert.equal(shift.aboard,0)
  assert.deepEqual(stand.save().aboard,[])
  assert.equal(stand.save().receipts.length,1)
})
