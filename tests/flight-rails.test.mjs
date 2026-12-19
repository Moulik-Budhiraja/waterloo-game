import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {site} from './world.mjs'

test('short Silver Lake flights keep both crossings connected through the terrain handoff',()=>{
  const start=[1087.094,376.925],pin=[1026.54,382.44]
  const cells=new Map()
  const local=Object.assign(Object.create(site),{cells,group:new Group()})
  const section=(x,z)=>{
    const cell=[...site.cells.values()].find(c=>c.x===x&&c.z===z)
    assert.ok(cell.rail)
    const copy={...cell}
    cells.set(cells.size,copy)
    return copy
  }
  const bridge=section(924,476),north=section(868,420),south=section(980,532)
  const distant={x:532,z:84,rail:true,work:[]}
  cells.set(cells.size,distant)
  const ordinary={x:924,z:476,work:[]}
  cells.set(cells.size,ordinary)
  local.updateCells(...start)
  assert.equal(bridge.obj,undefined)
  local.railFlight={from:start,to:pin,radius:249}
  local.updateCells(...start)
  const meshes=[bridge,north,south].map(c=>c.obj)
  for(const mesh of meshes)assert.ok(mesh?.geometry.attributes.position.count)
  assert.equal(ordinary.obj,undefined)
  assert.equal(distant.obj,undefined)
  for(const point of [pin,start]){
    local.updateCells(...point)
    for(const [i,c] of [bridge,north,south].entries())assert.equal(c.obj,meshes[i])
  }
  local.railFlight=undefined
  local.updateCells(...start)
  assert.equal(north.obj,undefined)
  local.updateCells(0,0)
  assert.equal(local.group.children.length,0)
})
