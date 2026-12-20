import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {directions,diffuse,integrate,contact} from '../src/things/ambient-light-and-occlusion/index.ts'
import {hierarchy} from '../src/things/ambient-light-and-occlusion/trace.ts'
import {bindMaterial,uniforms} from '../src/things/ambient-light-and-occlusion/shader.ts'
import {separation,moving} from '../src/things/ambient-light-and-occlusion/motion.ts'
import {height,width,cells} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {Lens} from '../src/lens.ts'
const p=new T.Vector3(),up=new T.Vector3(0,1,0)
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`)
const hit=(colour,distance=4,transmission=0)=>({distance,colour,transmission})
const black=[0,0,0],white=[1,1,1]
const all=hits=>Array(64).fill(hits)
test('the world basis has no singular or tangent direction',()=>{
  for(const n of [up,up.clone().negate(),new T.Vector3(1,0,0),new T.Vector3(.2,.1,-.7).normalize()]){
    const d=directions(n)
    assert.equal(d.length,64)
    for(const [i,v] of d.entries()){near(v.length(),1);near(v.dot(n),Math.sqrt(1-(i+.5)/64))}
  }
  near(directions(up)[63].x,Math.sqrt(127/128)*Math.cos(63*Math.PI/32))
  for(const v of [p,{x:1,y:0,z:NaN}])assert.throws(()=>directions(v),RangeError)
})
test('transmission, fade, metalness and bounced colour with no double coating gain',()=>{
  const red=hit([1,0,0],28),sheet=hit(black,4,.82),dark=hit(black,8)
  for(const [rays,g,expected] of [
    [all([]),.5,[.5,.5,.5]],[all([dark]),.5,[.11,.11,.11]],
    [all([]).fill([hit(white)],32),.5,[.395,.395,.395]],
    [all([red]),.5,[.395,.305,.305]],[all([red]),1,[.79,.61,.61]],
    [all([sheet,sheet]),1,[.8596,.8596,.8596]],
    [all([red,dark]),1,[.22,.22,.22]],[all([hit(white,32)]),1,white],
    [all([{...hit(white),metalness:1}]),1,[.22,.22,.22]]
  ]){
    const v=diffuse({skyRGB:white,groundRGB:[g,g,g]},-1,integrate(rays))
    v.forEach((n,i)=>near(n,expected[i]))
  }
  assert.throws(()=>integrate([]),RangeError)
  assert.throws(()=>integrate(all([hit(white,2,2)])),RangeError)
})
function plane(y,part='slab',transmission=0){
  return {a:new T.Vector3(-40,y,-40),b:new T.Vector3(40,y,-40),c:new T.Vector3(0,y,40),
    colour:black,part,primitive:0,transmission}
}
test('closed slab occludes an upper floor, duplicate panes and cutout holes',()=>{
  const world=hierarchy([plane(1,'pane',.82),plane(1,'pane',.82),{...plane(2),covered:()=>false},plane(3),plane(4,'shoe')])
  const ray=world.trace(p,up).rays[0]
  assert.deepEqual(ray.map(s=>s.part),['pane','slab'])
  near(world.trace(p,up).P[0],0)
  near(world.gap(p,up),.24)
  assert.equal(world.first(p,up,.24),undefined)
})
test('opposing gap, coplanar continuation, removal and duplicate blocker',()=>{
  for(const [mm,factor] of [[0,.52],[2,.52],[121,.76],[240,1],[300,1]]){
    const y=Math.max(.002,mm/1000)
    near(contact(mm/1000),factor)
    near(contact(hierarchy([plane(0),plane(y),plane(y)]).gap(p,up)),factor)
  }
  near(contact(hierarchy([plane(0),plane(.05,'glass',.9)]).gap(p,up)),1)
  near(contact(hierarchy([]).gap(p,up)),1)
})
test('pose bins forget the previous feet on the next draw',()=>{
  const data=new Uint16Array(width*height*4),map=new T.DataTexture(data,width,height)
  const a={x:-48,z:-48,data,map}
  const foot=new T.Bone()
  foot.position.y=.094
  const people=[{bones:{FootR:foot},model:new T.Group(),group:new T.Group()}]
  near(contact(separation(p,moving(a,people,[]))),.52)
  foot.position.x=3
  near(contact(separation(p,moving(a,people,[]))),1)
  moving(a,[],[])
  assert.ok(data.subarray(4*(width+cells)*width,4*((width+cells)*width+48*48)).every(v=>!v))
  map.dispose()
})
test('compile chain and lens retain legacy entry points, grade and rollback',()=>{
  const m=new T.MeshLambertMaterial(),shader={fragmentShader:T.ShaderLib.lambert.fragmentShader,uniforms:{}}
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey
  const release=bindMaterial(m,uniforms(),false)
  m.onBeforeCompile(shader,{})
  assert.match(shader.fragmentShader,/irradiance\+=ambientChange/)
  assert.ok(shader.fragmentShader.indexOf('irradiance+=ambientChange')<shader.fragmentShader.indexOf('#include <lights_fragment_end>'))
  release();assert.equal(m.onBeforeCompile,compile);assert.equal(m.customProgramCacheKey,key)
  const passes=[],renderer={capabilities:{maxSamples:4},info:{reset(){passes.length=0}},setRenderTarget(t){passes.push(t)},render(){}}
  const lens=new Lens(renderer,false,{value:0}),cam=new T.PerspectiveCamera()
  lens.draw(renderer,{},cam);assert.deepEqual(passes,[lens.screen,lens.occlusion,null])
  lens.localContacts=true;lens.draw(renderer,{},cam);assert.deepEqual(passes,[lens.screen,null])
  near(lens.grade.uniforms.occlusion.value,.91)
  lens.enabled=false;lens.draw(renderer,{},cam);assert.deepEqual(passes,[null])
})

import {indexFaces} from '../src/things/ambient-light-and-occlusion/grid.ts'
test('the page index and the independent BVH agree across negative cells, a hole and a transparent sheet',()=>{
  const faces=[plane(1,'pane',.82),{...plane(2),covered:(u,v)=>u>.25},plane(4)]
  const grid=indexFaces(faces,p,32),tree=hierarchy([...faces])
  for(const dir of directions(up)){
    for(const min of [0,1.5,2.5]){
      const a=grid.first(p,dir,32,min),b=tree.first(p,dir,32,min)
      assert.equal(a?.face,b?.face)
      near(a?.distance??0,b?.distance??0)
    }
  }
})

test('wheel contact follows the individual axle travel and clears after removal',()=>{
  const data=new Uint16Array(width*height*4),map=new T.DataTexture(data,width,height)
  const page={x:-48,z:-48,data,map}
  const geometry=new T.BufferGeometry(),travel=new T.InstancedBufferAttribute(new Float32Array([.121,0,.3,0]),4)
  geometry.setAttribute('_travel',travel)
  geometry.userData.contactAxle={axle:1.4,moving:true}
  const car=new T.InstancedMesh(geometry,new T.MeshStandardMaterial(),1)
  car.setMatrixAt(0,new T.Matrix4().makeTranslation(2,0,-3))
  const neighbours=moving(page,[],[car])
  assert.equal(neighbours.length,4)
  near(contact(separation(new T.Vector3(2-.776,0,-4.4),neighbours)),.76)
  near(contact(separation(new T.Vector3(2+.776,0,-4.4),neighbours)),.52)
  near(contact(separation(new T.Vector3(2-.776,0,-1.6),neighbours)),1)
  car.count=0
  assert.equal(moving(page,[],[car]).length,0)
  car.dispose();car.material.dispose();geometry.dispose();map.dispose()
})

import {request} from '../src/things/ambient-light-and-occlusion/request.ts'
test('superseded draw cancels a queued surface extraction before dispatch',async()=>{
  const page=request([],p)
  page.cancel();page.cancel()
  await assert.rejects(page.ready,{name:'AbortError'})
})
