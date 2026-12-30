import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogue,describe} from '../../../src/things/home-electronics/index.ts'
import devices from '../../../src/things/home-electronics/devices.ts'
import {loadLevel,readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {battery,route,preference,outputs,capacity} from '../../../src/things/home-electronics/links.ts'
const signal=new AbortController().signal
for(const model in devices)test(model+' bounds, costs and mass',async t=>{
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  const a=readAsset(JSON.parse(readFileSync('public/assets/things/home-electronics/'+model+'/manifest.json')))
  const def=describe(furniture(signal),a)
  assert.equal(def.data.roles.reduce((sum,r)=>sum+r.grams,0),catalogue[model].grams)
  for(let i=0;i<3;i++){
    const unit=await loadLevel(a,'graphite',i,signal)
    unit.release()
  }
})
test('battery, cables, planner and local fallback',()=>{
  for(let i=1;i<=5;i++)assert.equal(battery(i,1,true,false),Number(i===5))
  assert.equal(battery(0,3600001,false,true),capacity)
  assert.equal(battery(0,1800000,true,true),capacity/2)
  assert.equal(route([{id:'b',mm:2000,approved:true},{id:'a',mm:2000,approved:true},{id:'c',mm:25,approved:false}]),'a')
  assert.equal(route([{id:'a',mm:2001,approved:true}]),undefined)
  assert.equal(Array.from({length:100},(_,i)=>preference(i)).filter(Boolean).length,80)
  assert.equal(outputs('console',true,false,true).picture,1)
  assert.equal(outputs('bar',true,false,true).audio,'panel')
  assert.equal(outputs('notebook',true,true,false).picture,5)
})

import {leases,staging,chargePhone} from '../../../src/things/home-electronics/links.ts'
import {fixture as carrier} from '../../../src/things/phone-network-and-numbers/fixture.ts'
import {resolve,ref} from '../../../src/things/localized-text-system/index.ts'

test('a stale release cannot cancel another provider or dispose its replacement',()=>{
  let released=0
  const feeds=leases(),provider={frame:()=>3,audio:()=>3,release:()=>released++}
  assert.equal(feeds.registerFeed('a',2,provider),undefined)
  const first=feeds.registerFeed('a',1,provider)
  assert.equal(feeds.registerFeed('a',2,provider),undefined)
  feeds.drop('a')
  const second=feeds.registerFeed('a',2,provider)
  first();assert.equal(feeds.count(),1)
  feeds.dispose();second()
  assert.equal(released,2)
  const stage=staging()
  let active=0,expired=0
  const old=stage.begin(0)
  assert(stage.tick(44999));assert(!stage.tick(45000))
  assert(stage.finish(stage.begin(45010),()=>active++))
  assert(!stage.finish(old,()=>expired++))
  assert.deepEqual([active,expired],[0,1])
  stage.dispose();stage.dispose()
  assert.deepEqual([active,expired],[1,1])
})

test('carrier refuses a foreign endpoint and an occupied pack survives a pad offer',()=>{
  const test=carrier(),p=test.phone
  assert.equal(chargePhone(p,'desk','foreign'),undefined)
  assert(test.powerSource())
  assert.equal(chargePhone(p,'desk',p.status().id),undefined)
  assert.equal(p.status().source,'pack')
  test.powerSource(false)
  const release=chargePhone(p,'desk',p.status().id)
  test.advanceTo(test.clock.now().instant+1)
  assert.equal(p.status().source,'desk')
  release();release()
  assert.equal(p.status().source,'')
  p.stop()
})

test('button and lift captions in both Canadian locales',()=>{
  for(const [verb,en,fr] of [['lift','Pick up device','Ramasser l’appareil'],['on','Turn on device','Allumer l’appareil'],['off','Turn off device','Éteindre l’appareil']]){
    const text=ref('interaction.electronics.'+verb)
    assert.equal(resolve(text,'en-CA').text,en)
    assert.equal(resolve(text,'fr-CA').text,fr)
  }
})

import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {releasePanel} from '../../../src/things/home-electronics/drop.ts'
test('a backing release transfers once and settles the original ID above the cabinet',()=>{
  const inv=createInventory(),id=itemId('wall','a')
  inv.register('wall',1,{units:[{key:'a',owner:'H',place:{anchor:'mount',city:'Waterloo',room:'front',level:1,xyz:[4,1.2,.04],q:[0,0,0,1]},
    def:{kind:'home-electronics',size:[1230,705,80],mass:17200,hands:2,bins:{},fixed:true}}]})
  const h={id,model:'full'},terrain={height:()=>.7,blocked:()=>false}
  const flight=releasePanel(h,inv,720,terrain)
  assert(flight)
  assert.equal(releasePanel(h,inv,720,terrain),undefined)
  assert(!flight(.1).settled)
  assert(flight(.25).settled)
  assert(Math.abs(inv.get(id).place.xyz[1]-1.0525)<1e-6)
})
