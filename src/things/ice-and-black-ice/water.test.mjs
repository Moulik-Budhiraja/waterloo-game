import assert from 'node:assert/strict'
import test from 'node:test'
import {area,accept,balance,capacity,cell,deliver,empty,fields,hour,integrate,key,valid} from './water.ts'
import {receivers,route,shoe} from './receiver.ts'
import {apply} from './sources.ts'
const air={origins:{},wind:[0,0],celsius:-4,humidityPct:100,precipitation:'none',rateMmH:0}
const flat=(x=.125,z=.125)=>({x,y:0,z,level:'ground',part:'path',A:0,capacity:1,area})
const strip=(x,z)=>z===.125&&x>0?flat(x,z):null
const path=route(flat(),strip,Math.PI/2)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b)

test('Physics transform, connected strip, obstruction and exact litre budget',()=>{
  near(Math.round(shoe.x*1e6),30872730)
  near(Math.round(shoe.z*1e6),-54072398)
  near(shoe.y,3.975)
  assert.equal(path.length,5)
  const blocked=route(flat(),(x,z)=>x===.375?null:strip(x,z),Math.PI/2)
  assert.equal(blocked.length,1)
  for(const p of [path,blocked]){
    const s=empty(0)
    deliver(s,p,.4,'outlet')
    near(balance(s).retained,.0625*p.length)
    near(balance(s).error,0)
  }
})
test('roof thaw arrives at end, sheltered apron freezes next hour, disconnected stays dry',()=>{
  for(const p of [path,[]]){
    const s=empty(0)
    s.reserve=.0625
    integrate(s,hour,air,{path:p,roofC:4})
    const c=cell(s,flat())
    assert.equal(c.L,p.length?1:0)
    assert.equal(c.I,0)
    integrate(s,2*hour,air,{path:p,roofC:4})
    assert.equal(c.I,p.length?1:0)
    assert.equal(fields(c,0,0).J,c.I)
    near(balance(s).error,0)
  }
})
test('receipts survive reload, upstream duplicate and stale delivery do not spend mass',()=>{
  let s=empty(0)
  const r={point:flat(),phase:'liquid',id:'one',waterId:'origin',instant:0,part:'path',level:'ground',material:'pavers',lengthMm:6.25}
  assert.equal(accept(s,r,()=>[]),'missingSupport')
  assert.equal(accept(s,r,()=>path),'accepted')
  s=JSON.parse(JSON.stringify(s))
  assert.ok(valid(s))
  assert.equal(accept(s,{...r,id:'two',producer:'drain'},()=>path),'duplicate')
  assert.equal(accept(s,{...r,instant:-1,waterId:'late'},()=>path),'stale')
  assert.equal(accept(s,{...r,litres:NaN},()=>path),'invalid')
  near(balance(s).retained,.0625)
})
test('half-open cells, rim threshold, pool, removal and treatment expiry',()=>{
  assert.equal(key(-.001,0),'ground/-1/0')
  assert.equal(key(.25,-.25),'ground/1/-1')
  assert.deepEqual([.00199,.002,.01,.011].map(d=>capacity(Array(8).fill(d))),[.25,2,10,10])
  assert.equal(capacity(Array(7).fill(.01)),.25)
  const s=empty(0),c=cell(s,flat())
  apply(s,{x:0,z:0,L:2,depth:2,pool:'pool'},flat)
  integrate(s,2*hour,air,{path:[]})
  const pool=s.cells[key(0,0)]
  assert.equal(pool.I,2)
  apply(s,{x:0,z:0,T:.5,until:3*hour},flat)
  assert.equal(fields(pool,.5,0).H,.5)
  integrate(s,3*hour,air,{path:[]})
  assert.equal(fields(pool,.5,0).H,1)
  apply(s,{x:0,z:0,clear:10},flat)
  assert.equal(c.I,0)
  near(balance(s).error,0)
  assert.throws(()=>apply(structuredClone(s),{x:0,z:0,I:1001},flat))
})
test('rain, exposure, freezing rain exclusion and film evaporation',()=>{
  for(const A of [0,.5,1]){
    const s=empty(0),c=cell(s,{...flat(),A})
    integrate(s,hour/4,{...air,precipitation:'rain',rateMmH:4,celsius:0},{path:[]})
    near(c.L,A)
    integrate(s,hour/2,{...air,precipitation:'freezingRain',rateMmH:4},{path:[]})
    near(c.I+c.L,A)
    integrate(s,2*hour,{...air,celsius:20,humidityPct:50},{path:[]})
    near(balance(s).error,0)
    if(A)assert.ok(s.dried>0)
  }
})

test('only basins deep enough for pooled rain need live shelter measurements',()=>{
  let reads=0,exposure=0,depth=.004,A=.8
  const tiles=new Map([['0_0',{}]])
  const ground={revision:1,tiles,groundAt(x,z,level='ground'){
    reads++
    const y=x===.625&&z===.625?0:depth
    return {x,y,z,level,code:4,part:'walk'}
  }}
  const weather={catchment(){exposure++;return {A,exposure:A?'open':'inside'}}}
  const {site,depression}=receivers(ground,weather,'test')
  const read=()=>depression(.62,.63)
  assert.equal(depression(2,2),null)
  assert.equal(exposure,0)
  const first=read(),cold=reads
  assert.equal(first.capacity,4)
  assert.equal(first.A,.8)
  first.capacity=1
  A=.25
  assert.equal(read().capacity,4)
  assert.equal(read().A,.25)
  A=0
  assert.equal(read(),null)
  assert.equal(reads,cold)
  A=1
  depth=.003;tiles.set('0_0',{})
  assert.equal(read().capacity,3)
  assert.ok(reads>cold)
  depth=.001;ground.revision++
  assert.equal(read(),null)
  const prior=exposure
  assert.equal(read(),null)
  assert.equal(exposure,prior)
  assert.equal(site(.62,.63).capacity,.25)
  depth=.002;ground.revision++
  assert.equal(read().capacity,2)
})

test('a rain basin at a page edge follows the neighbouring rim through eviction and reload',()=>{
  const tiles=new Map([['0_0',{}],['-1_0',{}]])
  let west=.006
  const ground={revision:1,tiles,groundAt(x,z,level='ground'){
    if(x<0&&!tiles.has('-1_0'))return null
    const y=x<0?west:x===.125&&z===.625?0:.004
    return {x,y,z,level,code:4,part:'walk'}
  }}
  const {depression}=receivers(ground,{catchment:()=>({A:1,exposure:'open'})},'test')
  assert.equal(depression(.12,.63).capacity,4)
  tiles.delete('-1_0')
  assert.equal(depression(.12,.63),null)
  west=.003;tiles.set('-1_0',{})
  assert.equal(depression(.12,.63).capacity,3)
})
