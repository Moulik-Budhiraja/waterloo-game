import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,Matrix4,BoxGeometry,MeshBasicMaterial} from 'three'
import {FoodItems,legacy,recipes} from './index.ts'
import {branch} from './branch.ts'
import {candidates,census,equivalent} from './coverage.ts'
import {instances,detail,displays} from './batch.ts'
import {bindings} from '../../../tools/things/food-and-drink-items/coverage.mjs'
import {Batch} from '../../mesh.ts'
import {illustrations,display,snackFacing,table,supports} from './placements.ts'

test('7. only a current, exposed front can move, title passes once at the bank receipt',t=>{
 const b=branch()
 t.after(b.dispose)
 const before=b.read()
 assert.equal(before.grams,7420)
 assert(!b.pick())
 b.glass(true)
 for(const distance of [-1,NaN,Infinity,1.201])assert(!b.pick('player',distance))
 assert.deepEqual(b.read(),before)
 assert(b.pick('player',1.2))
 assert(!b.pick('rival'))
 const v=b.read()
 assert.deepEqual([v.id,v.owner,v.holder,v.grams,v.back,v.bank],[before.id,before.owner,'player',6890,7,4500])
 assert.equal(b.scan(69),0)
 assert.equal(b.scan(70),1)
 assert.equal(b.scan(71),1)
 assert.equal(b.pay(189),'interrupted')
 assert.equal(b.pay(190,false,false),'interrupted')
 assert.equal(b.pay(190,true),'unauthorized')
 assert.deepEqual(b.read(),{...v,lines:1})
 assert.equal(b.pay(190),'committed')
 assert.equal(b.pay(190),'stale')
 assert.equal(b.replay(),'duplicate')
 assert.deepEqual(b.read(),{...v,owner:'player',lines:1,history:2,bank:4300,merchant:200})
})
test('7. recall, lost stock acknowledgement and absent restricted provider veto settlement',()=>{
 for(const mode of ['restrict','recall','ack']){
  const b=branch()
  try{
   b.glass(true)
   const value=mode!=='ack'
   b[mode](value);assert(!b.pick())
   b[mode](!value);assert(b.pick())
   assert.equal(b.scan(70),1)
   b[mode](value);assert.equal(b.pay(190),'stale')
   const {bank,merchant,holder,owner}=b.read()
   assert.deepEqual([bank,merchant,holder,owner],[4500,0,'player','fixture-merchant'])
  }finally{b.dispose()}
 }
})
test('8. a claimed counter stays exclusive until its own provider releases',()=>{
 const service=new FoodItems(()=>{})
 const p={id:555850424,level:1,product:'drink',xyz:[560.698,10.056,-322.282]}
 const release=service.counters.adopt([p])
 assert(service.counters.bound({...p,label:'autre'}))
 assert(!service.counters.bound({...p,level:2}))
 assert.throws(()=>service.counters.adopt([p]))
 release()
 const next=service.counters.adopt([p])
 release();assert(service.counters.bound(p));next()
 assert(!service.counters.bound(p))
 const stale=service.importOffers('shop',[p])
 const current=service.importOffers('shop',[{...p,xyz:[110,0,500]}])
 stale()
 assert.equal(service.audit('Waterloo').offers[0].key,'bottle-1')
 assert.equal(service.audit('Kitchener').economy.length,19)
 current();assert.equal(service.audit().offers.length,0)
 assert.equal(legacy('drink',p).key,'short-1')
})
test('8. providers exercise preview, cancellation, observation, durable terms and removal',()=>{
 const cases=bindings()
 assert.equal(cases.length,11)
 assert.equal(cases.filter(c=>!c.id).length,1)
})
test('8. no guessed sale from a candidate, comparable price or translated display',()=>{
 const rows=census([])
 assert.equal(rows.stock.length,110)
 assert.equal(rows.economy.length,22)
 assert.deepEqual(rows,census([],undefined,[...candidates].reverse()))
 assert(rows.stock.every(v=>!v.trade))
 assert(rows.economy.every(v=>!v.trade))
 assert.equal(rows.stock.find(v=>v.id==='stock/8/3').key,null)
 assert.equal(rows.economy.find(v=>v.seller==='uw'&&v.product==='tea').minimum,6)
 assert.equal(rows.economy.find(v=>v.seller==='cafe-o'&&v.product==='tea').cents,225)
 const variants=recipes.filter(r=>r.form==='foil').map(r=>r.key)
 const picks=new Set()
 for(let i=0;i<64;i++){
  const key=equivalent('warehouse','lot',String(i),variants)
  assert.equal(key,equivalent('warehouse','lot',String(i),variants.slice().reverse()))
  picks.add(key)
 }
 assert.equal(picks.size,4)
 assert.throws(()=>equivalent('warehouse','lot','1',variants.slice(1)))
 assert.throws(()=>equivalent('warehouse','lot','1',['tall-1','tall-2','tall-3','tall-4']))
})
test('9. screen extent never elects an uncertified candidate',()=>{
 for(const [pixels,eligible] of [[12,2],[13,1],[64,1],[65,0]]){
  assert.deepEqual(detail(pixels),{eligible,level:0})
  assert.deepEqual(detail(pixels,[1,2]),{eligible,level:eligible})
 }
 assert.equal(detail(12,[1]).level,1)
 assert.throws(()=>detail(NaN))
})
test('9. nested frames align each model and support, fit refusal keeps the original illustration',()=>{
 const m=new Batch(),room={m}
 m.frame(1,2,3,Math.PI/2,()=>{
  const start=m.indices.length
  m.box(0,0,0,.1,.1,.1,0x123456)
  display(room,start,'table','plate-1',1,0,0)
  table(room,1,0,0,0,.27,.27)
  const next=m.indices.length
  m.face(0,0,0,1,.3,0xabcdef)
  snackFacing(room,next,0,0,0,.7,.24,2)
  assert.equal(illustrations.get(room).length,1)
  snackFacing(room,next,0,0,0,1,.24,2)
 })
 const [dish,...shelf]=illustrations.get(room)
 assert.deepEqual(dish.at,[1,2,2])
 assert.deepEqual(dish.at,supports.get(room)[0].at)
 assert.equal(shelf.length,6)
 assert.equal(shelf.reduce((n,v)=>n+v.end-v.start,0),6)
})
test('9. instancing shares active geometry and frees instance buffers once',()=>{
 const model=new Group(),g=new BoxGeometry(),m=new MeshBasicMaterial()
 const part=new Mesh(g,m)
 model.add(part)
 const b=instances(model,[new Matrix4(),new Matrix4().makeTranslation(2,0,1)])
 const [mesh]=b.group.children
 assert.equal(mesh.count,2)
 assert.equal(mesh.geometry,g);assert.equal(mesh.material,m)
 let releases=0
 mesh.addEventListener('dispose',()=>releases++)
 b.release();b.release()
 assert.equal(releases,1)
 g.dispose();m.dispose()
})

test('9. frozen room readiness falls back on a failed fetch and unload cancels the retry',async t=>{
 const prior=globalThis.fetch
 const rooms={rendered:new Set(),live:new Map()},cleanup=[]
 const original=Promise.resolve(),body={}
 const r={l:{b:{id:9}},level:1,ready:original,body,cleanup:[],group:new Group()}
 illustrations.set(r,[{key:'bottle-1',kind:'shelf',at:[0,0,0],yaw:0,start:0,end:3}])
 let requests=0
 globalThis.fetch=async()=>{requests++;return new Response('',{status:404})}
 t.after(()=>{globalThis.fetch=prior;for(const release of cleanup)release()})
 const batches=displays({rooms,onCleanup:f=>cleanup.push(f)},{})
 rooms.live.set(9,r)
 for(const onRender of rooms.rendered)onRender(r)
 assert.notEqual(r.ready,original)
 await r.ready
 assert.equal(requests,1)
 assert.equal(r.body,body)
 assert.equal(r.group.children.length,0)
 rooms.live.clear()
 for(const free of r.cleanup.splice(0))free()
 batches.update(20)
 assert.deepEqual(await batches.wait(),[])
 assert.equal(requests,1)
 for(const release of cleanup)release()
 assert.equal(rooms.rendered.size,0)
})
