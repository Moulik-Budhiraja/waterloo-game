import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hiddenContents,panels,rigidContents} from '../src/things/level-of-detail/occlusion.ts'
import {replay} from '../src/things/sun-glare-and-god-rays/replay.ts'
import {surfaces} from '../src/things/sun-glare-and-god-rays/surface.ts'

function street(t){
  const size=255,scene=new T.Scene(),camera=new T.PerspectiveCamera(90,1,.052,1250)
  const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
  const screen=new T.WebGLRenderTarget(size,size,{samples:2,depthTexture:depth})
  const raw=new T.WebGLRenderTarget(size,size,{depthBuffer:false})
  const wall=new T.Mesh(new T.PlaneGeometry(6,6),new T.MeshLambertMaterial())
  const glass=new T.MeshPhongMaterial({transparent:true,opacity:.206,depthWrite:false,side:T.DoubleSide})
  const pane=new T.Mesh(new T.PlaneGeometry(3.5,2),glass)
  wall.position.z=-9
  pane.position.z=-24
  scene.add(wall,pane)
  rigidContents(pane)
  const list=o=>({object:o,geometry:o.geometry,material:o.material})
  let target=screen,drawn=[]
  const renderer={
    capabilities:{precision:'highp'},renderLists:{get:()=>({opaque:[list(wall)],transmissive:[],transparent:[list(pane)]})},
    shadowMap:{enabled:true,autoUpdate:true,needsUpdate:false},autoClear:true,
    clear(){},getClearColor:()=>new T.Color(),setClearColor(){},getClearAlpha:()=>1,
    getRenderTarget:()=>target,setRenderTarget(v){target=v},
    getCurrentViewport:v=>v.copy(target.viewport),
    render:batch=>batch.children[0].onBeforeRender(),
    renderBufferDirect(_camera,_batch,_geometry,_copy,o){drawn.push(o===wall?'wall':'glass')}
  }
  const vertices=Float32Array.of(-3,-3,-9,3,-3,-9,3,3,-9,-3,-3,-9,3,3,-9,-3,3,-9)
  const cover=panels(renderer,scene,camera,vertices)
  cover.rebuild(vertices.length)
  const solar=replay({renderer,lens:{pass:{geometry:wall.geometry}}},{role:m=>m===glass?'window':'built'},surfaces())
  t.after(()=>{
    solar.dispose();wall.material.dispose();glass.dispose()
    pane.geometry.dispose();wall.geometry.dispose();screen.dispose();raw.dispose()
  })
  function prime(){
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    cover.clear();cover.activate()
    const hidden=hiddenContents(renderer,scene,camera,pane,pane.geometry,glass)
    cover.finish()
    return hidden
  }
  function draw(attachment=depth){
    drawn=[]
    solar.draw(scene,camera,attachment,new T.Vector3(1,0,0),[glass],false,raw)
    return drawn
  }
  return {camera,pane,depth,screen,raw,prime,draw,size}
}

test('solar reuses only a completed wall on the same camera, viewport and depth',t=>{
  const {camera,pane,depth,screen,raw,prime,draw}=street(t)
  const both=['wall','glass']
  assert.deepEqual(draw(),both)
  assert.equal(prime(),true)
  assert.deepEqual(draw(),['wall'])
  const other=depth.clone()
  assert.deepEqual(draw(other),both)
  other.dispose()
  depth.needsUpdate=true
  assert.deepEqual(draw(),both)
  prime()
  pane.material.precision='mediump'
  assert.deepEqual(draw(),both)
  pane.material.precision=null
  raw.samples=2
  assert.deepEqual(draw(),both)
  raw.samples=0
  raw.viewport.x=1
  assert.deepEqual(draw(),both)
  raw.viewport.x=0
  camera.position.x=.01;camera.updateMatrixWorld()
  assert.deepEqual(draw(),both)
  screen.scissorTest=true
  prime()
  assert.deepEqual(draw(),both)
  screen.scissorTest=false
  prime()
  assert.deepEqual(draw(),['wall'])
  pane.position.z=-5;pane.updateMatrixWorld()
  assert.deepEqual(draw(),both)
  pane.position.z=-24;pane.position.x=8;pane.updateMatrixWorld()
  assert.deepEqual(draw(),both)
  pane.position.x=0;pane.updateMatrixWorld()
  assert.deepEqual(draw(),['wall'])
  pane.geometry.attributes.position.needsUpdate=true
  assert.deepEqual(draw(),both)
})

test('solar preserves a grazing pane inside the shader depth tolerance',t=>{
  const {camera,pane,prime,draw,size}=street(t)
  pane.position.z=-14
  assert.equal(prime(),true)
  assert.deepEqual(draw(),['wall'])
  pane.rotation.y=Math.acos(.0055)
  assert.equal(prime(),true)
  // The centre pixel hits both planes. Inverse depth varies linearly
  // across the pane. Moving one pixel sideways changes it by 2*tan(angle)/size/14.
  const z=d=>.5+.5*new T.Vector3(0,0,-d).project(camera).z
  const next=14/(1+2*Math.tan(pane.rotation.y)/size)
  const tolerance=.5*Math.abs(z(next)-z(14))+1.2e-7
  assert.ok(z(14)>z(9)&&z(14)<z(9)+tolerance)
  assert.deepEqual(draw(),['wall','glass'])
})
