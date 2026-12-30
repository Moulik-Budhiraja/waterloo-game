import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {walkingDepth,windCasters} from '../src/things/level-of-detail/shadow.ts'
import {referenceDraw} from '../src/things/level-of-detail/reference.ts'

function fixture(){
  const world=new T.Scene(),eye=new T.PerspectiveCamera(),sun=new T.DirectionalLight()
  world.add(sun,sun.target)
  sun.position.set(4,6,3)
  sun.shadow.map=new T.WebGLRenderTarget(128,128)
  const props=new Map([[sun.shadow.map,{__webglFramebuffer:{}}]])
  let draws=0,fail=false
  const renderer={xr:{isPresenting:false},properties:props,shadowMap:{type:T.PCFSoftShadowMap,enabled:true,autoUpdate:true,render(){
    if(fail)throw Error('draw failed')
    draws++
  }}}
  const g=new T.BoxGeometry(),m=new T.MeshLambertMaterial(),mesh=new T.InstancedMesh(g,m,3)
  mesh.castShadow=true;world.add(mesh)
  walkingDepth(renderer,world,eye,sun)
  function draw(expected=1,camera=eye){
    const before=draws
    world.updateMatrixWorld()
    renderer.shadowMap.render([sun],world,camera)
    assert.equal(draws-before,expected)
  }
  return {world,eye,sun,renderer,g,m,mesh,draw,props,fault(){fail=true;assert.throws(draw,/draw failed/);fail=false}}
}

test('reuse requires an identical map, light, caster list, attributes and instance state',()=>{
  const {draw,sun,renderer,g,m,mesh,props,eye}=fixture()
  draw();draw(0)
  m.needsUpdate=true;draw(0)
  for(const edit of [
    ()=>mesh.position.x+=.1,()=>mesh.count--,()=>mesh.instanceMatrix.needsUpdate=true,
    ()=>g.index.needsUpdate=true,()=>g.attributes.position.needsUpdate=true,()=>g.setDrawRange(0,12),
    ()=>m.shadowSide=T.DoubleSide,()=>m.visible=false,()=>m.visible=true,
    ()=>mesh.castShadow=false,()=>mesh.castShadow=true,
    ()=>mesh.visible=false,()=>mesh.visible=true,()=>eye.layers.disable(0),()=>eye.layers.enable(0),
    ()=>sun.position.x+=.2,()=>sun.target.position.y+=.5,
    ()=>{sun.shadow.camera.right++;sun.shadow.camera.updateProjectionMatrix()},
    ()=>props.set(sun.shadow.map,{__webglFramebuffer:{}}),
    ()=>{m.map=new T.Texture();m.alphaTest=.5},()=>m.map.offset.x=.5,()=>m.map.needsUpdate=true
  ]){edit();draw();draw(0)}
  referenceDraw.add(renderer);draw();draw()
  referenceDraw.delete(renderer);draw();draw(0)
  renderer.shadowMap.needsUpdate=true;draw()
  renderer.shadowMap.needsUpdate=false;draw();draw(0)
  draw(1,eye.clone());draw();draw(0)
})

test('caster hooks, failed writes and unknown depth programs invalidate the map',()=>{
  const {draw,mesh,fault,props,g}=fixture()
  draw();draw(0)
  mesh.onBeforeShadow=()=>{};draw();draw()
  mesh.onBeforeShadow=T.Mesh.prototype.onBeforeShadow
  draw();draw(0)
  mesh.position.z+=.1
  fault();draw();draw(0)
  const depth=mesh.customDepthMaterial=new T.MeshDepthMaterial()
  draw();draw()
  windCasters.add(mesh)
  g.setAttribute('plantWind',new T.InstancedBufferAttribute(new Float32Array(9),3))
  const plantTime={value:1}
  props.set(depth,{uniforms:{plantTime}})
  draw();draw(0)
  plantTime.value+=.01;draw();draw(0)
  g.attributes.plantWind.needsUpdate=true;draw();draw(0)
})

test('a pose or inverse bind edit refreshes a skinned shadow at a fixed world transform',()=>{
  const {draw,world}=fixture()
  const mesh=new T.SkinnedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
  const bone=new T.Bone()
  mesh.add(bone);mesh.bind(new T.Skeleton([bone]))
  mesh.frustumCulled=false;mesh.castShadow=true;world.add(mesh)
  draw();draw(0)
  bone.position.x+=.5;draw();draw(0)
  mesh.skeleton.boneInverses[0].elements[12]++;draw();draw(0)
})

test('material group edits and morph weights change the depth input',()=>{
  const {world,draw}=fixture()
  const g=new T.BoxGeometry()
  g.morphAttributes.position=[g.attributes.position.clone()]
  const mesh=new T.Mesh(g,g.groups.map(()=>new T.MeshBasicMaterial()))
  mesh.castShadow=true;mesh.frustumCulled=false;world.add(mesh)
  draw();draw(0)
  mesh.morphTargetInfluences[0]=.5;draw();draw(0)
  g.groups[0].materialIndex=1;draw();draw(0)
  mesh.material[1].visible=false;draw();draw(0)
})
