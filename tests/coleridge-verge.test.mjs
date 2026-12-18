import test from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {distSq} from '../src/geo.ts'
import {trunkRadius} from '../src/canopy.ts'
import {canopyFit} from '../tools/canopy.mjs'
import {clearVerges} from '../tools/world/verges.mjs'

test('Coleridge garage link clears the fitted stem and its game collider',t=>{
  const link=data.streets.find(s=>s.type==='approach'&&s.p[0][0]===-723&&s.p[0][1]===1085)
  assert.deepEqual(link.p,[[-723,1085],[-708.25,1106.12]])
  assert.equal(link.w,1.25)
  const trees=data.trees.filter(([x,z])=>Math.hypot(x+715.66,z-1093.77)<.5)
  assert.equal(trees.length,1)
  const [tree]=trees,[x,z]=tree,r=trunkRadius(tree)
  const gap=Math.sqrt(distSq(x,z,...link.p))-link.w/2-r
  t.diagnostic('stem clearance (mm) '+gap*1000)
  assert.ok(gap>.03)
  const fitted=tree.slice(0,4)
  assert.equal(canopyFit([fitted],data.blocks,data.streets,data.areas).pruned,1)
  assert.deepEqual(tree,fitted)
  assert.ok(phys.outdoor.grid.at(x,z).some(b=>b.a[0]===x&&b.a[1]===z&&b.r===r))
  const copy={...data,trees:structuredClone(data.trees)}
  const {clearance}=clearVerges(copy)
  assert.equal(clearance.moved,0)
  assert.equal(clearance.removed,0)
  assert.deepEqual(copy.trees,data.trees)
})
