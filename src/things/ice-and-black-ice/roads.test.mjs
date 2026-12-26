import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three'
import {Body} from '../physics-and-ragdoll/body.ts'
import {chassis} from '../physics-and-ragdoll/wheels.ts'
import {initial,requested} from '../vehicle-handling-physics/model.ts'
import {rows,properties} from '../vehicle-handling-physics/rows.ts'
import {createSkid} from '../ground-material-behaviour/skid.ts'
import {createTyres} from '../ground-material-behaviour/tyres.ts'
import {combine,dry} from '../ground-material-behaviour/feel.ts'
import {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {field} from './map.ts'
import {responses} from './roads.ts'
import {outlets} from './receiver.ts'
import {apply} from './sources.ts'
import {empty,integrate,hour,temperature,key,fields} from './water.ts'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)
const air={instant:0,origins:{celsius:'pin',humidityPct:'pin'},celsius:0,humidityPct:100,wind:[0,0],precipitation:'none',rateMmH:0,sun:[0,1,0]}
const site=(x,z,outlet,level='ground')=>({x,z,y:level==='ground'?0:3,A:1,level,part:level,area:.0625,capacity:.25,
  cooling:level==='ground'?Number(x<0):2})
test('deck and shade retain different water above a dry control, with no new rain',()=>{
  const s=empty(0)
  for(const level of ['ground','deck-2'])apply(s,{level,x:0,z:0,L:.25,bounds:[-.25,0,.25,.25]},site)
  integrate(s,hour/2,air,{path:[]})
  for(const [x,level,i] of [[0,'ground',0],[-.1,'ground',.125],[0,'deck-2',.25]]){
    const c=s.cells[key(x,0,level)]
    assert.deepEqual([c.I,c.L,fields(c,0,0).H],[i,.25-i,4*i])
  }
  apply(s,{level:'deck-2',x:0,z:0,drain:true},site)
  assert.equal(s.cells[key(0,0)].L,.25)
  assert.equal(s.cells[key(0,0,'deck-2')],undefined)
  assert.deepEqual([-70,0,1,2,70].map(t=>temperature(t,2)),[-70,-2,-1,0,68])
})
test('unloaded hard ground receives rain once, keeps daylight and freezes across midnight',()=>{
  const s=empty(0)
  integrate(s,hour,{...air,celsius:5,precipitation:'rain',rateMmH:4},{path:[]})
  integrate(s,hour*1.5,{...air,sun:[0,-1,0]},{path:[]})
  assert.deepEqual(s.films.map(c=>c.I),[0,.125,.25])
  assert.deepEqual(s.sun,[0,1,0])
  assert.equal(Object.keys(s.cells).length,0)
})
test('all authored outlets have stable distinct identities and independent roof stores',()=>{
  assert.equal(new Set(outlets.map(p=>p.id)).size,72)
  const paths=new Map(outlets.map(p=>[p.id,[{...site(p.x,p.z),capacity:1}]]))
  const s=empty(0)
  integrate(s,hour,{...air,celsius:-4,precipitation:'snow',rateMmH:2},{paths,path:[]})
  assert.equal(s.received,0)
  integrate(s,2*hour,{...air,celsius:4},{paths,path:[]})
  close(s.received,72)
  assert.ok(Object.values(s.roofs).every(x=>x===1))
})
test('fitted solver loads wheels separately, approaches at 4/s, ignores lifted wheel',()=>{
  const r=rows.sedan,p=properties(r),s=initial(r,0)
  const b=new Body(chassis('test',0,p.centre,0,r.m),1)
  let calls=0
  function step(target,lift=-1){
    let i=0
    return requested(r,p.centre,s,b,hub=>({compression:i++===lift?.05:.2,part:'floor',
      point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0)}),{acceleration:0,yaw:0,grip:1},
      undefined,0,(point,load,index)=>{calls++;assert.ok(load>0);return index%2?1:target}).samples
  }
  step(1)
  for(let i=0;i<26;i++)step(.12)
  close(s.wheels[0].surface,2/15)
  step(.12)
  assert.deepEqual(s.wheels.map(w=>w.surface),[.12,1,.12,1])
  calls=0
  assert.equal(step(.12,1)[1],null)
  assert.equal(s.wheels[1].load,0)
  assert.equal(calls,3)
  const skid=createSkid()
  const edges=[...Array(3).fill(1.2),...Array(3).fill(1.21),...Array(12).fill(.99)]
    .flatMap((s,i)=>skid.step(s)?[(i+1)/120]:[])
  assert.deepEqual(edges,[.05,.15])
})
test('distant traffic refreshes on adjacent patches without waiting twelve ticks',()=>{
  const tyres=createTyres({at:({x})=>combine('asphalt',{...dry,ice:+(x<0)}),close:()=>false,report:assert.fail})
  const vehicle={},wheel={index:0,point:new Vector3(.01,0,0),part:'road',load:3000}
  const off=tyres.patch({key:w=>key(w.point.x,0),target:(w,feel)=>feel.tyre})
  assert.equal(tyres.treads(vehicle,[wheel])[0].grip,1)
  wheel.point.x=-.01
  close(tyres.treads(vehicle,[wheel])[0].grip,1-4/120)
  assert.equal(tyres.rolling(vehicle)[0].tyre,.12)
  off();off();tyres.stop()
})
test('response owner guards, refusal, exception, invalid wheel target and removal',()=>{
  const q=responses()
  for(const [domain,owner] of [['resident','weather-reactions'],['player','ice-and-snow-footing'],['wheel','winter-driving-traction']]){
    assert.throws(()=>q.claimResponse('other',domain,()=>true))
    for(const [fn,expected] of [[()=>false,undefined],[()=>{throw Error()},undefined],
      [()=>({accepted:true,target:.15}),domain==='wheel'?.15:true]]){
      const off=q.claimResponse(owner,domain,fn)
      assert.throws(()=>q.claimResponse(owner,domain,fn))
      assert.equal(q.request(domain,{}),expected)
      off();off()
      assert.equal(q.request(domain,{}),undefined)
    }
  }
  q.claimResponse('winter-driving-traction','wheel',()=>({accepted:true,target:NaN}))
  assert.equal(q.request('wheel',{}),undefined)
})
test('sparse records span 73 distinct pages and separate stacked levels without allocating per receiver',()=>{
  const s=empty(0),stage=new SurfaceStage(),map=field(stage)
  for(let i=-36;i<=36;i++)apply(s,{x:16*i+.125,z:.125,I:.25},site)
  apply(s,{level:'deck-2',x:.125,z:.125,I:.25},site)
  map.publish(s)
  assert.equal(stage.uniforms.swCount.value,74)
  assert.equal(map.bytes(),4194304)
  const data=stage.uniforms.swLocal.value.image.data
  for(let i=0;i<74;i++){
    const base=4*1023*1024+8*i
    assert.equal(data[base]*256+data[base+1]-32768,i-36-Number(i>36))
    assert.equal(data[4*((Math.floor(i/15)*66+1)*1024+i%15*66+1)+1],255)
  }
  const edge=Object.values(s.cells).find(c=>c.x===-36*16+.125)
  edge.pool='puddle'
  edge.crack={x:edge.x,z:edge.z,yaw:Math.PI}
  map.publish(s)
  const image=stage.uniforms.swLocal.value.image
  assert.equal(image.height,2048)
  assert.equal(map.bytes(),2*data.length)
  assert.deepEqual(image.data.subarray(0,data.length),data)
  const strike=data.length+4*(1024+1)
  assert.deepEqual([...image.data.subarray(strike,strike+4)],[128,128,128,255])
  delete edge.crack
  map.publish(s)
  assert.equal(image.data.subarray(data.length).some(Boolean),false)
  assert.deepEqual(image.data.subarray(0,data.length),data)
  map.stop();assert.equal(map.bytes(),0)
})

test('a grid centre in the plank gap retains the supported fraction at the deck seam',async()=>{
  const {plank}=await import('./planks.ts')
  const {deckAt}=await import('../ground-surfaces/decks.ts')
  assert.equal(deckAt(960.125,473.875,1),null)
  for(const x of [959.875,960.125])for(const z of [473.875,474.125]){
    const p=plank(x,z,'deck-2')
    assert.ok(p.area>0&&p.area<.0625)
    assert.equal(deckAt(p.x,p.z,1).level,'deck-2')
    assert.equal(key(p.x,p.z),key(x,z))
  }
})

test('an already supplied wheel reaches the skid observer without a second grip request',()=>{
  const tyres=createTyres({at:()=>combine('asphalt',dry),report:assert.fail})
  const vehicle={},w={index:0,point:new Vector3(),normal:new Vector3(0,1,0),slip:new Vector3(),load:3000,part:'road'}
  let reads=0
  tyres.patch({key:w=>String(w.point.x),target:()=>{reads++;return .12}})
  tyres.rolled(vehicle,[w])
  assert.equal(reads,0)
  tyres.settle();w.point.x=1
  tyres.treads(vehicle,[w])
  tyres.rolled(vehicle,[w])
  assert.equal(reads,1)
  tyres.stop()
})
