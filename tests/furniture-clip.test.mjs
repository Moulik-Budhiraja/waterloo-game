import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {context} from './instance-bindings.mjs'
import {bindFurniture,furnitureBatch} from '../src/things/level-of-detail/furnishings.ts'

const all=Array.from({length:24},(_,i)=>i)
const toward=all.filter(i=>i%3===0),away=all.filter(i=>i%3===1)
function fixture(){
  const scene=new T.Scene(),rooms=new T.Group(),sun=new T.DirectionalLight()
  const eye=new T.PerspectiveCamera(60,1,.1,60),shadow=sun.shadow.camera
  sun.castShadow=true
  sun.position.set(0,0,-8)
  sun.target.position.set(0,0,10)
  // The sun and player see different rows of the same furniture shape.
  Object.assign(shadow,{near:1,far:40});shadow.updateProjectionMatrix()
  scene.add(sun,sun.target,rooms)
  const shape=new T.BoxGeometry(1,1,1,4,4,4),paint=new T.MeshLambertMaterial()
  const depth=new T.MeshDepthMaterial(),meshes=[]
  function add(x=0){
    const mesh=new T.InstancedMesh(shape,paint,all.length)
    mesh.castShadow=true
    for(const i of all){
      const m=new T.Matrix4().makeRotationY(i*.03).scale(new T.Vector3(1,1.5,.8))
      m.elements[4]=.3
      m.setPosition(x+(i%3===2?50:0),i/20,i%3===1?10:-10)
      mesh.setMatrixAt(i,m)
    }
    mesh.computeBoundingSphere()
    rooms.add(mesh);meshes.push(mesh)
    furnitureBatch(mesh)
    return mesh
  }
  const a=add(),b=add(.2)
  let output
  const renderer={coordinateSystem:T.WebGLCoordinateSystem,shadowMap:{enabled:true},
    renderBufferDirect(...args){output(...args)}}
  bindFurniture(renderer,scene,rooms,eye,sun)
  function prepare(camera=eye){
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera)
  }
  function draw(mesh,c,fn,material=c===shadow?depth:paint){
    output=fn
    renderer.renderBufferDirect(c,c===shadow?null:scene,shape,material,mesh,null)
  }
  return {a,b,scene,meshes,shape,eye,shadow,prepare,draw,add,paint}
}

test('separate furniture rows reach the GPU for each room, eye and sun, including after restoration',()=>{
  const {a,b,shape,meshes,eye,shadow,prepare,draw}=fixture(),original=shape.attributes
  for(let pass=0;pass<2;pass++){
    const gpu=context(meshes)
    prepare();gpu.upload()
    for(const m of meshes){
      draw(m,shadow,gpu.check(away))
      draw(m,eye,gpu.check(toward))
      draw(m,eye.clone(),gpu.check(all))
      assert.equal(shape.attributes,original)
      assert.equal(m.count,all.length)
    }
    const writes=gpu.writes.length
    prepare();gpu.upload()
    draw(a,eye,gpu.check(toward));draw(b,shadow,gpu.check(away))
    assert.equal(gpu.writes.length,writes)
    assert.throws(()=>draw(a,eye,()=>{throw Error('interrupted')}),/interrupted/)
    assert.equal(shape.attributes,original)
    assert.equal(a.count,all.length)
  }
})

test('a missing upload, a changed camera or matrix, a new override or a coloured row uses complete furniture',()=>{
  const {a,scene,meshes,eye,prepare,draw}=fixture(),gpu=context(meshes)
  const complete=()=>assert.equal(a.count,all.length)
  prepare();draw(a,eye,complete)
  gpu.upload();draw(a,eye,gpu.check(toward))
  eye.position.x=20;eye.updateMatrixWorld()
  draw(a,eye,gpu.check(all));eye.position.x=0
  prepare();scene.overrideMaterial=new T.MeshBasicMaterial()
  draw(a,eye,gpu.check(all));scene.overrideMaterial=null
  a.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,-5))
  a.instanceMatrix.needsUpdate=true
  draw(a,eye,complete)
  prepare();gpu.upload();draw(a,eye,gpu.check([0,1,...toward.slice(1)]))
  a.setColorAt(5,new T.Color('red'))
  prepare();draw(a,eye,complete)
})

test('an empty view submits nothing and a shared shape can exceed its compact storage safely',()=>{
  const {a,b,add,eye,shadow,meshes,prepare,draw}=fixture()
  const last=Array.from({length:20},()=>add()).at(-1)
  const gpu=context(meshes)
  prepare();gpu.upload()
  draw(a,eye,gpu.check(toward))
  draw(b,shadow,gpu.check(away))
  draw(last,eye,gpu.check(all))
  // Keep the batch sphere in view while every member misses the lens.
  for(const i of all)a.setMatrixAt(i,new T.Matrix4().makeTranslation(i%2?-50:50,0,-5))
  a.instanceMatrix.needsUpdate=true;a.computeBoundingSphere()
  prepare();gpu.upload()
  draw(a,eye,()=>assert.fail('empty view'))
  draw(a,shadow,()=>assert.fail('empty shadow view'))
})
