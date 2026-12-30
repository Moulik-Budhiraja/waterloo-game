import test from 'node:test'
import assert from 'node:assert/strict'
import {bindCity} from '../inventory-and-ownership/city.ts'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {planLoosePickup} from '../held-props-and-grips/loose.ts'
import {FoodItems} from './index.ts'
import {Journal} from './journal.ts'
import {accepts,advance,condition,consume,create,edible,rate,recipe} from './state.ts'

const right={actor:'player',slot:'right'},pack={parent:itemId('city-property','pack'),slot:'main'}
function start(saved,omit=false,service){
 const data=saved?.data??{keys:[],taken:[],cash:45}
 let allowed=true,now=saved?.now??0
 const city={data,save(){return this.property.save(()=>allowed)}}
 const inventory=createInventory(saved?.graph),binding=bindCity(city,inventory,()=>780,n=>'resident/'+n)
 binding.handling.fit=()=>true
 const book=data.property,events=[]
 const j=new Journal({inventory,book,binding,save:()=>{city.save();return true},checkpoint(){},durable:()=>allowed,
  now:()=>now,minute:()=>780,publish:(u,d)=>{events.push([u.id,d?.key]);service?.publish(u,d)}},omit?undefined:saved?.food)
 const detach=j.attach('kitchen',{allows:()=>true})
 let serial=saved?.serial??1
 function q(verb,id,extra={}){
  return {producer:'kitchen',actor:'player',serial,verb,id,revision:inventory.get(id)?.revision??0,...extra}
 }
 function send(request,evidence={}){
  const token=j.preview(request)
  assert(token,'preview '+request.verb)
  const r=j.contact(token,{clear:true,...evidence})
  if(r.ok&&request.serial===serial)serial++
  return r
 }
 function issue(name,to=right){
  const id=j.next()
  assert(send(q('issue',id,{key:name,to,batch:'home'})).ok)
  return id
 }
 function order(type='drink',point,stolen=false,refill=false){
  const price=refill?0:type==='drink'?2:type==='meal'?11:13
  const item={type,left:type==='drink'?3:4,stolen,...(refill?{refill:true}:{})}
  const ok=j.order(item,price,()=>{
   data.item=item;if(!stolen)data.cash-=price;city.save();return true
  },true,point)
  return ok?book.food:undefined
 }
 function bite(){
  const id=book.food
  return j.bite(id,inventory.get(id).revision,'player',()=>{
   if(!--data.item.left){delete data.item;delete book.food}
   city.save();return true
  })
 }
 return {j,q,send,order,bite,issue,events,book,data,inventory,binding,detach,city,
  save:()=>structuredClone({food:j.save(),graph:inventory.save(),data,serial,now}),
  allow(value){allowed=value;if(allowed)city.save()},time(t){now=t}}
}
function droppedPack(count,a=start()){
 const {inventory,binding}=a,id=pack.parent,producer='loose-prop'
 if(count)inventory.register('supplies',1,{units:Array.from({length:count},(_,i)=>({
  key:String(i),owner:'player',place:pack,def:{kind:'notebook',mass:100,size:[150,100,10]}
 }))})
 binding.handling.fit=()=>!inventory.held('player').some(v=>v.grip)
 const drop={actor:'player',producer,serial:inventory.serial(producer),minute:780,expected:{},changes:[
  {id,kind:'drop',holder:'player',place:{anchor:key('loose',id),city:'Waterloo',room:'exterior',level:0,xyz:[4,.265,5],q:[0,0,0,1]}}
 ]}
 const plan=inventory.preview(drop)
 assert.equal(plan.status,'valid',plan.reason)
 assert.equal(inventory.commit({...drop,expected:plan.expected}).status,'committed')
 assert.equal(binding.storage(),false)
 return {...a,pickup:()=>planLoosePickup(inventory,id,inventory.get(id).revision,780)}
}
for(const [venue,x,z,recipeKey] of [[2100250005,425.371,-355.605,'plate-1'],[2100280102,531.913,-583.751,'plate-4']]){
 for(const count of [11,12])test(`${recipeKey} direct meal preserves its dirty plate on backpack pickup with ${12-count} free slots`,()=>{
  const a=droppedPack(count),{inventory,j,binding,pickup}=a
  const meal=a.order('meal',{id:venue,level:1,xyz:[x,0,z],product:'meal'})
  assert.ok(meal)
  assert.equal(a.data.cash,34)
  assert.equal(j.readUnit(meal).key,recipeKey)
  for(let n=0;n<4;n++){
   assert.deepEqual(pickup().changes.map(c=>c.id),[pack.parent])
   assert.ok(a.bite())
  }
  const dirty=inventory.get(meal)
  assert.equal(j.readUnit(meal).outcome,'dirty')
  assert.equal(dirty.grip,2)
  assert.equal(a.order(),undefined)
  const request=pickup()
  assert.equal(request.expected[pack.parent],inventory.get(pack.parent).revision)
  assert.equal(request.changes.length,count===11?2:1)
  if(count===11)assert.equal(request.expected[meal],dirty.revision)
  assert.deepEqual(inventory.get(meal),dirty)
  assert.equal(inventory.commit(request).status,'committed')
  assert.ok(binding.storage())
  const after=inventory.get(meal)
  assert.deepEqual(after.def,dirty.def)
  assert.equal(j.readUnit(meal).outcome,'dirty')
  assert.deepEqual(after.place,count===11?pack:right)
  assert.equal(after.grip,count===11?0:2)
  if(count===11){
   assert.ok(a.order())
   assert.equal(a.data.cash,32)
  }else{
   assert.equal(a.order(),undefined)
   assert.equal(j.deposit(meal,after.revision,'bin',12),false)
   assert.equal(a.data.cash,34)
  }
 })
}
for(const count of [11,12])test(`backpack pickup after a direct drink with ${12-count} slots free preserves the shell`,()=>{
 const a=droppedPack(count),{inventory,j,binding,pickup}=a,id=pack.parent
 const drink=a.order()
 assert.ok(drink)
 assert.deepEqual(pickup().changes.map(c=>c.id),[id]) // Never stow a live serving.
 assert(a.bite());assert(a.bite());assert(a.bite())
 const shell=j.readUnit(drink).successor,before=inventory.get(shell)
 assert.deepEqual(before.place,right)
 assert.equal(before.grip,1)
 assert.equal(a.order(),undefined)
 const request=pickup()
 assert.equal(request.expected[id],inventory.get(id).revision)
 assert.equal(request.changes.length,count===11?2:1)
 if(count===11)assert.equal(request.expected[shell],before.revision)
 assert.deepEqual(inventory.get(shell),before)
 assert.equal(inventory.commit(request).status,'committed')
 assert.ok(binding.storage())
 const after=inventory.get(shell)
 assert.equal(j.readUnit(shell).outcome,'shell')
 assert.deepEqual(after.def,before.def)
 assert.deepEqual(after.place,count===11?pack:right)
 assert.equal(after.grip,count===11?0:1)
 if(count===12){
  assert.equal(a.order(),undefined)
  assert.ok(j.deposit(shell,after.revision,'bin',12))
  assert.equal(inventory.get(shell).grip,0)
 }
 assert.ok(a.order())
 assert.equal(a.data.cash,41)
})
for(const count of [11,12])test(`final sip previews empty container space with ${12-count} pack slots free`,()=>{
 const a=start()
 a.inventory.register('supplies',1,{units:Array.from({length:count},(_,i)=>({
  key:String(i),owner:'player',place:pack,def:{kind:'notebook',mass:100,size:[150,100,10]}
 }))})
 const id=a.order()
 for(const left of [3,2,1]){
  assert.equal(a.data.item.left,left)
  const {revision}=a.inventory.get(id),blocked=left===1&&count===12
  const before=a.save(),events=a.events.length
  assert.equal(a.j.needsContainerSpace(id,revision,780),blocked)
  assert.equal(a.j.needsContainerSpace(id,revision-1,780),false)
  assert.deepEqual(a.save(),before)
  assert.equal(a.events.length,events)
  assert.equal(a.bite(),!blocked)
  if(blocked)assert.deepEqual(a.save(),before)
 }
 assert.equal(a.j.save().doses.length,count===12?2:3)
})
test('3. one paid receipt, stow, restart without the cache, three unique doses and one linked shell',()=>{
 const a=start(),id=a.order()
 assert.equal(a.inventory.get(id).gross,530)
 assert.equal(a.inventory.selection('player'),id)
 assert.equal(a.order(),undefined)
 const stale=a.inventory.get(id).revision
 assert(a.bite())
 assert(!a.j.bite(id,stale,'player'))
 assert.equal(a.inventory.get(id).gross,363)
 assert(a.binding.equip(false))
 const b=start(a.save(),true)
 assert(!b.j.blocked)
 assert.equal(b.j.view('player',id).left,2)
 assert.equal(b.j.view('other',id),undefined)
 assert(b.binding.equip(true))
 assert(b.bite());assert(b.bite())
 assert(!b.book.food&&!b.inventory.get(id))
 const shell=b.j.readUnit(id).successor
 assert.equal(b.inventory.get(shell).gross,30)
 assert.equal(b.inventory.get(shell).holder,'player')
 assert.equal(b.inventory.get(shell).def.portions,undefined)
 assert.equal(b.book.receipts.filter(t=>t.sale).length,1)
 assert.equal(b.data.cash,43)
 const c=start(b.save())
 assert(!c.j.blocked)
 assert.deepEqual(c.events,[])
 assert.deepEqual(c.j.save().doses.map(d=>[d.index,d.denominator,d.grams]),[[1,3,167],[2,3,167],[3,3,166]])
 assert.equal(c.j.active().length,1)
})
test('4. Central can. Failed preview, cancelled lift, lost grip, retry and contradictory cache',()=>{
 const a=start(),id=a.order('drink',{id:555850424,level:1,xyz:[560.698,10.056,-322.282],product:'drink'})
 assert.equal(a.j.view('player',id).key,'short-1')
 assert.equal(a.inventory.get(id).gross,370)
 const rev=a.inventory.get(id).revision
 assert(a.binding.equip(false))
 assert(!a.j.bite(id,rev,'player'))
 assert.equal(a.data.item.left,3)
 assert(a.binding.equip(true))
 a.allow(false);assert(a.bite());a.allow(true)
 const saved=a.save()
 assert(accepts(saved.food))
 const b=start(saved)
 assert.equal(b.j.save().doses.length,1)
 assert.equal(b.inventory.get(id).gross,251)
 assert.equal(b.data.cash,43)
 saved.food.units[0].lines=1
 assert(start(saved).j.blocked)
 saved.food.units[0].net++
 assert(!accepts(saved.food))
})
test('5. remaining mixed box, sauce ceiling, gift pause and restart share one clock',()=>{
 const a=start(),id=a.order('half')
 for(let n=0;n<10;n++)assert(a.j.season(id))
 assert(!a.j.season(id))
 assert(a.bite());assert(!a.j.season(id));assert(a.bite())
 assert.equal(a.inventory.get(id).gross,350)
 assert(a.j.give(7,'resident/7',()=>{delete a.data.item;a.binding.save(()=>true);return true}))
 assert(!a.j.give(7,'resident/7',()=>true))
 a.j.eat(id,3,true)
 assert.equal(a.j.readUnit(id).left,1)
 a.j.eat(id,1,true);a.j.eat(id,8,false)
 const b=start(a.save())
 assert.equal(b.j.remaining(id),2)
 b.j.eat(id,1.999,true)
 assert.equal(b.j.readUnit(id).left,1)
 b.j.eat(id,.001,true)
 assert.equal(b.j.readUnit(id).left,0)
 assert.equal(b.j.dose(id,4).actor,'resident/7')
 assert.equal(b.inventory.get(b.j.readUnit(id).successor).owner,'resident/7')
 assert.equal(b.book.receipts.filter(t=>t.sale).length,1)
})
test('a finished partial gift leaves room for a courier retry after reload',()=>{
 const a=start(),recipient='resident/7',id=a.order('half')
 const deliver=b=>b.j.give(7,recipient,()=>{delete b.data.item;return b.city.save()})
 assert(a.bite());assert(a.bite());assert(deliver(a))
 const order=a.order('half')
 assert(order)
 let attempts=0
 const refuse=()=>{attempts++;return false}
 assert.equal(a.j.give(7,recipient,refuse),false)
 assert.equal(attempts,0,'an active meal still occupies the hand')
 a.j.eat(id,3,true);a.j.eat(id,3,true)
 const shell=a.j.readUnit(id).successor
 assert.equal(a.inventory.get(shell).owner,recipient)
 assert.equal(a.inventory.get(shell).place.slot,'right')
 const b=start(a.save()),before=b.save()
 assert.equal(b.inventory.get(shell).place.slot,'right')
 assert.equal(b.j.give(7,recipient,refuse),false)
 assert.equal(attempts,1)
 assert.deepEqual(b.save(),before,'refused payout preserves both the order and the prior container placement')
 assert(deliver(b))
 const c=start(b.save())
 assert.equal(c.inventory.get(order).holder,recipient)
 assert.equal(c.inventory.get(order).grip,1)
 assert.equal(c.j.readUnit(order).left,4)
 assert.equal(c.inventory.get(shell).owner,recipient)
 assert.deepEqual(c.inventory.get(shell).place,{actor:recipient,slot:'left'})
 assert.equal(c.j.readUnit(id).successor,shell)
 assert.equal(c.j.dose(id,4).actor,recipient)
 assert.equal(c.book.receipts.filter(t=>t.sale).length,2)
})
test('5. consent, level, clearance, range and strict wrist gap rechecked at contact',()=>{
 const a=start(),id=a.issue('takeout-3')
 for(let n=0;n<2;n++)assert(a.send(a.q('portion',id),{elapsed:1.49}).ok)
 const q=a.q('pass',id,{resident:7,recipient:'resident/7'})
 const contact={consent:true,level:true,distance:1,gap:.054,elapsed:1.55}
 for(const change of [{level:false},{consent:false},{distance:1.131},{gap:.055},{elapsed:1.549},{clear:false}]){
  assert(!a.send(q,{...contact,...change}).ok)
  assert.equal(a.inventory.get(id).holder,'player')
  assert.equal(a.inventory.get(id).gross,350)
 }
 assert(a.send(q,contact).ok)
 assert(a.send(q,contact).ok)
 assert.equal(a.inventory.get(id).holder,'resident/7')
 assert.equal(a.j.save().doses.length,2)
})
test('6. exact bands, cold to warm, replay, rollback, fading, supplier veto and expiry tie',()=>{
 assert.deepEqual([-18,-17.99,4,4.01,30,30.01].map(rate),[0,1,1,4,4,8])
 const a=start(),id=a.issue('roll-1')
 assert(a.j.expose(id,[{until:3600000,celsius:2}]))
 const b=start(a.save())
 assert(b.j.expose(id,[{until:8100000,celsius:21},{until:8100000,celsius:35},{until:0}]))
 assert.equal(condition(b.j.readUnit(id)),'fading')
 assert.equal(b.j.readUnit(id).age,21600000)
 b.time(9900000)
 assert.equal(condition(b.j.readUnit(id)),'spent')
 assert.equal(b.j.view('player',id).qualityAllowsSale,false)
 assert(!b.send(b.q('portion',id),{elapsed:2}).ok)
 const cup=create('cup',recipe('coffee-1'),0,'home',1)
 for(const [time,result] of [[1349999,'fresh'],[1350000,'fading'],[1799999,'fading'],[1800000,'spent']])
  assert.equal(condition(advance(cup,[{until:time}])),result)
 assert(!edible(advance(cup,[{until:0,recall:true}])))
 assert(!edible(advance({...cup,deadline:1},[{until:1,celsius:-18}])))
 const sealed=create('water',recipe('bottle-2'),0,'home',1)
 assert.equal(advance(sealed,[{until:1e9}]).age,0)
 assert.equal(consume(sealed,'player').dose.profile,'water')
})
test('6. blocked bin, exact wrapper and a single durable deposit',()=>{
 const a=start(),id=a.issue('wedge-1')
 for(let n=0;n<4;n++)assert(a.send(a.q('portion',id),{elapsed:1.481}).ok)
 const shell=a.j.readUnit(id).successor
 assert.deepEqual(a.inventory.get(shell).def.size,[65,30,45])
 const q=a.q('discard',shell,{to:{anchor:'bin',offsite:true}})
 const e={distance:.7,opening:[200,200,200],capacity:0}
 assert(!a.send(q,e).ok)
 assert.equal(a.inventory.get(shell).holder,'player')
 e.capacity=1
 assert(a.send(q,e).ok)
 const b=start(a.save())
 assert.equal(b.inventory.at('bin').length,1)
 assert(b.send(q,e).ok)
 assert.equal(b.inventory.at('bin').length,1)
})
test('6. kitchen debits raw ingredients and keeps the actual dirty dish. No extra use, debit or disposable plate',()=>{
 const a=start(),raw=a.issue('frozen-2',pack)
 const id=a.j.next()
 const q=a.q('cook',id,{key:'plate-2',to:right,batch:'breakfast',quality:'good',
  ingredients:[{id:raw,revision:a.inventory.get(raw).revision,portions:1}]})
 assert(a.send(q).ok)
 assert(a.send(q).ok)
 assert.equal(a.inventory.get(raw).def.portions,3)
 assert.equal(a.inventory.get(id).gross,900)
 for(let n=0;n<4;n++)assert(a.send(a.q('portion',id),{elapsed:1.49}).ok)
 assert(!a.send(a.q('portion',id),{elapsed:1.49}).ok)
 assert(!a.j.readUnit(id).successor)
 assert.equal(a.inventory.get(id).gross,420)
 assert.equal(a.j.readUnit(id).outcome,'dirty')
 assert.equal(a.j.dose(id,4).quality,'good')
 const refill=a.q('cook',id,{key:'plate-2',to:right,batch:'second',quality:'good',
  ingredients:[{id:raw,revision:a.inventory.get(raw).revision,portions:1}]})
 assert(!a.send(refill).ok)
 assert.equal(a.j.readUnit(id).outcome,'dirty')
 assert.equal(start(a.save()).inventory.get(raw).def.portions,3)
})
test('6. opening, impact and repeated incident yield one loss, one shell, no effect',()=>{
 const a=start(),id=a.issue('coffee-1')
 const to={city:'Waterloo',room:'exterior',level:0,xyz:[1,0,1],q:[0,0,0,1],anchor:'spill'}
 assert(!a.send(a.q('spill',id,{to}),{confirmed:true}).ok)
 assert(a.send(a.q('open',id)).ok)
 const q=a.q('spill',id,{to})
 assert(a.send(q,{confirmed:true}).ok)
 assert(a.send(q,{confirmed:true}).ok)
 const b=start(a.save())
 assert.equal(b.j.readUnit(id).loss,330)
 assert.equal(b.j.save().units.reduce((sum,u)=>sum+(u.loss??0),0),330)
 assert.equal(b.inventory.at('spill').length,1)
 assert.equal(b.j.save().doses.length,0)
})
test('extra: legacy stolen throw keeps title and lineage. Removed owner and changed repeats are inert',()=>{
 const a=start(),id=a.order('drink',undefined,true)
 const ground={city:'Waterloo',room:'exterior',level:0,xyz:[1,0,1],q:[0,0,0,1],anchor:'lane'}
 assert(a.binding.launch())
 assert(a.j.impact(id,ground))
 assert(!a.j.impact(id,ground))
 const [v]=a.inventory.at('lane')
 assert.equal(v.owner,'food-counter')
 assert.equal(a.data.cash,45)
 assert.deepEqual(a.j.readUnit(v.id).stolen,[id])
 assert.equal(a.j.save().units.reduce((sum,u)=>sum+(u.loss??0),0),500)
 const q=a.q('issue',a.j.next(),{key:'coffee-1',batch:'extra',to:pack})
 assert(a.send(q).ok)
 assert(!a.j.preview({...q,key:'straw-1'}))
 const token=a.j.preview(a.q('portion',q.id))
 a.detach()
 assert(!a.j.contact(token,{clear:true,elapsed:1.5}).ok)
})
test('backward clock after inspection retains elapsed exposure across reload without ageing a new issue',()=>{
 const a=start(),id=a.issue('roll-1',pack)
 a.time(5400000)
 assert.equal(a.j.view('player',id).condition,'fading')
 a.time(0)
 const b=start(a.save())
 assert.equal(b.j.view('player',id).condition,'fading')
 const next=b.issue('roll-1')
 assert.equal(b.j.view('player',next).condition,'fresh')
 assert.equal(b.j.save().doses.length,0)
})
test('stale delivery, rejected capacity, seal, and a later grip use do not double spend',()=>{
 const a=start(),id=a.issue('coffee-1'),q=a.q('portion',id)
 assert(!a.send(q,{elapsed:1.48}).ok)
 const token=a.j.preview(q)
 assert(a.j.expose(id,[{until:1,celsius:4}]))
 assert(!a.j.contact(token,{elapsed:2,clear:true}).ok)
 const retry=a.q('portion',id)
 assert(a.send(retry,{elapsed:1.481}).ok)
 assert(a.send(retry,{elapsed:1.481}).ok)
 assert.equal(a.j.save().doses.length,1)
 assert.equal(a.j.view('player',id).left,2)
})
test('spoiled ingredient keeps the fresh input, dish slot and serial untouched',()=>{
 const a=start(),first=a.issue('frozen-2',pack),second=a.issue('frozen-4',pack)
 assert(a.j.expose(second,[{until:7200000,celsius:21}]))
 const id=a.j.next()
 const q=a.q('cook',id,{key:'plate-2',to:right,batch:'kitchen',quality:'good',
  ingredients:[first,second].map(id=>({id,revision:a.inventory.get(id).revision,portions:1}))})
 assert(!a.send(q).ok)
 assert.equal(a.j.next(),id)
 assert.equal(a.inventory.get(first).def.portions,4)
 assert.equal(a.inventory.get(id),undefined)
})

for(const [venue,x,z,dropped] of [[2100250005,425.371,-355.605,true],[2100250005,425.371,-355.605,false],[2100280102,531.913,-583.751,false]])
test(`four paid meals at ${venue} with ${dropped?'reclaimed':'continuously worn'} pack: set down only the held dirty plate and retain it after reload`,async t=>{
 const {tables}=await import('./tables.ts')
 const {supports}=await import('./placements.ts')
 const {drawings}=await import('./draw.ts')
 const {Group}=await import('three')
 const a=start(),{inventory,j,binding}=a
 const point={id:venue,level:1,xyz:[x,0,z],product:'meal'}
 binding.handling.fit=()=>!inventory.held('player').some(v=>v.grip)
 function finish(){
  const id=a.order('meal',point)
  assert.ok(id)
  for(let n=0;n<4;n++)assert.ok(a.bite())
  assert.equal(j.readUnit(id).outcome,'dirty')
  return id
 }
 const packed=[finish(),finish(),finish()]
 let id
 if(dropped){
  const {pickup}=droppedPack(0,a)
  id=finish()
  assert.equal(inventory.commit(pickup()).status,'committed')
 }else{
  const contents=packed.map(other=>inventory.get(other))
  for(const plate of contents)assert.deepEqual(plate.place,pack)
  id=a.order('meal',point)
  assert.ok(id)
  for(let n=0;n<3;n++)assert.ok(a.bite())
  const revision=inventory.get(id).revision
  assert.equal(j.readUnit(id).left,1)
  const before=a.save()
  assert.equal(j.needsContainerSpace(id,revision,780),false)
  assert.deepEqual(a.save(),before)
  let attempts=0
  const refuse=()=>{attempts++;return false}
  assert.equal(j.bite(id,revision-1,'player',refuse),false)
  assert.equal(attempts,0)
  assert.equal(j.bite(id,revision,'player',refuse),false)
  assert.equal(attempts,1)
  assert.deepEqual(a.save(),before)
  assert.ok(a.bite())
  assert.equal(j.bite(id,revision,'player',refuse),false)
  assert.equal(attempts,1)
  assert.equal(j.save().doses.filter(d=>d.unit===id).length,4)
  assert.equal(j.readUnit(id).outcome,'dirty')
  assert.equal(a.book.food,undefined)
  assert.equal(a.data.item,undefined)
  assert.ok(binding.storage())
  assert.deepEqual(packed.map(other=>inventory.get(other)),contents)
 }
 assert.equal(a.data.cash,1)
 const held=inventory.get(id)
 assert.equal(held.grip,2)
 assert.equal(binding.handling.fit(),false)
 const room={l:{b:{id:point.id}},level:1,y:0,yaw:0,world:(x,z)=>[x,z]}
 const seat={at:[.6,.8,0],yaw:0,width:.4,depth:.4}
 supports.set(room,[seat])
 let checkpoints=0,blocked=false
 function mount(f){
  let provider
  const ctx={city:{state:f.city,life:{hands:{}},drive:{}},rooms:{active:room},scene:new Group(),
   player:{x:0,y:0,z:0,grounded:true},physics:{walls:{grid:{around:()=>[]}},viewCast:()=>blocked?0:1},controls:{},
   get:k=>({'inventory-and-ownership':f.inventory,'interaction-arbitration':{register(p){provider=p;return ()=>{}}}})[k],
   checkpoint(){checkpoints++},onCleanup:fn=>t.after(fn)}
  tables(ctx,f.j)
  return {ctx,provider}
 }
 const {ctx,provider}=mount(a)
 const [offer]=provider.query()
 assert.equal(offer.label,'Set down dirty plate')
 const tryOld=()=>provider.begin({},offer)
 for(const change of [{open:true},{exchange:{}}]){
  Object.assign(ctx.city,change)
  assert.deepEqual(provider.query(),[]);assert.equal(tryOld(),false)
  delete ctx.city[Object.keys(change)[0]]
 }
 blocked=true
 assert.deepEqual(provider.query(),[]);assert.equal(tryOld(),false)
 blocked=false;ctx.player.x=-2
 assert.equal(tryOld(),false)
 ctx.player.x=0
 supports.set(room,[{...seat,width:.25}])
 assert.deepEqual(provider.query(),[]);assert.equal(tryOld(),false)
 supports.set(room,[seat])
 inventory.register('table-test',1,{units:[{key:'occupied',owner:'player',def:{kind:'book',size:[100,100,20],mass:100},place:{anchor:offer.id,offsite:true}}]})
 assert.deepEqual(provider.query(),[]);assert.equal(tryOld(),false)
 inventory.register('table-test',2,{units:[],remove:['occupied']})
 assert.equal(checkpoints,0)
 assert.deepEqual(inventory.get(id),held)
 assert.equal(provider.begin({},provider.query()[0]),true)
 assert.equal(tryOld(),false)
 assert.equal(checkpoints,1)
 assert.ok(binding.handling.fit())
 const placed=inventory.get(id)
 assert.equal(placed.grip,0)
 assert.equal(placed.owner,'player')
 assert.equal(placed.place.support,offer.id)
 assert.deepEqual(placed.place.xyz,seat.at)
 assert.deepEqual(placed.def,held.def)
 assert.deepEqual(provider.query(),[])
 const b=start(a.save()),again=mount(b)
 assert.deepEqual(b.inventory.get(id).place,placed.place)
 assert.equal(b.j.readUnit(id).outcome,'dirty')
 assert.equal(b.data.cash,1)
 assert.equal(b.book.food,undefined)
 assert.equal(b.book.looseFood?.[id],undefined)
 assert.deepEqual(again.provider.query(),[])
 for(const other of packed)assert.deepEqual(b.inventory.get(other).place,pack)
 const root=new Group(),poses=[]
 drawings(again.ctx,{ready:async()=>{},current:key=>key===id?{value:{root,pose:left=>poses.push(left)}}:undefined,release(){}},{journal:b.j}).draw()
 assert.equal(root.parent,again.ctx.scene)
 assert.deepEqual(root.position.toArray(),seat.at)
 assert.deepEqual(poses,[0])
})
test('set down a paid drink, discard a packed empty, then recover and finish the same drink',async t=>{
 const {Group,InstancedMesh,Matrix4}=await import('three')
 const {tables}=await import('./tables.ts')
 const {bins}=await import('./bins.ts')
 const {supports}=await import('./placements.ts')
 const a=start(),{inventory,j,book,data}=a
 inventory.register('supplies',1,{units:Array.from({length:11},(_,i)=>({
  key:String(i),owner:'player',place:pack,def:{kind:'notebook',mass:100,size:[150,100,10]}
 }))})
 const first=a.order()
 assert(a.bite());assert(a.bite());assert(a.bite())
 const shell=j.readUnit(first).successor
 assert.deepEqual(inventory.get(shell).place,pack)
 const id=a.order()
 assert(a.bite());assert(a.bite())
 const blocked=()=>j.needsContainerSpace(id,inventory.get(id).revision,780)
 assert(blocked())
 const name=recipe(j.readUnit(id).key).name
 const group=new Group(),bin=new InstancedMesh(undefined,undefined,1)
 bin.name='bin';bin.setMatrixAt(0,new Matrix4().makeTranslation(-.6,0,0));group.add(bin)
 const room={group,l:{b:{id:1}},level:0,y:0,yaw:0,world:(x,z)=>[x,z]}
 supports.set(room,[{at:[.6,.8,0],yaw:0,width:.4,depth:.4}])
 const providers=new Map(),resolver={register(p){providers.set(p.id,p);return ()=>providers.delete(p.id)}}
 const life={product:data.item.type,portions:data.item.left,hands:{}}
 const ctx={city:{state:a.city,life,drive:{}},rooms:{active:room},
  player:{x:0,y:0,z:0,grounded:true},physics:{walls:{grid:{around:()=>[]}}},controls:{},
  get:key=>({'inventory-and-ownership':inventory,'interaction-arbitration':resolver})[key],
  checkpoint(){},onCleanup:fn=>t.after(fn)}
 tables(ctx,j);bins(ctx,j)
 function offer(provider,label){
  const p=providers.get(provider),offers=p.query()
  assert.equal(offers.length,1)
  assert.equal(offers[0].label,label)
  return ()=>assert.equal(p.begin({},offers[0]),true)
 }
 // Inspect the destructive offer without activating it.
 offer('food-bin','Discard '+name)
 offer('food-table','Set down '+name)()
 assert.equal(book.food,undefined)
 offer('food-bin','Discard empty '+name)()
 assert.equal(j.readUnit(shell).outcome,'discarded')
 offer('food-table','Pick up '+name)()
 assert.equal(book.food,id)
 assert.equal(data.item.left,1)
 assert.equal(life.portions,1)
 assert.equal(j.readUnit(id).left,1)
 assert.equal(blocked(),false)
 assert(a.bite())
 assert.equal(j.readUnit(id).outcome,'consumed')
 assert.deepEqual(inventory.get(j.readUnit(id).successor).place,pack)
})
test('a pending bin tap cannot discard the next empty after KeyE discards the first',async t=>{
 const {Group,InstancedMesh,Matrix4}=await import('three')
 const {createActivity}=await import('../player-activity-state/index.ts')
 const {registerOwners}=await import('../player-activity-state/live.ts')
 const {createResolver}=await import('../interaction-arbitration/index.ts')
 const {bins}=await import('./bins.ts')
 const a=start(),{inventory,j}=a
 for(const key of ['coffee-1','short-1']){
  const id=a.issue(key)
  for(let n=0;n<3;n++)assert(a.send(a.q('portion',id),{elapsed:1.481}).ok)
 }
 const [first,second]=j.active().filter(u=>u.outcome==='shell')
 assert.equal(inventory.get(first.id).revision,inventory.get(second.id).revision)
 const activity=createActivity()
 registerOwners(activity)
 const resolver=createResolver(activity),group=new Group(),bin=new InstancedMesh(undefined,undefined,1)
 bin.name='bin';bin.setMatrixAt(0,new Matrix4());group.add(bin)
 const player={x:0,y:0,z:0,grounded:true}
 bins({city:{state:a.city,life:{},drive:{}},rooms:{active:{group,l:{b:{id:1}},level:0,y:0}},player,controls:{},
  get:key=>({'inventory-and-ownership':inventory,'interaction-arbitration':resolver})[key],onCleanup:fn=>t.after(fn)},j)
 const view={actor:'player',item:'fists',lens:player,feet:player,width:960,height:540,fov:55,yaw:0,
  matrix:new Matrix4().makeTranslation(0,-.803,0).toArray(),clear:()=>true}
 assert.equal(resolver.present(view).interact.label,'Discard empty '+recipe(first.key).name)
 const release=resolver.tap(0,0,'finger','1')
 for(const down of [true,false])resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down})
 assert.equal(j.readUnit(first.id).outcome,'discarded')
 assert.equal(resolver.present(view).interact.label,'Discard empty '+recipe(second.key).name)
 release(0,0)
 assert.equal(j.readUnit(second.id).outcome,'shell')
 assert.equal(inventory.get(second.id).holder,'player')
 resolver.tap(0,0,'finger','2')(0,0)
 assert.equal(j.readUnit(second.id).outcome,'discarded')
})

test('a full bin keeps the held order. Acceptance moves the remainder and never creates a free dose',()=>{
 const a=start(),id=a.order('half')
 assert(a.bite())
 const {revision}=a.inventory.get(id)
 let releases=0
 const release=()=>{releases++;delete a.data.item;a.binding.save(()=>true);return true}
 assert(!a.j.deposit(id,revision,'bin',0,release))
 assert.equal(a.book.food,id)
 assert(a.j.deposit(id,revision,'bin',1,release))
 assert(!a.j.deposit(id,revision,'bin',1,release))
 const b=start(a.save())
 assert(!b.book.food&&!b.data.item&&!b.j.blocked)
 assert.equal(releases,1)
 assert.equal(b.inventory.at('bin')[0].id,id)
 assert.equal(b.inventory.at('bin')[0].gross,500)
 assert.equal(b.j.readUnit(id).left,3)
 assert.equal(b.j.save().doses.length,1)
})
test('opaque contact, cancel, duplicate and altered evidence, including replay after restart',()=>{
 const a=start(),id=a.issue('short-3')
 const q=a.q('portion',id),cancel=a.j.preview(q)
 assert(Object.isFrozen(cancel))
 assert(!('expected' in cancel))
 a.j.cancel(cancel)
 const e={elapsed:1.5,clear:true}
 assert(!a.j.contact(cancel,e).ok)
 const token=a.j.preview(q),r=a.j.contact(token,e)
 assert(r.ok)
 assert.deepEqual(a.j.contact(token,e),r)
 assert(!a.j.contact(token,{...e,elapsed:2}).ok)
 const b=start(a.save())
 assert(!b.send(q,{elapsed:2}).ok)
 assert(b.send(q,{elapsed:1.5}).ok)
 assert.equal(b.j.save().doses.length,1)
 assert.deepEqual(b.events,[])
})


test('a pre-adoption half-eaten order migrates without a new sale or historical doses',()=>{
 const data={keys:[],taken:[],cash:32,item:{type:'half',left:2,stolen:false}}
 const owner={data,save(){return this.property.save(()=>true)}}
 const i=createInventory()
 bindCity(owner,i,()=>780,n=>'resident/'+n)
 const book=data.property,id=book.food,history=book.receipts.length
 assert.equal(i.get(id).def.condition,undefined)
 const a=start({data,graph:i.save()})
 assert(a.j.adopt(id,data.item))
 assert.equal(a.j.adopt(id,data.item),undefined)
 assert.equal(book.receipts.length,history+1)
 assert.equal(a.inventory.get(id).gross,350)
 assert.equal(a.j.save().doses.length,0)
 const b=start(a.save(),true)
 assert(!b.j.blocked)
 assert.equal(b.book.food,id)
 assert.equal(b.data.cash,32)
 assert(b.binding.equip(true));assert(b.bite())
 assert.equal(b.j.dose(id,3).grams,150)
 assert.equal(b.j.save().doses.length,1)
 assert.equal(b.book.receipts.filter(q=>q.sale).length,0)
})
test('a refill is water, starts its clock on opening and never pays or grants a second dose on restore',()=>{
 const a=start(),id=a.order('drink',undefined,false,true)
 assert.equal(a.j.view('player',id).key,'bottle-2')
 a.time(30*86400000)
 assert.equal(a.j.view('player',id).condition,'fresh')
 assert(a.bite())
 assert.equal(a.j.dose(id,1).profile,'water')
 assert.equal(a.data.cash,45)
 const b=start(a.save())
 b.time(30*86400000+7200000)
 assert.equal(b.j.view('player',id).condition,'spent')
 assert(!b.bite())
 assert.equal(b.j.save().doses.length,1)
 assert.deepEqual(b.events,[])
})


test('a filtered subscriber gets all three doses, one empty event and no second dose on the new shell',()=>{
 const service=new FoodItems(()=>{throw Error('no renderer needed')})
 const a=start(undefined,false,service)
 service.bind(a.j)
 const id=a.order(),notices=[],units=[]
 service.subscribe({},()=>{throw Error('listener failure')})
 service.subscribe({},n=>units.push(n))
 const off=service.subscribe({id},n=>notices.push(n))
 assert(a.bite());assert(a.bite());assert(a.bite())
 assert.deepEqual(notices.map(n=>n.event),['portion','portion','portion','emptied'])
 assert.deepEqual(notices.map(n=>n.sequence),[2,3,4,4])
 assert.deepEqual(units.filter(n=>n.dose).map(n=>n.dose.key),a.j.save().doses.map(d=>d.key))
 assert.equal(units.at(-1).event,'changed')
 assert.equal(units.at(-1).id,a.j.readUnit(id).successor)
 off();off();service.dispose()
 assert.equal(service.dose(id,1),undefined)
})

for(const end of ['consumed','thrown'])test('a stolen drink stays marked stolen on inspection after it is '+end,()=>{
 const a=start(),id=a.order('drink',undefined,true)
 assert.equal(a.j.view('player',id).stolen,true)
 if(end==='consumed'){
  for(let i=0;i<3;i++)assert(a.bite())
 }else{
  assert(a.binding.launch())
  assert(a.j.impact(id,{city:'Waterloo',room:'exterior',level:0,xyz:[1,0,1],q:[0,0,0,1],anchor:'lane'}))
 }
 const shell=a.j.readUnit(id).successor
 for(const world of [a,start(a.save())]){
  assert.equal(world.j.view('player',shell).stolen,true)
  assert.equal(world.inventory.view('food-counter',shell).stolen,true)
  assert.deepEqual(world.inventory.get(shell).thefts,[id])
  assert.equal(world.inventory.get(shell).owner,'food-counter')
 }
})

test('a full bin stops offering Discard while the next bin can take the held drink',async t=>{
 const {Group,InstancedMesh,Matrix4}=await import('three')
 const {bins}=await import('./bins.ts')
 const {inventory,j,order,data}=start()
 const group=new Group(),mesh=new InstancedMesh(undefined,undefined,2)
 mesh.name='bin'
 for(let n=0;n<2;n++)mesh.setMatrixAt(n,new Matrix4().makeTranslation(.45+n*.45,0,0))
 group.add(mesh)
 const life={hands:{}},room={group,l:{b:{id:1}},level:0,y:0}
 let provider
 const resolver={register(p){provider=p;return ()=>{provider=undefined}}}
 bins({city:{state:{data,save(){}},drive:{},life},player:{x:0,y:0,z:0,grounded:true},rooms:{active:room},
  get:k=>k==='inventory-and-ownership'?inventory:resolver,controls:{},onCleanup:fn=>t.after(fn)},j)
 const anchors=[0,1].map(n=>JSON.stringify(['food-bin',1,0,n]))
 for(let i=0;i<12;i++){
  assert(order())
  life.product='drink'
  const [first]=provider.query()
  assert.equal(first.id,anchors[0])
  assert(provider.begin({},first))
 }
 const id=order()
 life.product='drink'
 const offers=provider.query()
 assert.deepEqual(offers.map(o=>o.id),[anchors[1]])
 assert(provider.begin({},offers[0]))
 assert.equal(inventory.at(anchors[0]).length,12)
 assert.equal(inventory.at(anchors[1])[0].id,id)
 assert.equal(data.item,undefined)
})

for(const end of ['consumed','thrown'])test('legacy '+end+' drink recovers its claim once and honors a later lawful return',()=>{
 const a=start(),id=a.order('drink',undefined,true)
 if(end==='consumed'){
  for(let i=0;i<3;i++)assert(a.bite())
 }else{
  assert(a.binding.launch())
  assert(a.j.impact(id,{city:'Waterloo',room:'exterior',level:0,xyz:[1,0,1],q:[0,0,0,1],anchor:'lane'}))
 }
 const shell=a.j.readUnit(id).successor,saved=a.save()
 // Old receipts linked the successor, but recorded the claim only on the food.
 for(const request of [saved.graph.entries.at(-1).request,saved.data.property.receipts.at(-1)]){
  const issue=request.changes.find(c=>c.kind==='issue'&&c.id===shell)
  delete issue.claims
 }
 for(const tail of [false,true]){
  const input=structuredClone(saved)
  if(tail)input.graph.entries.pop()
  const b=start(input)
  assert.equal(b.j.view('player',shell).stolen,true)
  assert.deepEqual(b.inventory.get(shell).thefts,[id])
  assert.deepEqual(b.inventory.save(),saved.graph)
  const q={producer:'city-property',actor:'food-counter',serial:b.inventory.serial('city-property'),
   minute:790,expected:{},changes:[{id:shell,kind:'recover',case:id,place:{actor:'food-counter',slot:'right'}}]}
  const plan=b.inventory.preview(q)
  assert.equal(plan.status,'valid')
  assert.equal(b.inventory.commit({...q,expected:plan.expected}).status,'committed')
  const c=start(b.save())
  assert.equal(c.j.view('food-counter',shell).stolen,false)
  assert.equal(c.inventory.get(shell).holder,'food-counter')
  assert.equal(c.inventory.history(shell).length,2)
  assert.equal(c.data.cash,45)
  assert.deepEqual(c.j.save().doses,saved.food.doses)
 }
})
