import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {CityState,key as cityKey} from '../src/city-state.ts'
import {PetWalk} from '../src/pet-walk.ts'
import {account,connect,descriptor,Ledger} from '../src/things/economy/thing.ts'
import {accepts,createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'
import {createStore} from '../src/things/save-state/store.ts'

const bytes=Uint8Array.from(readFileSync(new URL('../public/assets/scholar.glb',import.meta.url)))
const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer,'')
const care='oak.care.1',wallet='waterloo.thing.1.economy',inventory='inventory-and-ownership'
const grocer=account('grocer','cash','purse')
function game(t,economy=true){
  const storage=new Map(),denied=[],calls=new Map()
  let refuse=()=>false
  const backend={getItem:k=>storage.get(k)??null,setItem(k,v){
    const n=(calls.get(k)??0)+1
    calls.set(k,n)
    if(refuse(k,n)){denied.push(k);throw Error('Quota exceeded')}
    storage.set(k,v)
  }}
  for(const [name,value] of Object.entries({localStorage:backend,document:{createElement:()=>createCanvas(96,96)}})){
    const original=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(original)Object.defineProperty(globalThis,name,original);else delete globalThis[name]})
  }
  function load(){
    const city=new CityState(),ctrl=new AbortController()
    const db=createStore([{id:'economy',...descriptor},{id:inventory,version:1,accepts}])
    const store=db.connect(ctrl.signal)
    const inv=createInventory(db.read(inventory)?.data,()=>db.write(inventory,{version:1,data:inv.save()}))
    const crowd={selected:[],group:new Group(),models:[,,model],dogs:{routes:new Map()},
      phys:{plan:{floor:()=>0,at:()=>undefined},wet:()=>false,blocked:()=>false}}
    const walk=new PetWalk(crowd,{})
    walk.city=city
    walk.visible=()=>true
    const api=adapters(inv,()=>720)
    walk.property=()=>api.care(walk.s)
    assert.ok(walk.property())
    if(economy){
      const e=connect({saved:db.read('economy')?.data,city:{state:city,life:{pets:walk}},signal:ctrl.signal,
        get:id=>id==='save-state'?store:inv,onCleanup(){},
        checkpoint(){db.write('economy',{version:1,data:e.save()})}
      },{city:true,seed:[],instant:10,authorize:()=>true})
    }
    const p={heading:0,x:0,y:0,z:0}
    const step=dt=>walk.step(dt,p,0,720)
    const act=key=>{
      const offer=walk.offer(p)
      assert.equal(offer?.pet,key)
      offer.perform()
    }
    function miss(){
      step(0)
      for(const key of ['talk','offer','promise'])act(key)
      step(60);step(1)
      assert.equal(walk.s.phase,'covered')
      assert.ok(walk.s.missed)
    }
    function check(count){
      const {s}=walk
      assert.equal(city.data.cash,45-count*6.5)
      assert.equal(city.data.historyText?.filter(row=>row?.field.key==='pet-walk.history.groceries-for-mina').length??0,count)
      assert.equal(s.money.player,4500-count*650)
      assert.equal(s.money.grocer,count*650)
      assert.equal(s.inventory.groceries,count)
      assert.equal(inv.at('oak/groceries').length,count)
      assert.equal(s.repair,count>0)
      if(economy){
        const ledger=new Ledger(JSON.parse(storage.get(wallet)??'{}').data)
        assert.equal(ledger.positions.get(grocer)?.cents??0,count*650)
        assert.equal([...ledger.bySequence.values()].filter(r=>r.entries.some(e=>e.id===grocer&&e.delta===650)).length,count)
      }else assert.equal(storage.has(wallet),false)
    }
    return {walk,city,act,step,miss,check}
  }
  return {load,denied,block(fn=()=>false){refuse=fn;calls.clear()}}
}

test('a denied city cash write cannot grant groceries or leave a debit for the next save',t=>{
  const {load,block,denied}=game(t,false)
  const first=load()
  first.miss()
  block(k=>k===cityKey)
  first.act('groceries')
  first.walk.save()
  block()
  const retry=load()
  retry.check(0)
  first.check(0)
  assert.equal(first.city.data.groceryReceipt,undefined)
  assert.deepEqual(denied,[cityKey])
  retry.act('groceries')
  load().check(1)
  load().check(1)
})
