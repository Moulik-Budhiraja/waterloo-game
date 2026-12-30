import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {groundExtension,flightBlend} from '../src/things/ground-surfaces/flight.ts'

test('the overhead blend stays within the prepared terrain and preserves the transition width',()=>{
  const eye=new PerspectiveCamera(55,1.6,.1,1200)
  const terrain={group:{visible:true},near:()=>[[0,0],[0,-1]],tiles:new Map()}
  assert.equal(groundExtension(undefined,eye,0,0),0)
  terrain.tiles.set('0_0',{mesh:{visible:true}})
  assert.equal(groundExtension(terrain,eye,0,0),0)
  terrain.tiles.set('0_-1',{mesh:{visible:true}})
  const extra=groundExtension(terrain,eye,0,0)
  assert(extra>0)
  const end=410/eye.aspect+extra
  const footprint=(end+45)*Math.tan(55*Math.PI/360)*Math.hypot(1,eye.aspect)+15
  assert(footprint<=410.000001)
  assert.equal(flightBlend(202,eye.aspect,extra),0)
  assert.equal(flightBlend(end,eye.aspect,extra),1)
  for(let y=150;y<450;y+=2){
    assert(Math.abs(flightBlend(y+extra,eye.aspect,extra)-flightBlend(y,eye.aspect))<1e-12)
  }
  eye.zoom=.5
  assert.equal(groundExtension(terrain,eye,0,0),0)
  eye.zoom=1
  eye.setViewOffset(1920,1080,32,0,960,540)
  assert.equal(groundExtension(terrain,eye,0,0),0)
  eye.clearViewOffset()
  terrain.tiles.get('0_-1').mesh.visible=false
  assert.equal(groundExtension(terrain,eye,0,0),0)
})

test('the other court mirror receives the current reflected pose without reusing its oblique clip',async()=>{
  const {courtReflection}=await import('../src/things/level-of-detail/reflections.ts')
  const main=new PerspectiveCamera(55,1.6),a={camera:main.clone()},b={camera:main.clone()}
  const seen=[]
  function present(plane,camera){plane.onBeforeRender(null,null,camera)}
  a.onBeforeRender=()=>{
    a.camera.position.set(3,4,5);a.camera.updateMatrixWorld()
    a.camera.projectionMatrix.elements[2]=.37
    present(b,a.camera)
  }
  b.onBeforeRender=(_r,_s,camera)=>{
    seen.push(camera)
    present(a,b.camera)
  }
  courtReflection(a,main);courtReflection(b,main)
  present(b,a.camera)
  present(a,main)
  assert.equal(seen.length,1)
  assert.notEqual(seen[0],a.camera)
  assert.deepEqual(seen[0].matrixWorld,a.camera.matrixWorld)
  assert.deepEqual(seen[0].projectionMatrix,main.projectionMatrix)
  assert.equal(a.camera.projectionMatrix.elements[2],.37)
  present(b,a.camera);present(b,main.clone())
  assert.equal(seen.length,1)
  const failed={camera:main.clone(),onBeforeRender(){throw Error('reflection failed')}}
  courtReflection(failed,main)
  assert.throws(()=>present(failed,main),/reflection failed/)
  present(b,failed.camera)
  assert.equal(seen.length,1)
})
