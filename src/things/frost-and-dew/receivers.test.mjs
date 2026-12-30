import test from 'node:test'
import assert from 'node:assert/strict'
import {derive} from '../temperature-and-comfort/air.ts'
import {film} from '../temperature-and-comfort/film.ts'
import {accepts,commit,evaluate,minute} from './history.ts'
import {area,bind,clear,clip,current,journal,move} from './panes.ts'
import {paneSample,rail,raised} from './receivers.ts'
import {couttsWorld} from '../../coutts-plan.ts'
import {railings} from '../../coutts-steps.ts'
import {byAlias,idOf} from '../vehicle-framework/parking.ts'

const key=idOf(byAlias.get('257.45/-246.19/1'))
const thermal={derive,film},rise=Date.parse('2026-10-06T11:26Z'),start=rise-60*minute
const input={celsius:-2,wind:[0,0],humidityPct:100,cloud:0,solid:false,precipitation:'none',rateMmH:0}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b)
function setup(){
  const m={month:10,rise,instant:start,inferred:false,rows:[],parts:journal()}
  commit(m,start,input)
  bind(m.parts,key,1,{at:start,x:257.45,y:7.453,z:-246.19,yaw:.490377,E:1,light:1})
  commit(m,rise,input)
  return m
}
const request={owner:'car-washes',key,instant:rise+15*minute,partRevision:1,serial:1,
  polygon:[[-.1,-.06],[.1,-.06],[.1,.06],[-.1,.06],[-.1,-.06]]}

test('Coutts tops, side exclusion, tilted roofs, snow and glaze',()=>{
  const m=setup()
  const read=(u,l)=>raised(m,1,thermal,()=>l,u).frost
  for(const [i,v] of railings.entries())assert.equal(rail(...couttsWorld(-2,v)),i)
  assert.equal(rail(...couttsWorld(-2,24.725)),-1)
  for(const [u,weight] of [[-1,0],[0,0],[.2,0],[.5,.5],[.8,1],[1,1]])close(read(u,0),weight)
  const visible=(snow,ice)=>.45*read(1,1)*(1-ice)*(1-snow/.05)
  close(visible(0,0),.45);close(visible(.025,0),.225);close(visible(.05,0),0);close(visible(0,1),0)
  commit(m,rise+19*minute,input)
  close(read(1,1),213/270);close(read(1,0),251/270);close(read(.5,1),.5-57/270)
  commit(m,rise+90*minute,input)
  close(read(1,1),0);close(read(1,0),2/3)
})

test('clearance is a union on one pane, across movement, save, seek, detach and replacement',()=>{
  const m=setup(),j=m.parts,p=current(j,key)
  const read=(m,x)=>paneSample(m,current(m.parts,key),thermal,()=>1,[x,0]).frost
  close(read(m,0),1)
  commit(m,request.instant,input)
  const a=clear(j,request,m.instant),b=clear(j,request,m.instant)
  assert.equal(a.receipt,b.receipt);assert.equal(b.changed,false)
  close(area(clip(a.receipt.polygon)),.024)
  close(read(m,0),0);close(read(m,.101),5/6)
  const parked=structuredClone(m)
  move(p,{...p.poses[0],at:m.instant,x:267.45,light:0})
  commit(m,rise+30*minute,input);commit(parked,m.instant,input)
  close(read(parked,.101),2/3);close(read(m,.101),7/9)
  const restored=JSON.parse(JSON.stringify(m))
  assert.ok(accepts(restored));close(read(restored,0),0);close(read(restored,.101),7/9)
  commit(restored,rise+10*minute,input)
  close(read(restored,0),8/9)
  commit(m,m.instant+1000,input);p.removed=m.instant
  assert.equal(current(j,key),undefined)
  commit(m,m.instant+1000,input);bind(j,key,2,{...p.poses[0],at:m.instant})
  commit(m,m.instant+1000,input)
  assert.throws(()=>clear(j,{...request,instant:m.instant,serial:2},m.instant))
  close(read(m,.101),0);assert.ok(accepts(m))
})

test('malformed and conflicting cuts are atomic, later union and clipping work',()=>{
  const m=setup(),j=m.parts
  commit(m,request.instant,input)
  for(const polygon of [[],[[0,0],[1,1],[0,1],[1,0],[0,0]],[[1,1],[2,2],[3,1],[1,1]]]){
    assert.throws(()=>clear(j,{...request,polygon},m.instant))
    assert.equal(j.cuts.length,0)
  }
  clear(j,request,m.instant)
  assert.throws(()=>clear(j,{...request,polygon:request.polygon.slice().reverse()},m.instant))
  const polygon=[[-2,-1],[.25,-1],[.25,1],[-2,1],[-2,-1]]
  clear(j,{...request,serial:2,polygon},m.instant)
  close(area(clip(polygon)),.475)
  for(const x of [0,.15,-.65])close(paneSample(m,j.panes[0],thermal,()=>1,[x,0]).frost,0)
  j.cuts[0].owner='untrusted'
  assert.equal(accepts(m),false)
})

test('past shelter masks stay in world coordinates when a field moves',()=>{
  const m=setup()
  m.rows[0].input={...input,origin:[32,24],cover:'00'+'ff'.repeat(255)}
  for(const [origin,cell,amount] of [[[32,24],0,0],[[24,24],4,0],[[48,24],0,1]])
    close(evaluate(m,1,thermal,()=>1,cell,1,true,origin).frost,amount)
})

test('an attached car can lose and replace its pane without activating a dormant unit',async()=>{
  const {mobility}=await import('./mobility.ts')
  const m=setup()
  delete m.parts
  let active=false,event,reads=0,part={revision:0,broken:false}
  const vehicles={
    subscribe(fn){event=fn;return ()=>{}},
    inventory:()=>new Map(),near:()=>[key],unit:()=>({model:'utility',x:257.45,y:7.45,z:-246.19,yaw:.49}),
    definition:()=>({parts:[{key:'windscreen'}]}),
    read:()=>({condition:active?{}:undefined}),
    part(){reads++;return part}
  }
  const ctx={player:{x:256,z:-245},get:()=>vehicles,onCleanup(){}}
  const fleet=mobility(ctx,{sample:()=>({E:1})},()=>{})
  assert.ok(fleet.sync(m));assert.equal(reads,0)
  assert.equal(fleet.sync(m),false)
  active=true;part={revision:1,broken:true};event(key)
  assert.ok(fleet.sync(m));assert.equal(current(m.parts,key),undefined)
  commit(m,m.instant+1000,input)
  part={revision:2,broken:false};event(key)
  assert.ok(fleet.sync(m))
  close(paneSample(m,current(m.parts,key),thermal,()=>1).frost,0)
  assert.equal(reads,2);assert.ok(accepts(m))
})

test('the pane texture keys a cleared chart by current origin and removes stale chains',async()=>{
  const {charts}=await import('./glass.ts')
  const page=charts(),data=page.uniforms.morningCharts.value.image.data
  const entry={x:0,y:2,z:0,amount:5/6,roof:.75,mid:1.39,cuts:[request.polygon]}
  page.update([entry,{...entry,x:2048,cuts:[]}])
  const second=data[0],first=data[4*second+3]
  assert.equal(data[4*second],2048);assert.equal(data[4*first],0)
  assert.equal(data[4*first+7]-first,6)
  page.update([{...entry,x:10}])
  assert.equal(data[0],0)
  assert.equal(data[data[4*620]*4],10)
  page.update([]);assert.equal(page.uniforms.morningCount.value,0)
  page.stop()
})
