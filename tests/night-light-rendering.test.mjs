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
