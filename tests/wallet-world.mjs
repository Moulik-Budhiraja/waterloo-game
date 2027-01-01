// The shipped game's city, inventory and wallet, with only browser storage faked.
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {connect,accepts as acceptsWallet} from '../src/things/economy/thing.ts'
import {recover} from '../src/things/economy/city.ts'
import {createInventory,accepts as acceptsInventory} from '../src/things/inventory-and-ownership/index.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const wallet='waterloo.thing.1.economy',belongings='waterloo.thing.1.inventory-and-ownership'
export function world(db=new Map(),minute=()=>10){
  const ctrl=new AbortController(),cleanup=[],listeners=[]
  const storage={getItem:k=>db.get(k)??null,setItem(k,v){db.set(k,v)}}
  const inv=createInventory(JSON.parse(db.get(belongings)??'null')??undefined,()=>{
    const data=inv.save()
    assert.ok(acceptsInventory(data),'the saved inventory must replay')
    db.set(belongings,JSON.stringify(data))
  })
  let opening=true
  const city=new CityState({...storage,getItem:k=>opening?recover(storage,storage.getItem(k)):storage.getItem(k)})
  opening=false
  bindCity(city,inv,minute,n=>'citizen/'+n)
  const api=adapters(inv,minute,(ns,n)=>ns+'/'+n)
  api.restoreMeal({item:'renison-token',dirty:0},city.data)
  api.city(city.data);city.outcome=()=>api.city(city.data)
  const record=JSON.parse(db.get(wallet)??'null')
  let snap={status:record?'durable':'empty',record}
  const store={snapshot:id=>id==='economy'?snap:{status:'empty'},watch(id,f){listeners.push(f);return()=>{}}}
  const instance=connect({city:{state:city},saved:record?.data,signal:ctrl.signal,get:id=>id==='save-state'?store:inv,
    checkpoint(){
      const data=instance.save?.()
      if(!data)return
      assert.ok(acceptsWallet(data),'the saved wallet must replay')
      snap={status:'durable',record:{version:1,data}}
      db.set(wallet,JSON.stringify(snap.record))
      listeners.forEach(f=>f(snap))
    },onCleanup:f=>cleanup.push(f)},{city:true,seed:[],authorize:()=>true,instant:Date.UTC(2026,11,19,17)})
  return {city,db,inv,s:instance.service,
    // A reload reads only what reached storage. Pass an earlier belongings()
    // to lose the inventory writes that followed it.
    belongings:()=>db.get(belongings),
    reload:(earlier=db.get(belongings))=>world(new Map([...db,[belongings,earlier]]),minute),
    stop(){ctrl.abort();cleanup.reverse().forEach(f=>f())}}
}
