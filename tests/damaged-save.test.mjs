import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState,key} from '../src/city-state.ts'
import economy,{account,bank,cash,connect} from '../src/things/economy/thing.ts'
import {accepts,createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'
import {applyFleet,initial,settle as step} from '../src/fleet.ts'
import {arrange,settle} from '../src/device-market.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const wallet='waterloo.thing.1.economy',goods='inventory-and-ownership',noon=Date.UTC(2026,11,19,17)
const aside=(k,n=1)=>`waterloo.damaged.${n}.${k}`
const half=s=>s.slice(0,s.length>>1)
const contact={id:1,x:1,z:2,place:'Quad'}

// One browser's storage. Each open() is a fresh page on it.
function browser(t,rows=[]){
  const disk=new Map(rows),prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const storage={room:Infinity,getItem:k=>disk.get(k)??null,setItem(k,v){
    if(v.length>this.room)throw Error('QuotaExceededError')
    disk.set(k,v)
  }}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  const quiet=console.warn
  console.warn=()=>{}
  t.after(()=>{
    console.warn=quiet
    if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage
  })
  const pages=[]
  function open(instant=noon){
    for(const close of pages.splice(0))close()
    return start()(instant)
  }
  // A page reads the city first. Call the result to load the rest.
  function start(){
    const state=new CityState()
    return (instant=noon)=>load(state,instant)
  }
  function load(state,instant){
    const ctrl=new AbortController(),cleanup=[]
    const store=createStore([economy,{id:goods,version:1,accepts}],()=>storage),service=store.connect(ctrl.signal)
    const inv=createInventory(store.read(goods)?.data,()=>inv&&store.write(goods,{version:1,data:inv.save()}))
    if(store.status(goods)!=='newer')bindCity(state,inv,()=>10,n=>'citizen/'+n)
    const ctx={city:{state},saved:store.read('economy')?.data,signal:ctrl.signal,get:id=>id==='save-state'?service:inv,
      onCleanup:f=>cleanup.push(f),checkpoint(){const data=thing?.save?.();if(data)store.write('economy',{version:1,data})}}
    const thing=connect(ctx,{city:true,seed:[],authorize:()=>true,instant})
    pages.push(()=>{ctrl.abort();cleanup.reverse().forEach(f=>f())})
    const said=[],p={elapsed:10}
    const phone=Object.assign(Object.create(Connections.prototype),{state,p,until:0,panel:{hidden:true},hint:{}})
    const notify=phone.notify
    phone.notify=text=>{said.push(text);notify.call(phone,text)}
    return {state,data:state.data,bank:thing.service,inv,store,frame:thing.update,
      said(lang='en-CA',seconds=10){
        for(let i=0;i<seconds*10;i++){p.elapsed+=.1;phone.tellRepaired?.();phone.warnUnsaved()}
        return said.map(x=>resolve(x,lang).text)
      }}
  }
  return {disk,storage,open,start}
}
// Three jobs paid, a fine owed, and a little progress since the last payment.
function played(t){
  const b=browser(t),{state,data}=b.open()
  for(const pay of [100,50.25,30])assert.ok(state.record('Wages',pay,'employer'))
  state.incident('Shoplifting',20,[5])
  data.jobs=3;assert.ok(state.record('Coffee',-3,'food-counter'))
  data.jobs=4;assert.ok(state.save())
  return b
}

for(const [name,damage] of [['cut short',half],['missing its contacts',s=>{const d=JSON.parse(s);delete d.people;return JSON.stringify(d)}]])
test(`a city file ${name} comes back from the wallet's copy and keeps saving`,t=>{
  const b=played(t),broken=damage(b.disk.get(key))
  b.disk.set(key,broken)
  const now=b.open()
  assert.equal(now.data.cash,222.25)
  assert.equal(now.data.owed,20)
  assert.equal(now.data.jobs,3)
  assert.equal(b.disk.get(aside(key)),broken)
  assert.match(now.said()[0],/^Your save was damaged\. You keep your cash, and the rest is as it was at your last payment\.$/)
  assert.ok(now.state.record('Wages',10,'employer'))
  now.data.jobs=5
  assert.ok(now.state.save())
  const next=b.open()
  assert.deepEqual([next.data.cash,next.data.jobs,next.said()],[232.25,5,[]])
})

test('a damaged city file with no copy starts over with the cash in the wallet',t=>{
  const b=browser(t),first=b.open()
  // The bank pays straight into the purse, so the wallet never copies the city.
  const rich=account('employer','chequing','payroll')
  assert.equal(first.bank.open({producer:'work-open',serial:1,actor:'world',reason:'opening',place:'offsite',instant:noon,id:rich,cents:5000}).status,'committed')
  assert.equal(first.bank.transfer({producer:'work',serial:1,actor:'employer',reason:'Wages',place:'Waterloo',instant:noon,
    legs:[{id:rich,cents:-5000,revision:1},{id:cash,cents:5000,revision:1}]}).status,'committed')
  first.data.jobs=4
  assert.ok(first.state.save())
  const broken=half(b.disk.get(key))
  b.disk.set(key,broken)
  const now=b.open()
  assert.deepEqual([now.data.cash,now.data.jobs],[95,0])
  assert.match(now.said()[0],/You keep your cash, but jobs, keys and classes start over/)
  now.data.jobs=1
  assert.ok(now.state.save())
  assert.equal(b.disk.get(aside(key)),broken)
  assert.deepEqual([b.open().data.jobs,b.open().data.cash],[1,95])
})

test('a damaged wallet opens again with the balance and fine the city saved, and payments still save',t=>{
  const b=played(t),broken=half(b.disk.get(wallet))
  b.disk.set(wallet,broken)
  const now=b.open()
  assert.deepEqual([now.data.cash,now.data.owed,now.data.jobs],[222.25,20,4])
  assert.equal(now.bank.balance(cash),22225)
  assert.equal(now.said()[0],'Your wallet was damaged. You keep $222.25 and any fines. Bank money, other debts and payment history are lost.')
  // The first frame stores the new wallet, before anything is bought.
  now.frame()
  assert.equal(JSON.parse(b.disk.get(wallet)).data.journal.length,now.store.read('economy').data.journal.length)
  assert.equal(b.disk.get(aside(wallet)),broken)
  assert.ok(now.state.record('Lunch',-11,'food-counter'))
  now.data.jobs=6
  assert.ok(now.state.save())
  const next=b.open()
  assert.deepEqual([next.data.cash,next.data.owed,next.data.jobs,next.said()],[211.25,20,6,[]])
  next.state.repay()
  assert.deepEqual([b.open().data.cash,b.open().data.owed],[191.25,0])
})

test('closing the tab before the city saves against a reopened wallet does not stop later saves',t=>{
  const b=played(t),before=b.disk.get(key)
  b.disk.set(wallet,half(b.disk.get(wallet)))
  b.open().frame()
  b.disk.set(key,before)
  const next=b.open()
  assert.equal(next.data.cash,222.25)
  assert.ok(next.state.record('Lunch',-11,'food-counter'))
  assert.equal(JSON.parse(b.disk.get(key)).cash,211.25)
  assert.equal(b.open().data.cash,211.25)
})

// A lamp bought at a shop counter for $9, straight from the wallet.
function buyLamp(first,instant=noon){
  const shop='shop',source='stock',item=itemId(source,'lamp')
  first.inv.register(source,1,{units:[{key:'lamp',def:profiles.phone,owner:shop,place:{anchor:shop,offsite:true}}]})
  const till=account(shop,'till','counter')
  assert.equal(first.bank.open({producer:'shop-open',serial:1,actor:'world',reason:'opening',place:'offsite',instant,id:till,cents:0}).status,'committed')
  const revision=first.bank.wallet('player').find(p=>p.id===cash).revision
  const terms={producer:source,serial:1,actor:shop,minute:instant/60000,receipt:'economy',
    changes:[{id:item,kind:'sell',place:{actor:'player',slot:'left'}}],sale:{seller:shop,buyer:'player',currency:'CAD',cents:900}}
  const delivery={...terms,expected:first.inv.preview({...terms,expected:{}}).expected}
  const sale=first.bank.transfer({producer:'counter',serial:1,actor:'player',reason:'Lamp',place:'Waterloo',instant,
    legs:[{id:cash,cents:-900,revision},{id:till,cents:900,revision:0}],delivery})
  assert.equal(sale.status,'committed')
  assert.equal(first.inv.get(item)?.owner,'player')
  assert.ok(first.state.save())
  return item
}
for(const [clock,change] of [['an hour later',3600000],['ten minutes behind the sale',-600000]])
test(`goods paid for before the wallet was damaged are still the player’s after it reopens ${clock}`,t=>{
  const b=played(t),item=buyLamp(b.open())
  b.disk.set(wallet,half(b.disk.get(wallet)))
  const now=b.open(noon+change)
  now.frame()
  assert.equal(now.data.cash,213.25)
  for(const page of [now,b.open(noon+change),b.open()])assert.equal(page.inv.get(item)?.owner,'player')
})

// A later version of the inventory record, and the way back to this one.
const belongings='waterloo.thing.1.'+goods
function upgrade(b){
  const ours=b.disk.get(belongings),newer=JSON.stringify({...JSON.parse(ours),version:2})
  b.disk.set(belongings,newer)
  return ()=>{assert.equal(b.disk.get(belongings),newer);b.disk.set(belongings,ours)}
}
test('a damaged city waits while the inventory belongs to a newer game, then food and the phone work',t=>{
  for(const broken of [[key],[key,wallet]]){
    const b=played(t),first=b.open()
    assert.ok(first.state.purchase('coffee'))
    first.data.item.left=1
    assert.ok(first.state.save())
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    const files=[key,wallet].map(k=>b.disk.get(k)),back=upgrade(b)
    for(let load=0;load<2;load++){
      const old=b.open()
      old.frame()
      assert.equal(old.state.save(),false)
      assert.match(old.said().join(),/isn’t being saved/)
      assert.deepEqual([key,wallet].map(k=>b.disk.get(k)),files)
    }
    back()
    for(let load=0;load<2;load++){
      const page=b.open()
      assert.deepEqual([page.data.item?.left,page.state.property.canUnpack(),page.state.property.online('phone'),page.state.save()],[1,true,true,true])
    }
    const next=b.open()
    delete next.data.item
    assert.ok(next.state.save())
    assert.ok(next.state.purchase('tea'))
  }
})

test('a damaged wallet waits for an inventory from a newer game, so goods from a later day are kept',t=>{
  const b=played(t),item=buyLamp(b.open(noon+3*86400000),noon+3*86400000),broken=half(b.disk.get(wallet))
  b.disk.set(wallet,broken)
  const back=upgrade(b),old=b.open()
  old.frame()
  assert.equal(old.state.save(),false)
  assert.deepEqual([b.disk.get(wallet),b.disk.has(aside(wallet))],[broken,false])
  back()
  for(let load=0;load<2;load++){
    const page=b.open()
    page.frame()
    assert.deepEqual([page.inv.get(item)?.owner,page.data.cash,page.state.save()],['player',213.25,true])
  }
})

test('a page that read the city before another tab repaired the wallet leaves that tab’s progress alone',t=>{
  for(const pays of [true,false])for(const seen of ['damaged','repaired']){
    const b=played(t)
    b.disk.set(wallet,half(b.disk.get(wallet)))
    const late=b.start(),getItem=b.storage.getItem,broken=b.disk.get(wallet),now=b.open()
    now.frame()
    if(pays)assert.ok(now.state.record('Wages',10,'employer'))
    now.data.jobs=50
    assert.ok(now.state.save())
    const files=[key,wallet].map(k=>b.disk.get(k))
    // It can have read the wallet before the repair too.
    let once=seen==='damaged'
    b.storage.getItem=k=>k===wallet&&once?(once=false,broken):getItem(k)
    const slow=late()
    slow.frame()
    slow.state.record('Wages',1,'employer')
    slow.data.jobs=5
    assert.equal(slow.state.save(),false)
    assert.equal(slow.state.unsaved,'conflict')
    assert.deepEqual([key,wallet].map(k=>b.disk.get(k)),files)
    now.data.jobs=51
    assert.ok(now.state.save())
    assert.equal(b.open().data.jobs,51)
  }
})

test('with both files damaged the player starts over and both are kept',t=>{
  const b=played(t),broken=[key,wallet].map(k=>{b.disk.set(k,half(b.disk.get(k)));return b.disk.get(k)})
  const now=b.open()
  assert.deepEqual([now.data.cash,now.data.jobs],[45,0])
  assert.equal(now.said('en-CA')[0],'Your save was damaged and couldn’t be recovered. You start over with $45.')
  now.frame()
  assert.deepEqual([key,wallet].map(k=>b.disk.get(aside(k))),broken)
  now.data.jobs=1
  assert.ok(now.state.record('Lunch',-11,'food-counter'))
  const next=b.open()
  assert.deepEqual([next.data.cash,next.data.jobs,next.said()],[34,1,[]])
})

const scene={index:10,pose:{x:0,z:0},officer:{x:1,z:1},trail:[],bag:true}
for(const [name,act,left] of [
  ['held',s=>s.state.property.equip(true),3],
  ['sipped',s=>{s.data.item.left=1;return s.state.save()},1],
  ['finished',s=>{delete s.data.item;return s.state.save()}],
  ['given away',s=>s.state.property.give(5,()=>{delete s.data.item;return s.state.save()})],
  ['stored in review by an arrest',s=>{s.state.custody.start(scene);return s.state.save()},3]])
test(`a coffee ${name} after the last payment does not block food, or the phone, in a city put back from that payment`,t=>{
  for(const broken of [[key],[key,wallet]]){
    const b=played(t),first=b.open()
    assert.ok(first.state.purchase('coffee'))
    assert.ok(act(first))
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    // The first load repairs the city. The second reads what that one saved.
    for(let load=0;load<2;load++){
      const page=b.open()
      assert.equal(page.data.item?.left,left)
      assert.equal(page.state.property.canUnpack(),left!==undefined)
      assert.ok(page.state.property.online('phone'))
      assert.ok(page.state.save())
    }
    const next=b.open()
    if(left){delete next.data.item;assert.ok(next.state.save())}
    assert.ok(next.state.purchase('tea'))
    assert.equal(b.open().data.item.type,'tea')
  }
})

test('a coffee in a bag left on the ground can be used again once the bag is fetched',t=>{
  const pack=itemId('city-property','pack')
  const move=(s,producer,change)=>{
    const q={producer,actor:'player',serial:s.inv.serial(producer),minute:10,expected:{},changes:[{id:pack,holder:'player',...change}]}
    assert.equal(s.inv.commit({...q,expected:s.inv.preview(q).expected}).status,'committed')
  }
  for(const broken of [[key],[key,wallet]]){
    const b=played(t),first=b.open()
    assert.ok(first.state.purchase('coffee'))
    move(first,'held-props-and-grips',{kind:'drop',place:{anchor:JSON.stringify(['loose',pack]),city:'Waterloo',room:'exterior',level:0,xyz:[2,0,1],q:[0,0,0,1]}})
    assert.ok(first.state.save())
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    assert.ok(b.open().state.save())
    const now=b.open()
    move(now,'loose-prop',{kind:'move',holder:null,place:{actor:'player',slot:'back'}})
    assert.ok(now.state.save())
    const next=b.open()
    assert.equal(next.data.item?.left,3)
    assert.ok(next.state.property.equip(true))
    delete next.data.item
    assert.ok(next.state.save())
    assert.ok(next.state.purchase('tea'))
  }
})

test('a city that starts over can buy the same phone again',t=>{
  const b=played(t),buy=s=>arrange(s.state,'compact',contact)&&settle(s.state,'compact',s.data.devices.offers.compact.version,contact.id,'player')
  const first=b.open()
  first.data.people[1]={trust:0,met:true,hits:0}
  assert.ok(buy(first))
  for(const k of [key,wallet])b.disk.set(k,half(b.disk.get(k)))
  assert.ok(b.open().state.property.online('phone'))
  const now=b.open()
  assert.ok(buy(now))
  assert.deepEqual([now.data.cash,now.data.devices.phone,b.open().state.property.online('phone')],[1,'compact',true])
})

// The inventory holds vehicle titles, and refuses every save of a city that disagrees.
const vehicles=s=>{
  const api=adapters(s.inv,()=>noon/60000),{settle:pay}=s.state.property
  assert.ok(api.city(s.data))
  s.state.outcome=()=>api.city(s.data)
  return {
    bike:()=>api.motorcycle(pay,()=>{s.data.keys.push('plaza-motorcycle');return s.state.record('Motorcycle',-5500,'plaza')}),
    civic(action){
      const before=structuredClone(s.data.fleet??initial()),{revision,epoch}=before
      const next=step(before,{action,id:'step/'+revision,revision,minute:740+revision,epoch})
      return api.fleet(next,pay,()=>applyFleet(s.state,before,next))&&s.state.save()
    }
  }
}
const bought=['talk','offer','inspect','buy'],parked=[...bought,'register','drive','fuel','park']
for(const [name,lock,act,owns=true] of [
  ['owns the motorcycle','plaza-motorcycle',v=>v.bike()],
  ['owns the Civic','SIM-CIVIC-01',v=>bought.every(v.civic)],
  ['lost the Civic and got it back','SIM-CIVIC-01',v=>[...parked,'leaveKey','loss','report','recover'].every(v.civic)],
  ['sold the Civic','SIM-CIVIC-01',v=>[...parked,'packet','sell'].every(v.civic),false]])
test(`a damaged city still saves, with the same title, for a player who ${name}`,t=>{
  for(const broken of [[key],[key,wallet]]){
    const b=played(t),first=b.open()
    assert.ok(first.state.record('Lottery',30000,'employer'))
    assert.ok(act(vehicles(first)))
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    for(const jobs of [7,8]){
      const page=b.open()
      vehicles(page)
      page.data.jobs=jobs
      assert.ok(page.state.save())
      assert.deepEqual([b.open().data.jobs,page.data.keys.includes(lock)],[jobs,owns])
    }
  }
})

test('a repair is announced again on the next load until the notice has run, then never again',t=>{
  for(const [broken,text] of [[[key],/at your last payment/],[[wallet],/Bank money, other debts and payment history are lost/],[[key,wallet],/start over with \$45/]]){
    const b=played(t)
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    b.open().frame()
    // Closed before it appeared, then while it was on screen.
    assert.match(b.open().said('en-CA',1).join('|'),text)
    const seen=b.open().said()
    assert.equal(seen.length,1)
    assert.match(seen[0],text)
    assert.deepEqual(b.open().said(),[])
  }
})

test('a wallet damaged while the city’s notice is waiting gets its own notice',t=>{
  const unpaid=t=>{
    const b=browser(t),first=b.open()
    first.frame()
    assert.ok(first.state.save())
    return b
  }
  for(const [make,city] of [[played,/at your last payment/],[unpaid,/jobs, keys and classes start over/]]){
    const b=make(t)
    b.disk.set(key,half(b.disk.get(key)))
    const first=b.open()
    first.frame()
    assert.match(first.said('en-CA',1)[0],city)
    b.disk.set(wallet,half(b.disk.get(wallet)))
    const now=b.open(),said=now.said('en-CA',30)
    assert.equal(said.length,2)
    assert.match(said[0],city)
    assert.match(said[1],/^Your wallet was damaged\./)
    now.frame()
    assert.deepEqual(b.open().said(),[])
  }
})

test('a wallet notice nobody saw is still given when the city file is damaged after it',t=>{
  for(const pays of [true,false]){
    const b=played(t)
    b.disk.set(wallet,half(b.disk.get(wallet)))
    const first=b.open()
    first.frame()
    if(pays)assert.ok(first.state.record('Wages',5,'employer'))
    assert.ok(first.state.save())
    b.disk.set(key,half(b.disk.get(key)))
    // Closed before either notice appeared.
    b.open().frame()
    const now=b.open(),said=now.said('en-CA',30)
    now.frame()
    assert.equal(said.length,2)
    assert.match(said[0],pays?/at your last payment/:/jobs, keys and classes start over/)
    assert.match(said[1],/^Your wallet was damaged\./)
    assert.deepEqual(b.open().said(),[])
  }
})

test('a read that fails during a repair leaves the files alone, and the next load repairs them',t=>{
  for(const [broken,unread] of [[[key,wallet],belongings],[[key],belongings],[[key],wallet]]){
    const b=played(t),first=b.open()
    assert.ok(first.state.purchase('coffee'))
    first.data.item.left=1
    assert.ok(first.state.save())
    for(const k of broken)b.disk.set(k,half(b.disk.get(k)))
    const files=[key,wallet].map(k=>b.disk.get(k)),getItem=b.storage.getItem
    let failed=false
    b.storage.getItem=k=>{
      if(k!==unread||failed)return getItem(k)
      failed=true
      throw Error('NotReadableError')
    }
    const now=b.open()
    now.frame()
    assert.ok(failed)
    assert.equal(now.state.save(),false)
    assert.deepEqual([key,wallet].map(k=>b.disk.get(k)),files)
    for(let load=0;load<2;load++){
      const next=b.open()
      assert.deepEqual([next.data.jobs,next.data.item?.left,next.state.property.canUnpack(),next.state.save()],[broken.length>1?0:4,1,true,true])
    }
  }
})

test('a healthy wallet is not counted as damaged when the browser writes dates another way',t=>{
  const b=played(t),first=b.open()
  first.state.money.rental(30000)
  assert.ok(first.state.record('Wages',100,'employer'))
  const revision=id=>first.bank.wallet('player').find(p=>p.id===id).revision
  assert.equal(first.bank.transfer({producer:'deposit',serial:1,actor:'player',reason:'Deposit',place:'Waterloo',instant:noon,
    legs:[{id:cash,cents:-4000,revision:revision(cash)},{id:bank,cents:4000,revision:revision(bank)}]}).status,'committed')
  assert.ok(first.state.save())
  const owing=s=>s.bank.obligations('player').reduce((n,o)=>n+o.remaining,0)
  const has=s=>[s.data.cash,s.bank.balance(bank),owing(s)],before=has(first)
  assert.ok(before.every(n=>n>0))
  const real=Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype,'format')
  t.after(()=>Object.defineProperty(Intl.DateTimeFormat.prototype,'format',real))
  for(const order of ['$2/$3/$1','$3/$2/$1','$1/$2/$3']){
    Object.defineProperty(Intl.DateTimeFormat.prototype,'format',{configurable:true,get(){
      const write=real.get.call(this)
      return x=>write(x).replace(/^(\d{4})-(\d\d)-(\d\d)$/,order)
    }})
    const page=b.open()
    page.frame()
    assert.deepEqual(has(page),before)
    assert.ok(page.state.save())
    assert.deepEqual([page.said(),b.disk.has(aside(wallet)),b.disk.has(aside(key))],[[],false,false])
  }
})

test('a healthy wallet with its dates written month first is kept, even when the city file is damaged',t=>{
  for(const cut of [false,true]){
    const b=played(t),first=b.open()
    first.state.money.rental(30000)
    assert.ok(first.state.record('Wages',100,'employer'))
    const debts=s=>s.bank.obligations('player').reduce((n,o)=>n+o.remaining,0),has=s=>[s.data.cash,debts(s),s.data.jobs],before=has(first)
    const row=JSON.parse(b.disk.get(wallet))
    for(const r of row.data.journal)r.date=r.date.replace(/^(\d{4})-(\d\d)-(\d\d)$/,'$2/$3/$1')
    b.disk.set(wallet,JSON.stringify(row))
    if(cut)b.disk.set(key,half(b.disk.get(key)))
    for(let load=0;load<2;load++){
      const page=b.open()
      page.frame()
      assert.deepEqual([has(page),page.state.save(),b.disk.has(aside(wallet))],[before,true,false])
    }
    assert.ok(b.open().state.record('Lunch',-11,'food-counter'))
    assert.equal(b.open().data.cash,before[0]-11)
  }
})

test('nothing is replaced when there is no room to keep the damaged file',t=>{
  for(const k of [key,wallet]){
    const b=played(t),broken=half(b.disk.get(k))
    b.disk.set(k,broken)
    b.storage.room=100
    const now=b.open()
    now.frame()
    now.data.jobs=9
    assert.equal(now.state.save(),false)
    assert.equal(b.disk.get(k),broken)
    assert.equal(b.disk.has(aside(k)),false)
    assert.match(now.said().join(),/isn’t being saved/)
    // Room again on the next load, so it recovers then.
    b.storage.room=Infinity
    assert.ok(b.open().state.save())
    assert.equal(b.disk.get(aside(k)),broken)
  }
})

test('a damaged city file from before wallets existed starts over, and does not claim the cash was kept',t=>{
  const b=played(t),broken=half(b.disk.get(key))
  b.disk.set(key,broken);b.disk.delete(wallet)
  const now=b.open()
  assert.equal(now.data.cash,45)
  assert.match(now.said()[0],/couldn’t be recovered\. You start over with \$45\./)
  assert.ok(now.state.record('Lunch',-11,'food-counter'))
  assert.equal(b.disk.get(aside(key)),broken)
  assert.deepEqual([b.open().data.cash,b.open().said()],[34,[]])
})

test('a damaged city file waits for a wallet this build cannot read, or another tab’s repair',t=>{
  const b=played(t),good=b.disk.get(key),broken=half(good),record=b.disk.get(wallet)
  const newer=JSON.stringify({...JSON.parse(record),version:2})
  b.disk.set(key,broken);b.disk.set(wallet,newer)
  const old=b.open()
  old.frame()
  assert.equal(old.state.save(),false)
  assert.deepEqual([b.disk.get(key),b.disk.get(wallet),b.disk.has(aside(key))],[broken,newer,false])
  b.disk.set(wallet,record)
  const late=new CityState()
  b.disk.set(key,good)
  late.replaceDamaged(true)
  assert.equal(b.disk.get(key),good)
  assert.equal(late.save(),false)
})

test('a wallet from a newer version is left alone',t=>{
  const b=played(t),newer=JSON.stringify({...JSON.parse(b.disk.get(wallet)),version:2})
  b.disk.set(wallet,newer)
  const now=b.open()
  now.frame()
  assert.equal(now.state.save(),false)
  assert.equal(b.disk.get(wallet),newer)
  assert.equal(b.disk.has(aside(wallet)),false)
})
