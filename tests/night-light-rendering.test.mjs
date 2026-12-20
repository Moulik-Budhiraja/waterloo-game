import test from 'node:test'
import assert from 'node:assert/strict'
import {Air} from '../src/horizon.ts'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {attenuation,colour,legacyPower,source,transmit,resolve} from '../src/things/night-light-rendering/photometry.ts'
import {pack,page} from '../src/things/night-light-rendering/field.ts'
import {MeshStandardMaterial} from 'three'
import {bindMaterials,receiver,uniforms} from '../src/things/night-light-rendering/material.ts'

const p={x:0,y:0,z:0},up={x:0,y:1,z:0},down={x:0,y:-1,z:0}
const point={position:{...p,y:4},id:'p',key:'lamp',world:'waterloo',level:0,
  kind:'point',candela:320,rangeM:16,kelvin:6500,evidence:{position:'isolated'}}
const near=(a,b,t=1e-8)=>assert(Math.abs(a-b)<t,a+' vs '+b)

test('single over Ring Road, finite core and continuous colour anchors',()=>{
  const candela=legacyPower(.91,11.2,4.38)
  near(candela,357.51832,.00001)
  near(candela*attenuation(4.38,11.2),18.2)
  near(legacyPower(1,1),5/.9375)
  near(legacyPower(1,10,12),20*81/.3439)
  for(const [d,v] of [[0,4],[.5,3.99999619],[4,.06225586],[8,.01464844],[16,0],[32,0]])near(attenuation(d,16),v)
  for(const [k,r,g,b] of [[0,1,.28,.05],[1800,1,.28,.05],[3000,1,.695,.392],[3500,1,.7575,.506],
    [4000,1,.82,.62],[6500,1,1,1],[10000,.62,.76,1],[12000,.62,.76,1]]){
    colour(k).forEach((v,i)=>near(v,[r,g,b][i]))
  }
})
test('world space illumination, tint, projection, incidence and unique barriers',()=>{
  const layers=[{kind:'clear',id:'a'},{kind:'clear',id:'a'},{kind:'tinted',id:'b'}]
  near(transmit(layers),.4)
  near(transmit([...layers,{kind:'leaves',id:'c'}]),.24)
  for(const kind of ['floor','terrain','door','post','panel','person','wall'])assert.equal(transmit([{kind,id:'d'}]),0)
  const spot={...point,axis:{...down,y:-4},kind:'spot',inner:10,outer:30}
  const beam=source('owner',spot,1)
  near(resolve([beam],p,up).lux,19.921875)
  near(resolve([beam],{...p,y:-4}).lux,4.6875)
  near(resolve([beam],p,down).lux,0)
  near(resolve([beam],p,up,()=>layers).lux,7.96875)
  near(resolve([beam],beam.position,down,()=>{throw Error('Coincident')}).lux,1280)
  const panel=source('owner',{...point,kind:'rectangle',axis:down,up:{...p,z:-1},width:2,height:2},1)
  near(resolve([panel],p,up).lux,18.72811926)
  for(const [angle,factor] of [[0,1],[10,1],[20,.5],[30,0],[31,0]]){
    const a=angle*Math.PI/180,axis={x:Math.sin(a),y:-Math.cos(a),z:0}
    near(resolve([source('owner',{...spot,axis},1)],p,up).lux,19.921875*factor)
  }
})
test('transaction rejects malformed, duplicate, nonfinite and stale records before changing any binding',()=>{
  const {service}=registry(),owner=service.register('test')
  owner.replace(1,[point])
  const before=service.current()
  for(const bad of [{candela:-1},{axis:p},{rangeM:.999},{dimmer:1.1},{position:{...p,x:NaN}},
    {candela:1e38},{kind:'spot',inner:55,outer:45,axis:down},{kind:'rectangle',width:1,height:1,up,axis:down},
    {linearRGB:[1,1,1]},{kelvin:Infinity},{id:''},{world:''},{level:1.5}]){
    assert.throws(()=>owner.patch(2,[{...point,...bad}],[]),RangeError)
  }
  for(const change of [()=>owner.replace(1,[]),()=>owner.patch(2,[point],['p']),()=>owner.patch(2,[],['p','p']),
    ()=>owner.replace(2,[point,point]),()=>owner.patch(2,[{...point,id:'other'}],[])])assert.throws(change,RangeError)
  assert.equal(service.current(),before)
  assert(Object.isFrozen(before.sources[0].position)&&Object.isFrozen(before.sources[0].tint))
  owner.patch(2,[],['missing'])
  assert.equal(service.current(),before)
})
test('clock changes, observer order, override disposal, restart and failed staging',()=>{
  const order=[]
  let fail=false
  const host=registry({stage:()=>{if(fail)throw Error('stage')}})
  const {service}=host
  const inferred=service.register('legacy'),explicit=service.register('lamps')
  inferred.replace(0,[{...point,inferred:true,gate:'automatic'}])
  near(service.at(p).lux,0)
  const off=service.subscribe('one',c=>order.push(c.revision))
  service.subscribe('two',()=>order.push(service.current().revision))
  host.project({instant:10,twilight:.5})
  near(service.at(p).lux,9.9609375)
  assert.deepEqual(order,[2,2])
  off();off()
  explicit.replace(0,[{...point,enabled:false}])
  near(service.at(p).lux,0)
  assert.equal(service.current().sources.length,1)
  fail=true
  assert.throws(()=>explicit.replace(1,[point]),/stage/)
  near(service.at(p).lux,0)
  fail=false
  explicit.replace(1,[point])
  near(service.at(p).lux,19.921875)
  explicit.patch(2,[],['p'])
  near(service.at(p).lux,0)
  explicit.dispose();explicit.dispose()
  near(service.at(p).lux,9.9609375)
  service.register('lamps')
  assert.throws(()=>explicit.replace(3,[point]),{name:'AbortError'})
  host.stop();host.stop()
  assert.throws(()=>service.current(),{name:'AbortError'})
})
test('cross-tile and off-map queries include the closed range and all coincident contributors',()=>{
  const {service}=registry(),owner=service.register('a')
  const remote={x:4207.84,y:0,z:2222.2}
  owner.replace(0,['b','a'].map(id=>({...point,id,key:id,position:{...remote,y:4}})))
  const r=service.at(remote)
  assert.deepEqual(r.ids,['a/a','a/b'])
  near(r.lux,39.84375)
  near(r.light,1)
  const edge={...remote,y:20}
  assert.equal(service.query({min:edge,max:edge},'waterloo').length,2)
  assert.equal(service.query({min:edge,max:edge},'elsewhere').length,0)
  assert.equal(pack(service.current().sources).samples,2)
  owner.replace(1,[])
  near(service.at(remote).light,0)
})
test('detached Air stays usable across bake, later additions and rollback',()=>{
  const air=new Air()
  air.add(12,5,12,10,1,true)
  air.bake()
  const prior=air.illumination(12,12)
  const added=[]
  air.transport={add:row=>added.push(row),illumination:()=>.3}
  air.bake()
  air.add(40,5,40,9,.8)
  near(air.illumination(12,12),.3)
  assert.equal(added.length,1)
  air.transport=undefined
  air.bake()
  near(air.illumination(12,12),prior)
  assert(air.illumination(40,40)>.6)
  assert.equal(air.sources.length,3)
  air.cityLights.value.dispose()
})

test('receiver keeps its owner hook and uniforms across repeated attach and detach',()=>{
  const air=new Air(),m=new MeshStandardMaterial(),uniform={value:3}
  m.onBeforeCompile=shader=>{shader.uniforms.earlier=uniform}
  const original=m.customProgramCacheKey()
  receiver(air,m,'person')
  receiver(air,m,'person')
  function compile(){
    const program={uniforms:{},fragmentShader:'#include <opaque_fragment>'}
    m.onBeforeCompile(program)
    assert.equal(program.uniforms.earlier,uniform)
    return program
  }
  assert.equal(m.customProgramCacheKey(),original)
  const state=uniforms()
  bindMaterials(air,state)
  assert.notEqual(m.customProgramCacheKey(),original)
  const bound=compile()
  assert.equal(bound.uniforms.nightData,state.nightData)
  assert.equal(bound.fragmentShader.split('outgoingLight+=nightLocal').length,2)
  bindMaterials(air)
  assert.equal(m.customProgramCacheKey(),original)
  assert.equal(compile().fragmentShader,'#include <opaque_fragment>')
  m.dispose()
})

test('dense seam retains every sample across a storage page and an explicit conflict is atomic',()=>{
  const {service}=registry(),a=service.register('north'),b=service.register('south')
  a.replace(0,[point])
  const first=service.current()
  assert.throws(()=>b.replace(0,[{...point,id:'second'}]),RangeError)
  assert.equal(service.current(),first)
  const events=[]
  service.subscribe('test',e=>events.push(e))
  b.replace(0,[{...point,id:'second',key:'second',gate:'automatic'}])
  assert.deepEqual(events[0].added,['south/second'])
  assert(Object.isFrozen(events[0].added))
  const entry=service.current().sources[0]
  const dense=pack(Array.from({length:page+1},(_,i)=>({...entry,id:String(i),key:String(i)})))
  assert.equal(dense.headers,8*page)
  const [x,z,nx]=dense.grid
  const slot=dense.headers+Math.floor(-x/dense.cell)+nx*Math.floor(-z/dense.cell)
  assert.equal(dense.data[4*slot+1],page+1)
  assert.equal(dense.data[4*dense.data[4*slot]+page],4*page)
})

import {Matrix4,MeshLambertMaterial,Vector3} from 'three'
import {Batch,LIGHT} from '../src/mesh.ts'
import {Beams} from '../src/streets-beams.ts'
import {Sockets} from '../src/things/night-light-rendering/vehicles.ts'
import {bay,signalOn,sockets} from '../src/things/night-light-rendering/surfaces.ts'
import {Optics,apertures,through} from '../src/things/night-light-rendering/occlusion.ts'

test('road, rail and weather use the active route pose without a near mesh or range fade',()=>{
  const beams=new Beams({at:()=>{throw Error('legacy ground mesh')}},1)
  const queue=beams.shared=new Sockets()
  const car={x:8,y:2,z:4,rx:0,rz:-1,body:0,id:91,half:2.368,brake:0,matrix:new Matrix4().setPosition(8,2,4)}
  const drive=(night,wet,signal=0)=>{
    beams.begin(night,wet);beams.vehicle(car,600,signal);beams.finish()
    assert.equal(beams.mesh.geometry.drawRange.count,0)
    assert(!beams.mesh.visible)
    return queue.rows.map(r=>source('motion',r,night))
  }
  const dark=drive(1,0)
  assert.equal(dark.length,4)
  near(dark[0].effectiveCandela,800)
  near(dark[2].position.x-dark[0].position.x,1.248)
  near(dark[0].axis.y,-Math.sin(Math.PI/36))
  assert(dark[0].axis.z<0)
  const day=drive(0,0)
  assert(day[0].effectiveCandela>0&&day[0].effectiveCandela<800)
  assert.equal(day[1].effectiveCandela,0)
  car.brake=1;car.rx=1;car.rz=0;car.x=500
  const rain=drive(0,1,-1)
  near(rain[0].effectiveCandela,800)
  near(rain[1].effectiveCandela,12)
  assert(rain[0].position.x>500&&rain[0].axis.x>.99)
  assert.equal(rain.filter(s=>s.face==='indicator').length,2)
  assert.equal(drive(0,1).length,4)
  beams.begin(1,0);beams.train(10,0,1,0,3.633,6,.01,9);beams.finish()
  assert.equal(queue.rows.length,2)
  for(const row of queue.rows){
    assert.equal(row.rangeM,26)
    assert(row.position.y>6.966&&row.axis.x>.99)
  }
  beams.begin(0,0);beams.finish();assert.equal(queue.rows.length,0)
  beams.mesh.geometry.dispose();beams.mesh.material.dispose()
})

test('motion index and GPU stage retire both previous footprints, explicit suppression survives repair and disposal',()=>{
  let submitted=[]
  const host=registry({stageMotion:s=>()=>{submitted=s}})
  const at=(x,id='a')=>source('motion',{...point,inferred:true,id,key:id,position:{x,y:4,z:0}},1)
  host.motion([at(0),at(1.2,'b')])
  assert.equal(host.service.at(p).ids.length,2)
  host.motion([at(40),at(41.2,'b')])
  assert.equal(host.service.at(p).lux,0)
  const owner=host.service.register('cars')
  owner.replace(0,[{...point,position:{x:40,y:4,z:0},key:'a',enabled:false}])
  assert.deepEqual(submitted.map(s=>s.key),['b'])
  owner.replace(1,[])
  host.motion([at(70)])
  assert.equal(host.service.current().sources.length,0)
  owner.dispose();owner.dispose()
  assert.equal(host.service.current().sources[0].position.x,70)
  assert.throws(()=>owner.patch(2,[point],[]),{name:'AbortError'})
  assert.throws(()=>host.motion([at(4),at(5)]),RangeError)
  assert.equal(host.service.current().sources[0].position.x,70)
  host.motion([]);assert.deepEqual(submitted,[])
  host.stop();host.stop()
  assert.throws(()=>host.motion([]),{name:'AbortError'})
})

test('room fixtures, a sign, rotated bay and junction lenses retain actual local geometry and controls',()=>{
  const m=new Batch()
  m.frame(2,1,0,Math.PI/2,()=>{
    m.box(0,1,0,1,.1,.4,0xffcd77,LIGHT)
    m.tube([0,1,2],[0,1.3,2],.01,.01,0xf05040,6,LIGHT)
    m.face(0,1,1,1.8,.6,0xffffff,169)
    m.face(1,4,2,3,3,0xffffff,98,0,[0,0,1,1])
  })
  const mesh=m.mesh(new MeshLambertMaterial())
  mesh.position.y=5;mesh.updateMatrixWorld()
  const {records}=sockets(mesh,{building:44,level:2,room:true,glazing:false},()=>true)
  assert.equal(records.length,4)
  assert.equal(records[0].circuit,'room/44/2')
  near(records[0].position.y,7)
  const window=records.find(s=>s.face==='window')
  near(window.axis.x,1)
  near(window.width,3*bay(98,0,0).width)
  near(window.dimmer,.105)
  assert.equal(source('wall',window,1).samples.length,4)
  const sign=records.find(s=>s.face==='sign')
  near(sign.width,1.8,1e-6)
  assert.equal(sign.candela,40)
  for(const [sec,value] of [[0,0],[27.5,1],[31,2],[66,0],[-1,2]]){
    const test=[0,1,2].map(code=>signalOn({phase:0,code},sec,[]))
    assert.deepEqual(test,[0,1,2].map(i=>i===value))
    assert(signalOn({phase:0,code:5},sec,[1]))
  }
  mesh.geometry.dispose();mesh.material.dispose()
})

test('a real pane replaces only its wall interval and the swept obstacle index follows a changing door',()=>{
  const wall={a:[-3,0],b:[3,0],base:0,top:4,r:.08,camera:true}
  const pane={a:[-1,.02],b:[1,.02],base:1,top:2.5}
  const shape={...wall,apertures:apertures(wall,[pane,pane])}
  const ray=(x,y)=>through({x,y,z:-1},{x,y,z:1},shape)
  near(ray(0,2),.8)
  near(ray(0,.7),0);near(ray(2,1.5),0)
  const host=source('beam',point,1)
  const optics=new Optics()
  optics.reset(new Map(),[{outer:[[-2,-2],[2,-2],[2,2],[-2,2]],holes:[],floorVoids:[],origin:[0,0],yaw:0,y:1,h:3}])
  const closed=pack([host],undefined,[wall],optics)
  const open=pack([host],undefined,[],optics)
  assert(closed.links>open.links)
  assert.equal(open.barriers,2)
  assert.equal(closed.barriers,3)
  assert([...closed.data].every(Number.isFinite))
})

test('junction rebuilding keeps all three signal slots and the authored override while off-camera',async()=>{
  const {signalHead,junctions}=await import('../src/things/night-light-rendering/surfaces.ts')
  const physics={}
  for(let i=0;i<2;i++)signalHead(physics,238.765,5.561,-51.045,33,4)
  const heads=[...junctions.get(physics).values()]
  assert.equal(heads.length,3)
  assert.deepEqual(heads.map(q=>q.code),[20,21,22])
  for(const phase of [0,1,2]){
    const slots=new Float32Array(5).fill(-1)
    slots[4]=phase
    const lit=heads.filter(q=>signalOn(q,59,slots))
    assert.deepEqual(lit,[heads[phase]])
    assert.equal(source('motion',lit[0].row,0).effectiveCandela,12)
  }
})

test('cycle circuit reads an explicit break, release and fallback without changing its material',async()=>{
  const {circuit,releaseCircuit}=await import('../src/things/night-light-rendering/material.ts')
  const {MeshStandardMaterial}=await import('three')
  const m=new MeshStandardMaterial({emissive:0xffffdd})
  const host=registry()
  const row={...point,id:'bike',key:'bike',face:'cycle'}
  host.motion([source('motion',{...row,inferred:true},1)])
  circuit(m,'cycle',()=>host.face('bike'))
  const shader={uniforms:{},fragmentShader:'#include <emissivemap_fragment>'}
  m.onBeforeCompile(shader)
  const level=()=>shader.uniforms.nightCircuit.value.w
  assert.equal(level(),1)
  const override=host.service.register('repairs')
  override.replace(0,[{...row,enabled:false}])
  assert.equal(level(),0)
  override.dispose()
  assert.equal(level(),1)
  releaseCircuit(m)
  assert.equal(level(),-1)
  assert.equal(m.emissive.getHex(),0xffffdd)
  host.stop()
  m.dispose()
})
