import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function setup(member=false){
  const activity=createActivity(),car={body:0,parking:{key:'lot/4'}}
  registerOwners(activity)
  const data={keys:member?['lot/4']:[],taken:[],cash:45}
  const events=[]
  let menu
  const city=Object.assign(Object.create(Connections.prototype),{
    activity,crowd:{encounters:{},phys:{}},p:{grounded:true,elapsed:1},drive:{nearby:()=>car},
    state:{data,access(){events.push('access');return true}},panel:{hidden:true},
    enabled:()=>true,counter:()=>undefined,devices:{client:'Phone',access:()=>false,options(){}},
    passage:{bound:()=>true,preview(c,rear=false){assert.equal(c,car);assert.equal(rear,false);return this.front},
      start(door,authorize){assert.equal(door,this.front);events.push('entry');authorize()}},
    home(_summary,choices){
      menu=choices
      this.panel.hidden=false
      activity.sync('phone',{focus:{owner:'phone',page:'phone-home'}})
    },
    close(){this.panel.hidden=true;activity.sync('phone',{focus:null})},
    show(){events.push('purchase menu')},notify(field){events.push(field.key)}
  })
  return {city,events,offer(){city.phone();return menu.find(([name])=>name==='Sedan')?.[1]}}
}

for(const [prior,status,fee] of [[undefined,'$12 access',12],[true,'Member',0],[false,'Stolen',0]]){
  test(`Local listings shows ${status} for a sedan costing $${fee} to enter`,()=>{
    const state=new CityState({getItem:()=>null,setItem(){}})
    bindCity(state,createInventory(),()=>720,n=>'resident/'+n)
    const key='lot/4',car={body:0,x:0,z:-4,parking:{key}}
    if(prior!==undefined)assert.ok(state.access(key,prior,[]))
    const before=state.data.cash
    let listing
    const city=Object.assign(Object.create(Connections.prototype),{
      state,p:{x:0,z:0},cam:{yaw:0},motors:{map:{around:()=>[car]}},
      crowd:{phys:{plan:{layouts:[]}}},remote:()=>true,
      show(_title,lines){listing=english(lines[1])}
    })
    city.listings()
    assert.equal(listing,`Sedan · ${city.bearing(car)} · ${status}`)
    assert.ok(state.access(key,true,[]))
    assert.equal(before-state.data.cash,fee)
  })
}

test('phone omits blocked, unsupported and locked front doors',()=>{
  for(const front of [undefined,{unsupported:true},{locked:true}]){
    const {city,events,offer}=setup()
    city.passage.front=front
    assert.equal(offer(),undefined)
    assert.deepEqual(events,[])
  }
})

test('a clear phone car choice passes the refreshed front door to normal entry',()=>{
  const {city,events,offer}=setup(true)
  city.passage.front={}
  const choose=offer()
  city.passage.front={}
  choose()
  assert.equal(city.open,false)
  assert.deepEqual(events,['entry','access'])
})

for(const member of [false,true])test(`newly blocked phone door refuses ${member?'member entry':'a new purchase'}`,()=>{
  const {city,events,offer}=setup(member)
  city.passage.front={}
  const choose=offer()
  city.passage.front=undefined
  choose()
  assert.equal(city.open,false)
  assert.deepEqual(events,['connections.notice.stop-where-there-is-room-by-a-door'])
  assert.equal(city.state.data.cash,45)
  assert.deepEqual(city.state.data.keys,member?['lot/4']:[])
})
