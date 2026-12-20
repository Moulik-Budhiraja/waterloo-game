// At University and Phillip, replay the existing decision on opposite sides of the turn draw.
import {Traffic} from '../../../../src/traffic.ts'
import {trafficLight} from '../../../../src/streets.ts'
import {Walker} from '../../../../src/physics.ts'
import {phys} from '../../../../tests/world.mjs'
import assert from 'node:assert/strict'
for(const draw of [.15,.151]){
 const traffic=new Traffic(phys)
 const player=new Walker()
 Object.assign(player,{x:430,y:8.69,z:-208})
 for(const lane of traffic.lanes)lane.entering=999
 traffic.cars.length=0
 traffic.cells.cells.clear()
 const lane=traffic.lanes[9]
 traffic.rng=()=>0
 const d=traffic.spawn(lane,868.434)
 d.velocity=0
 traffic.rng=()=>draw
 d.turn=traffic.choose(lane,d.s)
 const tick=60
 for(let i=0;i<=36*tick;i++){
  const t=i/tick
  if(i){
   player.elapsed=t
   traffic.advance(1/tick,t,player,{closed:()=>false})
  }
  if(i<27*tick)assert.ok(d.s===868.434&&d.velocity===0)
  if(i===27*tick){
   assert.equal(trafficLight(t,0,39),'green')
   assert.ok(Math.abs(d.s-868.434-1.5/tick**2)<1e-9)
  }
  if([0,27*tick-1,27*tick,36*tick].includes(i)){
   console.log(JSON.stringify({draw,t,light:trafficLight(t,0,39),lane:d.lane.index,s:d.s,x:d.x,z:d.z,v:d.velocity,turn:d.turn?.to,transfers:traffic.transfers}))
  }
 }
 assert.equal(d.lane.index,draw<.151?16:9)
 assert.equal(traffic.transfers,draw<.151?1:0)
}
