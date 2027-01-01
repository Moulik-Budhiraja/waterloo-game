import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {directions,diffuse,integrate,contact} from '../src/things/ambient-light-and-occlusion/index.ts'
import {hierarchy} from '../src/things/ambient-light-and-occlusion/trace.ts'
import {bindMaterial,uniforms,substrateBytes,substrates} from '../src/things/ambient-light-and-occlusion/shader.ts'
import {Graphics} from '../src/graphics.ts'
import {WorldFinishes} from '../src/things/material-library/world.ts'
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
test('exteriors, interiors and ground share substrate layers and retain the two-page memory budget',()=>{
  assert.equal(substrateBytes,4194300)
  assert(2*width*height*8+substrateBytes<=32000000)
  const large=new T.Texture({width:1024,height:1024})
  assert.throws(()=>substrates({textures:{gravel:large,earth:large,cement:large}}),/Mismatched ground layers/)
  for(const active of [false,true])for(const kind of ['built','rooms','fields']){
    const finishes=new WorldFinishes(),gfx={textures:{},air:{uniforms:{}},followMask:{},finishes}
    const m=Graphics.prototype.material.call(gfx,kind==='fields'?{}:undefined,kind==='rooms'?{uniforms:{}}:undefined)
    if(active)finishes.update({pack:{arrays:[null,null]}})
    const compile=()=>{
      const s={...T.ShaderLib.lambert,uniforms:{}}
      m.onBeforeCompile(s,{})
      return s.fragmentShader
    }
    const original=compile(),release=bindMaterial(m,uniforms(),false),packed=compile()
    assert.match(packed,/uniform highp sampler2DArray ambientSoil;/)
    // The other three surfaces share the finish array with bark, even
    // without ambient light. Never duplicate those layers in ambientSoil.
    for(let i=0;i<4;i++)assert(packed.includes(`texture(finishMaps,vec3(p,${i}.))`))
    assert(!packed.includes('texture(ambientSoil,vec3(p,3.))'))
    const names=['streetTex','earthTex','stoneTex','clothTex','tableTex','terrazzoTex']
    for(const [i,name] of names.entries()){
      const call=`texture2D(${name},`
      assert(!packed.includes(call))
      if(original.includes(call))assert(packed.includes(`texture(ambientSoil,vec3(p,${i}.))`))
    }
    release();assert.equal(compile(),original);m.dispose()
  }
})
// A lost graphics context releases every binding and a restored one makes them
// again. Weather may have been added on top in the meantime.
test('a hook buried under later weather lets go and is never declared twice',()=>{
  const stage=new Graphics().surfaceStage,scene=new T.Scene(),m=new T.MeshLambertMaterial(),u=uniforms()
  scene.add(new T.Mesh(new T.BoxGeometry(),m))
  const count=()=>{
    const s={...T.ShaderLib.lambert,uniforms:{}}
    m.onBeforeCompile(s,{})
    assert.match(s.fragmentShader,/swFilm/)
    return [s.fragmentShader.split('uniform sampler2D ambientMap;').length-1,s.uniforms.ambientMap===u.ambientMap]
  }
  let release=bindMaterial(m,u,false)
  stage.set({report:assert.fail})
  stage.discover(scene)
  for(let i=0;i<3;i++){
    assert.deepEqual(count(),[1,true])
    const key=m.customProgramCacheKey(),version=m.version
    release()
    assert.deepEqual(count(),[0,false])
    assert(m.version>version)
    release=bindMaterial(m,u,false)
    assert(i||m.customProgramCacheKey()!==key)
  }
  release();stage.release();m.dispose()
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

import {filtered,probeRay,reflected,legacyFilm} from '../src/things/ambient-light-and-occlusion/probe.ts'
import {controls as probeControls,replayState} from '../src/things/ambient-light-and-occlusion/diagnostics.ts'
import {volume,volumeEnd,detail,district} from '../src/things/ambient-light-and-occlusion/volume.ts'
import {scenery} from '../src/things/ambient-light-and-occlusion/scenery.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {cube} from '../src/things/ambient-light-and-occlusion/cube.ts'

test('directional reflection, back-face rejection and validation before touching providers',()=>{
  assert.deepEqual(reflected(up.clone().negate(),up).toArray(),up.toArray())
  assert.equal(reflected(up,up),null)
  let reads=0
  const field={sky(){reads++;return white}}
  for(const [o,d,r] of [[p,p,.3],[p,up,NaN],[p,up,-.01],[p,up,1.01],[{x:Infinity,y:0,z:0},up,.1]])
    assert.throws(()=>probeRay(o,d,r,field),RangeError)
  assert.equal(reads,0)
  assert.throws(()=>legacyFilm(1,1,1,1),RangeError)
})
test('all cube seams, GGX levels, signed cell boundary, removal and film response',()=>{
  const q=probeControls()
  for(const [i,edge] of q.edges.entries()){
    assert.equal(edge.count,24);near(edge.error,0);near(edge.level,[0,.77,2.31,7][i])
    const read=cube(d=>({environment:[d.x+1,d.y+1,d.z+1],emitter:black}))
    for(let j=0;j<3;j++)for(const a of [-1,1])for(const b of [-1,1]){
      const seam=k=>new T.Vector3().setComponent(j,a*(1+k)).setComponent((j+1)%3,b).normalize()
      const sample=v=>filtered(v,edge.roughness,read).environment
      sample(seam(-1e-7)).forEach((v,k)=>near(v,sample(seam(1e-7))[k],.001))
    }
  }
  assert.deepEqual(q.revisions.map(s=>s.part),['wall',null,'wall','wall','wall'])
  q.coating.forEach((v,i)=>near(v.response,[.25,.63,.75][i]))
})
test('transmission split, emitter accounting and inclusive 330 m limit on transformed instanced geometry',()=>{
  const geometry=new T.PlaneGeometry(12,12)
  const material=new T.MeshPhongMaterial({transparent:true,opacity:.18})
  const pane=new T.InstancedMesh(geometry,material,1)
  pane.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,4))
  const wall=new T.Mesh(geometry,new T.MeshStandardMaterial())
  const dir=new T.Vector3(0,0,1)
  function read(z){
    wall.position.z=z
    return probeRay(p,dir,0,{cast:scenery(snapshot([wall,pane],p,400)),sky:()=>[0,0,1],
      light:h=>({environment:h.transmission?[1,0,0]:black,emitter:h.transmission?black:[0,1,0]})})
  }
  const q=read(330)
  assert(Object.isFrozen(q)&&Object.isFrozen(q.rgb))
  near(q.skyFraction,0);near(q.distance,4);near(q.rgb[0],.18);near(q.rgb[1],.82)
  near(q.emitter[1],.82);near(q.environment[1],0)
  const beyond=read(330.001)
  near(beyond.skyFraction,.82);near(beyond.rgb[2],.82)
  pane.count=0
  assert.equal(read(331).part,null)
  near(read(3).distance,3)
  pane.dispose();wall.material.dispose();material.dispose();geometry.dispose()
})
test('near and far distance fields share the contact page without changing floor or contact channels',()=>{
  const data=new Uint16Array(width*width*4).fill(123)
  assert(volumeEnd<=width*width)
  for(const grid of [detail,district]){
    volume(data,[{...plane(1),colour:white,code:8}],p,grid,()=>{})
    const row=grid.side**2*(1-grid.base)/grid.pitch
    const k=4*(grid.offset+row+grid.side*(grid.side/2)+grid.side/2)
    assert.deepEqual([...data.slice(k,k+2)],[123,123])
    near(T.DataUtils.fromHalfFloat(data[k+2]),2048)
    assert.equal(Math.floor(T.DataUtils.fromHalfFloat(data[k+3])/375),3)
    near(T.DataUtils.fromHalfFloat(data[k+2+4*grid.side**2]),-1)
  }
})
test('shader owners keep separate pane and rail flags and unbind to their original programs',()=>{
  const air={reflectionMap:{value:null},airBasis:{value:new T.Vector2()},physicalSky:{value:0},airFold:{value:0}}
  for(const [m,lib] of [[new T.MeshStandardMaterial({metalness:.8}),'standard'],
    [new T.MeshPhongMaterial({transparent:true,opacity:.18,depthWrite:false,envMap:new T.CubeTexture()}),'phong']]){
    const prior=m.onBeforeCompile,flags=[m.transparent,m.depthWrite,m.opacity]
    const release=bindMaterial(m,uniforms(),true,air)
    const s={...T.ShaderLib[lib],uniforms:{}}
    m.onBeforeCompile(s,{})
    assert.match(s.fragmentShader,/probeIncident\(aoPoint,aoFace/)
    assert.deepEqual(flags,[m.transparent,m.depthWrite,m.opacity])
    release();assert.equal(m.onBeforeCompile,prior)
    m.envMap?.dispose();m.dispose()
  }
})

import {leaves,leafUniforms} from '../src/things/ambient-light-and-occlusion/doors.ts'
test('a sliding leaf and its frame follow the parent without waiting for a yaw change',()=>{
  const parent=new T.Group(),pane=new T.Mesh(new T.PlaneGeometry(1,2),new T.MeshPhongMaterial({transparent:true,opacity:.34}))
  const frame=new T.Mesh(),u=leafUniforms()
  parent.position.set(2,0,1);parent.add(pane,frame)
  const moving=leaves([pane],p,u)
  assert(moving.has(pane)&&moving.has(frame))
  assert.equal(u.probeDoorCount.value,1)
  near(u.probeDoors.value[0],2)
  near(u.probeDoors.value[3],.34)
  parent.position.x=-1
  leaves([pane],p,u)
  near(u.probeDoors.value[0],-1)
  parent.rotation.y=Math.PI/2
  leaves([pane],p,u)
  near(u.probeDoors.value[5],-1)
  parent.position.z=30
  assert.equal(leaves([pane],p,u).size,0)
  assert.equal(u.probeDoorCount.value,0)
})

test('ambient replay distinguishes lighting changes from elapsed worker time',()=>{
  const snapshot={generation:3,revision:2,pending:false,bytes:512,failure:'',cost:25,stages:{cast:12},started:1.1}
  const a=replayState(snapshot)
  assert.deepEqual(a,replayState({...snapshot,cost:76,stages:{cast:51},started:1.4}))
  assert.equal(snapshot.stages.cast,12)
  for(const change of [{generation:4},{revision:3},{pending:true},{failure:'timeout'},{bytes:1024}]){
    assert.notDeepEqual(a,replayState({...snapshot,...change}))
  }
})
