import test from 'node:test'
import assert from 'node:assert/strict'
import {Grid} from '../src/geo.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'
import {Optics} from '../src/things/night-light-rendering/occlusion.ts'
import {MotionBuffers,Neighbourhoods,pack} from '../src/things/night-light-rendering/field.ts'

function scene(){
  const walls=new Grid(10),headers=new Grid(8),outdoor=new Grid(12),optics=new Optics()
  const physics={walls:{grid:walls},headers:{grid:headers},outdoor:{grid:outdoor}}
  const a={a:[-5,-3],b:[5,-3],r:.1,base:0,top:6}
  const b={a:[-2,-5],b:[-2,5],r:.1,base:1,top:5}
  const slab={a:[-5,-5],b:[5,5],base:0,top:0,r:0,slab:[[[-5,-5],[5,-5],[5,5],[-5,5]]]}
  walls.cells.set(-16385,[a,b,a])
  walls.cells.set(0,[b,a])
  headers.cells.set(0,[b,b])
  outdoor.cells.set(-1,[a])
  optics.slabs.cells.set(0,[slab,slab])
  return {physics,optics,a,b,slab}
}

test('moving lookups keep the first visit per grid, including repeat walls and fresh surveys',()=>{
  const {physics,optics,a,b,slab}=scene()
  const cache=new Neighbourhoods()
  function visit(x,id='lamp'){
    cache.begin()
    const near=cache.candidates(id,{x,y:2,z:0},6,physics,optics)
    cache.end()
    return near
  }
  assert.deepEqual(visit(0),[a,b,b,a,slab])
  assert.deepEqual(visit(-.5,'other'),[a,b,b,a,slab])
  assert.deepEqual(visit(44),[])
  physics.walls.grid.cells.get(-16385).shift()
  assert.deepEqual(visit(-.5),[b,a,b,a,slab])
  cache.clear()
  physics.walls.grid.cells.clear()
  assert.deepEqual(visit(0),[b,a,slab])
})

test('moving windows keep separate floor-first blocker lists after turns and jumps',()=>{
  const {physics,optics,b}=scene()
  const cache=new Neighbourhoods(),buffers=new MotionBuffers()
  for(const [x,enabled] of [[0,true],[-8,true],[0,false],[100,true],[0,true]]){
    const light=source('motion',{id:'window',key:'window',world:'waterloo',level:0,kind:'rectangle',
      position:{x,y:2,z:0},axis:{x:0,y:-1,z:0},up:x?{x:1,y:0,z:0}:{x:0,y:0,z:1},height:4,width:16,
      enabled,kelvin:3000,candela:80,rangeM:6,evidence:{position:'train'}},1)
    const actual=pack([light],physics,[],optics,cache,buffers)
    assert.deepEqual(actual,pack([light],physics,[],optics))
    buffers.spare=actual.data
    b.base=6-b.base
  }
})
