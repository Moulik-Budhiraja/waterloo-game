import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshLambertMaterial,PerspectiveCamera} from 'three'
import {Woods} from '../src/trees.ts'
import {context} from './instance-bindings.mjs'

const stride=4*(16+3)
function forest(){
  const woods=new Woods({nearEntrance:()=>false,terrain:{at:()=>16}},
    {textures:{canopy:null},material:()=>new MeshLambertMaterial()},true)
  const camera=new PerspectiveCamera(56,16/9)
  const update=()=>woods.update(501,620,camera)
  const add=(row,height=10,offset=0)=>woods.attach([505+row*.1,500,height,1],offset,row)
  return {woods,camera,update,add}
}
function device(stand){
  assert.equal(stand.bark.instanceMatrix,stand.crown.instanceMatrix)
  const meshes=[stand.bark,stand.crown],gpu=context(meshes)
  return ()=>{
    gpu.writes.length=0
    gpu.upload()
    const check=gpu.check(Array.from({length:stand.index},(_,i)=>i))
    for(const m of meshes)check(null,null,m.geometry,m.material,m)
    return gpu.writes.reduce((sum,n)=>sum+n,0)
  }
}

test('unchanged views upload nothing and streamed replacements reach every renderer',()=>{
  const {woods,camera,update,add}=forest()
  const remove=[0,1,2,3].map(row=>add(row))
  update()
  const stand=woods.layers[2].find(a=>a.index)
  assert.equal(stand.index,4)
  const first=device(stand),second=device(stand)
  first();second()
  const pose=stand.bark.instanceMatrix.version
  camera.rotation.y=.01
  update()
  assert.equal(stand.bark.instanceMatrix.version,pose)
  assert.equal(first(),0)
  assert.equal(second(),0)

  const colour=stand.crown.instanceColor.array.slice(0,3)
  remove[0]();add(0,13,1)
  update()
  assert.notDeepEqual(stand.crown.instanceColor.array.slice(0,3),colour)
  assert.equal(first(),4*stride)
  remove[2]();add(2,14)
  update()
  // The second renderer missed the first edit, so it still needs slot 0.
  assert.equal(second(),4*stride)
  first()
  remove[3]();add(3,18)
  update()
  assert.equal(first(),4*stride)
  woods.detailAt=x=>x>505.25
  remove[1]();add(1,19)
  update()
  assert.equal(stand.index,3)
  assert.equal(second(),3*stride)
  // The CPU matrix in slot 3 never changed while that tree was at a closer
  // detail level, but the second renderer still has its old height.
  woods.detailAt=()=>false
  update()
  assert.equal(stand.index,4)
  assert.equal(second(),4*stride)
  const restored=device(stand)
  restored()
  first()
  camera.rotation.y=Math.PI
  update()
  assert.equal(stand.index,0)
  assert.ok(!stand.bark.visible&&!stand.crown.visible)
  camera.rotation.y=0
  update()
  assert.equal(restored(),4*stride)
  second()
})

test('overflow trees retain row and shadow bindings across delayed views and batch renumbering',()=>{
  const {woods,update,add}=forest()
  const removeHazel=woods.attach([1074,-643.57,11,1],0,999)
  woods.detailAt=()=>true
  const remove=Array.from({length:135},(_,row)=>add(row))
  update()
  const main=woods.layers[0].find(s=>s.overflow),extra=main.overflow
  const draw=device(main),tail=device(extra)
  assert.equal(main.index,128)
  assert.notEqual(main.bark.instanceMatrix,extra.bark.instanceMatrix)
  assert.deepEqual(extra.rows,[128,129,130,131,132,133,134])
  assert.ok(extra.bark.castShadow&&extra.crown.castShadow)
  draw();tail()
  update()
  assert.equal(draw()+tail(),0)
  remove[129]();add(129,13)
  update()
  remove[131]();add(131,14)
  update()
  assert.equal(draw(),0)
  assert.equal(tail(),7*stride)
  const batch=woods.layers[0].indexOf(extra),before=extra.bark.instanceMatrix.version
  removeHazel()
  update()
  assert.equal(woods.layers[0].indexOf(extra),batch-1)
  assert.ok(extra.bark.instanceMatrix.version>before)
  assert.equal(draw(),0)
  tail()
})
