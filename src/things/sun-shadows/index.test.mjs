import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bind,clouds,offset,snap} from './index.ts'
import {receiver,cloudGrid} from './filter.ts'
import {bindMaterial,uniforms} from '../ambient-light-and-occlusion/shader.ts'

test('chained ambient compilers retain their include, probe and current program key',()=>{
  for(const ambientFirst of [false,true]){
    const m=new T.MeshLambertMaterial(),before=m.onBeforeCompile
    let version=1
    m.customProgramCacheKey=()=>`owner:${version}`
    const ambient=()=>bindMaterial(m,uniforms(),true)
    const sun=()=>receiver(m,{value:new T.Vector3()},{value:0},cloudGrid())
    const first=ambientFirst?ambient():sun(),second=ambientFirst?sun():ambient()
    version++
    assert.match(m.customProgramCacheKey(),/owner:2/)
    const shader={...T.ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(shader,{})
    assert.match(shader.fragmentShader,/irradiance\+=ambientChange/)
    assert.match(shader.fragmentShader,/#define getShadow walkVisibility/)
    assert.equal(shader.fragmentShader.split('#include <lights_fragment_begin>').length,2)
    second();first();assert.equal(m.onBeforeCompile,before)
  }
})

test('bounded station rays, horizon and zenith',()=>{
  for(const [v,x,z] of [[[.02600854,.55780584,.82956386],-.046627,-1.487191],[[-.93533303,.05035318,.35016665],18.575452,-6.954212],[[.00486018,.89056484,.45483036],-.005457,-.510721],[[0,1,0],0,0]]){
    const [a,b]=offset(v,1);assert.ok(Math.hypot(a-x,b-z)<.001)
  }
  for(const y of [-1,0,1e-12,NaN])assert.equal(offset([1,y,0],1),null)
})
test('cloud failure, duplicate, clamp, stale removal',()=>{
  const c=clouds(),sample=()=>c.sample({},'moon',0)
  for(const [x,y] of [[.5,.5],[-2,0],[2,1],[NaN,1]]){
    const off=c.registerCloud(()=>({transmission:x}));assert.equal(sample(),y);assert.throws(()=>c.registerCloud(()=>1));off();off();assert.equal(sample(),1)
  }
  const off=c.registerCloud(()=>{throw Error()});assert.equal(sample(),1);off()
})
test('moving rounded target retains absolute receiver texels',()=>{
  const sun=new T.DirectionalLight(),p=new T.Vector3(17.65,5.69,66.7),c=sun.shadow.camera
  function at(x){
    sun.target.position.set(x,6,67);sun.position.copy(sun.target.position).add(new T.Vector3(3,67,91));sun.updateMatrixWorld();sun.target.updateMatrixWorld()
    snap(c,sun,p,84/3072,42);sun.shadow.updateMatrices(sun)
    return p.clone().applyMatrix4(sun.shadow.matrix)
  }
  const a=at(17),b=at(18);assert.ok(Math.hypot(b.x-a.x,b.y-a.y)<1e-12)
})
test('live visibility query: open door, shut door, stacked glass and stale revision',()=>{
  const scene=new T.Scene(),sun=new T.DirectionalLight(),b=bind(scene,sun,{shadowMap:{render(){}}})
  const up=new T.Vector3(0,1,0),point=new T.Vector3(.5,.5,.5)
  const s={D:1,incomingRay:[0,-1,0],activeDirection:[0,1,0],revision:2,instant:0,point}
  const read=()=>b.service.visibility(point,up,'sun',2)
  function sheet(y,transmission){
    const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshStandardMaterial({side:T.DoubleSide}))
    m.material.userData.transmission=transmission;m.rotation.x=Math.PI/2;m.position.set(.5,y,.5);m.castShadow=true;scene.add(m);m.updateMatrixWorld()
    return m
  }
  assert.ok(read().pending);b.draw(s,()=>{});assert.equal(read().transmission,1)
  const door=sheet(1,0);assert.equal(read().transmission,0);door.visible=false
  sheet(2,.5);sheet(3,.5);assert.equal(read().transmission,.25)
  const release=b.service.registerCloud(()=>({transmission:.5}));assert.equal(read().transmission,.125);release()
  assert.ok(b.service.visibility(point,up,'sun',3).pending);b.stop();assert.ok(read().pending)
})

test('depth-only canopy threshold, fallback caster and exception rollback',()=>{
  const sun=new T.DirectionalLight(),scene=new T.Scene()
  const leaves=new T.MeshLambertMaterial({alphaTest:.43,alphaToCoverage:true,side:T.DoubleSide})
  const crown=new T.InstancedMesh(new T.PlaneGeometry(),leaves,1);scene.add(crown)
  const near=crown.clone();near.visible=false;scene.add(near)
  near.customDepthMaterial=new T.MeshDepthMaterial()
  near.geometry.setAttribute('plantWind',new T.InstancedBufferAttribute(new Float32Array(3),3))
  let visited=false
  const map={autoUpdate:true,render(){
    visited=true;assert.equal(crown.castShadow,true);assert.equal(leaves.alphaToCoverage,false);assert.equal(leaves.alphaTest,.43)
    assert.equal(crown.customDepthMaterial,near.customDepthMaterial)
    throw Error('failed pass')
  }}
  const b=bind(scene,sun,{shadowMap:map,info:{render:{calls:0,triangles:0}}})
  const s={D:1,activeDirection:[0,1,0],incomingRay:[0,-1,0],point:new T.Vector3(),instant:0,revision:1}
  assert.throws(()=>b.draw(s,()=>map.render([sun],scene,new T.Camera())),/failed pass/)
  assert.ok(visited);assert.equal(crown.castShadow,false);assert.equal(leaves.alphaToCoverage,true)
  assert.equal(crown.customDepthMaterial,undefined);b.stop()
})

test('aborted draw restores state; no submission in dark interval',()=>{
  const sun=new T.DirectionalLight(),scene=new T.Scene(),render=()=>{},renderer={shadowMap:{render,autoUpdate:true}}
  const b=bind(scene,sun,renderer),s={D:0,incomingRay:null,revision:2,instant:0,point:new T.Vector3()}
  const bias=sun.shadow.bias
  assert.throws(()=>b.draw(s,()=>{throw Error('aborted')}))
  assert.equal(sun.shadow.bias,bias);assert.equal(renderer.shadowMap.render,render)
  b.draw(s,()=>assert.equal(sun.shadow.autoUpdate,false));assert.equal(b.service.stats().calls,0);b.stop()
})
