import test from 'node:test'
import assert from 'node:assert/strict'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {plumbing} from '../../../src/things/plumbing-fixtures/index.ts'
import {trial} from '../../../src/things/plumbing-fixtures/trials.ts'
import {stock} from '../../../src/things/plumbing-fixtures/stock.ts'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const controller=new AbortController(),signal=controller.signal
const api=plumbing(furniture(signal),signal)
test('all installations and reversals',()=>{
 assert.equal(api.catalogue().length,30)
 for(const d of api.catalogue()){
  const key=d.asset.model
  assert.equal(d.data.roles.reduce((n,r)=>n+r.grams,0),stock[key].grams)
  for(const [file,info] of Object.entries(d.asset.files)){
   const data=readFileSync('public/assets/things/plumbing-fixtures/'+key+'/'+file)
   assert.equal(createHash('sha256').update(data).digest('hex'),info.sha256)
  }
  for(const angle of [0,Math.PI/2])trial(api,key,angle).audit()
 }
 assert.equal(api.stats().installed,0)
})
test('failed fit cannot publish or overwrite a corrected revision',()=>{
 const key='narrow-right',{pose,context}=trial(api,key)
 const input={key,pose,context:{...context,backing:false},placement:{key}}
 const t=api.prepare(input,signal)
 input.context.backing=true
 assert.equal(api.publish(t),false)
 api.release(t);api.release(t)
 assert.equal(api.stats().installed,0)
})
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
test('real owner bindings, read, release, cancellation and retry',()=>{
 const p=plumbing(furniture(signal,{inventory:createInventory(),damage:new DamageModel()}),signal)
 for(const key of Object.keys(stock)){
  const {context,pose}=trial(p,key)
  const placement={provider:'plumbing-fixtures/'+key,key,revision:1,owner:'venue',permitted:['player'],
   place:{city:'Waterloo',level:1,room:'test',anchor:context.room.support.id,support:context.room.support.id,xyz:pose.center,q:pose.rotation}}
  const input={key,context,pose,placement}
  const a=new AbortController(),cancel=p.prepare(input,a.signal)
  a.abort()
  assert.throws(()=>p.publish(cancel),{name:'AbortError'})
  const t=p.prepare(input,signal)
  assert.equal(p.publish(t),true,key)
  assert.equal(p.publish(t),false)
  assert.equal(p.read(key,'player').ok,true)
  p.release(t);p.release(t)
  assert.equal(p.read(key,'player'),undefined)
 }
})
import {kitchen,alcove} from '../../../src/things/plumbing-fixtures/host.ts'
test('both kitchen hands and alcove scribes',()=>{
 for(const side of [-1,1]){
  const fit=kitchen(side,[450,30,370])
  assert.equal(fit.valid,true)
  assert.deepEqual(fit.bearing,[15,15])
  assert.deepEqual(fit.margins,[60,90,110])
  assert.equal(fit.top,880);assert.equal(fit.load,1280)
  assert.equal(Math.sign(fit.lever),Math.sign(fit.passes[0].x))
  assert.equal(kitchen(side,[450,30,370],5).valid,false)
  assert.equal(kitchen(side,[450,29,370]).valid,false)
  const bay=alcove(side)
  assert.ok(Math.abs(bay.side-6.35)<1e-9&&Math.abs(bay.back-3.175)<1e-9)
 }
})
