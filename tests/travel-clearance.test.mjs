import {test} from 'node:test'
import assert from 'node:assert/strict'
import {landing} from '../src/travel.ts'

const x=-500,z=-400
function world({wet=()=>false,at=()=>undefined,floor=()=>0}={}){
  return {tracks:[],blocked:()=>false,wet,plan:{at,floor}}
}

test('a clear pin keeps its exact coordinates',()=>{
  assert.deepEqual(landing(world(),x,z),{x,z,offset:0})
})

// Each boundary misses the pin itself but intersects the player’s footprint.
for(const [hazard,terrain,clearance] of [
  ['water',{wet:a=>a>=x+.4},q=>x+.4-q.x],
  ['a building',{at:(_,b)=>b<=z-.4?{}:undefined},q=>q.z-(z-.4)],
  ['a steep drop',{floor:a=>a<=x-.4?-2:0},q=>q.x-(x-.4)]
]){
  test(`landing moves the whole player clear of ${hazard}`,()=>{
    const q=landing(world(terrain),x,z)
    assert.ok(q&&q.offset>0)
    assert.ok(clearance(q)>.55)
    assert.ok(Math.abs(Math.hypot(q.x-x,q.z-z)-q.offset)<1e-6)
  })
}

function railWorld(type){
  const line=dx=>[[x+dx,z-150],[x+dx,z+150]]
  const phys=world()
  phys.tracks=[{points:line(0)}]
  // Open grass west of the track, a road just east, then the approach.
  const streets=[{type:'road',p:line(6),w:3},{type,p:line(12),w:2}]
  phys.plan.roads={at:a=>streets.filter(l=>Math.abs(a-l.p[0][0])<=l.w/2)}
  return phys
}

for(const type of ['foot','bike']){
  test(`a rail pin skips nearer grass and road for a safe ${type} approach`,()=>{
    const phys=railWorld(type)
    for(const dx of [-5,6])assert.equal(landing(phys,x+dx,z).offset,0)
    const q=landing(phys,x,z)
    assert.ok(q&&q.offset>6)
    assert.ok(Math.abs(q.x-(x+12))<=1-.48)
  })
}

test('a rail pin has no landing when the only approach is blocked',()=>{
  const phys=railWorld('foot')
  phys.blocked=a=>Math.abs(a-(x+12))<=1
  assert.equal(landing(phys,x,z),undefined)
})

test('an isolated dry pin too small to stand on has no landing',()=>{
  const phys=world({wet:(a,b)=>Math.hypot(a-x,b-z)>.4})
  assert.equal(landing(phys,x,z),undefined)
})
