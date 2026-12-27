import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'

function roof(wide=false){
 const g=new BufferGeometry()
 // The fourth vertex extends the mesh bounds into an otherwise empty cell.
 const pos=new Float32BufferAttribute([0,3,0,6,3,0,0,3,6,12,8,6],3)
 const ids=wide?new Uint32Array([0,1,2]):new Uint16Array([0,1,2])
 g.setAttribute('position',pos)
 g.setIndex(new BufferAttribute(ids,1))
 const m=new Mesh(g,new MeshBasicMaterial())
 const scene=roofs(new Set([m]))
 scene.sync()
 return {g,pos,ids,scene,read:(x,y=1)=>scene.sample({x,y,z:1}).exposure}
}

test('a missed world batch keeps its first cell assignment and consults current vertices and indices',()=>{
 for(const wide of [false,true]){
   const {g,pos,ids,scene,read}=roof(wide)
   assert.equal(read(10),'open')
   const original=pos.array.slice()
   for(let i=0;i<3;i++)pos.setX(i,pos.getX(i)+8)
   assert.equal(read(10),'open')
   assert.equal(read(1),'open')
   pos.array.set(original)
   assert.equal(read(1),'covered')
   ids.fill(0)
   assert.equal(read(1),'open')
   ids.set([0,1,2])
   g.index.array=ids.slice()
   ids.fill(0)
   assert.equal(read(1),'covered')
   for(let i=0;i<3;i++)pos.setY(i,7)
   assert.equal(read(1,4),'open')
   scene.evict()
   assert.equal(read(1,4),'covered')
   scene.stop()
 }
})

test('live index access can change an earlier vertex after it was read',()=>{
 const {g,pos,ids,scene,read}=roof()
 assert.equal(read(1),'covered')
 const calls=[]
 Object.defineProperty(g.index,'array',{get(){
   const slot=calls.length%3
   if(slot===0)for(let i=0;i<3;i++)pos.setY(i,3)
   else pos.setY(slot-1,-100)
   calls.push(slot)
   return ids
 }})
 assert.equal(read(1),'covered')
 assert.deepEqual(calls.slice(0,6),[0,1,2,0,1,2])
 scene.stop()
})

test('indexed and generic roof probes agree on oblique edges and exact clearance',()=>{
 const {g,pos,ids,scene}=roof(true)
 const fallback=new Mesh(g.clone(),new MeshBasicMaterial())
 const generic=roofs(new Set([fallback]))
 const original=fallback.geometry.index.getX
 fallback.geometry.index.getX=function(i){return original.call(this,i)}
 for(const order of [[0,1,2],[1,0,2],[2,0,1]]){
   ids.set(order)
   fallback.geometry.index.array.set(order)
   g.index.needsUpdate=fallback.geometry.index.needsUpdate=true
   scene.sync()
   generic.sync()
   for(const slope of [0,.25,-.25]){
     for(const p of [pos,fallback.geometry.attributes.position]){
       for(let i=0;i<3;i++)p.setY(i,3+slope*(p.getX(i)-p.getZ(i)))
     }
     for(const x of [0,1,2,4])for(const e of [-1e-7,-1e-8,0,1e-8,1e-7]){
       const z=6-x+e
       for(const delta of [-1e-10,0,1e-10,-1]){
         const p={x,y:3+slope*(x-z)-.35+delta,z}
         assert.deepEqual(scene.sample(p),generic.sample(p))
       }
     }
   }
 }
 scene.stop()
 generic.stop()
})
