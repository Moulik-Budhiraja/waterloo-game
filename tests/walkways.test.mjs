import test from 'node:test'
import assert from 'node:assert/strict'
import {CENTER,local} from '../src/geo.ts'
import {ground,where,interior} from './world.mjs'
import {adjustWalks} from '../tools/walks.mjs'
import samples from './path-controls.json' with {type:'json'}

// Pairs of observed high-contrast edges in the 2022 and 2023 aerials.
// They are independent of the 2025/26 imagery used to adjust the walks.
// Crossing a half-metre cover cell can move an edge by up to ~35 cm.
test('pavement reaches the measured edge and stops at its verge across the whole radius',t=>{
  const all=samples.filter(a=>a.every(Number.isFinite))
  assert.equal(all.length,samples.length)
  for(const [min,required,inner,verge] of [[0,3100,.865,.6],[500,2600,.865,.6],[1000,1000,.861,.584],[1200,189,.765,.442]]){
    const group=all.filter(([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1])>min)
    assert.ok(group.length>required)
    let hit=0,edge=0,reverse=0
    for(const [x,z,yaw,w] of group)for(const sign of [-1,1]){
      const hard=d=>[2,3,4,5].includes(ground.surface(...local(x,z,yaw,0,d*sign)))
      const inside=hard(w*.5-.48),outside=hard(w*.5+.48)
      hit+=Number(inside)
      edge+=Number(inside&&!outside)
      reverse+=Number(outside&&!inside)
    }
    const points=group.length*2
    t.diagnostic(min+' m and beyond, '+points+' edges, '+hit+' paved inside, '+edge+' clear verges, '+reverse+' reversed')
    assert.ok(hit/points>inner,'paved on the inside '+hit+'/'+points)
    assert.ok(edge/points>verge,'visible verge '+edge+'/'+points)
    assert.ok(reverse/points<.022,'reversed edges '+reverse+'/'+points)
  }
})
test('a shared junction moves as one, with road crossings and bridges pinned',()=>{
  const ways=[
    {type:'foot',p:[[1,0],[3,0]],w:2},
    {type:'foot',p:[[3,0],[4,0]],w:2},
    {type:'bike',p:[[3,0],[3,2]],w:3},
    {type:'road',p:[[3,0],[5,1]],w:5},
    {type:'foot',p:[[3,0],[1,2]],w:2,bridge:true},
    {type:'foot',p:[[3,0],[1,2]],w:2,cross:true}
  ]
  adjustWalks(ways,{moved:{'3,0':[3,.44]},widths:{'foot|1,0|3,0':2.63}})
  assert.equal(ways[0].w,2.63)
  for(const next of ways.slice(1,3))assert.deepEqual(next.p[0],ways[0].p.at(-1))
  for(const fixed of ways.slice(3))assert.deepEqual(fixed.p[0],[3,0])
})
test('the illuminated engineering wall has solid faces on both storeys',()=>{
  const building=where('PSE')
  for(const level of [1,2]){
    const r=interior(building,level)
    for(const x of [-31.72,-22.341,-8.875]){
      const [u,v]=r.world(x,32.68)
      assert.ok(r.barriers.blocked(u,r.y+.1,v,.28,1.65))
    }
  }
})
