import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,PlaneGeometry,InstancedMesh,Matrix4,InterleavedBufferAttribute,InterleavedBuffer,BufferGeometry,Float32BufferAttribute} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'

const open={exposure:'open',clearSky:true},cover={exposure:'covered',clearSky:false},glass={exposure:'covered',clearSky:true}
const here={x:32,y:1,z:-32}
test('low roofs in a tall cell keep the exact clearance and edge tolerance in either winding',()=>{
 const g=new BufferGeometry(),group=new Group(),scene=roofs(new Set([group]))
 const pos=new Float32BufferAttribute([
   0,1,0, 3,1,0, 0,1,3,
   2,9,2, 3,9,2, 2,9,3
 ],3)
 g.setAttribute('position',pos)
 group.add(new Mesh(g,new MeshBasicMaterial()))
 for(const order of [[0,1,2],[1,0,2],[2,0,1]]){
   g.setIndex([...order,3,4,5])
   scene.sync()
   const p={x:1,z:1,y:.65}
   assert.deepEqual(scene.sample(p),open)
   assert.deepEqual(scene.sample({...p,y:.65-1e-10}),cover)
   assert.deepEqual(scene.sample({x:1,z:2+1e-8,y:0}),cover)
   assert.deepEqual(scene.sample({x:1,z:2+1e-7,y:0}),open)
   assert.deepEqual(scene.sample({x:2.2,z:2.2,y:7}),cover)
 }
})

test('weather uses drawing indices, current glass, instance transforms and active ranges',()=>{
 const group=new Group(),scene=roofs(new Set([group]))
 const g=new PlaneGeometry(4,4,2,2).rotateX(-Math.PI/2)
 const m=new InstancedMesh(g,new MeshBasicMaterial(),2)
 m.setMatrixAt(0,new Matrix4().makeTranslation(10,3,10))
 m.setMatrixAt(1,new Matrix4().makeTranslation(32,3,-32))
 group.add(m)
 const check=(expected,point=here)=>{
  const rev=scene.sync()
  assert.deepEqual(scene.sample(point),expected)
  assert.equal(scene.sync(),rev)
  scene.evict()
  assert.deepEqual(scene.sample(point),expected)
 }
 check(cover)
 check(open,{...here,y:2.65})
 check(cover,{...here,y:2.649999})
 m.count=1
 check(open)
 m.count=2
 m.setMatrixAt(1,new Matrix4().makeTranslation(-32,4,32))
 m.instanceMatrix.needsUpdate=true
 check(open)
 const moved={...here,x:-32,z:32}
 check(cover,moved)
 g.setDrawRange(0,0)
 check(open,moved)
 g.setDrawRange(0,Infinity)
 m.material.transparent=true
 check(glass,moved)
 const panel=new Mesh(g.toNonIndexed(),new MeshBasicMaterial())
 panel.position.set(-32,6,32)
 group.add(panel)
 check(cover,moved)
 panel.geometry.setDrawRange(0,3)
 check(glass,moved)
 const pos=g.attributes.position,data=new InterleavedBuffer(new Float32Array(4*pos.count),4)
 const inter=new InterleavedBufferAttribute(data,3,1)
 for(let i=0;i<pos.count;i++)inter.setXYZ(i,pos.getX(i),pos.getY(i),pos.getZ(i))
 g.setAttribute('position',inter)
 check(glass,moved)
 for(let i=0;i<pos.count;i++)inter.setX(i,18+pos.getX(i))
 inter.needsUpdate=true
 check(open,moved)
 check(glass,{...moved,x:-14})
 g.index.array.fill(0)
 g.index.needsUpdate=true
 check(open,{...moved,x:-14})
 group.clear()
 check(open)
 scene.stop()
})

test('tilted nonindexed roofs respect the local height, seams, transforms and ignored meshes',()=>{
 const group=new Group()
 const roof=new Mesh(new PlaneGeometry(12,10).toNonIndexed(),new MeshBasicMaterial())
 roof.rotation.x=-Math.PI/2
 roof.scale.set(1.25,.9,1)
 const ignored=roof.clone()
 ignored.position.y=30
 group.add(roof,ignored)
 group.position.set(32,4,-32)
 group.rotation.z=.25
 const index=roofs(new Set([group]),ignored)
 index.sync()
 for(const x of [-6,-4,-1,0,1,4,6])for(const z of [-4,0,4]){
  const y=4+x*Math.tan(.25)-.35
  assert.deepEqual(index.sample({x:32+x,z:-32+z,y:y-.001}),cover)
  assert.deepEqual(index.sample({x:32+x,z:-32+z,y:y+.001}),open)
 }
 group.position.x=0
 index.sync()
 assert.deepEqual(index.sample(here),open)
 index.stop()
})

test('repacked sites use the instance and drawing buffers at the next weather query',()=>{
 const g=new PlaneGeometry(2,2).rotateX(-Math.PI/2).translate(0,3,0)
 const m=new InstancedMesh(g,new MeshBasicMaterial(),3)
 const place=x=>new Matrix4().makeTranslation(x,0,0)
 m.setMatrixAt(0,place(-16))
 m.setMatrixAt(1,place(0))
 m.setMatrixAt(2,place(16))
 const scene=roofs(new Set([m]))
 let revision=scene.sync()
 const read=x=>scene.sample({x,y:1,z:0})
 const upload=()=>{
  m.instanceMatrix.needsUpdate=true
  assert.equal(scene.sync(),++revision)
 }
 assert.deepEqual(read(0),cover)
 upload()
 assert.deepEqual(read(0),cover)
 // Moving the middle copy leaves the overall bounds unchanged.
 upload()
 m.setMatrixAt(1,place(4))
 assert.deepEqual(read(0),open)
 assert.deepEqual(read(4),cover)
 const positions=g.attributes.position
 upload()
 for(let i=0;i<positions.count;i++)positions.setX(i,positions.getX(i)+5)
 assert.deepEqual(read(9),cover)
 const indices=g.index.array.slice()
 upload()
 g.index.array.fill(0)
 assert.deepEqual(read(9),open)
 upload()
 g.index.array.set(indices)
 assert.deepEqual(read(9),cover)
 upload()
 g.setDrawRange(0,0)
 assert.deepEqual(read(9),open)
 upload()
 g.setDrawRange(0,Infinity)
 assert.deepEqual(read(9),cover)
 upload()
 const original=m.getMatrixAt
 m.getMatrixAt=function(i,out){original.call(this,i,out);if(i===1)out.elements[12]-=5}
 assert.deepEqual(read(4),cover)
 m.getMatrixAt=original
 upload()
 scene.evict()
 assert.deepEqual(read(9),cover)
 scene.stop()
})
