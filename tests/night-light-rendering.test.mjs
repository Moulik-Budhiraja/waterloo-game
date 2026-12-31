import test from 'node:test'
import assert from 'node:assert/strict'
import {Air} from '../src/horizon.ts'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {attenuation,colour,legacyPower,overhead,source,transmit,resolve} from '../src/things/night-light-rendering/photometry.ts'
import {pack,page} from '../src/things/night-light-rendering/field.ts'
import {lamp} from '../src/things/wet-reflections-at-night/kernel.ts'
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
test('point probes use the last committed survey across replacements, cell edges and rejected stages',()=>{
  let reject=false
  const {service}=registry({stage:()=>()=>{
    if(reject){
      assert.ok(service.at(p).lux>0)
      throw Error('reject')
    }
  }})
  const owner=service.register('street')
  const lamp=(id,x,z,rangeM=16)=>({...point,id,key:id,rangeM,position:{x,y:4,z}})
  owner.replace(1,[lamp('a',64,48)])
  owner.replace(2,[lamp('b',-64,-48)])
  owner.replace(3,[lamp('c',0,0),lamp('edge',-16.5,16.5),lamp('far',1e11,1e11),lamp('wide',16,16,300)])
  const samples=[p,{x:-16,y:0,z:15.9},{x:-16.1,y:0,z:16},{x:1e11,y:0,z:1e11}]
  const compare=()=>{
    for(const q of samples)assert.deepEqual(service.at(q),resolve(service.current().sources,q))
  }
  compare()
  reject=true
  assert.throws(()=>owner.replace(4,[]),/reject/)
  compare()
  reject=false
  owner.replace(4,[])
  compare()
  near(service.at(p).lux,0)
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

test('the street lamp count follows fixture edits, moving owners, overrides and twilight',()=>{
  const host=registry(),{service}=host
  const check=n=>{
    const {revision,instant,twilight,sources}=service.current()
    const summary=service.streetLamps()
    assert(Object.isFrozen(summary))
    assert.deepEqual(summary,{revision,instant,twilight,sources:sources.filter(lamp).length})
    assert.equal(summary.sources,n)
    return summary
  }
  const street={...point,face:'lamp'}
  const moving=(id,face)=>source('motion',{...point,id,key:id,face,inferred:true},1)
  const owner=service.register('lamps')
  check(0)
  owner.replace(0,[street])
  const saved=check(1)
  host.motion([moving('a','lamp'),moving('b','head')])
  check(2)
  host.project({instant:1234,twilight:.25})
  check(2)
  host.motion([moving('a','head'),moving('b','head')])
  check(1)
  host.motion([moving('a','lamp'),moving('b','lamp')])
  check(3)
  owner.patch(1,[{...point,id:'override',key:'b'}],[])
  check(2)
  owner.dispose()
  check(2)
  host.motion([])
  check(0)
  assert.equal(saved.sources,1)
  host.stop()
  assert.throws(()=>service.streetLamps())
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
    for(const slot of [-1,0,1,2,NaN]){
      const lit=[4,5,6].map(code=>signalOn({phase:0,code},sec,new Float32Array([slot])))
      assert.deepEqual(lit,slot>=0?[0,1,2].map(i=>i===slot):test)
    }
  }
  mesh.geometry.dispose();mesh.material.dispose()
})

test('a lit gym lamp out of reach of the floor leaves that floor to the baked map',()=>{
  const lamp={...point,key:'gym',position:{x:0,y:13.8,z:0},rangeM:6},on=()=>true
  assert(overhead({x:4,y:1.2,z:4},[lamp],on))
  assert(!overhead({x:4,y:1.2,z:4},[lamp],()=>false))
  assert(!overhead({x:0,y:9,z:0},[lamp],on))
  assert(!overhead({x:5,y:1.2,z:5},[lamp],on))
  assert(!overhead(p,[],on))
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

import {Scene} from 'three'
import {Bounds} from '../src/physics.ts'
import {lightPages} from '../src/things/night-light-rendering/pages.ts'
import {renderBinding} from '../src/things/night-light-rendering/renderer.ts'
import {MotionBuffers,Neighbourhoods,glowStride} from '../src/things/night-light-rendering/field.ts'
import {consumers} from '../tools/things/night-light-rendering/city.mjs'

test('consecutive surveys verify ordered wall memberships and reread shape, glass and group changes',()=>{
  const walls=new Bounds(),headers=new Bounds(),outdoor=new Bounds()
  const physics={walls,headers,outdoor}
  const a=walls.line([-4,2],[4,2],.1,0,7,true,{b:{id:8}})
  const b=walls.line([-4,3],[4,3],.08,0,6)
  const lamp=source('test',point,1),current=new Optics(),panes=new Map()
  const compare=()=>{
    const run=optics=>{
      optics.reset(panes,[])
      return pack([lamp],physics,undefined,optics)
    }
    const reused=run(current)
    assert.deepEqual(reused,run(new Optics()))
    return reused
  }
  assert.equal(compare().links,2)
  assert.equal(compare().links,2)
  panes.set(8,[{a:[-1,2],b:[1,2],base:1,top:3}])
  const glass=compare()
  panes.get(8)[0].top=4
  assert.notDeepEqual(compare().data,glass.data)
  a.base=20
  assert.equal(compare().links,1)
  a.base=0
  for(const row of walls.grid.cells.values())row.reverse()
  assert.equal(compare().links,2)
  walls.grid.cells.clear()
  walls.grid.cells.set(0,[a,b,b])
  assert.equal(compare().links,2)
  walls.grid.cells.set(0,[a,b])
  headers.grid.cells.set(0,[b])
  assert.equal(compare().links,3)
  const c={...b,base:40}
  headers.grid.cells.get(0)[0]=c
  assert.equal(compare().links,2)
  headers.grid.size=5
  headers.grid.cells.set(0,[a])
  assert.equal(compare().links,3)
  walls.grid.cells.clear()
  assert.equal(compare().links,1)
})

test('tickets keep the last published footprints across a seam and revoke abandoned generations',()=>{
  let provider,removed=0
  const stream={register(value){provider=value;return ()=>removed++}}
  const host=registry(),owner=host.service.register('street')
  const light={...point,position:{x:255,y:4,z:-1}}
  owner.replace(1,[light])
  const pages=lightPages(stream,host.service)
  const stage=(key,ctrl=new AbortController())=>provider.stage({key},ctrl.signal)
  const west=stage('0_-1'),east=stage('1_-1')
  west.publish();east.publish()
  assert.deepEqual(pages.inventory(),{'0_-1':['street/p'],'1_-1':['street/p']})
  const ticket=new AbortController()
  const pending=stage('1_-1',ticket)
  ticket.abort()
  assert.throws(()=>pending.publish(),{name:'AbortError'})
  pending.dispose()
  const failed=stage('1_-1')
  failed.publish();failed.rollback();failed.dispose()
  assert.deepEqual(pages.inventory()['1_-1'],['street/p'])
  owner.patch(2,[{...light,position:{x:270,y:4,z:-1}}],[])
  assert.deepEqual(west.snapshot(),['street/p'])
  west.dispose()
  assert.equal(host.service.at({x:270,y:0,z:-1}).lux,19.921875)
  owner.patch(3,[],['p'])
  assert.deepEqual(east.snapshot(),[])
  east.dispose();pages.dispose()
  assert.deepEqual(pages.inventory(),{})
  assert.equal(removed,1)
  host.stop()
})

test('a failed flight view leaves the street attached, releases the borrowed nodes and restores its gate',()=>{
  const street=new Scene(),sheet=new Scene(),physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const binding=renderBinding(street,physics,{initTexture(){}})
  const lamp=source('street',{...point,gate:'automatic'},1)
  binding.stage([lamp])()
  binding.resume();binding.apply(.7)
  const nodes=street.children.slice(),bytes=binding.stats().bytes
  assert.throws(()=>binding.view(sheet,.3,()=>{
    assert.equal(sheet.children.length,2)
    assert.equal(sheet.children[0].geometry,nodes[0].geometry)
    assert.equal(sheet.children[0].material,nodes[0].material)
    assert.equal(binding.values.nightGate.value,.3)
    assert.equal(binding.values.nightSheet.value,1)
    assert.equal(binding.stats().bytes,bytes)
    throw Error('lost view')
  }),/lost view/)
  assert.equal(sheet.children.length,0)
  assert.deepEqual(street.children,nodes)
  assert.equal(binding.values.nightGate.value,.7)
  assert.equal(binding.values.nightSheet.value,0)
  binding.suspend();binding.suspend()
  assert.equal(street.children.length,0)
  binding.resume()
  assert.equal(binding.stats().points,1)
  binding.suspend()
})

test('a daytime lens exclusion needs both committed pages and keeps unrelated light types separate',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const focus={x:10,z:-2},binding=renderBinding(new Scene(),physics,{initTexture(){},properties:{get:()=>({})}},focus)
  const clear=binding.values.nightLensClear.value
  const light=(x,face,fields={})=>source('town',{...point,id:String(x),gate:'owner',position:{x,y:4,z:-2},face,...fields},1)
  assert.deepEqual(clear.toArray(),[0,0,0,0])
  binding.stage([light(10,'bulb'),light(11,'window',{gate:'automatic'}),light(12,'window',{enabled:false}),
    light(30,'window'),light(25,'sign')])()
  assert.equal(clear.x,0)
  near(Math.sqrt(clear.y),14.95)
  assert.equal(clear.z,512**2)
  near(Math.sqrt(clear.w),9.95)
  const arrival=binding.stageMotion([light(14,'window'),light(17,'signal')])
  near(Math.sqrt(clear.y),14.95)
  arrival()
  assert.equal(clear.y,0)
  near(Math.sqrt(clear.z),1.95)
  focus.x=30
  binding.stageMotion([])()
  near(Math.sqrt(clear.y),14.95)
  binding.stage([light(30,'window')])()
  assert.equal(clear.y,0)
  assert.equal(clear.x,512**2)
  binding.suspend()
})

test('only committed lamp ranges can exclude a surface from the daylight and traffic searches',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const focus={x:10,z:-2},binding=renderBinding(new Scene(),physics,{initTexture(){},properties:{get:()=>({})}},focus)
  const clear=binding.values.nightClear.value
  const light=(x,fields={})=>source('town',{...point,id:String(x),gate:'owner',position:{x,y:4,z:-2},...fields},1)
  const within=(q,d)=>assert(q<d*d&&q>(d-.1)**2)
  binding.stage([light(10,{gate:'automatic'}),light(42,{face:'lamp'}),light(12,{enabled:false})])()
  binding.stageMotion([light(50)])()
  assert.deepEqual([clear.x,clear.y],[10,-2])
  within(clear.z,8) // wet pavement can reflect a head beyond its nominal range
  within(clear.w,24)
  const near=binding.stageMotion([light(14)]),far=binding.stageMotion([light(81)])
  within(clear.w,24)
  far()
  within(clear.z,8)
  within(clear.w,55)
  near()
  assert.equal(clear.z,0)
  assert.equal(clear.w,0)
  focus.x=42
  binding.stageMotion([light(81)])()
  assert.equal(clear.x,10)
  within(clear.w,55)
  binding.stage([light(47)])()
  assert.equal(clear.x,42)
  assert.equal(clear.z,0)
  within(clear.w,23)
  binding.resume()
  const restore=binding.control()
  binding.stageMotion([light(42,{gate:'automatic'})])()
  within(clear.w,23)
  restore()
  assert.equal(clear.w,0)
  binding.suspend()
})

test('replacing a light page retains the moving tail and the last complete restoration copy',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const binding=renderBinding(new Scene(),physics,{initTexture(){}})
  const fixed=source('street',point,1)
  const moving=source('car',{...point,position:{x:33,y:2,z:40}},1)
  const page=()=>binding.values.nightData.value.image.data
  binding.stage([fixed])()
  binding.stageMotion([moving])()
  const prior=page(),expected=prior.slice()
  for(let i=0;i<3;i++){
    const commit=binding.stage([fixed])
    assert.deepEqual(page(),expected)
    commit()
    assert.deepEqual(page(),expected)
  }
  if(ArrayBuffer.prototype.transfer)assert.equal(prior.byteLength,0)
  binding.resume()
  binding.suspend()
  binding.resume()
  assert.deepEqual(page(),expected)
  binding.suspend()
})

test('only released halo storage can back a later pose, including after shrinking to zero',()=>{
  const scratch=new MotionBuffers()
  const rows=Array.from({length:5},(_,i)=>source('car',{...point,id:String(i),position:{x:i,y:3,z:4}},1))
  const stage=list=>pack(list,undefined,[],undefined,undefined,scratch)
  const initial=stage(rows)
  scratch.spareGlows=initial.glows
  const hidden=stage([])
  assert.equal(hidden.glows.buffer,initial.glows.buffer)
  assert.equal(hidden.glows.length,0)
  scratch.spareGlows=hidden.glows
  const pending=stage(rows.slice(2))
  assert.equal(pending.glows.buffer,initial.glows.buffer)
  assert.equal(pending.glows.length,3*glowStride)
  const next=stage(rows.slice(0,2))
  assert.notEqual(next.glows.buffer,pending.glows.buffer)
  assert.deepEqual(pending.glows,pack(rows.slice(2)).glows)
  scratch.spareGlows=next.glows
  assert.deepEqual(stage(rows).glows,pack(rows).glows)
})

test('staged moving lenses keep the displayed pose and never dirty their zero fog weights',()=>{
  const street=new Scene(),physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const binding=renderBinding(street,physics,{initTexture(){},properties:{get:()=>({})}})
  binding.stage([])()
  binding.resume()
  const lenses=xs=>xs.map(x=>source('car',{...point,id:String(x),position:{x,y:3,z:4}},1))
  const stage=xs=>binding.stageMotion(lenses(xs))
  const batch=street.children.at(-1)
  function read(xs){
    const g=batch.geometry,values=g.getAttribute('position').data.array
    assert.equal(g.drawRange.count,xs.length)
    assert.deepEqual(values.subarray(0,xs.length*glowStride),pack(lenses(xs)).glows)
    const fog=g.getAttribute('fogHalo')
    assert.ok(fog.array.every(v=>v===0))
    return fog
  }
  stage([1,2,3])()
  const fog=read([1,2,3]),version=fog.version
  stage([4,5])()
  const first=stage([6]),second=stage([7,8,9])
  read([4,5])
  second()
  read([7,8,9])
  first()
  read([6])
  assert.equal(fog.version,version)
  stage([])()
  assert.equal(read([]),fog)
  stage([10,11,12,13])()
  assert.notEqual(read([10,11,12,13]),fog)
  const restore=binding.control()
  stage([14,15])()
  read([10,11,12,13])
  restore()
  binding.suspend()
  binding.resume()
  read([14,15])
  binding.suspend()
})

test('moving broad phase preserves exact capsule hits and rolls over at a page change',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  physics.walls.line([15,0],[15,1],.06,0,5)
  const cache=new Neighbourhoods()
  for(const x of [-2,-1,0,1,2,2.1,3,15,16,18,31,32]){
    const s=source('motion',{...point,position:{x,y:4,z:0}},1)
    const fresh=pack([s],physics,[])
    const reused=pack([s],physics,[],undefined,cache)
    assert.equal(fresh.links,reused.links)
    assert.deepEqual(fresh.data,reused.data)
  }
  cache.clear()
  physics.walls=new Bounds()
  assert.equal(pack([source('motion',point,1)],physics,[],undefined,cache).links,0)
})

test('two full pages plus overflow submit one point per active halo and no ghost on removal',()=>{
  const entry=source('district',point,1)
  const grid=Array.from({length:page*2+1},(_,i)=>{
    const position={x:4207.84+3*(i%64),y:4+Math.floor(i/4096),z:2222.2+3*(Math.floor(i/64)%64)}
    return {...entry,id:String(i),key:String(i),position,samples:[position]}
  })
  const field=pack(grid)
  assert.equal(field.headers,12*page)
  assert.equal(field.glows.length,glowStride*grid.length)
  assert.equal(field.ids.at(-1),'district/16384')
  assert.equal(pack([]).glows.length,0)
})

test('all wishlist clients can bind, patch and release their fixtures or query the light provider',()=>{
  const tests=consumers()
  assert.equal(tests.length,25)
  assert.equal(tests.filter(t=>t.reader).length,3)
})

test('slab rows preserve holes at seams, prune misses and only flatten fully covered disks',()=>{
  const box=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
  const outer=box(0,0,25)
  const packSlab=(holes=[])=>{
    const optics=new Optics()
    optics.slabs.addBox({slab:[outer,...holes],a:outer[0],b:outer[2],base:1,top:1,r:0,camera:false},[-25,-25,25,25])
    return pack([source('test',point,1)],undefined,undefined,optics)
  }
  const full=packSlab()
  assert.equal(full.links,1)
  assert(full.data[full.data[13]]<0)
  assert.equal(packSlab([box(0,0,18)]).links,0)
  const {data}=packSlab([box(0,0,3),box(8,6,1)])
  const ref=data[data[13]]
  assert(ref>0)
  const header=-data[4*ref+7]
  const [start,scale,last]=data.slice(4*header,4*header+3)
  assert(last>0)
  for(let z=-12;z<=12;z+=.5)for(let x=-12;x<=12;x+=.5){
    const row=4*(header+1+Math.floor((z-start)*scale))
    const first=data[row],count=data[row+1]
    let inside=false
    for(let j=first;j<first+count;j++){
      const [a,b,c,d]=data.subarray(4*j,4*j+4)
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
    }
    const hole=(x>=-3&&x<3&&z>=-3&&z<3)||(x>=7&&x<9&&z>=5&&z<7)
    assert.equal(inside,!hole)
  }
})

test('a long facade keeps the original opening extents on both sides of a row boundary',()=>{
  const apertures=Array.from({length:12},(_,i)=>({left:2*i+.1,right:2*i+2,base:1,top:3,transmission:.8}))
  const wall={a:[0,1],b:[24,1],base:0,top:5,r:.1,camera:false,apertures}
  const {data,headers}=pack([],undefined,[wall])
  const k=data[data[4*headers+2]]
  const header=data[4*k+7]
  assert.equal(data[header*4+2],11)
  for(const aperture of apertures)for(const x of [aperture.left,aperture.right]){
    const row=4*(header+1+Math.min(11,Math.floor(x/2)))
    const first=data[row],count=data[row+1]
    const indices=Array.from({length:count},(_,i)=>4*(first+i))
    assert(indices.some(j=>data[j]===Math.fround(aperture.left)&&data[j+1]===aperture.right&&
      data[j+2]===1&&data[j+3]===3))
  }
})

test('unchanged signal runs rebind wall links, moving cells and offsets after a source edit',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const wall=physics.walls.line([-2,1],[2,1],.1,0,7)
  const optics=new Optics(),cache=new Neighbourhoods(),buffers=new MotionBuffers()
  const make=(i,options={})=>source('motion',{...point,id:'s'+i,key:'s'+i,face:'signal',
    position:{x:i%8,y:3,z:0},rangeM:4,enabled:i%3===0,...options},1)
  const lights=Array.from({length:72},(_,i)=>make(i))
  const panel=source('room',{...point,kind:'rectangle',axis:down,up:{x:1,y:0,z:0},width:4,height:2},1)
  const check=(prefix=[],extra=[])=>{
    const rows=[...prefix,...lights,...extra]
    const field=pack(rows,physics,[],optics,cache,buffers)
    const fresh=pack(rows,physics,[],optics,new Neighbourhoods())
    assert.equal(field.links,fresh.links)
    assert.ok(Buffer.from(field.data.buffer).equals(Buffer.from(fresh.data.buffer)))
    assert.deepEqual(field,fresh)
    return field
  }
  const original=check([panel]),run=buffers.signals
  assert.ok(run)
  const before=original.data.slice()
  assert.ok(check().links>0)
  wall.base=12
  assert.equal(check().links,0)
  wall.base=0
  const far=make(300,{position:{x:-5000,y:4,z:-800}})
  check([far,panel],[make(303)])
  assert.equal(buffers.signals,run)
  lights[33]=make(33,{enabled:false})
  lights[34]=make(34,{enabled:true,dimmer:.5,gate:'automatic'})
  check([panel])
  assert.notEqual(buffers.signals,run)
  check([panel])
  assert.deepEqual(original.data,before)
  const begin=cache.begin.bind(cache)
  cache.begin=()=>{begin();lights[21]=make(21,{dimmer:.5})}
  check()
  assert.equal(buffers.signals,undefined)
  delete cache.begin
  lights[12]={...lights[12]}
  check()
  assert.equal(buffers.signals,undefined)
  lights[12].dimmer=0
  check()
})

test('moving lamps share obstacle cells only within the current page and keep their individual ranges',()=>{
  const cache=new Neighbourhoods(),buffers=new MotionBuffers(),optics=new Optics(),panes=new Map()
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const {walls,headers,outdoor}=physics
  const front=walls.line([-16,1],[16,1],.06,0,6,true,{b:{id:7}})
  walls.line([-6,3],[6,3],.1,0,6)
  headers.line([-16,-1],[16,-1],.1,0,7)
  outdoor.line([-4,-4],[4,-4],.1,0,5)
  // One obstacle can recur within a grid, and again in another grid.
  for(const row of walls.grid.cells.values())row.push(front)
  headers.grid.cells.values().next().value.push(front)
  const lamps=Array.from({length:80},(_,i)=>source('motion',{...point,id:'m'+i,key:'m'+i,
    position:{x:i%2?1.5:-1.5,y:3,z:i%4-2},rangeM:3+i%5},1))
  function check(){
    cache.clear()
    optics.reset(panes,[])
    const ring=[[-8,-8],[8,-8],[8,8],[-8,8]]
    optics.slabs.addBox({slab:[ring],a:ring[0],b:ring[2],base:2,top:2,r:0,camera:false},[-8,-8,8,8])
    const expected=pack(lamps,physics,[],optics,new Neighbourhoods())
    const actual=pack(lamps,physics,[],optics,cache,buffers)
    assert.ok(actual.links>0)
    assert.deepEqual(actual,expected)
    assert.deepEqual(pack(lamps,physics,[],optics,cache,buffers),expected)
    return actual.data.slice()
  }
  const initial=check()
  panes.set(7,[{a:[-1,1],b:[1,1],base:1,top:4}])
  const glass=check()
  assert.notDeepEqual(glass,initial)
  headers.grid.size=8
  front.base=12
  assert.notDeepEqual(check(),glass)
  walls.grid.cells.clear()
  check()
})
