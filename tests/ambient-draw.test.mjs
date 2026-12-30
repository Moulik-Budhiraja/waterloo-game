import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {Architecture} from '../src/buildings.ts'
import ambient from '../src/things/ambient-light-and-occlusion/thing.ts'
import {prepareReflection,views} from '../src/things/ambient-light-and-occlusion/view.ts'
import {actors,contactWriter,separation} from '../src/things/ambient-light-and-occlusion/motion.ts'
import {width,height,cells,span} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import {tracked,explicit} from '../src/things/material-library/world.ts'
import {roles} from '../src/things/surface-weather-layer/shader.ts'
import {fleets,travel} from '../src/things/surface-weather-layer/vehicles.ts'
import {links} from '../src/things/game-clock/live.ts'
import {Cars} from '../src/things/physics-and-ragdoll/cars.ts'
import {control} from '../src/things/performance-budget/index.ts'

function page(x=-48,z=-48){
  const data=new Uint16Array(width*height*4)
  return {x,y:0,z,data,map:new T.DataTexture(data,width,height),inferred:[],faces:0,ground:0}
}

test('moving feet, paws and wheels preserve packed row contents, upload ranges and the last successful pose',()=>{
  const atlas=page(),rows=[],write=contactWriter()
  const data=atlas.data.subarray(4*(width+cells)*width)
  // Reference rows from the original, independently allocated contact bins.
  const hash=()=>createHash('sha256').update(data).digest('hex')
  const renderer={properties:{get:()=>({__webglTexture:{}})},state:{activeTexture(){},bindTexture(){},unbindTexture(){}},
    getContext:()=>({pixelStorei(){},texSubImage2D(t,l,x,y,w,h){rows.push([y,h])}})}
  const group=new T.Group(),foot=new T.Bone(),model=new T.Group()
  group.add(model);model.add(foot);foot.position.set(1.875,.094,-2)
  const people=[{bones:{FootL:foot},group,model}]
  const paw=new T.Mesh(new T.BoxGeometry(.12,.16,.24))
  paw.position.set(-47.99,.08,47.99);paw.scale.set(1.25,.9,1.3)
  const g=new T.BufferGeometry(),travel=new T.InstancedBufferAttribute(new Float32Array([.1,.2,.3,.4,0,0,0,0]),4)
  g.userData.contactAxle={axle:1.4,moving:true}
  g.setAttribute('_travel',travel)
  const car=new T.InstancedMesh(g,new T.MeshStandardMaterial(),2)
  car.setMatrixAt(0,new T.Matrix4().makeTranslation(1.2,0,-.6))
  car.setMatrixAt(1,new T.Matrix4().makeTranslation(100,0,0))
  const draw=()=>write(atlas,people,[car],[paw],renderer)
  assert.equal(draw().length,6)
  assert.equal(hash(),'b3e7632134e4007047028641727c5c6527207dfff353785b0bfd327ec14b12bd')
  const previous=draw()
  assert.deepEqual(rows,[[1248,3]])
  const before=separation({x:1.875,y:0,z:-2},previous)
  assert.equal(before,0)
  model.visible=false;car.count=0;paw.position.x=3
  const fail={...renderer,getContext(){throw Error('interrupted upload')}}
  assert.throws(()=>write(atlas,people,[car],[paw],fail),/interrupted upload/)
  assert.equal(separation({x:1.875,y:0,z:-2},previous),before)
  model.visible=true;foot.position.x=14;car.count=1;travel.setY(0,.08)
  assert.equal(draw().length,6)
  assert.equal(hash(),'9324cb24db59ea96dd06a9ddf4c2ab713f85b3690b857a54b6591e55a68fd697')
  assert.equal(write(atlas,[],[],[],renderer).length,0)
  assert.ok(data.subarray(0,4*(span/2)**2).every(v=>v===0))
  assert.deepEqual(rows,[[1248,3],[1248,3],[1248,2]])
  assert.equal(write(page(48,-48),[],[car],[]).length,0)
})

// Exercise the live draw owner and its real discovery, invalidation and
// cleanup paths. Only the detached worker, canvas and GL driver are stubs.
function setup(t,physics={}){
  const restore=[],batches=[],workers=[],buffers=[],scene=new T.Scene(),camera=new T.PerspectiveCamera(),city={}
  const globals={window:{__take:{seed:1}},location:{hostname:'localhost',search:'?qa'},
    document:{createElement:()=>({getContext:()=>({drawImage(){},scale(){},translate(){},
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)})})})},
    Worker:class {
      constructor(){workers.push(this)}
      terminated=0
      postMessage(batch){
        const {centre,objects}=batch
        batches.push(objects)
        const next=page(centre.x-48,centre.z-48)
        buffers.push(next.data)
        queueMicrotask(()=>this.onmessage({data:{job:batch.job,page:next,elapsed:0,stages:{}}}))
      }
      terminate(){this.terminated++}
    }}
  for(const [key,value] of Object.entries(globals)){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    restore.push(()=>prior?Object.defineProperty(globalThis,key,prior):Reflect.deleteProperty(globalThis,key))
    globalThis[key]=value
  }
  t.after(()=>{for(const free of restore.reverse())free()})
  const light={skyRGB:[1,1,1],groundRGB:[.5,.5,.5],horizonRGB:[1,1,1],zenithRGB:[1,1,1],
    flash:0,twilight:0,snowDepthM:0,activeDirection:[0,1,0],D:true,sunRGB:[1,1,1],revision:1}
  const image=new T.Texture({width:512,height:512}),gfx={textures:{gravel:image,earth:image,cement:image}}
  const target={},renderer={domElement:new EventTarget(),info:{programs:[]},properties:{get:()=>({})},
    getRenderTarget:()=>target,setRenderTarget:t=>assert.equal(t,target),getContext:()=>({isContextLost:()=>false})}
  graphics.set(gfx,{renderer,camera})
  const ground={surfaces:{revision:1}},player={x:0,y:0,z:0},lens={localContacts:false,enabled:true}
  const architecture={live:new Map()}
  ambient.setup({gfx,city,ground,player,scene,physics,sound:{architecture},rooms:{},signal:new AbortController().signal,
    get:k=>k==='time-of-day-lighting'?{current:()=>light}:{subscribe:()=>()=>{},
      frame:()=>({sampleSky:()=>light.skyRGB}),segment:()=>({I:[0,0,0],T:[1,1,1]}),at:()=>({linearRGB:[0,0,0]})},
    onCleanup:free=>restore.push(free)})
  const render=(run=()=>{},world=scene)=>views.get(city)(world,lens,camera,run)
  window.walk={render}
  return {render,city,scene,ground,player,lens,batches,buffers,architecture,qa:window.ambientQA,workers,canvas:renderer.domElement}
}

test('the first car reflection shares permanent programs without applying the field or taking over weather hooks',async t=>{
  const {city,scene,lens,batches,qa,render}=setup(t)
  const g=new T.PlaneGeometry()
  const wall=new T.MeshLambertMaterial(),hidden=new T.MeshPhongMaterial(),array=new T.MeshPhongMaterial()
  const wet=new T.MeshStandardMaterial(),ignored=new T.MeshLambertMaterial()
  const rail=new T.MeshBasicMaterial()
  explicit.add(wet);roles.set(ignored,'ignore');roles.set(rail,'rail')
  const behind=new T.Mesh(g,hidden)
  behind.visible=false
  scene.add(behind,...[wall,wall,wet,ignored,rail,[array,array]].map(m=>new T.Mesh(g,m)))
  const original=[wall,hidden,array,wet,ignored,rail].map(m=>m.onBeforeCompile)
  const prepare=()=>prepareReflection(city,scene,lens)
  prepareReflection({},scene,lens)
  lens.enabled=false;prepare();lens.enabled=true
  assert.equal(qa.observe().bindings,0)
  prepare()
  assert.equal(qa.observe().bindings,3)
  assert.equal(batches.length,0)
  assert.equal(lens.localContacts,false)
  assert.notEqual(wall.onBeforeCompile,original[0])
  assert.equal(hidden.onBeforeCompile,original[1])
  assert.notEqual(array.onBeforeCompile,original[2])
  assert.equal(wet.onBeforeCompile,original[3])
  assert.equal(ignored.onBeforeCompile,original[4])
  assert.notEqual(rail.onBeforeCompile,original[5])
  const s={...T.ShaderLib.lambert,uniforms:{}}
  wall.onBeforeCompile(s,{})
  assert.equal(s.uniforms.ambientMode.value,0)
  assert.ok(s.uniforms.ambientSoil.value)
  const version=wall.version
  prepare()
  assert.equal(wall.version,version)
  render(()=>assert.notEqual(wet.onBeforeCompile,original[3]))
  assert.equal(wet.onBeforeCompile,original[3])
  assert.equal(wall.version,version)
  await qa.ready('applied')
  render(()=>assert.equal(s.uniforms.ambientMode.value,1))
  assert.equal(s.uniforms.ambientMode.value,0)
  qa.stop();prepare()
  assert.equal(wall.onBeforeCompile,original[0])
  assert.equal(s.uniforms.ambientSoil.value,null)
  assert.equal(qa.observe().bindings,0)
  qa.restart();prepare()
  assert.equal(qa.observe().bindings,3)
  qa.stop();qa.restart();qa.prepare({mode:'legacy'});prepare()
  assert.equal(qa.observe().bindings,0)
})

test('a new pedestrian in a cropped mirror uses the street program with the ambient field off',t=>{
  const {city,scene,lens,render,qa}=setup(t)
  const m=new T.MeshStandardMaterial(),person=new T.SkinnedMesh(new T.PlaneGeometry(),m)
  const hidden=new T.MeshStandardMaterial(),other=new T.MeshStandardMaterial()
  person.add(new T.Mesh(person.geometry,hidden))
  scene.add(person,new T.Mesh(person.geometry,other))
  lens.enabled=false;prepareReflection(city,person,lens);lens.enabled=true
  assert.equal(qa.observe().bindings,0)
  prepareReflection(city,person,lens)
  assert.equal(qa.observe().bindings,1)
  const key=m.customProgramCacheKey(),version=m.version
  const shader={...T.ShaderLib.standard,uniforms:{}}
  m.onBeforeCompile(shader,{})
  assert.equal(shader.uniforms.ambientMode.value,0)
  render(()=>{
    assert.equal(m.customProgramCacheKey(),key)
    assert.equal(m.version,version)
  })
})

test('rooms streamed after the first reflection keep one program when the street camera sees them',async t=>{
  const {city,scene,lens,qa,render}=setup(t)
  const room=new T.Group(),floor=new T.MeshLambertMaterial(),chair=new T.MeshPhongMaterial()
  const geometry=new T.PlaneGeometry(),prepare=()=>prepareReflection(city,scene,lens)
  const finishes=[floor,chair],original=finishes.map(m=>m.onBeforeCompile)
  room.add(new T.Mesh(geometry,floor),new T.InstancedMesh(geometry,chair,1))
  room.visible=false
  scene.add(room)
  prepare()
  render()
  await qa.ready('applied')
  assert.deepEqual(finishes.map(m=>m.onBeforeCompile),original)
  const before=qa.observe().bindings
  room.visible=true
  prepare()
  assert.equal(qa.observe().bindings,before+2)
  const keys=finishes.map(m=>m.customProgramCacheKey()),versions=finishes.map(m=>m.version)
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  floor.onBeforeCompile(shader,{})
  assert.equal(shader.uniforms.ambientMode.value,0)
  prepare()
  render(()=>assert.deepEqual(finishes.map(m=>m.customProgramCacheKey()),keys))
  assert.deepEqual(finishes.map(m=>m.version),versions)
  assert.equal(shader.uniforms.ambientMode.value,0)
  scene.remove(room)
  for(const m of finishes)m.dispose()
  assert.equal(qa.observe().bindings,before)
  assert.deepEqual(finishes.map(m=>m.onBeforeCompile),original)
})

test('trains and coaches sharing the station material follow probe rays without restarting the light map',async t=>{
  const {city,scene,batches,qa,render}=setup(t)
  const walls=new T.MeshLambertMaterial()
  tracked.set(walls,{kind:'built',active:()=>true,compile:walls.onBeforeCompile})
  const panel=z=>{
    const wall=new T.Mesh(new T.PlaneGeometry(2,2),walls)
    wall.position.z=z
    return wall
  }
  const station=panel(-14),car=panel(-6),joint=panel(-8),bus=panel(-4)
  const coach=new T.Group(),train=new T.Group(),section=new T.Group()
  section.add(car);train.add(section,joint);coach.add(bus);scene.add(train,coach,station)
  travel(section,0,3.5,0);travel(coach,0,3.3,0)
  links.set(city,{transit:{trains:[{group:train}]}})
  const see=distance=>assert.equal(qa.referenceProbe({x:0,y:0,z:0},{x:0,y:0,z:-1},0).distance,distance)
  await qa.ready('applied')
  assert.deepEqual(batches[0].map(o=>o.part),['built/'+station.id+'/0'])
  see(4)
  for(let i=0;i<65;i++){coach.position.x+=.1;section.position.z-=.01;render()}
  section.position.z=0
  await qa.ready('applied');see(6)
  section.position.x=5
  await qa.ready('applied');see(8)
  train.visible=coach.visible=false
  await qa.ready('applied');see(14)
  assert.equal(batches.length,1)
  station.position.z=-15
  await qa.ready('applied')
  assert.equal(batches.length,2)
})

test('the first look at a distant door reuses the closed leaves without activating it during the bake',async t=>{
  const {scene,architecture,batches,qa}=setup(t)
  const walls=new T.MeshLambertMaterial(),doorGlass=new T.MeshPhongMaterial({opacity:.28,transparent:true})
  tracked.set(walls,{kind:'built',active:()=>true,compile:walls.onBeforeCompile})
  tracked.set(doorGlass,{kind:'door',active:()=>true,compile:doorGlass.onBeforeCompile})
  let handled=0
  Object.setPrototypeOf(architecture,Architecture.prototype)
  Object.assign(architecture,{gfx:{walls},doorGlass,operate(){handled++;return false}})
  function model(x){
    const group=new T.Group(),bank=new T.Group(),layout={}
    const panel={center:[x,0],width:2,open:0,y:0,yaw:.8,height:2.4,single:false}
    const back=new T.Mesh(new T.PlaneGeometry(2,2),walls)
    back.position.x=x
    group.add(bank);bank.add(back);scene.add(group)
    architecture.live.set(layout,{group,bank,panels:[panel]})
    return {group,bank,panel,layout,back}
  }
  const {group,bank,panel,layout,back}=model(61),near=model(46),far=model(95),shifted=model(67)
  shifted.group.position.z=1
  await qa.ready('applied')
  const parts=architecture.prepared.get(panel)
  assert.equal(handled,0)
  assert.equal(parts.length,2)
  assert.equal(panel.parts,undefined)
  assert.deepEqual(group.children,[bank])
  assert(parts.every(p=>!p.parent))
  for(const other of [near,far,shifted])assert.equal(architecture.prepared.has(other.panel),false)
  assert.equal(batches.length,1)
  const ids=batches[0].map(o=>o.part)
  assert(!ids.includes('built/'+back.id+'/0'))
  for(const leaf of parts)assert(ids.includes('door/'+leaf.children[1].id+'/0'))
  const p={x:0,y:0,z:0}
  architecture.doors(p,1/60,l=>l===layout)
  assert.equal(handled,1)
  assert.equal(panel.parts,parts)
  assert(parts.every(part=>part.parent===group&&part.visible))
  assert(!bank.visible)
  await qa.ready('applied')
  assert.equal(batches.length,1)
  architecture.doors(p,1/60,()=>false)
  assert(bank.visible)
  await qa.ready('applied')
  assert.equal(batches.length,1)
  architecture.doors({x:61,y:0,z:0},1/60,l=>l===layout)
  assert(panel.open>0)
  await qa.ready('applied')
  assert.equal(batches.length,2)
})

test('the light field keeps the closed door in the ray margin when only the camera turns',async t=>{
  const {scene,player,architecture,batches,render,qa}=setup(t)
  const group=new T.Group(),bank=new T.Group(),leaf=new T.Group()
  const wood=new T.MeshLambertMaterial(),glass=new T.MeshPhongMaterial({opacity:.28,transparent:true})
  tracked.set(wood,{kind:'built',active:()=>true,compile:wood.onBeforeCompile})
  tracked.set(glass,{kind:'door',active:()=>true,compile:glass.onBeforeCompile})
  const panel={center:[61,0],width:2,open:0},make=m=>new T.Mesh(new T.PlaneGeometry(1,2),m)
  const back=make(wood),front=make(wood),frame=make(wood),pane=make(glass)
  leaf.add(frame,pane);bank.add(back,front);group.add(bank,leaf);scene.add(group)
  architecture.live.set({}, {group,bank,panels:[panel]})
  function detail(value){
    bank.visible=!value
    leaf.visible=value
  }
  const ready=async count=>{
    await qa.ready('applied')
    assert.equal(batches.length,count)
  }
  leaf.position.x=bank.position.x=61
  detail(false);await ready(1)
  assert.deepEqual(batches[0].map(o=>o.part),[back,front].map(o=>'built/'+o.id+'/0'))
  panel.parts=[leaf]
  detail(true);await ready(2)
  const pieces=batches[1].map(o=>o.part)
  assert.deepEqual(pieces,['built/'+frame.id+'/0','door/'+pane.id+'/0'])
  for(let i=0;i<12;i++){
    detail(i%2===1)
    render(()=>{assert.equal(bank.visible,i%2===0);assert.equal(leaf.visible,!bank.visible)})
  }
  await ready(2)
  detail(false)
  player.x=9
  // A new page covers the door. The visible panel now belongs to the
  // primary area and has to participate in all subsequent changes.
  await ready(3)
  assert.deepEqual(batches.at(-1).map(o=>o.part),batches[0].map(o=>o.part))
  detail(true);await ready(4)
  player.x=0;await ready(5)
  leaf.rotation.y=.5;panel.open=.4;await ready(6)
  detail(false);await ready(7)
  assert.deepEqual(batches.at(-1).map(o=>o.part),batches[0].map(o=>o.part))
  leaf.rotation.y=0;panel.open=0
  detail(true);await ready(8)
  detail(false);await ready(8)
  group.visible=false;await ready(9)
  assert.equal(batches.at(-1).length,0)
  group.visible=true
  // A centre just outside the page can still have a leaf crossing its edge.
  panel.center[0]=leaf.position.x=bank.position.x=48.5
  await ready(10)
  assert.deepEqual(batches.at(-1).map(o=>o.part),batches[0].map(o=>o.part))
  detail(true);await ready(11)
  assert.deepEqual(batches.at(-1).map(o=>o.part),pieces)
})

test('only changed page inputs request another bake, including sliding doors, visibility and parked cars',async t=>{
  const {scene,ground,player,batches,render,qa}=setup(t)
  const frame=new T.Group(),material=new T.MeshLambertMaterial(),pane=new T.Mesh(new T.PlaneGeometry(1,2),material)
  tracked.set(material,{kind:'door',active:()=>true,compile:material.onBeforeCompile})
  const built=new T.Mesh(new T.BoxGeometry(),new T.MeshPhongMaterial())
  tracked.set(built.material,{kind:'built',active:()=>true,compile:built.material.onBeforeCompile})
  frame.add(pane,built);scene.add(frame)
  const ready=async count=>{
    await qa.ready('applied')
    assert.equal(batches.length,count)
    assert.equal(qa.observe().generation,count)
  }
  await ready(1)
  assert.equal(qa.observe().doors,1)
  assert.ok(batches[0].length===2&&batches[0].every(m=>m.dynamic))
  player.x=7;render();render(()=>{},new T.Scene())
  await ready(1)
  frame.position.z=1;await ready(2)
  material.opacity=.5;await ready(3)
  built.geometry.drawRange.count=3;await ready(4)
  built.visible=false;await ready(5)
  assert.equal(batches.at(-1).length,1)
  built.visible=true;built.geometry.setAttribute('bough',new T.BufferAttribute(new Uint8Array(8),1))
  await ready(5)
  built.geometry.deleteAttribute('bough');await ready(6)
  built.geometry.setAttribute('_travel',new T.BufferAttribute(new Float32Array(4),4));await ready(7)
  const fleet={parked:[2],bins:[],panes:[],group:new T.Group()}
  fleets.set(ground,fleet);await ready(8)
  fleet.parked[0]=0;await ready(9)
  player.x=9;await ready(10)
  ground.surfaces.revision++;await ready(11)
  frame.visible=false;await ready(12)
  assert.equal(qa.observe().doors,0)
  await ready(12)
})

test('a distant building changing detail cannot cancel a local lighting update',async t=>{
  const {scene,ground,batches,player,render,qa}=setup(t)
  const material=new T.MeshLambertMaterial()
  tracked.set(material,{kind:'built',active:()=>true,compile:material.onBeforeCompile})
  const building=new T.Mesh(new T.BoxGeometry(4,2,4),material)
  const frame=new T.Group()
  frame.position.x=160
  frame.add(building);scene.add(frame)
  const check=async(n,size)=>{
    render()
    await qa.ready('applied')
    assert.equal(batches.length,n)
    assert.equal(batches.at(-1).length,size)
  }
  render()
  building.geometry=new T.BoxGeometry(2,2,2)
  await check(1,0)
  building.visible=false
  await check(1,0)
  building.visible=true
  await check(1,0)
  building.position.x=-79
  await check(2,1) // Only the near edge is inside.
  building.geometry=new T.BoxGeometry(.5,.5,.5)
  await check(3,0)
  player.x=11
  await check(4,1)
  ground.surfaces.revision++
  await check(5,1)
  const group=new T.InstancedMesh(new T.BoxGeometry(),material,2)
  group.setMatrixAt(0,new T.Matrix4().makeTranslation(400,0,0))
  group.setMatrixAt(1,new T.Matrix4().makeTranslation(0,0,0))
  scene.add(group)
  await check(6,2)
  group.visible=false
  await check(7,1)
  frame.position.z=130
  await check(8,0)
  building.position.z=-120
  await check(9,1)
})

test('the parked fleet only invalidates lighting when the local rows change',async t=>{
  const {scene,ground,batches,render,qa}=setup(t)
  const group=new T.Group(),body=new T.InstancedMesh(new T.BoxGeometry(2,2,4),new T.MeshLambertMaterial(),6)
  const fleet={group,bins:[body],panes:[],parked:[1]}
  const place=(i,x,z=0)=>body.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,z))
  place(0,10)
  place(1,150)
  place(2,190)
  group.add(body)
  scene.add(group)
  fleets.set(ground,fleet)
  const check=async(n,size)=>{
    body.instanceMatrix.needsUpdate=true
    render()
    await qa.ready('applied')
    assert.equal(batches.length,n)
    assert.equal(batches.at(-1).length,size)
  }
  await check(1,1)
  // The driving model streams further than the 96 m light field and
  // 32 m tracing margin. Its outlying rows are absent from the bake.
  fleet.parked=[3]
  await check(1,1)
  fleet.parked[0]=2
  await check(1,1)
  place(1,81)
  await check(2,2)
  place(1,80)
  await check(3,2)
  body.setColorAt(1,new T.Color(.5,.25,.25))
  await check(4,2)
  place(2,5)
  await check(4,2) // Moving traffic shares the buffer beyond parked[0].
  group.position.x=-6
  await check(5,2)
  group.visible=false
  await check(6,0)
  group.visible=true
  await check(7,2)
  place(0,100)
  place(1,100,120)
  await check(8,0)
  fleet.parked[0]=0
  await check(8,0)
  fleet.parked=[2]
  place(0,1);place(1,2)
  const a=new T.Color(.2,.4,.6),b=new T.Color(1,1,0)
  body.setColorAt(0,a);body.setColorAt(1,b)
  await check(9,2)
  // Motors sorts by player distance on every street refresh.
  place(0,2);place(1,1)
  body.setColorAt(0,b);body.setColorAt(1,a)
  await check(9,2)
  body.setColorAt(1,b)
  await check(10,2)
})

test('an unattended car settling on its springs keeps four contacts without restarting the broad field',async t=>{
  const cars=Object.create(Cars.prototype)
  const car={matrix:new T.Matrix4()},b={moving:false,suspended:false}
  cars.rows=new Map([[car,{parked:true,car,b}]])
  const {scene,ground,batches,render,qa}=setup(t,{bodies:{cars}})
  const group=new T.Group(),part=()=>new T.InstancedMesh(new T.BoxGeometry(2,2,4),new T.MeshLambertMaterial(),2)
  const body=part(),glass=part()
  body.geometry.userData.contactAxle={axle:1.4,moving:false}
  glass.instanceMatrix=body.instanceMatrix
  const other=new T.Matrix4().makeTranslation(-6,0,0)
  body.setMatrixAt(1,other)
  group.add(body,glass)
  scene.add(group)
  fleets.set(ground,{group,bins:[body],panes:[glass],receivers:[[car.matrix,other]],parked:[2]})
  const draw=async x=>{
    body.setMatrixAt(0,car.matrix.makeTranslation(x,0,0))
    body.instanceMatrix.needsUpdate=true
    render()
    await qa.ready('applied')
    assert.equal(qa.observe().segments,8)
    return batches.at(-1).map(p=>p.transform[12])
  }
  assert.deepEqual(await draw(2),[2,-6,2,-6])
  b.moving=true
  for(let i=1;i<=55;i++)assert.deepEqual(await draw(2+i/5000),[-6,-6])
  assert.equal(batches.length,2)
  b.moving=false
  assert.deepEqual(await draw(2.125),[2.125,-6,2.125,-6])
  assert.equal(batches.length,3)
  b.moving=true;b.suspended=true
  assert.deepEqual(await draw(3),[3,-6,3,-6])
  assert.equal(batches.length,4)
})

test('shared material hooks, local contacts, nested views and paired control survive cleanup and context loss',async t=>{
  const {scene,lens,render,qa}=setup(t)
  const m=new T.MeshStandardMaterial(),surface=m.onBeforeCompile,key=m.customProgramCacheKey
  const plane=new T.MeshBasicMaterial(),g=new T.PlaneGeometry()
  explicit.add(m)
  for(let i=0;i<3;i++){
    const shadow=new T.Mesh(g,plane)
    shadow.userData.contactPlane=true
    scene.add(shadow,new T.Mesh(g,m))
  }
  const material=new T.MeshLambertMaterial(),plain=material.onBeforeCompile
  scene.add(new T.Mesh(g,[material,material]))
  const group=new T.Group(),foot=new T.Bone()
  group.add(foot);scene.add(group)
  actors.set(group,{group,model:group,bones:{FootR:foot}})
  await qa.ready('applied')
  assert.equal(qa.observe().segments,1)
  assert.equal(qa.observe().bindings,1)
  const check=()=>{
    assert.equal(lens.localContacts,true)
    assert.equal(plane.colorWrite,false)
    assert.notEqual(m.onBeforeCompile,surface)
    assert.match(m.customProgramCacheKey(),/-ambient-v3-/)
  }
  assert.throws(()=>render(()=>{check();render(check);throw Error('draw failed')}),/draw failed/)
  assert.equal(plane.colorWrite,true)
  assert.equal(lens.localContacts,false)
  assert.equal(m.onBeforeCompile,surface)
  assert.equal(m.customProgramCacheKey,key)
  group.visible=false;roles.set(m,'ignore')
  render(()=>assert.equal(m.onBeforeCompile,surface))
  assert.equal(qa.observe().segments,0)
  roles.delete(m)
  const replacement=()=>{}
  m.onBeforeCompile=replacement
  let variant=0
  const program=()=>'weather-'+variant
  m.customProgramCacheKey=program
  for(variant of [1,2])render(()=>{
    assert.notEqual(m.onBeforeCompile,replacement)
    assert.ok(m.customProgramCacheKey().startsWith(program()+'-ambient-v3-'))
  })
  assert.equal(m.onBeforeCompile,replacement)
  assert.equal(m.customProgramCacheKey,program)
  material.dispose();assert.equal(material.onBeforeCompile,plain)
  const replay=control(ambient.id,[null])
  replay.advance(0)
  render(()=>{assert.equal(lens.localContacts,true);assert.equal(plane.colorWrite,true)})
  assert.equal(lens.localContacts,false)
  qa.stop()
  render(()=>assert.equal(lens.localContacts,false))
  replay.finish()
  qa.restart();await qa.ready('applied')
  assert.equal(qa.observe().bindings,1)
  qa.prepare({mode:'legacy'})
  render(()=>assert.equal(lens.localContacts,false))
})

test('the first lighting module starts before draw, including after context restoration',async t=>{
  const {workers,canvas,render,batches,qa}=setup(t)
  const lose=()=>canvas.dispatchEvent(new Event('webglcontextlost'))
  const restore=()=>canvas.dispatchEvent(new Event('webglcontextrestored'))
  assert.equal(workers.length,1)
  assert.equal(batches.length,0)
  lose()
  assert.equal(workers[0].terminated,1)
  render()
  assert.equal(workers.length,1)
  restore();restore()
  assert.equal(workers.length,2)
  render(()=>assert.equal(batches.length,0))
  lose()
  await new Promise(setImmediate)
  assert.equal(workers[1].terminated,1)
  assert.equal(batches.length,0)
  restore()
  assert.equal(workers.length,3)
  await qa.ready('applied')
  assert.equal(batches.length,1)
  assert.deepEqual(workers.map(w=>w.terminated),[1,1,1])
  assert.equal(qa.observe().failure,'')
})

test('only a successfully bound view can defer the street cube',async t=>{
  const {lens,render,qa}=setup(t)
  const seen=[]
  const view=()=>render(local=>seen.push(!!local))
  view()
  await qa.ready('applied')
  render(local=>{seen.push(!!local);view()})
  lens.enabled=false;view();lens.enabled=true
  qa.prepare({mode:'legacy'});view()
  qa.prepare({mode:'no-contact'});view()
  qa.prepare({fault:'provider'});view()
  qa.prepare({mode:'active'});view()
  assert.deepEqual(seen,[false,true,false,false,false,true,false,true])
})

test('only a replacement or teardown releases the previous lighting page',async t=>{
  const {qa,player,canvas,render,buffers}=setup(t)
  await qa.ready('applied')
  const n=buffers[0].byteLength
  assert.ok(n>0)
  player.x=17
  render()
  assert.equal(buffers[0].byteLength,n)
  await qa.ready('applied')
  assert.deepEqual(buffers.map(b=>b.byteLength),[0,n])
  assert.equal(qa.deliverOld(),false)
  render()
  assert.deepEqual(buffers.map(b=>b.byteLength),[0,n])
  canvas.dispatchEvent(new Event('webglcontextlost'))
  assert.deepEqual(buffers.map(b=>b.byteLength),[0,0])
  canvas.dispatchEvent(new Event('webglcontextrestored'))
  await qa.ready('applied')
  assert.deepEqual(buffers.map(b=>b.byteLength),[0,0,n])
  qa.stop()
  assert.equal(buffers[2].byteLength,0)
})

test('superseding an uncommitted lighting page releases it before the next upload',async t=>{
  const {player,render,qa,buffers}=setup(t)
  await qa.ready('applied')
  const n=buffers[0].byteLength
  player.x=19
  render()
  for(let tries=0;buffers.length<2&&tries<12;tries++)await new Promise(resolve=>setImmediate(resolve))
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(buffers.map(b=>b.byteLength),[n,n])
  player.x=43
  render()
  assert.deepEqual(buffers.map(b=>b.byteLength),[n,0])
  await qa.ready('applied')
  assert.deepEqual(buffers.map(b=>b.byteLength),[0,0,n])
})
