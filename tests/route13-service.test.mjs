import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Shift} from '../src/ion.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {serviceInstant} from '../src/things/game-clock/calendar.ts'
import {network} from '../src/things/grt-network-and-timetables/index.ts'
import {terminal} from '../src/things/grt-network-and-timetables/terminal.ts'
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
