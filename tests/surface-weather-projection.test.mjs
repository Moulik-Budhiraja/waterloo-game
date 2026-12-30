import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Mesh,MeshStandardMaterial,ShaderLib,MeshLambertMaterial,PlaneGeometry,Scene,SkinnedMesh} from 'three'
import {worlds} from '../src/things/environment-state/geometry.ts'
import {explicit} from '../src/things/material-library/world.ts'
import {display} from '../src/things/surface-weather-layer/render.ts'
import {SurfaceStage,weatherCoordinates} from '../src/things/surface-weather-layer/shader.ts'
import {travel} from '../src/things/surface-weather-layer/vehicles.ts'
import {Film} from '../src/things/surface-weather-layer/film.ts'
import {Winter} from '../src/things/surface-weather-layer/winter.ts'

test('glass weather uniforms follow parent transforms and revised vertices and indices',()=>{
  const scene=new Scene(),root=new Group(),city={},surfaceStage=new SurfaceStage()
  const glass=new Mesh(new PlaneGeometry(4,2).rotateX(-Math.PI/2),new MeshLambertMaterial({transparent:true}))
  scene.add(root);root.add(glass)
  worlds.set(city,{groups:new Set([root])})
  const ctx={city,scene,player:{x:0,y:0,z:0},ground:{},gfx:{surfaceStage,textures:{}}}
  const env={current:()=>({sun:[0,1,0]}),trace:()=>({pins:{},local:[]}),save:()=>({changes:[]})}
  const film=new Film(0,0),solid=new Winter(0,{depth:0,measured:false,freeze:false,thaw:true})
  const render=display(ctx,env,{report:assert.fail,film:()=>film,solid:()=>solid,committed:()=>true,
    contacts:new Map(),contactRevision:()=>0})
  const planes=()=>{
    render.invalidate();render.sync()
    return Array.from(render.uniforms.swPlanes.value.slice(0,render.stats().glassTriangles*12))
  }
  render.bind(true)
  const initial=planes()
  assert.equal(initial.length,24)
  assert.deepEqual(planes(),initial)
  root.position.set(10,7,-1)
  const shifted=planes()
  assert.equal(shifted[4],10)
  assert.equal(shifted[2],7)
  assert.deepEqual(planes(),shifted)
  glass.geometry.translate(1,2,3)
  const raised=planes()
  assert.equal(raised[4],11)
  assert.equal(raised[2],9)
  const ix=glass.geometry.index
  ix.setX(0,ix.getX(1));ix.needsUpdate=true
  assert.equal(planes().length,12)
  glass.geometry=new PlaneGeometry(4,2).rotateX(-Math.PI/2)
  assert.deepEqual(planes(),shifted)
  root.position.x=100
  assert.deepEqual(planes(),[])
  render.bind(false);surfaceStage.release()
})

test('generic and metal parts share programs but retain their wet response and coordinate charts',()=>{
  const stage=new SurfaceStage(),scene=new Scene(),geometry=new PlaneGeometry()
  const matte=new MeshStandardMaterial({metalness:.15}),metal=new MeshStandardMaterial({metalness:.16})
  weatherCoordinates.add(metal)
  scene.add(new Mesh(geometry,matte),new Mesh(geometry,metal))
  const compile=m=>{
    const shader={...ShaderLib.standard,uniforms:{}}
    m.onBeforeCompile(shader,{})
    return shader
  }
  stage.set({report:assert.fail})
  stage.discover(scene)
  assert.equal(stage.role(matte),'generic')
  assert.equal(stage.role(metal),'metal')
  const a=compile(matte),b=compile(metal)
  assert.equal(matte.customProgramCacheKey(),metal.customProgramCacheKey())
  assert.equal(a.vertexShader,b.vertexShader)
  assert.equal(a.fragmentShader,b.fragmentShader)
  assert.match(a.fragmentShader,/swColour\(diffuseColor.rgb,swDarkening,swWater\)/)
  assert.equal(a.uniforms.swDarkening.value,.28)
  assert.equal(b.uniforms.swDarkening.value,.12)
  assert.equal(a.uniforms.swMetricUV.value,false)
  assert.equal(b.uniforms.swMetricUV.value,true)
  stage.set()
  const fallback=compile(metal)
  assert.equal(fallback.fragmentShader,ShaderLib.standard.fragmentShader)
  assert.equal(fallback.uniforms.swDarkening,b.uniforms.swDarkening)
  stage.release()
  // Three can reuse the previous uniform table on re-discovery.
  metal.metalness=.1
  stage.set({report:assert.fail})
  stage.discover(scene)
  assert.equal(stage.role(metal),'generic')
  assert.equal(b.uniforms.swDarkening.value,.28)
  stage.release()
})

test('discovery follows visible travellers, late materials, explicit binding and disposal',()=>{
  const scene=new Scene(),branch=new Group(),stage=new SurfaceStage()
  const cloth=new MeshLambertMaterial(),pane=new MeshLambertMaterial({transparent:true,opacity:.4})
  const actor=new SkinnedMesh(new PlaneGeometry(),cloth),coach=new Group()
  travel(coach,0,1,0)
  scene.add(branch,actor);branch.add(coach)
  branch.visible=false
  stage.discover(scene)
  assert.deepEqual([...stage.moving],[actor])
  assert.equal(stage.role(cloth),'fabric')
  branch.visible=true
  const wall=new MeshLambertMaterial()
  actor.material=[wall,pane]
  stage.discover(scene)
  assert.deepEqual([...stage.moving],[coach,actor])
  assert.equal(stage.role(pane),'pane')
  assert.equal(stage.role(wall),'fabric')
  explicit.add(wall)
  stage.discover(scene)
  assert.equal(stage.role(wall),'bound')
  explicit.delete(wall)
  stage.discover(scene)
  assert.equal(stage.role(wall),'fabric')
  pane.dispose()
  assert.equal(stage.role(pane),undefined)
  stage.discover(scene)
  assert.equal(stage.role(pane),'pane')
  stage.release()
})
