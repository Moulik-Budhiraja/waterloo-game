import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ranges} from '../src/things/weeds-and-volunteer-plants/range.ts'

const pose=(head='closed',x=0)=>({head,x,y:0,z:0,width:1,scale:1,turn:0,normal:{x:0,y:1,z:0},tip:[0,0]})
function camera(x=0,z=16){
 const c=new T.OrthographicCamera(-8,8,8,-8,.1,100)
 c.position.set(x,0,z)
 c.updateMatrixWorld()
 return c
}
function fixture(dandelion=true){
 // All but the fourth triangle touch a pixel centre. Use a nonsequential
 // index and interleave the tags to catch changes to triangle order.
 const source=new T.BufferGeometry(),g=new T.InstancedBufferGeometry()
 const vertices=[],uv=[],indices=[]
 for(const [x,tag] of [[.5,0],[1.5,1],[2.5,2],[3.25,0],[4.5,1],[5.5,0]]){
  const i=vertices.length/3
  vertices.push(x,.5,0,x,.51,0,x+.01,.5,0)
  uv.push(tag,0,0,0,0,0)
  indices.push(i,i+2,i+1)
 }
 const pos=new T.BufferAttribute(new Float64Array(vertices),3)
 source.setAttribute('position',pos)
 source.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 source.setIndex(indices)
 const prepare=ranges(source,g,.5,dandelion)
 const gpu=g.index.array.slice()
 function draw(expected,rows,samples=4,cam=camera(),reference=false){
  const renderer={getCurrentViewport:v=>v.set(0,0,16,16),getRenderTarget:()=>samples===null?null:{samples}}
  prepare(renderer,cam,rows,reference)
  assert.deepEqual(g.drawRange,{start:0,count:3*expected.length})
  assert.deepEqual([...g.index.array.slice(0,g.drawRange.count)],expected.flatMap(i=>indices.slice(i*3,i*3+3)))
  assert.deepEqual([...source.index.array],indices)
  return g.index.version
 }
 function flush(){
  for(const {start,count} of g.index.updateRanges)gpu.set(g.index.array.subarray(start,start+count),start)
  g.index.clearUpdateRanges()
  assert.deepEqual(gpu,g.index.array)
 }
 return {draw,flush,source,g}
}

test('plant heads share a triangle only when a visible root requests it, preserving source order',()=>{
 const {draw,flush,g}=fixture(),closed=pose(),seed=pose('seed'),flower=pose('flower')
 const v=draw([0,3,5],[closed,pose('seed',100)])
 assert.deepEqual(g.index.updateRanges,[{start:3,count:6}])
 assert.equal(draw([0,3,5],[closed],null),v)
 flush()
 draw([0,1,3,4,5],[flower])
 draw([0,2,3,5],[seed])
 draw([3],[closed],0,camera(-.25))
 assert.deepEqual(g.index.updateRanges,[{start:0,count:15}])
 flush()
 draw([0,1,2,3,4,5],[flower,seed])
 flush()
 const restored=g.index.version
 assert.equal(draw([],[]),restored)
 fixture(false).draw([0,1,2,3,4,5],[seed])
})

test('camera and sample changes, wind, full-detail restoration and the strict 12 metre boundary',()=>{
 const {draw,flush}=fixture(),p=pose(),all=[0,1,2,3,4,5]
 draw([0,5],[p],0)
 draw([3],[p],0,camera(-.25))
 p.tip[0]=.25
 draw([3],[p],0)
 draw(all,[],0,camera(),true)
 flush()
 p.tip[0]=0
 draw([0,3,5],[p],4,camera(0,12))
 const v=draw(all,[p],0,camera(0,12-2**-49))
 assert.equal(draw(all,[p],4,camera(),true),v)
 flush()
 draw([],[p],4,camera(19))
 draw([0,5],[p],0)
 flush()
})

test('pixel padding, edge clipping and changed attributes are reevaluated',()=>{
 const {draw,source}=fixture(),p=pose()
 p.tip[0]=.06-1e-10
 draw([0,5],[p],0)
 p.tip[0]=.06+1e-10
 draw([],[p],0)
 p.tip[0]=0
 draw([0,3],[p],4,camera(-3))
 source.attributes.uv.setX(3,0)
 source.attributes.uv.needsUpdate=true
 draw([0,1,5],[p],0)
 const pos=source.attributes.position
 for(let i=9;i<12;i++)pos.setX(i,pos.getX(i)+.25)
 pos.needsUpdate=true
 draw([0,1,3,5],[p],0)
})

test('perspective triangles crossing the camera plane survive while those entirely behind it do not',()=>{
 const {draw,source}=fixture(),p=pose()
 const c=new T.PerspectiveCamera(65,1,.1,100)
 c.position.z=16
 c.updateMatrixWorld()
 const pos=source.attributes.position
 for(let i=0;i<3;i++)pos.setZ(i,17)
 pos.setZ(9,17)
 pos.needsUpdate=true
 draw([3,5],[p],4,c)
 p.scale=0
 p.width=0
 draw([],[p],0,c)
 draw([0,3,5],[p],null,c)
})
