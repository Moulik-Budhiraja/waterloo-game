import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Track,crossings} from '../src/rail-line.ts'
import {Ground} from '../src/height.ts'
import {Shift,Run} from '../src/ion.ts'
import {layovers,reader13} from '../src/terminal-plan.ts'
const read=f=>readFileSync((process.env.S||'.')+'/public/assets/'+f)
const data=JSON.parse(read('campus.json')),ground=new Ground(Uint8Array.from(read('ground.bin')).buffer)
const tracks=[true,false].map(s=>new Track(data,ground,s))
const p={x:0,y:0,z:0}
function replay(delay=false){
const shift=new Shift()
const runs=tracks.map(t=>new Run(shift,t))
shift.scenario=delay?'delay':''
shift.gates=crossings.map((_,i)=>{const alarm=runs.some(t=>t.alarm(i));return {alarm,progress:+alarm}})
const arrivals=[],dt=.05
for(let i=0;i<20000;i++){
 shift.advance(dt)
 shift.now=28760+(i+1)*dt
 for(const t of runs){
  const old=t.state
  t.step(dt,false,p,false)
  if(old.at!==t.state.at){
    console.log(t.side,shift.now,t.state.at,t.state.d)
    if(t.state.at>=0)arrivals.push(shift.now)
  }
  shift.ride(t,t.state.at===t.side?t.state.open>.85||shift.resident.stage%2===1:t.state.at<0||t.state.open<.85)
 }
 shift.gates.forEach((g,i)=>{g.alarm=runs.some(t=>t.alarm(i));g.progress=Math.min(1,Math.max(0,g.progress+dt*(g.alarm?.39:-.44)))})
 if(shift.resident.stage===4)break
}
assert.equal(shift.emergency,false)
for(const [i,time] of [28775,28885,28975].entries())assert.ok(Math.abs(arrivals[i]-time)<.12)
console.log(arrivals,shift.connection())
return shift
}
const s=replay(),d=replay(true)

assert.equal(s.resident.stage,4)
assert.equal(s.connection().id,4235941)
assert.equal(d.connection().id,4235942)
const [x,z]=reader13(),bus={x,y:layovers[1].y+.259,z}
const centre=layovers[1]
s.platform(bus)
s.now=29795
s.platform(bus)
assert.equal(s.act(bus),false,'parked bus was never assigned on entry')
s.platform(p)
s.platform(bus)
assert.equal(s.resident.ticket,0)
assert.equal(s.passengers.get(4235941).size,1)
assert.equal(s.act(centre),false)
assert.equal(s.act(layovers[0]),false)
s.resident.ownership.pass='other'
assert.equal(s.act(bus),false)
s.resident.ownership.pass='rider'
s.resident.inventory=[]
assert.equal(s.act(bus),false)
s.resident.inventory=['pass']
s.cancelled.add(4235941)
assert.equal(s.act(bus),false)
s.cancelled.clear()
s.capacity=1
s.passengers.set(4235941,new Set(['another passenger']))
assert.equal(s.connection().id,4235942)
assert.equal(s.act(bus),false)
s.platform(p)
s.now=31720
s.platform(bus)
assert.equal(s.act(bus),true)
assert.equal(s.act(bus),false)
assert.equal(s.resident.ticket,4235942)
assert.equal(s.resident.cents,2000)
s.platform(p)
assert.equal(s.aboard,0)
assert.equal(s.passengers.get(4235942).size,0)
assert.equal(s.resident.ticket,4235942)
s.platform(bus)
assert.equal(s.aboard,4235942)
assert.equal(s.act(bus),false)
s.platform(p)
s.now=100000
assert.equal(s.connection(),undefined)
d.delays.set(4235941,180)
assert.equal(d.connection().id,4235941)
d.cancelled.add(4235941)
assert.equal(d.connection().id,4235942)
console.log('Capacity, cancellation, delayed pickup, retry and final service passed')
const day=new Shift(),t=new Run(day,tracks[0])
day.gates=crossings.map(()=>({alarm:true,progress:1}))
function runUntil(time,hold=false){
  while(day.now<time-.0001){
    day.advance(.05)
    t.step(.05,hold,p,false)
  }
}
runUntil(28780)
assert.equal(t.state.at,0)
runUntil(29410,true)
assert.equal(t.state.open,1)
assert.equal(t.call[0],115)
day.gates[2].progress=0
runUntil(29420)
assert.equal(t.state.at,0)
day.gates[2].progress=1
runUntil(29421)
assert.equal(t.state.speed,0)
assert.ok(t.state.open<1)
runUntil(29430)
assert.ok(t.state.speed>0)
day.people=[t.track.sample(t.signals[4])]
runUntil(29460)
assert.ok(t.state.d<=t.signals[4]-18.1)
assert.ok(t.state.speed<.01)
day.people=[]
runUntil(29612)
assert.equal(t.index,1)
assert.ok(t.state.d<t.track.stations[0])
assert.equal(day.emergency,false)
console.log('Long door hold, denied signal, pedestrian stop, subsequent dispatch passed')
