import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {household,command,advance} from '../src/care.ts'
import {PetWalk} from '../src/pet-walk.ts'
import {CityState} from '../src/city-state.ts'
import {adapter,batch} from '../src/things/economy/city.ts'
import {account,capital,cash,Ledger} from '../src/things/economy/ledger.ts'

const bytes=Uint8Array.from(readFileSync(new URL('../public/assets/scholar.glb',import.meta.url)))
const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer,'')
// The payment-only fixtures also need a readable, initially empty care slot.
test.beforeEach(t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const slots=new Map()
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>slots.get(key)??null,setItem:(key,value)=>slots.set(key,value)
  }})
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage})
})

function createWalk(city){
  const crowd={group:new Group(),models:[,,model],dogs:{routes:new Map(),available:()=>true}}
  const previous=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    return Object.assign(new PetWalk(crowd,{}),{city,visible:()=>true,permitted:()=>true})
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
}

function missedWalk(cents){
  const s=household(),attempts=[],notices=[]
  s.money.player=4500 // Care's last snapshot can differ from the live wallet.
  for(const key of ['talk','offer','promise'])assert.ok(command(s,key,s.revision))
  const dist=[0,1,2,3,4,5,6]
  advance(s,60,dist,false,false)
  advance(s,1,dist,false,false)
  assert.equal(s.phase,'covered')
  assert.equal(s.missed,true)
  const city={
    data:{cash:cents/100},accept:false,
    record(message,amount,party){
      attempts.push([amount,party])
      if(!this.accept)return false
      this.data.cash+=amount
      return true
    }
  }
  const walk=Object.assign(createWalk(city),{s,save(){},notify:text=>notices.push(text.key)})
  const offer=walk.offer({})
  assert.equal(offer.pet,'groceries')
  return {s,city,attempts,offer,notices}
}

test('refused grocery payment preserves the missed walk and permits exactly one paid retry',()=>{
  const {s,city,attempts,offer,notices}=missedWalk(2000)
  const before=structuredClone(s)
  offer.perform()
  assert.deepEqual(attempts,[[-6.5,'grocer']])
  assert.deepEqual(notices,['pet-walk.notice.grocery-payment-failed'])
  notices.length=0
  assert.equal(city.data.cash,20)
  assert.deepEqual(s,before)

  city.accept=true
  offer.perform()
  assert.deepEqual(notices,[])
  assert.equal(city.data.cash,13.5)
  assert.equal(s.revision,before.revision+1)
  assert.equal(s.inventory.groceries,1)
  assert.equal(s.repair,true)
  assert.equal(s.people.Jules.shopping,-1)
  assert.equal(s.money.grocer,650)
  assert.equal(s.money.player,1350)
  const paid=structuredClone(s)
  city.data.cash=18
  offer.perform()
  assert.deepEqual(attempts,[[-6.5,'grocer'],[-6.5,'grocer']])
  assert.deepEqual(notices,[])
  assert.equal(city.data.cash,18)
  assert.deepEqual(s,paid)
})

test('insufficient grocery funds leave care unchanged without attempting payment',()=>{
  const {s,city,attempts,offer,notices}=missedWalk(649)
  const before=structuredClone(s)
  city.accept=true
  offer.perform()
  assert.deepEqual(attempts,[])
  assert.deepEqual(notices,['pet-walk.notice.grocery-cash-short'])
  assert.equal(city.data.cash,6.49)
  assert.deepEqual(s,before)
})

for(const [wallet,cents] of [[true,4500],[true,650],[false,4500]])test(
  `a failed care save retries the original grocery purchase (${wallet?'ledger':'city cash'}, ${cents} cents)`,t=>{
    const care='oak.care.1',missed=missedWalk(cents).s
    const data=new Map([[care,JSON.stringify(missed)]])
    let blocked=true,failures=0,checkpoint
    const store={getItem:key=>data.get(key)??null,setItem(key,value){
      if(key===care&&blocked){failures++;throw Error('Care storage unavailable')}
      data.set(key,value)
    }}
    const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:store})
    t.after(()=>{
      if(original)Object.defineProperty(globalThis,'localStorage',original)
      else delete globalThis.localStorage
    })
    function load(){
      const city=new CityState(store),ledger=new Ledger(checkpoint)
      if(wallet){
        if(!checkpoint){
          const opening=batch(ledger,0)
          opening.ensure(capital);opening.ensure(cash,cents)
        }
        adapter(city,()=>ledger,apply=>{
          apply(batch(ledger,1))
          checkpoint=structuredClone(ledger.save())
          return true
        },()=>true,false)
      }
      const walk=createWalk(city)
      return {walk,city,s:walk.s,ledger}
    }
    const first=load()
    first.walk.offer({}).perform()
    assert.equal(failures,1)
    assert.equal(first.city.data.cash,(cents-650)/100)
    assert.equal(first.s.inventory.groceries,1)
    assert.equal(JSON.parse(store.getItem(care)).repair,false)
    const paid=first.ledger.sequence
    blocked=false
    const retry=load()
    // An earlier wallet checkpoint can predate the city's receipt mirror.
    if(wallet)delete retry.city.data.groceryReceipt
    // The automatic walk can advance the care revision before the next offer.
    advance(retry.s,1,[0,1,2,3,4,5,6],false,false)
    assert.ok(retry.s.revision>missed.revision)
    const offer=retry.walk.offer({})
    offer.perform()
    offer.perform()
    const back=load()
    assert.equal(back.city.data.cash,(cents-650)/100)
    assert.equal(back.city.data.history.length,1)
    assert.equal(back.ledger.sequence,paid)
    assert.equal(back.s.repair,true)
    assert.equal(back.s.people.Jules.shopping,-1)
    assert.equal(back.s.inventory.groceries,1)
    assert.equal(back.s.money.grocer,650)
    assert.equal(back.s.money.player,cents-650)
    assert.equal(back.walk.offer({}),undefined)
    assert.ok(back.s.money.groceryReceipt)
    assert.equal(back.s.money.groceryReceipt,first.s.money.groceryReceipt)
    assert.equal(back.city.data.groceryReceipt,back.s.money.groceryReceipt)
    if(wallet){
      assert.equal(back.ledger.positions.get(account('grocer','cash','purse')).cents,650)
      assert.ok(back.city.money.charged(back.s.money.groceryReceipt))
    }
  })

test('another dog or another promised start gets a separate grocery receipt',()=>{
  const receipts=new Set()
  for(const [index,started] of [[0,0],[1,0],[0,123.5]]){
    const {s}=missedWalk(4500)
    s.index=index;s.started=started
    const wallet={cents:4500,charged:id=>receipts.has(id),pay(cost,id){
      assert.equal(cost,650)
      receipts.add(id)
      return true
    }}
    assert.ok(command(s,'groceries',s.revision,wallet))
    assert.equal(s.money.player,3850)
    assert.ok(receipts.has(s.money.groceryReceipt))
  }
  assert.equal(receipts.size,3)
})
