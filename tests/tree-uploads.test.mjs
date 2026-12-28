import assert from 'node:assert/strict'
import test from 'node:test'
import {Color,MeshLambertMaterial,PerspectiveCamera} from 'three'
import {Woods,treeView} from '../src/trees.ts'
import {context} from './instance-bindings.mjs'

test('tree rows survive turns, hidden intervals and uploads missed by the second view',()=>{
  const trees=Array.from({length:96},(_,i)=>[505+i*.04,500,8+i*.05,1])
  const woods=new Woods({data:{trees},nearEntrance:()=>false,terrain:{at:()=>16}},
    {textures:{canopy:null},material:()=>new MeshLambertMaterial()})
  const camera=new PerspectiveCamera(56,16/9)
  const update=yaw=>{camera.rotation.y=yaw;woods.update(501,620,camera)}
  update(0)
  const groups=woods.layers[2].filter(a=>a.index)
  assert.equal(groups.reduce((a,b)=>a+b.index,0),96)
  for(const {bark,crown} of groups)assert.equal(bark.instanceMatrix,crown.instanceMatrix)
  const meshes=groups.flatMap(a=>[a.bark,a.crown])
  function view(){
    const gpu=context(meshes)
    return ()=>{
      gpu.writes.length=0
      gpu.upload()
      for(const mesh of meshes)gpu.check(Array.from({length:mesh.count},(_,i)=>i))(null,null,mesh.geometry,mesh.material,mesh)
      return gpu.writes.reduce((a,b)=>a+b,0)
    }
  }
  const first=view(),second=view()
  first();second()
  update(.01)
  assert.equal(first()+second(),0)
  update(Math.PI)
  assert.ok(meshes.every(m=>m.count===0&&!m.visible))
  first()
  update(0)
  assert.equal(first(),96*4*(16+3))
  // Three consumes the range on the first renderer. The other device
  // sees a new version with no remaining ranges and uploads the full buffer.
  assert.equal(second(),groups.reduce((n,g)=>n+g.capacity,0)*4*(16+3))
  update(0)
  assert.equal(second(),0)
})

test('the same view can reuse both ends of a tree batch while other views catch up',()=>{
  const woods=new Woods({data:{trees:[]},nearEntrance:()=>false,terrain:{at:()=>16}},
    {textures:{canopy:null},material:()=>new MeshLambertMaterial()})
  const camera=new PerspectiveCamera(56,16/9),stride=4*(16+3)
  const trees=Array.from({length:8},(_,i)=>({x:505+i*.1,y:16,z:500,h:i+9,sx:1,sz:1,variant:0,type:1,turn:0,col:new Color(0x00ff00)}))
  const batch=woods.layers[2][2],meshes=[batch.bark,batch.crown]
  woods.grid.around=()=>trees
  function update(...slots){
    for(const i of slots)trees[i]={...trees[i],h:trees[i].h+1,col:new Color(trees[i].h/24,.4,.6)}
    woods.update(501,620,camera)
  }
  function view(){
    let fail=false
    const gpu=context(meshes)
    const draw=treeView(woods,()=>{
      if(fail)throw Error('interrupted')
      gpu.writes.length=0
      gpu.upload()
      const check=gpu.check(Array.from({length:batch.index},(_,i)=>i))
      for(const m of meshes)check(null,null,m.geometry,m.material,m)
    })
    return (throwing=false)=>{
      fail=throwing
      draw()
      return gpu.writes.reduce((a,b)=>a+b,0)
    }
  }
  const first=view(),second=view()
  update()
  first();second()
  update(2,4)
  assert.equal(first(),3*stride)
  update(6)
  assert.equal(second(),8*stride)
  update(5)
  assert.equal(first(),8*stride)
  update(2)
  assert.throws(()=>first(true),/interrupted/)
  assert.equal(batch.bark.instanceMatrix.updateRanges[0].start,0)
  assert.equal(batch.bark.instanceMatrix.updateRanges[0].count,8*16)
  assert.equal(second(),8*stride)
  update(3)
  assert.equal(second(),stride)
  update(2)
  update(5)
  assert.equal(second(),8*stride)
  const restored=view()
  restored()
  update(7)
  assert.equal(restored(),8*stride)
  assert.equal(second(),batch.capacity*stride)
  update(2)
  assert.equal(restored(),stride)
  first()
})

test('a yaw change replaces only the departing trees and keeps wood, foliage and colour together',()=>{
  const woods=new Woods({data:{trees:[]},nearEntrance:()=>false,terrain:{at:()=>16}},
    {textures:{canopy:null},material:()=>new MeshLambertMaterial()})
  const camera=new PerspectiveCamera(56,16/9),batch=woods.layers[2][2]
  const trees=Array.from({length:48},(_,i)=>({x:501+i,y:16,z:500,h:i+9,sx:1,sz:1,turn:.27,variant:0,type:1,col:new Color(i/48,.4,.6)}))
  const meshes=[batch.bark,batch.crown],gpu=context(meshes),stride=4*(16+3)
  const draw=treeView(woods,()=>{
    gpu.writes.length=0
    gpu.upload()
    const check=gpu.check(Array.from({length:batch.index},(_,i)=>i))
    for(const m of meshes)check(null,null,m.geometry,m.material,m)
  })
  function show(list){
    woods.grid.around=()=>list
    woods.update(501,620,camera)
    draw()
    assert.deepEqual(new Set(batch.slots),new Set(list))
    for(const [i,e] of batch.slots.entries()){
      for(const mesh of meshes){
        assert.equal(mesh.count,list.length)
        assert.equal(mesh.instanceMatrix.array[i*16+12],e.x)
      }
      assert.equal(batch.crown.instanceColor.getX(i),Math.fround(e.col.r))
    }
    return gpu.writes.reduce((a,b)=>a+b,0)
  }
  show(trees.slice(0,40))
  const view=trees.slice(0,40)
  view[0]=trees[43];view[37]=trees[45]
  assert.equal(show(view.reverse()),2*stride)
  assert.equal(show(view.reverse()),0)
  // The first fill was in reverse order. One survivor now lies past row 17.
  assert.equal(show(view.slice(0,18)),stride)
  assert.equal(show(view.slice(0,18)),0)
  assert.equal(show(view),22*stride)
  assert.equal(show(view.slice(1)),stride)
  show([])
  assert.equal(show(view),40*stride)
})
