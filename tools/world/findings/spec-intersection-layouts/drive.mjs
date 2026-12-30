// Run from source. Replay one unopposed driver in the current Traffic implementation.
import assert from 'node:assert/strict'
import {Traffic} from '../../../../src/traffic.ts'
import {Walker} from '../../../../src/physics.ts'
import {phys} from '../../../../tests/world.mjs'
const out=[]
for(const [i,o,draw] of [[9,39,.15],[9,39,.151],[10,39,.15],[9,29,.15],[11,29,.15],[18,0,0],[24,0,0],[25,0,0]]){
 const t=new Traffic(phys),p=new Walker()
 Object.assign(p,{x:430,y:8.69,z:-208})
 for(const lane of t.lanes)lane.entering=999
 t.cars.length=0
 t.cells.cells.clear()
 t.rng=()=>0
 const lane=t.lanes[i],k=lane.line.stops.findLastIndex(r=>r[2]===o),[s,g]=lane.line.stops[k]
 const start=Math.min(s-2.368-.59,(lane.entries[k]??Infinity)-.8)
 const d=t.spawn(lane,start)
 d.velocity=0
 t.rng=()=>draw
 d.turn=t.choose(lane,d.s)
 const turn=d.turn
 const first=g===-1?50:(66-o)*60
 for(let tick=1;tick<=first+540;tick++){
  p.elapsed=tick/60
  t.advance(1/60,p.elapsed,p,{closed:()=>false})
  if(tick<first)assert.equal(d.s,start)
  if(tick===first){
   assert.ok(Math.abs(d.s-start-1.5/3600)<1e-9)
   if(g===-1)assert.equal(d.lastStop,k)
  }
 }
 out.push({i,s,g,o,draw,start,turn,first,endTick:first+540,lane:d.lane.index,station:d.s,x:d.x,z:d.z,transfers:t.transfers})
}
console.log(JSON.stringify(out,null,2))
