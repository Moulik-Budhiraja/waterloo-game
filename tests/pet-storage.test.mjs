import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {CityState} from '../src/city-state.ts'
import {household,profile,advance,command} from '../src/care.ts'
import {registerHooks} from 'node:module'

const hook=registerHooks({load(url,context,next){
  if(url.endsWith('/src/people.ts'))return {shortCircuit:true,format:'module',
    source:"import {Group} from 'three'; export function contact(){}; export class Person{group=new Group();resident(){return this}}"}
  return next(url,context)
}})
const {PetWalk,courtWalk}=await import('../src/pet-walk.ts').finally(()=>hook.deregister())

const key='oak.care.1'
function load(t,raw,denied=false){
  const data=new Map(raw===null?[]:[[key,raw]])
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem(k){
      if(denied){denied=false;throw Error('denied')}
      return data.get(k)??null
    },
    setItem(k,v){data.set(k,v)}
  }})
  const open=()=>new PetWalk({group:new Group(),models:[,,new Group()],dogs:{routes:new Map()}},{})
  return {walk:open(),data,open}
}

test('an older Moss walk restores trust, remaining exercise and the interrupted lead handoff',t=>{
  const old=household()
  old.index=1;old.revision=13;old.phase='walking';old.pets[1].handler='player'
  old.people.Mina.trust=70;old.pets[1].left=206
  delete old.fit;delete old.fitting
  const {walk,open}=load(t,JSON.stringify(old))
  assert.equal(walk.s.phase,'pending')
  assert.equal(walk.s.fit,0)
  assert.equal(walk.s.fitting,false)
  assert.equal(profile(walk.s).name,'Moss')
  assert.equal(walk.s.pets[1].left,206)
  assert.equal(walk.s.people.Mina.trust,70)
  walk.save()
  assert.deepEqual(open().s,walk.s)
})

for(const [label,patch] of [
  ['invalid dog index',{index:2}],['missing pets',{pets:null}],['empty owner',{people:{}}],
  ['unknown phase',{phase:'gone'}],['broken lead',{end:[0,1]}],['invalid counts',{inventory:{...household().inventory,bags:-1}}],
  ['missing meal status',{phase:'hungry',pets:household().pets.map(p=>({...p,meal:undefined}))}],
  ['invalid walk timer',{phase:'waiting',started:'later'}],
  ['malformed JSON',null]
])test('damaged pet care data can reopen safely and keeps a backup for '+label,t=>{
  const raw=patch?JSON.stringify({...household(),...patch}):'{'
  const {walk,data}=load(t,raw)
  assert.equal(profile(walk.s).name,'Fern')
  assert.deepEqual(walk.s,household())
  walk.save()
  assert.equal(data.get(key+'.invalid'),raw)
  assert.equal(data.get(key),JSON.stringify(household()))
})

test('a denied first read cannot erase an existing dog walk on pagehide',t=>{
  const raw=JSON.stringify({...household(),index:1,phase:'talk'})
  const {walk,data}=load(t,raw,true)
  walk.save()
  assert.equal(data.get(key),raw)
})

test('closing a stale tab preserves the newer dog walk',t=>{
  const {walk,data,open}=load(t,null)
  walk.save()
  const newer=open()
  newer.s.phase='talk';newer.s.revision++
  newer.save()
  walk.save()
  assert.equal(data.get(key),JSON.stringify(newer.s))
})

test('a Moss conversation without inventory keeps the conversation, trust and revision',t=>{
  const state=household()
  state.index=1;state.phase='talk';state.revision=55;state.pets[1].trust=72
  delete state.inventory
  const {walk,open,data}=load(t,JSON.stringify(state))
  assert.equal(walk.s.phase,'talk')
  assert.deepEqual(walk.s.inventory,household().inventory)
  walk.save()
  const restored=open().s
  assert.equal(restored.revision,55)
  assert.equal(restored.index,1)
  assert.equal(restored.pets[1].trust,72)
  assert.equal(data.has(key+'.invalid'),false)
})

test('missing care counters get defaults without resetting existing zeroes',t=>{
  const state=household()
  state.phase='accepted';state.revision=6;state.inventory.water=0
  delete state.inventory.spare
  delete state.money
  const {walk}=load(t,JSON.stringify(state))
  assert.equal(walk.s.revision,6)
  assert.equal(walk.s.inventory.water,0)
  assert.equal(walk.s.inventory.spare,2)
  assert.deepEqual(walk.s.money,household().money)
})

function interact(walk){
  walk.visible=()=>true
  walk.open=true
  return walk.offer({})
}
function missedWalk(){
  const s=household()
  s.time=12.5
  for(const key of ['talk','offer','promise'])assert.ok(command(s,key,s.revision))
  advance(s,61,courtWalk().times,false,false)
  assert.equal(s.phase,'covered')
  return s
}

test('closing an untouched tab leaves a fresh slot free for the tab being played',t=>{
  const {walk,open,data}=load(t,null)
  const idle=open()
  idle.save()
  assert.equal(data.has(key),false)
  interact(walk).perform()
  idle.save()
  assert.equal(open().s.phase,'talk')
})

for(const reverse of [false,true]){
  test('a stale grocery offer cannot charge or overwrite a newer position at the same revision, winner opened '+(reverse?'second':'first'),t=>{
    const {walk,open,data}=load(t,JSON.stringify(missedWalk()))
    const [winner,other]=reverse?[open(),walk]:[walk,open()]
    const notices=[]
    other.notify=text=>notices.push(text.key)
    other.city=new CityState(localStorage)
    const offer=interact(other)
    assert.equal(offer.pet,'groceries')
    advance(winner.s,.5,winner.route.times,false,false)
    assert.equal(winner.s.revision,other.s.revision)
    assert.notEqual(winner.s.t,other.s.t)
    winner.save()
    offer.perform()
    assert.equal(other.city.data.cash,45)
    assert.equal(other.s.inventory.groceries,0)
    assert.deepEqual(notices,['pet-walk.notice.save-conflict'])
    assert.equal(data.get(key),JSON.stringify(winner.s))
    const retry=open()
    retry.city=new CityState(localStorage)
    interact(retry).perform()
    winner.save()
    assert.equal(new CityState(localStorage).data.cash,38.5)
    assert.equal(open().s.inventory.groceries,1)
    assert.equal(open().s.repair,true)
  })
}

test('a stale care action stops before committing any change and reports the conflict once',t=>{
  const {walk,open}=load(t,null)
  const other=open(),notices=[]
  walk.notify=text=>notices.push(text.key)
  const talk=interact(walk)
  interact(other).perform()
  talk.perform()
  talk.perform()
  assert.equal(walk.s.phase,'idle')
  assert.deepEqual(notices,['pet-walk.notice.save-conflict'])
})

test('unsaved care warns once and retries at most once a second until storage recovers',t=>{
  const {walk,open}=load(t,null)
  const notices=[]
  walk.notify=text=>notices.push(text.key)
  walk.crowd.selected=[]
  let writes=0
  const write=localStorage.setItem
  localStorage.setItem=()=>{writes++;throw Error('storage full')}
  interact(walk).perform()
  for(let i=0;i<180;i++)walk.step(1/60,{},0,720)
  assert.ok(writes>=2&&writes<=4,'writes: '+writes)
  assert.deepEqual(notices,['pet-walk.notice.save-failed'])
  localStorage.setItem=write
  for(let i=0;i<65;i++)walk.step(1/60,{},0,720)
  assert.equal(open().s.phase,'talk')
})

for(const via of ['city','ledger'])test('startup restores a paid grocery order after Mina has returned, via '+via,t=>{
  const s=missedWalk()
  advance(s,230,courtWalk().times,false,false)
  assert.equal(s.phase,'returned')
  const {walk,open}=load(t,JSON.stringify(s))
  const receipt='oak/groceries/0/12.5'
  const city=walk.city=new CityState(localStorage)
  city.data.cash=0
  if(via==='city')city.data.groceryReceipt=receipt
  else city.money={charged:id=>id===receipt,flush:()=>true}
  walk.restoreGroceries()
  assert.equal(city.data.cash,0)
  assert.equal(city.data.history.length,0)
  const again=open()
  again.city=city
  again.restoreGroceries()
  assert.equal(again.s.phase,'returned')
  assert.equal(again.s.revision,s.revision+1)
  assert.equal(again.s.inventory.groceries,1)
  assert.equal(again.s.repair,true)
  assert.equal(again.s.money.groceryReceipt,receipt)
  assert.equal(again.s.money.player,0)
  assert.equal(again.s.money.grocer,650)
  assert.equal(again.s.people.Jules.shopping,-1)
  assert.equal(interact(again).pet,'water')
})

test('startup ignores grocery receipts for other dogs or promises',t=>{
  const s=missedWalk()
  const {walk}=load(t,JSON.stringify(s))
  walk.city=new CityState(localStorage)
  for(const receipt of ['oak/groceries/1/12.5','oak/groceries/0/9']){
    walk.city.data.groceryReceipt=receipt
    walk.restoreGroceries()
    assert.deepEqual(walk.s,s)
  }
})
