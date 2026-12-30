import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Response} from '../src/response.ts'
const sender={id:1,x:45,z:43,place:'Arts'},customer={id:3,x:247,z:-244,place:'Plaza'}
const scene={index:12,pose:{x:57.38,z:-432.03},officer:{x:56,z:-432},trail:[],bag:true}
test('reserve packed goods, guard work and restore one responder and the queued case',()=>{
 let value
 const storage={getItem:()=>value,setItem:(_,s)=>value=s}
 const city=new CityState(storage)
 city.purchase('meal',true)
 city.data.item.left--
 city.order(customer,sender)
 const w=new Response({},undefined,city),[a,b]=w.cases
 w.change(a,'queued')
 w.transfer(b,w.player)
 w.active=b
 Object.assign(w.player,scene.pose)
 Object.assign(w.officer,scene.officer)
 w.change(b,'custody')
 city.custody.advance(4)
 const next=new CityState(storage)
 const station=new Response({},undefined,next)
 station.restore()
 assert.equal(station.active.holder,station.officer)
 assert.equal(station.cases[0].state,'queued')
 assert.equal(station.offer(scene.pose),undefined)
 assert.equal(next.data.custody.remaining,16)
 assert.ok(!next.handoff(sender.id))
 assert.ok(!next.order(customer))
 assert.ok(!next.purchase('tea'))
 next.custody.call()
 next.custody.advance(16)
 assert.deepEqual(next.data.item,city.data.item)
 assert.ok(next.handoff(sender.id))
 assert.ok(next.handoff(customer.id))
 assert.ok(!next.handoff(customer.id))
 assert.equal(next.data.cash,53)
})
test('one failed check, timeout and refusal never debit the fee',()=>{
 for(const trust of [-1,0]){
   const s=new CityState(),c=s.custody
   s.order(customer,sender)
   c.start(scene)
   for(const dt of [0,NaN,-1,Infinity])c.advance(dt)
   c.attempt();c.attempt()
   assert.equal(c.receipt.remaining,25)
   if(trust<0){
     s.remember(customer.id).trust=trust
     c.call()
     assert.equal(c.receipt.reply,'refused')
   }
   c.advance(12);c.call()
   assert.equal(c.receipt.reply,'lost')
   c.advance(30)
   assert.equal(s.data.work,undefined)
   assert.equal(s.data.cash,45)
 }
})
test('only a collected message grants a single escape and check-in restores work access',()=>{
 const s=new CityState(),c=s.custody
 s.order(customer,sender);s.handoff(sender.id)
 c.start(scene);c.call();c.attempt()
 assert.ok(c.receipt.escaped)
 assert.equal(c.message.stamp,false)
 assert.ok(!s.handoff(customer.id))
 c.advance(120)
 assert.ok(c.receipt)
 c.release();c.release()
 assert.equal(s.data.cash,45)
 assert.ok(s.order(customer,sender))
 assert.equal(s.data.work.collected,false)
})
test('no job, unrelated order and replacement for same customer survive review',()=>{
 const s=new CityState(),c=s.custody
 s.data.cash=0
 c.start(scene);assert.ok(!s.order(customer));c.advance(20)
 s.order(customer);c.start(scene);c.advance(20)
 assert.equal(s.data.work.kind,'lunch')
 delete s.data.work
 s.order(customer,sender);c.start(scene)
 s.data.work.serial++
 c.advance(20)
 assert.ok(s.data.work)
 assert.equal(s.data.cash,0)
})
test('reload between release and physical return keeps a single bag with the responder',()=>{
 let value
 const store={getItem:()=>value,setItem:(_,s)=>value=s}
 const s=new CityState(store)
 s.custody.start(scene);s.custody.advance(20)
 const restored=new CityState(store)
 const w=new Response({},undefined,restored)
 w.restore()
 assert.equal(w.cases[1].holder,w.officer)
 assert.equal(w.cases[1].state,'closed')
 assert.ok(w.returning>=0)
 assert.equal(restored.custody.held,false)
 assert.equal(w.cases[1].owner.inventory.size,0)
})
test('corrupt receipt frees reserved property without awarding money',()=>{
 const s=new CityState()
 s.purchase('tea')
 const restored=new CityState({getItem:()=>JSON.stringify({...s.data,custody:{index:98}})})
 assert.deepEqual(restored.data,s.data)
})

for(const stage of ['asked','returned','paid','helped']){
 test('queued owner after custody reload: '+stage,()=>{
  let value
  const storage={getItem:()=>value,setItem:(_,s)=>value=s}
  const phys={plan:{floor:()=>0},blocked:()=>false}
  const city=new CityState(storage),w=new Response(phys,undefined,city)
  const [west,bay]=w.cases
  const p={...bay.place,y:0,speed:0,elapsed:1}
  const act=expected=>assert.equal(w.act(p),expected)
  act('push');act('take')
  Object.assign(p,west.place)
  act('push');act('take');act('ask')
  if(stage!=='asked'){
   act('offer')
   w.tick(.04,p,{},{})
   if(stage!=='returned')act('pay')
   if(stage==='helped')act('help')
  }
  Object.assign(p,bay.place)
  w.active=bay
  w.change(bay,'custody')
  const next=new CityState(storage),station=new Response(phys,undefined,next)
  station.restore()
  city.custody.release();next.custody.release()
  Object.assign(p,west.place)
  const snapshot=r=>({
   owners:r.cases.map(c=>[c.owner.cash,c.owner.trust,c.asked,c.paid,c.returned,c.helped,c.holder.id]),
   cash:r.player.cash,action:r.offer(p)?.label
  })
  assert.deepEqual(snapshot(station),snapshot(w))
  if(stage==='returned'){
   // The responder is still carrying the bay bag when the west owner gets paid.
   const pending=next.data.pendingReturn,other=pending.other
   assert.equal(other.index,west.index)
   delete other.paid // Older receipts can omit an unpaid flag.
   const before=snapshot(station),receipt=structuredClone(pending),history=[...next.data.history],stored=value
   const record=next.record
   next.record=()=>false
   assert.equal(station.act(p),undefined)
   next.record=record
   assert.deepEqual(snapshot(station),before)
   assert.deepEqual(next.data.pendingReturn,receipt)
   assert.deepEqual(next.data.history,history)
   assert.equal(value,stored)

   assert.equal(station.act(p),'pay')
   assert.equal(station.cases[0].owner.cash,before.owners[0][0]+500)
   assert.equal(station.player.cash,before.cash-500)
   assert.equal(pending.other.paid,true)
   assert.equal(pending.other.balance,station.cases[0].owner.cash)
   const restored=new CityState(storage),reloaded=new Response(phys,undefined,restored)
   reloaded.restore()
   assert.deepEqual(snapshot(reloaded),snapshot(station))
   assert.notEqual(reloaded.act(p),'pay')
   assert.equal(reloaded.cases[0].owner.cash,before.owners[0][0]+500)
   assert.equal(reloaded.player.cash,before.cash-500)
   assert.equal(restored.data.history.filter(x=>x.startsWith('Bag strap repair')).length,1)
  }
  if(stage==='paid'){
   assert.equal(station.offer(p).label,'Check for injuries')
   for(let i=0;i<4;i++)station.act(p)
   assert.equal(next.data.cash,40)
   assert.equal(next.data.history.filter(x=>x.startsWith('Bag strap repair')).length,1)
  }
 })
}

test('custody and pending return preserve queued accounts without refreshing witness memory',()=>{
 let value
 const storage={getItem:()=>value,setItem:(_,s)=>value=s}
 const phys={plan:{floor:()=>0},blocked:()=>false}
 const city=new CityState(storage),w=new Response(phys,undefined,city)
 const [west,bay]=w.cases
 const p={...bay.place,y:0,speed:0,elapsed:1}
 assert.equal(w.act(p),'push')
 assert.equal(w.act(p),'take')
 Object.assign(p,west.place)
 for(const action of ['push','take','ask','offer'])assert.equal(w.act(p),action)
 w.tick(.04,p,{},{})
 assert.equal(w.act(p),'pay')
 p.elapsed=5
 w.tick(.04,p,{},{})
 assert.ok(w.recall(west,w.witnesses[1],'runner'))
 w.active=bay
 w.now=63
 w.change(bay,'custody')
 p.elapsed=66
 w.tick(.04,p,{},{})
 city.save()
 const accounts=r=>r.cases[0].reports.map(({time,...note})=>({...note,age:r.now-time}))
 for(const held of [true,false]){
  const next=new CityState(storage),r=new Response(phys,undefined,next)
  r.restore()
  assert.equal(next.custody.held,held)
  assert.deepEqual(accounts(r),accounts(w))
  assert.equal(r.recall(r.cases[0],r.witnesses[1],'runner'),undefined)
  assert.ok(r.recall(r.cases[0],r.witnesses[0],'contact'))
  if(held)next.custody.release()
  r.change(r.cases[1],'closed')
  assert.equal(r.status(p),'Two accounts · One call')
 }
})

test('a single account stays single and old receipts still load',()=>{
 const city=new CityState(),w=new Response({},undefined,city)
 const [west,bay]=w.cases
 w.change(west,'queued')
 w.report(west,w.witnesses[0],'contact',west.place)
 w.now=15
 w.change(bay,'custody')
 for(const legacy of [false,true]){
  const data=structuredClone(city.data)
  if(legacy)delete data.custody.other.reports
  else data.custody.other.reports.push(null,{source:'B',what:'runner',where:west.place,age:-1})
  const next=new CityState({getItem:()=>JSON.stringify(data),setItem:()=>{}})
  const r=new Response({},undefined,next)
  r.restore()
  assert.equal(next.custody.held,true)
  next.custody.release()
  r.change(r.cases[1],'closed')
  assert.equal(r.cases[0].reports.length,legacy?0:1)
  assert.equal(r.status(west.place),'Witness calling')
 }
})
