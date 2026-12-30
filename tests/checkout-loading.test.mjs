import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import checkouts from '../src/things/checkout-counters-and-tills/thing.ts'
import {checkoutCase,mount,bindCounters} from '../src/things/checkout-counters-and-tills/view.ts'
import {paid} from '../src/things/checkout-counters-and-tills/city.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'

test('startup registers seven definitions, shops stream only their own models and inspection fills the kit',async t=>{
  const cleanup=[],controller=new AbortController(),requests=[],rooms={rendered:new Set()}
  const owner=furniture(controller.signal,{inventory:createInventory(),damage:new DamageModel()})
  const store={watch:()=>()=>{},snapshot:()=>({status:'empty'})}
  globalThis.window={}
  globalThis.document={createElement:()=>({getContext:()=>({scale(){},fillRect(){}})})}
  t.after(()=>{
    controller.abort()
    for(const fn of cleanup.reverse())fn()
    owner.clear()
    delete globalThis.document
    delete globalThis.window
  })
  const {service,update}=checkouts.setup({signal:controller.signal,onCleanup:fn=>cleanup.push(fn),
    get:key=>key==='furniture-asset-contract'?owner:key==='save-state'?store:undefined})
  const held=Promise.withResolvers()
  let fail=true,offline=false
  function read(url){
    const bytes=readFileSync('public'+url)
    requests.push({url,bytes:bytes.length})
    return bytes
  }
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(url){
    return this.parseAsync(Uint8Array.from(read(url)).buffer,'')
  })
  t.mock.method(globalThis,'fetch',async url=>{
    const bytes=read(url)
    if(offline&&url.endsWith('/long/used-l0.glb'))return new Response(null,{status:503})
    if(url.endsWith('/short/used-l0.glb')){
      if(fail){fail=false;return new Response(null,{status:503})}
      await held.promise
    }
    return new Response(bytes)
  })
  await checkoutCase.start(rooms)
  assert.equal(service.catalogue().length,7)
  assert.equal(requests.length,7)
  assert.ok(requests.every(({url})=>url.endsWith('/manifest.json')))
  t.diagnostic('Startup checkout bytes: '+requests.reduce((sum,r)=>sum+r.bytes,0))
  function open(models){
    const point={x:.017,z:.533,product:'snack'}
    const room={group:new Group(),level:1,l:{b:{id:555850424}},ready:Promise.resolve(),cleanup:[],
      items:{entries:new Map([['register',[new Matrix4()]]])},activity:{points:{cells:new Map([[0,[point]]])}},
      toRoom:p=>p,world:(x,z)=>[x,z],yaw:0,y:0,barriers:{grid:{at(){}}}}
    for(const [i,model] of models.entries())assert.ok(mount(room,i+1,i*3,0,0,model))
    if(models[0]==='short')bindCounters(room)
    for(const attach of rooms.rendered)attach(room)
    return {room,point,close:()=>room.cleanup.splice(0).forEach(fn=>fn())}
  }
  const old=open(['short']),previous=old.room.group.children[0]
  old.close()
  const shop=open(['short','short'])
  assert.ok(parts.get(shop.point).guard())
  paid(shop.point,3.25)
  assert.equal(checkoutCase.displayed(),1)
  const count=name=>requests.filter(r=>r.url.endsWith(name)).length
  held.resolve()
  await shop.room.ready
  assert.equal(count('/short/used-l0.glb'),2)
  assert.equal(count('accessories.glb'),1)
  assert.equal(count('/long/used-l0.glb'),0)
  assert.equal(previous.children.length,0)
  for(const lane of shop.room.group.children)assert.ok(lane.getObjectByName('dock'))
  assert.equal(checkoutCase.displayed(),1)
  update({dt:3.1})
  assert.equal(checkoutCase.displayed(),0)
  paid(shop.point,4)
  assert.equal(checkoutCase.displayed(),1)
  shop.close()
  assert.equal(checkoutCase.displayed(),0)
  assert.equal(parts.has(shop.point),false)
  const warnings=t.mock.method(console,'warn',()=>{})
  offline=true
  const unavailable=open(['long'])
  await unavailable.room.ready
  assert.equal(count('/long/used-l0.glb'),2)
  assert.equal(warnings.mock.callCount(),1)
  assert.equal(unavailable.room.group.children[0].children.length,1)
  unavailable.close()
  offline=false
  const market=open(['long','conversion'])
  await market.room.ready
  for(const lane of market.room.group.children)assert.ok(lane.getObjectByName('dock'))
  assert.equal(count('/long/used-l0.glb'),3)
  assert.equal(count('/conversion/used-l0.glb'),1)
  assert.equal(count('/used-l0.glb'),6) // three live models plus three failed attempts
  assert.equal(await checkoutCase.prepare(),7)
  assert.equal(count('/used-l0.glb'),10)
  assert.equal(count('accessories.glb'),1)
  checkoutCase.show(market.room,1,checkoutCase.equipment('rack'))
  market.close()
  assert.equal(await checkoutCase.prepare(true),7)
})
