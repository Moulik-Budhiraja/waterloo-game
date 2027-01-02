import test from 'node:test'
import assert from 'node:assert/strict'

// Every receipt posted or replayed asks for its date once.
let posted=0,watching=false,work=0
const {DateTimeFormat}=Intl
Intl.DateTimeFormat=class extends DateTimeFormat{
  get format(){const f=super.format;return v=>{posted++;return f(v)}}
}
// The size of everything written as text, read back or copied.
const {stringify,parse}=JSON,clone=globalThis.structuredClone
JSON.stringify=(...a)=>{const s=stringify(...a);if(watching)work+=s?.length??0;return s}
JSON.parse=(s,...a)=>{if(watching)work+=s.length;return parse(s,...a)}
globalThis.structuredClone=(v,...a)=>{if(watching)work+=stringify(v)?.length??0;return clone(v,...a)}

const {CityState}=await import('../src/city-state.ts')
const {connect,descriptor}=await import('../src/things/economy/thing.ts')
const {recover}=await import('../src/things/economy/city.ts')
const {createInventory,accepts}=await import('../src/things/inventory-and-ownership/index.ts')
const {bindCity}=await import('../src/things/inventory-and-ownership/city.ts')
const {createStore}=await import('../src/things/save-state/store.ts')
const {checkpoints}=await import('../src/things/feature-modules/storage.ts')

const keys={city:'waterloo.city.1',wallet:'waterloo.thing.1.economy',belongings:'waterloo.thing.1.inventory-and-ownership'}
const instant=Date.UTC(2026,11,19,17)
// The shipped city, inventory, wallet and store. Only browser storage is faked.
function world(t,disk=new Map()){
  const ctrl=new AbortController(),rules={full:false}
  t.after(()=>ctrl.abort())
  const backend={getItem:k=>disk.get(k)??null,setItem(k,v){if(rules.full)throw Error('full');disk.set(k,v)}}
  const wallet={id:'economy',...descriptor,setup(){}},belongings={id:'inventory-and-ownership',version:1,accepts,setup(){}}
  const store=createStore([wallet,belongings],()=>backend),open=checkpoints(store),state=store.connect(ctrl.signal)
  const city=new CityState({...backend,getItem:k=>recover(backend,backend.getItem(k))})
  city.store=backend
  const mine=open(belongings,assert.fail),money=open(wallet,assert.fail)
  let inv
  inv=createInventory(mine.saved,()=>{if(inv)mine.write(inv.save())},ctrl.signal)
  const instance=connect({city:{state:city},saved:money.saved,signal:ctrl.signal,get:id=>id==='save-state'?state:inv,
    checkpoint(){money.write(instance.save())},onCleanup(){}},{city:true,seed:[],authorize:()=>true,instant})
  let minute=Math.floor(instant/60000)+disk.size
  bindCity(city,inv,()=>minute++,n=>'citizen/'+n)
  assert.ok(city.save())
  return {city,inv,disk,rules,instance,state}
}
let order=0
function meal({city}){
  const paid=city.record('Delivered an order',20,'customer/1','order/'+ ++order),bought=city.purchase('coffee')
  delete city.data.item
  return [paid,bought,city.save()]
}
function measure(w){
  posted=work=0;watching=true
  try{assert.deepEqual(meal(w),[true,true,true])}finally{watching=false}
  return {posted,work}
}

test('a meal costs the same after a long game as after a short one',t=>{
  const w=world(t)
  for(let i=0;i<10;i++)meal(w)
  const early=measure(w)
  for(let i=0;i<90;i++)meal(w)
  const late=measure(w)
  assert.equal(late.posted,early.posted,'an old receipt was checked again')
  assert.ok(late.work<early.work*1.1,'text and copies grew from '+early.work+' to '+late.work+' characters')
})

test('reused text saves exactly what JSON.stringify would',t=>{
  const w=world(t)
  function check(){
    for(const key of Object.values(keys))assert.equal(w.disk.get(key),stringify(parse(w.disk.get(key))))
    assert.equal(w.disk.get(keys.city),stringify(w.city.data))
    assert.equal(w.disk.get(keys.wallet),stringify({version:1,data:w.instance.save()}))
    assert.equal(w.disk.get(keys.belongings),stringify({version:1,data:w.inv.save()}))
  }
  function buy(){
    assert.ok(w.city.purchase('coffee'));check()
    // The wallet's copy of the city belongs to the payment.
    assert.equal(parse(w.disk.get(keys.wallet)).data.legacy.city,w.disk.get(keys.city))
    delete w.city.data.item
    assert.ok(w.city.save());check()
  }
  for(let i=0;i<5;i++)buy()
  // Text that needs escaping twice, a value JSON leaves out, and the marker used to place the receipts.
  for(const note of ['é"\\\n\u2028\ud800',undefined,'\u0000rows']){
    w.city.data.note=note
    buy()
  }
})

test('a receipt swapped into a save that already passed is refused',t=>{
  const w=world(t),check=descriptor.accepts
  for(let i=0;i<3;i++)meal(w)
  for(const [accepted,read,rows] of [[check,()=>w.instance.save(),'journal'],[accepts,()=>w.inv.save(),'entries']]){
    const saved=read()
    assert.ok(accepted(saved))
    const last=saved[rows].at(-1),forged=clone(last)
    if(rows==='journal')forged.entries[0].after+=100
    else forged.request.changes[0].id='missing'
    saved[rows][saved[rows].length-1]=forged
    assert.equal(accepted(saved),false)
    // Frozen is not the same as checked: only rows this page froze itself count.
    saved[rows][saved[rows].length-1]=Object.freeze(forged)
    assert.equal(accepted(Object.freeze(saved)),false)
    assert.ok(accepted(read()))
  }
})

test('purchases made while storage is full survive the first save that fits',t=>{
  const w=world(t)
  for(let i=0;i<3;i++)meal(w)
  const before=new Map(w.disk),cash=w.city.data.cash
  w.rules.full=true
  for(let i=0;i<2;i++)assert.equal(meal(w).at(-1),false)
  assert.deepEqual(w.disk,before)
  // A reward that saves separately is all or nothing.
  assert.equal(w.city.record('Bottle return',1,'store','bottle/1',undefined,undefined,true),false)
  assert.equal(w.city.data.cash,cash+34)
  w.rules.full=false
  assert.ok(w.city.save())
  const next=world(t,new Map(w.disk))
  assert.equal(next.city.data.cash,cash+34)
  assert.deepEqual(next.inv.audit(),w.inv.audit())
  assert.deepEqual(meal(next),[true,true,true])
})
