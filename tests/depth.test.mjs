import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {depthBatch} from '../src/things/level-of-detail/depth.ts'

function triangleList(n=100){
  const g=new T.BufferGeometry(),p=[],faces=[]
  for(let i=0;i<n;i++){
    const j=3*i,z=-5-i/100
    p.push(-2,0,z,2,0,z,0,2,z)
    faces.push(j,j+1,j+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('surface',new T.Uint16BufferAttribute(new Uint16Array(3*n),1))
  g.setIndex(faces)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,-5),n/100+4)
  return g
}

function fixture(n){
  const scene=new T.Scene(),building=new T.Group(),camera=new T.PerspectiveCamera(),material=new T.MeshLambertMaterial()
  const renderer={xr:{isPresenting:false},capabilities:{},clippingPlanes:[]}
  const g=triangleList(n),source=new T.Mesh(g,material)
  scene.add(building)
  building.add(source)
  let before=0,after=0
  scene.onBeforeRender=()=>{before++}
  scene.onAfterRender=()=>{after++}
  depthBatch(renderer,scene,camera,material,[building])
  const proxy=scene.children.at(-1),v=proxy.geometry.attributes.position
  function draw(eye=camera,r=renderer){
    scene.updateMatrixWorld()
    eye.updateMatrixWorld()
    scene.onBeforeRender(r,scene,eye)
    const count=proxy.visible?proxy.geometry.drawRange.count:0
    scene.onAfterRender(r,scene,eye)
    assert.equal(before,after)
    assert.equal(proxy.visible,false)
    return count
  }
  return {scene,camera,g,building,renderer,material,source,proxy,v,draw}
}

test('turns reuse one depth-only wall draw while the actual mesh stays intact',()=>{
  const {camera,material,source,proxy,v,g,draw}=fixture()
  const array=g.index.array
  assert.equal(draw(),300)
  assert.equal(proxy.material.colorWrite,false)
  assert.equal(proxy.material.depthWrite,true)
  assert.ok(proxy.material.polygonOffset&&proxy.material.polygonOffsetUnits>0)
  assert.ok(proxy.renderOrder<source.renderOrder)
  assert.equal(proxy.castShadow,false)
  assert.equal(proxy.receiveShadow,false)
  assert.equal(proxy.frustumCulled,false)
  assert.equal(source.material,material)
  assert.equal(g.index.array,array)
  assert.equal(g.index.version,0)
  assert.deepEqual(g.drawRange,{start:0,count:Infinity})
  assert.deepEqual(v.array.slice(0,900),g.attributes.position.array)
  const version=v.version
  camera.position.set(4,1,1)
  for(let i=0;i<100;i++){
    camera.rotation.y+=.2
    assert.equal(draw(),300)
  }
  assert.equal(v.version,version)
  assert.equal(draw(new T.OrthographicCamera()),0)
  assert.equal(draw(camera,{}),0)
  assert.equal(draw(),300)
  camera.position.x=16
  assert.equal(draw(),300)
  assert.equal(v.version,version+1)
  camera.position.x=300
  assert.equal(draw(),0)
  camera.position.x=0
  assert.equal(draw(),300)
})

test('only fully opaque triangles in the current source draw range can supply depth',()=>{
  const {g,draw,v}=fixture()
  const t=g.attributes.surface
  for(const [i,x] of [24,170,172,256,257,511].entries())t.setX(3*i+i%3,x)
  assert.equal(draw(),282)
  assert.equal(v.array[2],g.attributes.position.array[56])
  g.setDrawRange(12,10)
  assert.equal(draw(),3)
  g.setDrawRange(0,300)
  assert.equal(draw(),282)
  t.setX(18,24);t.needsUpdate=true
  assert.equal(draw(),279)
  const p=g.attributes.position
  p.setX(21,-2.5);p.needsUpdate=true
  assert.equal(draw(),279)
  assert.equal(v.array[0],-2.5)
  g.index.setX(21,22);g.index.needsUpdate=true
  assert.equal(draw(),276)
  g.setIndex(Array.from({length:300},(_,i)=>i))
  assert.equal(draw(),279)
  g.setAttribute('surface',new T.Uint8BufferAttribute(new Uint8Array(300),1))
  assert.equal(draw(),300)
  g.boundingSphere.radius=1
  assert.equal(draw(),0)
})

test('source invalidation cannot leave a hidden wall in front of the player',()=>{
  const changes=[
    ({source})=>{source.visible=false},
    ({building})=>{building.visible=false},
    ({building})=>{building.position.z=2},
    ({building})=>building.removeFromParent(),
    ({source})=>source.removeFromParent(),
    ({source})=>{source.material=new T.MeshBasicMaterial()},
    ({source})=>{source.material=[source.material]},
    ({source})=>{source.geometry=new T.PlaneGeometry()},
    ({source})=>source.layers.set(3),
    ({source})=>{source.onBeforeRender=()=>{}},
    ({g})=>g.setDrawRange(0,0),
    ({g})=>g.setDrawRange(1,20),
    ({g})=>g.setIndex(null),
    ({g})=>g.addGroup(0,300),
    ({g})=>{g.morphAttributes.position=[g.attributes.position]},
    ({g})=>g.deleteAttribute('surface'),
    ({g})=>{g.attributes.surface.normalized=true},
    ({g})=>{g.attributes.position.normalized=true}
  ]
  for(const change of changes){
    const f=fixture()
    assert.equal(f.draw(),300)
    change(f)
    assert.equal(f.draw(),0,String(change))
  }
})

test('special cameras and nonstandard material passes use the regular renderer alone',()=>{
  const {camera,scene,material,renderer,draw}=fixture()
  for(const [o,key,value] of [
    [scene,'overrideMaterial',new T.MeshNormalMaterial()],[renderer.xr,'isPresenting',true],
    [renderer,'clippingPlanes',[new T.Plane()]],[renderer.capabilities,'reversedDepthBuffer',true],
    [renderer.capabilities,'logarithmicDepthBuffer',true],[material,'wireframe',true],
    [material,'visible',false],[material,'transparent',true],[material,'side',T.DoubleSide],
    [material,'depthWrite',false],[material,'depthTest',false],[material,'depthFunc',T.LessDepth],
    [material,'alphaTest',.5],[material,'alphaHash',true],[material,'displacementMap',new T.Texture()],
    [material,'polygonOffset',true],[material,'stencilWrite',true],[material,'clippingPlanes',[new T.Plane()]]
  ]){
    const old=o[key]
    assert.equal(draw(),300,key)
    o[key]=value
    assert.equal(draw(camera),0,key)
    o[key]=old
  }
  assert.equal(draw(),300)
})

test('large neighbourhoods cap the upload at whole triangles and leave room for context restoration',()=>{
  const {draw,v,source,g,building,material}=fixture(18000)
  assert.equal(draw(),16384*3)
  assert.equal(v.array.length,16384*9)
  assert.deepEqual(v.updateRanges,[{start:0,count:v.array.length}])
  v.clearUpdateRanges()
  assert.equal(draw(),16384*3)
  assert.deepEqual(v.updateRanges,[])
  source.removeFromParent()
  building.add(new T.InstancedMesh(g,material,1),new T.SkinnedMesh(g,material))
  assert.equal(draw(),0)
  building.add(new T.Mesh(triangleList(),material))
  for(let i=0;i<30;i++)draw()
  assert.equal(draw(),300)
  assert.deepEqual(v.updateRanges,[{start:0,count:900}])
})
