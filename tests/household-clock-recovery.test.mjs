import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Scene} from 'three'
import {action,carry,clock,path,start} from '../src/household.ts'
const hook=registerHooks({load(url,context,next){
  if(url.endsWith('/level-of-detail/cold.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export const loadCold=async()=>({scene:new Group()})"}
  if(url.endsWith('/src/people.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export class Person{group=new Group();owner(){return this}}"}
  return next(url,context)
}})
const {neighbours}=await import('../src/neighbours.ts').finally(()=>hook.deregister())
const {CityState}=await import('../src/city-state.ts')
const {Learning,enrol}=await import('../src/learning.ts')
const {begin,enrolled}=await import('../src/things/email-and-notices/journal.ts')
const {createStore}=await import('../src/things/save-state/store.ts')
const {install}=await import('../src/things/game-clock/live.ts')
const {accepts}=await import('../src/things/game-clock/index.ts')
const economy=await import('../src/things/economy/thing.ts')
const {createInventory}=await import('../src/things/inventory-and-ownership/index.ts')
const {resolve}=await import('../src/things/localized-text-system/index.ts')
const local={year:2026,month:12,day:17,minute:1022,dayOfWeek:4}
const home='waterloo.households.v1',time='waterloo.thing.1.game-clock',cityKey='waterloo.city.1'

function world(t){
  const old=['window','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{for(const [k,d] of old)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]})
  const initial=start(local)
  clock(initial,local)
  const rows=new Map([[home,JSON.stringify(initial)]])
  const storage={getItem:k=>rows.get(k)??null,setItem(k,v){
    if(this.block===k)throw Error('write unavailable')
    rows.set(k,v)
  }}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  globalThis.window=new EventTarget()
  const read=k=>JSON.parse(storage.getItem(k))
  async function open({wallet=false}={}){
    const town={people:['p0001','p0002','p0003','p0004','p0026','p0005','p0016','p0006','p0027'].map(id=>({id,name:id,shift:null})),
      households:[{id:'h0001',incomeBand:1}]}
    const p={x:1,y:0,z:0,elapsed:1,grounded:true}
    const city={p,state:new CityState(storage),allows:()=>true,close(){},notify(field){city.notice=field},drive:{},
      atTill:()=>false,crowd:{encounters:{active:new Map()},flee:new Map()},life:{},otherDuty:()=>false,panel:{dataset:{},querySelector:()=>({}),contains:()=>true},
      show(_,lines,choices){city.lines=lines;city.choices=choices}}
    const homes=await neighbours(new Scene(),{height:()=>0},p,{visible:()=>true},{},{},local,{},city,town)
    const ctrl=new AbortController(),id='game-clock'
    t.after(()=>ctrl.abort())
    const store=createStore([{id,version:1,accepts},{id:'economy',version:1,accepts:economy.accepts}],()=>storage)
    const saved=store.read(id)?.data
    const service=store.connect(ctrl.signal)
    const checkpoint=()=>store.write(id,{version:1,data:live.save()})
    const ctx={city,saved,signal:ctrl.signal,clock:{},get:()=>service,onCleanup(){},checkpoint}
    const weather={choice:{},value:{storm:false},project(){},set(){}}
    const live=install(ctx,{homes,weather,transit:{trains:[],syncTime(){}},refresh(){}},Date.parse('2026-12-17T22:02:00Z'))
    city.clock=()=>live.service.now().minuteOfDay
    city.workDay=()=>live.service.now().dayKey
    if(wallet){
      const inventory=createInventory(undefined,()=>{},ctrl.signal)
      const books=economy.connect({...ctx,saved:store.read('economy')?.data,get:k=>k==='save-state'?service:inventory,
        checkpoint(){store.write('economy',{version:1,data:books.save()})}},
        {city:true,seed:[],authorize:()=>true,instant:live.service.now().instant})
      books.service.attachClock(live.service)
    }
    function accept(){
      homes.act()
      city.choices[0][1]()
      city.choices[0][1]()
      assert.equal(homes.s.phase,'agreed')
    }
    function wait(){
      city.state.data.learning=enrol(city.workDay()*1440+city.clock())
      new Learning(city,{}).page()
      city.choices.find(([label])=>label==='Wait until class')[1]()
    }
    return {homes,city,live,checkpoint,accept,wait}
  }
  return {open,read,rows,storage}
}

for(const winner of [0,1])test('a dismissed conflict cannot journal over a completed delivery from tab '+(winner+1),async t=>{
  const {open,read,rows}=world(t)
  const tabs=[await open(),await open()],done=tabs[winner],other=tabs[1-winner]
  done.accept()
  const s=done.homes.s
  assert.ok(action(s,'pickup',s.revision))
  for(const q of path.slice(1))carry(s,q,true)
  assert.ok(action(s,'drop',s.revision))
  assert.ok(done.homes.save())
  const delivered=rows.get(home)
  other.accept()
  other.homes.act()
  other.wait()
  assert.equal(other.live.api.pending(),undefined)
  assert.equal(other.city.clock(),1022)
  assert.match(resolve(other.city.notice,'en-CA').text,/reload/i)
  assert.match(resolve(other.city.lines[0],'fr-CA').text,/recharg/i)
  other.city.state.data.jobs=8
  assert.ok(other.city.state.save())
  assert.equal(read(cityKey).jobs,8)
  other.checkpoint()
  assert.equal(read(time).data.journal,undefined)
  const back=await open()
  assert.equal(back.homes.s.phase,'delivered')
  assert.equal(rows.get(home),delivered)
})

for(const legacy of [false,true])test('recover a partial clock write with '+(legacy?'a legacy journal':'the expected household bytes'),async t=>{
  const {open,read,storage,rows}=world(t)
  const tab=await open()
  tab.accept()
  const before=rows.get(home)
  storage.block=home
  tab.wait()
  storage.block=undefined
  const saved=read(time)
  assert.equal(saved.data.journal.home.phase,'retry')
  if(legacy)delete saved.data.journal.priorHome
  else assert.equal(saved.data.journal.priorHome,before)
  rows.set(time,JSON.stringify(saved))
  assert.ok(accepts(saved.data))
  const back=await open()
  assert.equal(back.homes.s.phase,'retry')
  assert.equal(read(home).clockTransaction,saved.data.journal.id)
  assert.equal(back.live.api.pending(),undefined)
  assert.ok(back.city.state.save())
})

test('a recovery journal cannot replace a different household with the same revision or replay its city data',async t=>{
  const {open,read,storage,rows}=world(t)
  const tab=await open()
  tab.accept()
  storage.block=home
  tab.wait()
  storage.block=undefined
  const changed=read(home)
  changed.position.x+=1
  rows.set(home,JSON.stringify(changed))
  const city=read(cityKey)
  delete city.clockTransaction
  city.cash=31.25
  rows.set(cityKey,JSON.stringify(city))
  const back=await open()
  assert.deepEqual(read(home),changed)
  assert.equal(back.homes.s.phase,'agreed')
  assert.equal(back.city.state.data.cash,31.25)
  assert.equal(back.live.api.pending(),undefined)
  assert.match(resolve(back.city.notice,'en-CA').text,/reload/i)
  assert.ok(back.city.state.save())
  back.checkpoint()
  assert.equal(read(time).data.journal,undefined)
})

test('a course kept by the clock journal keeps the record its letters come from',async t=>{
  const {open,read,storage}=world(t)
  const {city,live}=await open(),d=city.state.data
  begin(d)
  storage.block=cityKey
  d.learning=enrol(city.workDay()*1440+city.clock());enrolled(d)
  assert.equal(city.state.save(),false)
  new Learning(city,{}).page()
  city.choices.find(([label])=>label==='Wait until class')[1]()
  storage.block=undefined
  assert.ok(live.api.pending())
  const {first}=d.learning,back=await open()
  assert.equal(back.city.state.data.learning.first,first)
  assert.deepEqual(back.city.state.data.notices,[{serial:1,kind:'enrolled',at:first-1018,first}])
  assert.deepEqual(read(cityKey).notices,back.city.state.data.notices)
})

test('waiting day after day keeps one skip receipt, and an older save drops the rest',async t=>{
  const {open,read,rows}=world(t)
  const tab=await open(),first=[]
  for(let day=0;day<4;day++){
    assert.ok(tab.city.elapse(1440,'rest'))
    const {receipts}=read(time).data
    assert.equal(receipts.length,1)
    first.push(receipts[0])
  }
  tab.checkpoint()
  // Earlier versions kept every receipt, and refused waits could push the
  // request numbers past the saved revision.
  const old=read(time)
  old.data.retired=[]
  old.data.receipts=first.map((row,i)=>{
    const id=String(old.data.revision+i)
    return ['game/'+id,row[1],{...row[2],id}]
  })
  assert.ok(accepts(old.data))
  rows.set(time,JSON.stringify(old))
  const back=await open()
  back.live.ready()
  assert.deepEqual(read(time).data.receipts.map(r=>r[0]),['game/'+(old.data.revision+3)])
  const before=back.live.service.now().instant
  for(let i=1;i<4;i++){
    assert.ok(back.city.elapse(60,'rest'))
    assert.equal(back.live.service.now().instant,before+i*3600000)
    assert.equal(read(time).data.receipts.length,1)
  }
})

test('a new game whose first act is a wait can still save the city',async t=>{
  const {open,read}=world(t)
  const tab=await open({wallet:true})
  assert.ok(tab.city.elapse(30,'rest'))
  assert.equal(tab.live.api.pending(),undefined)
  assert.equal(read(time).data.journal,undefined)
  tab.city.state.data.jobs=3
  assert.ok(tab.city.state.save())
  assert.equal(read(cityKey).jobs,3)
})

test('a tab whose clock was saved over says so once, and will not skip time it cannot keep',async t=>{
  const {open,rows}=world(t)
  const idle=await open(),played=await open()
  const notices=[]
  played.city.notify=field=>notices.push(resolve(field,'en-CA').text)
  const step=tab=>{for(let i=0;i<50;i++)tab.live.service.step(.1);tab.checkpoint()}
  step(idle)
  const kept=rows.get(time)
  step(played);step(played)
  assert.equal(notices.length,1)
  assert.match(notices[0],/another tab. Reload/)
  const before=played.live.service.now().instant
  assert.ok(!played.city.elapse(60,'rest'))
  assert.equal(played.live.service.now().instant,before)
  assert.equal(rows.get(time),kept)
})
