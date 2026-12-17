import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clearVerges} from '../tools/world/verges.mjs'
import {canopyFit} from '../tools/canopy.mjs'
import {canopy,spread} from '../src/canopy.ts'
import {segments,local,distSq} from '../src/geo.ts'

function clearance(tree,wall){
  const [x,z,,type]=tree,{sx,sz,angle}=canopy(tree)
  const unit=([u,v])=>{
    const [a,b]=local(0,0,-angle,u-x,v-z)
    return [a/(sx*spread(type)),b/(sz*spread(type))]
  }
  return Math.min(...Array.from(segments(wall.p,true),([a,b])=>distSq(0,0,unit(a),unit(b))))
}

test('moving shaped trees off new approaches replaces both stale crowns without changing their neighbours',t=>{
  const data=JSON.parse(readFileSync(new URL('../public/assets/campus.json',import.meta.url)))
  // Simulate a hand-trimmed neighbour that a district-wide refit would overwrite.
  const neighbour=data.trees.find(([x,z])=>x===-766&&z===1054)
  neighbour[4]=.95
  const expected=structuredClone(data.trees)
  const sites=[
    {id:1183834474,from:[-772,1058],to:[-770.85,1057.52]},
    {id:219957247,from:[1074,-644],to:[1074,-643.57]}
  ]
  for(const {id,from,to} of sites){
    const tree=data.trees.find(([x,z])=>x===to[0]&&z===to[1])
    const wall=data.blocks.find(b=>b.id===id)
    const old=[...from,...tree.slice(2,4)]
    assert.equal(canopyFit([old],data.blocks,data.streets,data.areas).pruned,1)
    const stale=clearance([...to,...old.slice(2)],wall)
    const current=clearance(tree,wall)
    t.diagnostic(id+' squared clearance '+stale+' -> '+current)
    assert.ok(stale<.9999&&current>.9999)
    tree.splice(0,tree.length,...old)
  }
  assert.equal(clearVerges(data).clearance.moved,2)
  assert.deepEqual(data.trees,expected)
  assert.equal(clearVerges(data).clearance.moved,0)
  assert.deepEqual(data.trees,expected)
})
