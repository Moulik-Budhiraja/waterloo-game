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
