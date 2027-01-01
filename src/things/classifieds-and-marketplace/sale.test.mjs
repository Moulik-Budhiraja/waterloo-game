import test from 'node:test'
import assert from 'node:assert/strict'
import {market} from './service.ts'
import {payments,stream} from './payment.ts'
import {example} from './supply.ts'
import {accepts,eligible,least,minute} from './market.ts'
import {travel} from './trip.ts'
import {createInventory,walletId} from '../inventory-and-ownership/index.ts'
import {account,capital,cash,connect} from '../economy/thing.ts'
import {createClock} from '../game-clock/index.ts'
import {iso} from '../game-clock/calendar.ts'

const noon=Date.parse('2026-04-24T16:00:00Z'),nora='p0003',bea='p0004',hand={actor:'player',slot:'right'}
const purse=a=>account(a,'cash',walletId(a))
const place={lot:182399002,name:'Lot',x:0,y:0,z:0,spots:[[-.5,0],[.5,0]]}
// The same rules as the running game, over the real ledger and inventory. `disk` outlives a crash.
function world({disk={},start=noon,cents={},book=true}={}){
  let t=start,service
  const faults=new Set(),events=[],ctrl=new AbortController(),behind=new Set()
  const travels={},busy=[],gone=new Set(),state={meet:undefined,buyer:undefined}
  const clock=createClock(t),warmed=new Set()
  // Like the real store, a refused write leaves the old record and says so.
  const write=(fault,k,data)=>{if(faults.has(fault))behind.add(k);else{behind.delete(k);disk[k]=structuredClone(data)}}
  const store={snapshot:k=>({status:behind.has(k)?'pending':disk[k]?'durable':'empty',...disk[k]?{record:{data:disk[k]}}:{}}),watch:()=>()=>{}}
  const inv=createInventory(disk['inventory-and-ownership']&&structuredClone(disk['inventory-and-ownership']),()=>write('inventory','inventory-and-ownership',inv.save()),ctrl.signal)
  inv.adopt({people:[nora,bea],fleet:[],marks:[],items:[]})
  const economy=connect({signal:ctrl.signal,saved:disk.economy&&structuredClone(disk.economy),onCleanup(){},
    get:k=>k==='save-state'?store:inv,checkpoint(){write('economy','economy',economy.save())}},
  {instant:start,seed:[[purse(nora),cents[nora]??10000],[purse(bea),cents[bea]??10000]],authorize(q,id,action){
    const [who]=JSON.parse(id)
    return action==='open'?q.actor==='world':action==='clearing'?who===q.actor&&id!==capital:who===q.actor
  }})
  const money=economy.service,pay=payments(inv,money,k=>store.snapshot(k).status)
  if(!disk.economy)disk.economy=structuredClone(economy.save())
  const day=n=>clock.boundary(iso(clock.at(n).dayKey+1),540)
  const save=()=>{if(service)write('classifieds','classifieds',service.save())}
  const gates={usable:(s,n)=>eligible(s,inv,n)&&!gone.has(s.author),free:()=>true,online:()=>true,
    available:(a,b)=>!gone.has(a)&&!gone.has(b),
    working(n){
      const c=clock.at(n)
      return c.minuteOfDay<480?clock.boundary(c.date,480):c.minuteOfDay>=1320?clock.boundary(iso(c.dayKey+1),480):n
    },
    trade:{cash:pay.cash,paid:pay.paid,value:s=>s.price,condition:()=>'Used',morning:day,warm:a=>warmed.add(a),
      meet:(_,...pair)=>state.meet??{place,travel:Object.fromEntries(pair.slice(0,2).map(a=>[a,travels[a]??(a==='player'?0:minute)]))},
      clear:(a,from,to)=>!busy.some(([who,x,y])=>who===a&&x<to&&y>from),
      open(from,to){const a=clock.at(from),b=clock.at(to);return a.dayKey===b.dayKey&&a.minuteOfDay>=480&&b.minuteOfDay<=1320},
      buyer:p=>p.buyers.tried.includes(state.buyer)?undefined:state.buyer}}
  service=market(disk.classifieds&&structuredClone(disk.classifieds),{},gates,()=>t,save,e=>events.push(e))
  const session=actor=>service.session({actor,device:'conversation',connected:()=>true})
  const w={disk,faults,events,inv,money,pay,service,session,travels,busy,gone,state,warmed,
    at:clock=>t=noon+clock*minute,now:()=>t,to(n){t=noon+n*minute;service.advance(t)},
    act(actor,q){const s=session(actor);return s.submit(s.command(q))},
    seed(kind,a,change={}){
      const s={...example(inv,clock,t,kind,a),...change}
      assert.ok(service.registerSource(s))
      return w.act(a,{op:'publish',target:s.id,expected:1})
    },
    offer:(a,price,target='L1')=>w.act(a,{op:'offer',target,expected:w.post(target).revision,price}),
    answer(a,op,price,chat='T1'){
      const d=service.save(),c=d.chats.find(c=>c.id===chat),line=c.lines.findLastIndex(l=>l.bid?.state==='open')+1
      return w.act(a,{op,target:chat,expected:w.post(c.post).revision,through:line,price:price??c.lines[line-1]?.bid.price})
    },
    post:(id='L1')=>service.save().posts.find(p=>p.id===id),deal:()=>service.save().deals?.at(-1),
    bids:(chat='T1')=>service.save().chats.find(c=>c.id===chat).lines.filter(l=>l.bid).map(l=>[l.from,l.bid.price,l.bid.state]),
    reach:(to=hand,x=w.deal())=>w.act('player',{op:'exchange',target:x.id,expected:w.post(service.save().chats.find(c=>c.id===x.chat).post).revision,to}),
    settle:(x=w.deal())=>service.settle(x.id,(deal,p)=>pay.pay(deal,t,p.title)),
    cents:a=>money.balance(a==='player'?cash:purse(a)),
    crash:()=>world({disk,start:t,book:false}),
    valid(){assert.ok(accepts(service.save()),'save is accepted')}}
  if(book&&!disk.classifieds)w.seed('book',nora)
  return w
}
/** Nora's $30 book, agreed at $24, with the meeting open. */
function booked(options){
  const w=world(options)
  w.offer('player',23);w.to(5);w.answer('player','accept');w.to(20)
  return w
}
const total=w=>w.cents('player')+w.cents(nora)+w.cents(bea)

test('a seller counters one low bid at four fifths, then declines',()=>{
  assert.deepEqual([1,2,30,100000].map(least),[1,2,24,80000])
  for(const [ask,low,floor] of [[30,23,24],[100000,79999,80000]]){
    const w=world({book:false});w.seed('book',nora,{price:ask})
    w.offer('player',low);w.to(4)
    assert.deepEqual(w.bids(),[['player',low,'open']])
    w.to(5)
    assert.deepEqual(w.bids(),[['player',low,'countered'],[nora,floor,'open']])
    w.answer('player','counter',low);w.to(10)
    assert.deepEqual(w.bids().at(-1),['player',low,'declined'])
    assert.equal(w.post().state,'open')
    w.offer('player',floor);w.to(15)
    assert.equal(w.deal().price,floor)
    w.valid()
  }
  const w=world({book:false});w.seed('book',nora,{price:1})
  for(const price of [0,2,.5,NaN,100001])assert.throws(()=>w.offer('player',price))
  w.offer('player',1);w.to(5)
  assert.equal(w.deal().price,1)
})
test('a buyer opens at four fifths, takes a fair counter and never passes their cash',()=>{
  const w=world({book:false});w.state.buyer=nora
  w.seed('furniture','player');w.to(5)
  assert.deepEqual(w.bids(),[[nora,16,'open']])
  w.answer('player','counter',18);w.to(10)
  const {price,at,start,end}=w.deal()
  assert.deepEqual([price,at,start,end],[18,noon+10*minute,noon+25*minute,noon+45*minute])
  w.valid()
  const poor=world({book:false,cents:{[nora]:1799}});poor.state.buyer=nora
  poor.seed('furniture','player');poor.to(5)
  poor.answer('player','counter',18);poor.to(10)
  assert.deepEqual(poor.bids().at(-1),[nora,17,'open'])
  poor.answer('player','counter',18);poor.to(15)
  assert.deepEqual(poor.bids().at(-1),['player',18,'declined'])
  assert.equal(poor.deal(),undefined)
  const broke=world({book:false,cents:{[nora]:99}});broke.state.buyer=nora
  broke.seed('furniture','player');broke.to(60)
  assert.equal(broke.service.save().chats.length,0)
})
test('offers lapse after 120 minutes, and late ones wait for morning',()=>{
  const w=world();w.offer('player',23);w.to(5)
  w.to(124);assert.equal(w.bids().at(-1)[2],'open')
  w.to(125);assert.equal(w.bids().at(-1)[2],'expired')
  assert.throws(()=>w.answer('player','accept'));assert.equal(w.post().state,'open')
  const late=world();late.to(595)
  late.offer('player',24)
  const line=late.service.save().chats[0].lines[0]
  assert.equal(line.bid.until,noon+715*minute)
  late.to(600);late.to(714);assert.equal(late.bids()[0][2],'open')
  late.to(1200);assert.deepEqual(late.bids(),[['player',24,'expired']])
  assert.equal(late.deal(),undefined)
})
test('a meeting leaves time to travel, fits both schedules and stays within the day',()=>{
  const meet=(seconds,then=5,change=()=>{})=>{
    const w=world();w.travels[nora]=travel(seconds);change(w)
    w.to(then-5);w.offer('player',23);w.to(then);w.answer('player','accept');w.valid()
    return (w.deal().start-noon)/minute
  }
  assert.deepEqual([0,60,900,901,3600].map(s=>meet(s)),[20,20,20,21,65])
  // Free from 12:40, and the walk takes a minute.
  assert.equal(meet(60,5,w=>w.busy.push([nora,noon,noon+40*minute])),41)
  // 21:30 is too late for a 20 minute window after 15 minutes.
  assert.equal(meet(60,570),1200)
  const w=world();w.offer('player',23);w.to(5)
  for(const reason of ['No lot','Busy']){
    if(reason==='No lot')w.state.meet={reason}
    else{w.state.meet=undefined;w.busy.push([nora,noon,noon+20*1440*minute])}
    assert.throws(()=>w.answer('player','accept'))
    assert.equal(w.post().state,'open');assert.deepEqual(w.bids().at(-1),[nora,24,'open'])
  }
  w.busy.length=0;w.answer('player','accept')
  assert.equal(w.deal().state,'booked')
})
test('one resident never has two meetings at once',()=>{
  const w=world();w.seed('furniture',nora)
  w.offer('player',23);w.offer('player',20,'L2');w.to(5)
  w.answer('player','accept')
  const deals=w.service.save().deals.map(x=>[x.start-x.travel[nora],x.end]).sort((a,b)=>a[0]-b[0])
  assert.equal(deals.length,2);assert.ok(deals[0][1]<=deals[1][0]);w.valid()
})
test('walks are worked out early for every bid, also between residents',()=>{
  const w=world()
  w.offer(bea,30)
  assert.deepEqual([...w.warmed].sort(),[nora,bea].sort())
})

test('the first accepted price wins and closes the others',()=>{
  const w=world();w.offer('player',23);w.offer(bea,30)
  w.to(5)
  assert.equal(w.deal().buyer,bea);assert.equal(w.post().state,'reserved')
  assert.ok(!w.bids('T1').some(b=>b[2]==='open'))
  assert.throws(()=>w.answer('player','accept',24))
  assert.equal(w.service.save().deals.length,1);w.valid()
  w.to(39);assert.equal(w.post().state,'reserved')
  w.to(40)
  assert.deepEqual([w.deal().state,w.post().state,w.inv.get(w.deal().subject).owner],['missed','open',nora])
  assert.deepEqual([w.cents('player'),w.cents(nora),w.cents(bea)],[4500,10000,10000])
  assert.ok(![...w.bids('T1'),...w.bids('T2')].some(b=>b[2]==='open'));w.valid()
  w.offer('player',24);w.to(45)
  assert.equal(w.deal().buyer,'player');w.valid()
})
test('a price agreed for other terms is not kept',()=>{
  const w=world();w.offer('player',23);w.to(5)
  w.act(nora,{op:'edit',target:'L1',expected:1,copy:{title:'Course book',description:'Torn',price:30}})
  assert.throws(()=>w.answer('player','accept',24));w.valid()
  w.offer('player',24);w.to(10)
  assert.throws(()=>w.act(nora,{op:'edit',target:'L1',expected:w.post().revision,copy:{title:'Course book',description:'Torn',price:99}}))
  assert.throws(()=>w.act(nora,{op:'withdraw',target:'L1',expected:w.post().revision}))
  w.gone.add(nora);w.to(11)
  assert.equal(w.deal().state,'cancelled');w.valid()
})
test('nothing changes hands early, late, twice or after stopping',()=>{
  const w=booked(),{id}=w.deal(),before=total(w),book=w.deal().subject
  w.at(19);assert.throws(()=>w.reach());w.to(20)
  const s=w.session('player'),command=s.command({op:'exchange',target:id,expected:w.post().revision,to:hand})
  s.submit(command)
  w.service.interrupt(id)
  assert.equal(w.deal().state,'booked');assert.ok(w.settle());assert.equal(w.cents('player'),4500)
  // An old confirmation sent again starts nothing.
  s.submit(command);assert.equal(w.deal().state,'booked');assert.ok(w.settle())
  w.reach()
  assert.equal(w.settle(),undefined)
  assert.ok(w.settle());s.submit(command);assert.throws(()=>w.reach());w.to(60)
  assert.deepEqual([w.cents('player'),w.cents(nora),total(w)],[2100,12400,before])
  const unit=w.inv.get(book)
  assert.deepEqual([unit.owner,unit.holder,unit.place],['player','player',hand])
  assert.equal(w.events.filter(e=>e.type==='sold').length,1)
  assert.deepEqual([w.deal().state,w.post().state],['sold','sold']);w.valid()
  assert.equal(w.session('player').receipt(id).price,24);assert.equal(w.session(bea).receipt(id),null)
})
const refusals={
  'an occupied hand':w=>w.inv.register('mug',1,{units:[{key:'mug',def:{kind:'mug',mass:300,size:[90,90,100],hands:1},owner:'player',place:hand}]}),
  'a seizure':w=>{
    const producer=JSON.parse(w.deal().subject)[0],q={producer,serial:w.inv.serial(producer),actor:'police',minute:0,expected:{},
      changes:[{id:w.deal().subject,kind:'seize',case:'c',place:{anchor:'police',offsite:true}}]}
    assert.equal(w.inv.commit({...q,expected:w.inv.preview(q).expected}).status,'committed')
  },
  'a meeting that ends mid-reach':w=>w.at(40),
  'an empty purse':w=>w.money.transfer({producer:'test',serial:1,actor:'player',reason:'Lunch',place:'SLC',instant:w.now(),
    legs:[{id:cash,cents:-2200,revision:1},{id:purse(bea),cents:2200,revision:1}]})
}
for(const [name,fault] of Object.entries(refusals))test(`${name} moves neither money nor goods`,()=>{
  const w=booked()
  w.reach();fault(w)
  const before=[w.cents('player'),w.cents(nora)],reason=w.settle()
  if(name==='an empty purse'){assert.equal(before[0],2300);assert.equal(reason,'You’re $1 short')}
  assert.ok(reason)
  assert.deepEqual([w.cents('player'),w.cents(nora)],before)
  assert.equal(w.inv.get(w.deal().subject).owner,nora)
  assert.equal(w.money.receipt(stream(w.deal()),1),'missing')
  assert.notEqual(w.deal().state,'reaching');w.valid()
  if(name!=='an occupied hand')return
  // The same meeting still works with the other hand.
  w.reach({actor:'player',slot:'left'})
  assert.equal(w.settle(),undefined);assert.equal(w.cents('player'),2100)
})
// Lose any mix of the three saves at contact, then the power.
const saves=['classifieds','economy','inventory']
for(let mask=0;mask<8;mask++){
  const lost=saves.filter((_,i)=>mask>>i&1)
  test(`a crash at contact after losing ${lost.join(' and ')||'nothing'} pays once or not at all`,()=>{
    const w=booked(),book=w.deal().subject
    w.reach()
    for(const f of lost)w.faults.add(f)
    assert.equal(w.settle(),undefined)
    let next=w
    for(let i=0;i<3;i++){
      next=next.crash();next.to(21)
      const paid=!lost.includes('economy')
      assert.deepEqual([next.cents('player'),next.cents(nora),next.inv.get(book)?.owner],paid?[2100,12400,'player']:[4500,10000,nora],'restart '+i)
      assert.equal(next.events.filter(e=>e.type==='sold').length,Number(!i&&paid&&lost.includes('classifieds')))
      next.valid()
    }
    if(!lost.includes('economy')){assert.equal(next.deal().state,'sold');assert.throws(()=>next.reach());return}
    // The book was never paid for, so it must still be for sale somewhere.
    assert.notEqual(next.deal().state,'sold')
    if(next.deal().state==='booked'){next.reach();assert.equal(next.settle(),undefined)
      assert.deepEqual([next.cents('player'),next.cents(nora)],[2100,12400])}
  })
}
test('no sale starts on top of an item move that was never saved',()=>{
  const w=booked(),{subject}=w.deal(),q={producer:JSON.parse(subject)[0],serial:1,actor:nora,minute:0,expected:{},changes:[{id:subject,kind:'move',place:{actor:nora,slot:'right'}}]}
  w.faults.add('inventory');w.inv.commit({...q,expected:w.inv.preview(q).expected})
  w.reach();assert.match(w.settle(),/saving/)
  assert.deepEqual([w.cents('player'),w.cents(nora),w.inv.get(subject).owner],[4500,10000,nora])
  const next=w.crash();next.reach();assert.equal(next.settle(),undefined)
  assert.deepEqual([next.cents('player'),next.cents(nora),next.inv.get(subject).owner],[2100,12400,'player'])
})
test('a reach cut off by a reload never pays',()=>{
  const w=booked();w.reach()
  const next=w.crash()
  assert.equal(next.deal().state,'booked');assert.ok(next.settle())
  assert.deepEqual([next.cents('player'),next.cents(nora)],[4500,10000])
  next.reach();assert.equal(next.settle(),undefined);assert.equal(next.cents('player'),2100)
  const late=booked();late.reach();late.at(41)
  const gone=late.crash();gone.to(41)
  assert.deepEqual([gone.deal().state,gone.post().state,gone.cents('player')],['missed','open',4500]);gone.valid()
})
test('a resident who never comes costs nobody anything',()=>{
  const w=booked()
  w.to(39);assert.equal(w.deal().state,'booked')
  w.to(40);assert.deepEqual([w.deal().state,w.post().state],['missed','open'])
  assert.throws(()=>w.reach());assert.ok(w.settle())
  assert.deepEqual([w.cents('player'),w.cents(nora),w.inv.get(w.deal().subject).owner],[4500,10000,nora]);w.valid()
})
test('the player sells their own stool once',()=>{
  const w=world({book:false});w.state.buyer=nora
  w.seed('furniture','player');w.to(5);w.answer('player','counter',18);w.to(10)
  const {subject}=w.deal(),q={producer:JSON.parse(subject)[0],serial:1,actor:'player',minute:0,expected:{},changes:[{id:subject,kind:'move',place:hand}]}
  w.inv.commit({...q,expected:w.inv.preview(q).expected});w.to(25)
  w.reach({actor:nora,slot:'right'});w.service.interrupt(w.deal().id)
  assert.equal(w.inv.get(subject).holder,'player')
  w.faults.add('classifieds');w.reach({actor:nora,slot:'right'});assert.equal(w.settle(),undefined)
  const next=w.crash();next.to(26)
  assert.deepEqual([next.cents('player'),next.cents(nora),next.inv.get(subject).holder,next.deal().state],[6300,8200,nora,'sold'])
  next.valid()
})
test('blocked spots need the player’s agreement and edited saves are refused',()=>{
  const w=world();w.offer('player',23);w.to(5);w.answer('player','accept')
  const other={...place,x:9,spots:[[8.5,0],[9.5,0]]},move={op:'move',target:'D1',expected:2}
  assert.throws(()=>w.act('player',move))
  w.service.suggest('D1',other)
  assert.equal(w.deal().place.x,0);assert.throws(()=>w.act(bea,move))
  w.act('player',move);assert.equal(w.deal().place.x,9);w.valid()
  for(const change of [d=>d.deals[0].price=1,d=>d.deals[0].buyer=bea,d=>d.deals[0].end+=minute,d=>d.deals[0].state='sold',d=>d.deals.push(d.deals[0]),
    d=>d.deals.pop(),d=>d.posts[0].state='open',d=>d.deals[0].travel[nora]=-1,d=>d.deals[0].place.x=NaN,d=>d.chats[0].lines[0].bid.price=1]){
    const d=w.service.save();change(d);assert.ok(!accepts(d),String(change))
  }
  w.act('player',{op:'cancel',target:'D1',expected:2})
  assert.deepEqual([w.deal().state,w.post().state],['cancelled','open']);w.valid()
})
test('a save from before offers existed still opens',()=>{
  const w=world(),d=w.service.save()
  delete d.deals;for(const p of d.posts)delete p.buyers
  assert.ok(accepts(d))
})
