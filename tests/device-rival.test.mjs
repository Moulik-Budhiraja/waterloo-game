import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Object3D} from 'three'
import {Devices} from '../src/device-services.ts'
import {CityState} from '../src/city-state.ts'
import {arrange,equipment} from '../src/device-market.ts'

// Exercise the actual dialogue callbacks with an unreachable receiving hand.
// The browser replay covers the animated rigs and successful contact.
for(const key of ['fold','large'])test(key+' stays listed when the rival misses or leaves',()=>{
  let saved,choices=[]
  const store={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  const state=new CityState(store)
  const resident=(id,x,z)=>({id,x,y:0,z,action:'talk',actor:{person:{
    group:new Object3D(),bones:{HandR:new Object3D()},pose(){}
  }}})
  const seller=resident(100067,247.2,-244.65),buyer=resident(100068,248.4,-245.25)
  const hand=buyer.actor.person
  const devices=Object.create(Devices.prototype)
  const city=devices.city={
    state,p:{x:246.29,y:0,z:-244.25,elapsed:0,grounded:true},
    crowd:{selected:[seller,buyer],hold:seller.id,encounters:{active:new Map()},flee:new Map(),
      phys:{move:(x,z,y,dx,dz)=>[x+dx,z+dz]}},
    near:()=>true,facing:()=>true,show:(_,line,list)=>{choices=list},talk(){},
    close:()=>{devices.inspecting=undefined},
    life:{visible:()=>true,hands:{present:(actor,point)=>point.clone().setY(actor===hand ? .7 : 1.21)}}
  }
  devices.mobile=new Object3D()
  devices.notebook=new Object3D()
  arrange(state,key,{id:seller.id,x:seller.x,z:seller.z,place:'University Shops Plaza'})
  devices.conversation(seller,choices)
  const choose=label=>choices.find(([name])=>name===label)[1]()
  choose('Inspect '+equipment[key].name)
  choose('Pass')
  const unsold=()=>{
    assert.equal(devices.a.offers[key].buyer,undefined)
    assert.equal(new CityState(store).data.devices.offers[key].buyer,undefined)
    assert.equal(state.data.cash,45)
    assert.equal(devices.a.inbox.length,1)
  }
  unsold()
  for(let i=1;i<=45;i++){
    city.p.elapsed=i/24
    devices.tick()
    unsold()
  }
  assert(Math.hypot(seller.x-buyer.x,seller.z-buyer.z)<.9)
  choose('Leave')
  city.p.elapsed+=.04
  devices.tick()
  unsold()
})
