import test from 'node:test'
import assert from 'node:assert/strict'
import {cleared} from '../src/edge-stones.ts'
import {data,plan,phys} from './world.mjs'
import {larchPaving} from '../src/larch-entrance.ts'
import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'

test('Larch entrance joins both walks without covering Hickory or the east planting strip',()=>{
  for(const [x,z] of [[860,-802],[867,-805],[875,-806],[870,-799],[880,-802]]){
    assert.ok(larchPaving(x,z))
    assert.equal(floorType(plan.terrain,x,z),'paving')
    assert.equal(lawnAt(phys,x,z),false)
  }
  for(const p of [[880,-808],[870,-810],[868,-793],[857,-802]])assert.ok(!larchPaving(...p))
})

test('no generated trunk or invisible tree collision remains in the pavers',()=>{
  const trees=data.trees.filter(([x,z])=>larchPaving(x,z))
  for(const [x,z] of trees){
    assert.ok(cleared(x,z))
    // The west trunk was within a player radius of the bike rack.
    // Exclude a trunk at the centre while retaining the rack footprint.
    assert.ok(!phys.blocked(x,plan.floor(x,z)+.14,z,.01))
    assert.ok(!phys.outdoor.grid.at(x,z)?.some(w=>w.a[0]===x&&w.a[1]===z&&w.b[0]===x&&w.b[1]===z))
  }
  assert.ok(!cleared(875.05,-795))
})

test('Hickory approach, crosswalk and adjacent sidewalk remain traversable both ways',t=>{
  for(const [a,b,n,limit] of [
    [[946.8,-674.77],[876.744,-807.405],601,26],
    [[869,-798],[867,-806],35,50],
    [[876.72,-807.45],[870.64,-806.29],26,50],
    [[870.64,-806.29],[864.19,-804.43],29,50],
    [[864.19,-804.43],[859.98,-802.1],21,50],
    [[876.72,-807.45],[902.34,-814.95],109,50],
    [[859.98,-802.1],[801.21,-785.44],246,50]
  ])for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start,max=0
    for(let i=1;i<n;i++){
      const [u,v]=start.map((c,j)=>c+(end[j]-c)*i/(n-1))
      const y=plan.floor(x,z),[X,Z]=phys.move(x,z,y,u-x,v-z)
      assert.ok(Math.hypot(X-u,Z-v)<.005&&!phys.wet(X,Z)&&!phys.blocked(X,y+.14,Z),[u,v].join())
      max=Math.max(max,Math.abs(plan.floor(X,Z)-y))
      x=X;z=Z
    }
    t.diagnostic(n+' points, maximum step '+Math.ceil(max*1000)+' mm')
    assert.ok(Math.ceil(max*1000)<=limit)
  }
})
