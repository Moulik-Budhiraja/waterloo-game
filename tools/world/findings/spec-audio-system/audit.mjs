// Check the Porter capture and isolate the existing landscaping assertion from its audio callers.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan} from '../../../../tests/world.mjs'
import {floorType} from '../../../../src/sound.ts'
import {lotAt,lotGround} from '../../../../src/tatham-lot.ts'
import {courtGround} from '../../../../src/tatham-court.ts'
import {load} from '../../wishlist.mjs'

const spec=readFileSync(new URL('../../../../design/specs/audio-system.md',import.meta.url),'utf8')
const b=JSON.parse(readFileSync(new URL('./baseline.json',import.meta.url)))
const consumers=load().filter(i=>i.deps.includes('audio-system'))
for(const item of consumers)assert(spec.includes(item.id),item.id)
assert.equal(consumers.length,19)
assert.equal(b.fps,30)
assert.deepEqual(b.events.filter(e=>e[1]==='foot').map(e=>e[0]),[15,28,41,66,79,91,104])
for(const event of ['door','mix','tone'])assert.deepEqual(b.events.filter(e=>e[1]===event).map(e=>e[0]),[17,94])
assert.deepEqual(b.doorAndFloorProbe.geometry.map(panels=>panels[0][3]),[0,.5,1])
assert.equal(b.doorAndFloorProbe.plates.find(p=>p[0]===3)[1],11.162)
assert.deepEqual([b.views.O.info.inside,b.views.P.level],[undefined,2])
for(const v of Object.values(b.views)){
  assert(!v.info.blocked&&!v.info.wet)
  assert(Math.abs(v.wide.sum-60000*v.field.park)<1e-6)
}
const {door,pose}=b.setup
assert(Math.abs(Math.hypot(door[0]-pose[0],door[1]-pose[1])-.884)<1e-8)
console.log(consumers.length,'consumers and both Porter poses checked')
for(const [u,v,expected] of [[8,12,'asphalt'],[-1.3,10,'paving']]){
  assert.equal(floorType(plan.terrain,...lotAt(u,v)),expected)
}
for(const point of [[112.4,152.5],[113.4,150.3]]){
  const base=plan.terrain.surface(...point)
  const lot=lotGround(...point,plan.terrain),court=courtGround(...point)
  const forcedLawn=lotGround(...point,{surface:()=>1})
  console.log({point,base,lot,court,forcedLawn,foot:floorType(plan.terrain,...point)})
}
