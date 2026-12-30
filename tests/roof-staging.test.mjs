import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Float32BufferAttribute,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'

function panels(){
 const g=new PlaneGeometry(8,8,8,8).rotateX(-Math.PI/2)
 const m=new InstancedMesh(g,new MeshBasicMaterial(),2)
 m.setMatrixAt(0,new Matrix4().makeTranslation(-32,4,0))
 m.setMatrixAt(1,new Matrix4().makeTranslation(32,4,0))
 const scene=roofs(new Set([m]))
 return {g,m,scene,read:(x,y=1)=>scene.sample({x,y,z:1}).exposure}
}

test('a query between instances freezes the original pose, occupied cells and drawing range',()=>{
 const {g,m,scene,read}=panels(),p=g.attributes.position
 for(let i=0;i<p.count;i++)if(p.getX(i)>2)p.setY(i,4)
 scene.sync()
 assert.equal(read(0),'open')
 m.setMatrixAt(1,new Matrix4().makeTranslation(0,4,0))
 g.setDrawRange(0,0)
 // The live panel is higher, but the original cell still rejected this height.
 for(let i=0;i<p.count;i++)p.setY(i,8)
 assert.equal(read(29,5),'open')
 assert.equal(read(29),'covered')
 assert.equal(read(0),'open')
 const ix=g.index.array.slice()
 g.index.array.fill(0)
 assert.equal(read(29),'open')
 g.index.array.set(ix)
 assert.equal(read(29),'covered')
 m.instanceMatrix.needsUpdate=true
 p.needsUpdate=true
 scene.sync()
 assert.equal(read(0),'open')
 g.setDrawRange(0,Infinity)
 scene.sync()
 assert.equal(read(0),'covered')
 assert.equal(read(29),'open')
 scene.stop()
})

test('ordinary instance buffers can acquire custom readers after the first query',()=>{
 const {g,scene,read}=panels()
 scene.sync()
 assert.equal(read(0),'open')
 const p=g.attributes.position,old=p.getX
 p.getX=function(i){return old.call(this,i)+20}
 assert.equal(read(29),'open')
 p.getX=old
 assert.equal(read(29),'covered')
 const get=g.index.getX
 g.index.getX=()=>0
 assert.equal(read(29),'open')
 g.index.getX=get
 assert.equal(read(29),'covered')
 const calls=[]
 for(const [name,attr] of [['index',g.index],['position',p]]){
   const readX=attr.getX
   Object.defineProperty(attr,'getX',{get(){calls.push(name);return readX}})
 }
 assert.equal(read(29),'covered')
 assert.deepEqual(calls.slice(0,6),['index','position','index','position','index','position'])
 scene.stop()
})

test('the last drawn face stays addressable on both sides of the 16-bit boundary',()=>{
 const g=new BufferGeometry(),m=new Mesh(g,new MeshBasicMaterial())
 g.setAttribute('position',new Float32BufferAttribute([0,2,0,6,2,0,0,2,6],3))
 const scene=roofs(new Set([m]))
 for(const n of [65536,65537]){
   const order=new Uint16Array(n*3)
   order.set([0,1,2],order.length-3)
   g.setIndex(new BufferAttribute(order,1))
   scene.sync()
   const sample=()=>scene.sample({x:1,y:1,z:1}).exposure
   assert.equal(sample(),'covered')
   const seen=[]
   for(const [name,attr] of [['index',g.index],['position',g.attributes.position]]){
     const array=attr.array
     Object.defineProperty(attr,'array',{configurable:true,get(){seen.push(name);return array}})
   }
   assert.equal(sample(),'covered')
   assert.deepEqual(seen.slice(0,6),['index','position','index','position','index','position'])
   Object.defineProperty(g.attributes.position,'array',{value:g.attributes.position.array,writable:true})
 }
 scene.stop()
})

test('dense rows of small shelters keep live vertices between their original footprints',()=>{
 const g=new PlaneGeometry(.8,1,6,6).rotateX(-Math.PI/2),side=new MeshBasicMaterial()
 const m=new InstancedMesh(g,side,8),p=g.attributes.position
 for(let i=0;i<m.count;i++){
   m.setMatrixAt(i,new Matrix4().makeTranslation(i<4?.7:3.3,3,2))
 }
 const scene=roofs(new Set([m]))
 const exposure=(x,z=2)=>scene.sample({x,y:.5,z}).exposure
 scene.sync()
 assert.equal(exposure(2),'open')
 assert.equal(exposure(.7),'covered')
 assert.equal(exposure(3.3),'covered')
 const positions=p.array.slice()
 // The original cell still owns the faces even after unannounced edits.
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+1.3)
 assert.equal(exposure(2),'covered')
 assert.equal(exposure(.7),'open')
 p.array.set(positions)
 assert.equal(exposure(2),'open')
 const indices=g.index.array.slice()
 g.index.array.fill(0)
 assert.equal(exposure(.7),'open')
 g.index.array.set(indices)
 assert.equal(exposure(.7),'covered')
 scene.stop()
})

test('dense slanted panels agree with the component reader on both sides of a seam',()=>{
 function row(plain){
   const g=new PlaneGeometry(1,1,8,8).rotateX(-Math.PI/2)
   const m=new InstancedMesh(g,new MeshBasicMaterial(),6)
   for(let i=0;i<m.count;i++){
     const t=new Matrix4().makeShear(0,0,0,0,.25,.4).setPosition(-3+i%3,3,-2)
     m.setMatrixAt(i,t)
   }
   if(!plain){
     const p=g.attributes.position
     p.getX=p.getX.bind(p)
   }
   const scene=roofs(new Set([m]))
   scene.sync()
   return scene
 }
 const a=row(true),b=row(false),seen=new Set()
 for(const dz of [-.5,-.25,0,.25,.5])for(const dx of [-.125,0,.125])for(const e of [-.1,-1e-9,0,1e-9,.1]){
   for(const y of [.3,2.66,3]){
     const pt={x:-2.5+dx+e,y,z:-2+dz}
     const actual=a.sample(pt)
     assert.deepEqual(actual,b.sample(pt))
     seen.add(actual.exposure)
   }
 }
 assert.deepEqual(seen,new Set(['open','covered']))
 a.stop();b.stop()
})

test('a large shelter in a dense row still covers the next grid cell',()=>{
 const g=new PlaneGeometry(1,1,8,8).rotateX(-Math.PI/2)
 const m=new InstancedMesh(g,new MeshBasicMaterial(),10)
 for(let i=0;i<m.count;i++){
   const t=new Matrix4().makeScale(i===9?6:1,1,1)
   m.setMatrixAt(i,t.setPosition(4,3,-2))
 }
 const scene=roofs(new Set([m]))
 scene.sync()
 for(const x of [1.5,4,6.5])assert.equal(scene.sample({x,y:1,z:-2}).exposure,'covered')
 scene.stop()
})
