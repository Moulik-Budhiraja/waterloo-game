import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry} from 'three'
import {across,bend} from '../src/arts-steps.ts'
import {Terrain} from '../src/terrain.ts'
import {columns} from '../src/things/ground-surfaces/columns.ts'
import {writeGround,writeTile,originalGroundEdge} from '../src/things/ground-surfaces/vertices.ts'

test('terrain drafts copy every upload and seam before sibling, nested and later builds',async()=>{
 const ids=[0,1,2,0,2,3,0,4,2,0,5,2]
 function rows(y){
  return [
   [0,-0,1, -.125,.875,-0, -Number.EPSILON,.5, 2],
   [1,y,3, 0,1,0, .5,1, 2],
   [2,y/7,1, .25,y/3,-.5, .5,y/3, 2],
   [2,0,2, 0,1,0, .5,.5, 2],
   [1,y,3, 0,1,0, .5,1, 2],
   [1,y,3, 0,1,0, .5,1, 5]
  ]
 }
 function tile(y,g=new BufferGeometry()){
  const data=columns([],[],[])
  for(const row of rows(y))data.add(...row)
  for(let i=0;i<ids.length;i+=3)data.triangles.push(ids[i],ids[i+1],ids[i+2])
  writeTile(g,0,0,data)
  data.release()
  return g
 }
 let nested
 const outer=new BufferGeometry()
 outer.setIndex=function(index){
  nested=tile(6)
  return BufferGeometry.prototype.setIndex.call(this,index)
 }
 const first=tile(1),second=tile(5,outer),last=tile(2)
 await Promise.resolve()
 for(const [g,y] of [[first,1],[second,5],[nested,6],[last,2]]){
  const input=rows(y),column=(i,j)=>input.flatMap(row=>row.slice(i,j))
  const expected=new BufferGeometry()
  writeGround(expected,0,0,ids.slice(),column(0,3),column(3,6),column(6,8),column(8,9),true)
  assert.deepEqual(g.index.array,expected.index.array)
  for(const [name,a] of Object.entries(expected.attributes)){
   assert.equal(g.attributes[name].normalized,a.normalized)
   assert.deepEqual(g.attributes[name].array,a.array)
  }
  assert.deepEqual(originalGroundEdge(g,0),originalGroundEdge(expected,0))
  g.dispose();expected.dispose()
 }
})

test('only a referenced index at the primitive restart value requires a wide upload',()=>{
 for(const last of [65534,65535]){
  const data=columns([],[],[]),g=new BufferGeometry()
  // All vertices lie on the north border, including the unreferenced tail.
  for(let i=0;i<=65535;i++)data.add(1,i,0,0,1,0,0,0,3)
  for(let i=0;i<32768;i++)data.triangles.push(0,1,2)
  data.triangles.push(0,1,last)
  writeTile(g,0,0,data)
  data.release()
  assert.equal(g.attributes.position.count,65536)
  assert.equal(g.index.array.constructor,last===65535?Uint32Array:Uint16Array)
  assert.equal(g.index.array.at(-1),last)
  assert.deepEqual([...g.index.array.slice(0,3)],[0,1,2])
  g.dispose()
 }
})

test('subdivision reads the current grade on every pass and keeps earlier tiles independent',()=>{
 const fine={},key=256*1025+256
 const ground={half:0,width:1025,fine,raw:()=>1,at:()=>1}
 const grid=new Terrain({tiles:[]},ground,{})
 const base=grid.shape(512,512)
 fine[key]=2
 ground.at=(x,z)=>{
  if(x===514&&z===512)fine[key]=4
  return 1
 }
 const split=grid.shape(512,512)
 delete fine[key]
 ground.at=()=>2
 const next=grid.shape(512,512)
 assert.equal(split.attributes.position.count,129*129+25)
 assert.equal(split.index.count,base.index.count+6*(16-1))
 assert.equal(base.attributes.position.getY(0),1)
 assert.equal(next.attributes.position.getY(0),2)
 assert.deepEqual(next.index.array,base.index.array)
 next.index.array[0]=9
 assert.equal(base.index.array[0],0)
 base.dispose();split.dispose();next.dispose()
})

test('curved stair grades follow edits to an existing survey segment',()=>{
 const point=bend[6],old=point[0],x=old+.04,z=point[1]-.09
 const before=across(x,z)
 try{
  point[0]+=.125
  const [a,b]=bend[5],u=point[0]-a,v=point[1]-b,l=Math.hypot(u,v)
  const t=((x-a)*u+(z-b)*v)/(l*l),e=x-a-u*t,f=z-b-v*t
  const actual=across(x,z)
  assert.notEqual(actual,before)
  assert.equal(actual,Math.sqrt(e*e+f*f)*Math.sign(e*v-f*u))
 }finally{point[0]=old}
 assert.equal(across(x,z),before)
})

test('a streamed compiler keeps its borrowed columns and both index lists across frame boundaries',async()=>{
 const borrow=()=>columns([1,2,3],[0,1,0],[.25,.75])
 // A synchronous load can finish just before a streamed sibling borrows
 // the same workspace. The first release must not retire the second load.
 const first=borrow()
 first.release()
 const active=borrow()
 assert.equal(active,first)
 active.triangles.push(1,2,3)
 active.clipped.push(2,3,4)
 await Promise.resolve()
 const sibling=borrow()
 assert.notEqual(sibling,active)
 sibling.release()
 await Promise.resolve()
 assert.deepEqual([...active.pos.subarray(0,3)],[1,2,3])
 active.triangles.push(3,4,5)
 active.clipped.push(4,5,6)
 assert.deepEqual([...active.triangles.view()],[1,2,3,3,4,5])
 assert.deepEqual([...active.clipped.view()],[2,3,4,4,5,6])
 active.release()
 await Promise.resolve()
 if(ArrayBuffer.prototype.transfer){
  assert.equal(active.pos.byteLength,0)
  assert.equal(active.triangles.values.byteLength,0)
  assert.equal(active.clipped.values.byteLength,0)
 }
})
