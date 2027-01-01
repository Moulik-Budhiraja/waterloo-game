import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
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
    show(title){events.push('purchase menu',title)},notify(field){events.push(field.key)}
  })
  return {city,events,offer(){city.phone();return menu.find(([name])=>english(name)==='Sedan')?.[1]}}
}

for(const [prior,status,fee,fr] of [[undefined,'$12 access',12,'Accès à 12\u00a0$'],[true,'Member',0,'Membre'],[false,'Stolen',0,'Véhicule volé']]){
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
      show(_title,lines){listing=lines[1]}
    })
    city.listings()
    assert.equal(english(listing),`Sedan · ${city.bearing(car)} · ${status}`)
    const french=resolve(listing,'fr-CA')
    assert.equal(french.fallback,undefined)
    assert.equal(french.text,`Berline · ↑ 4 m · ${fr}`)
    assert.ok(state.access(key,true,[]))
    assert.equal(before-state.data.cash,fee)
  })
}

function passengerListings(){
  const sedan={body:0,x:0,z:0,parking:{key:'lot/4'}},cars=[sedan]
  let listing
  const city=Object.assign(Object.create(Connections.prototype),{
    state:{data:{keys:['lot/4'],taken:[],jobs:0}},passage:{passengerCar:sedan},
    p:{x:0,z:0},cam:{yaw:0},motors:{map:{around:()=>cars}},
    crowd:{phys:{plan:{layouts:[]}}},remote:()=>true,
    show(_title,lines){listing=english(lines[1])}
  })
  return {city,cars,read(){city.listings();return listing}}
}

test('Local listings shows another parked car instead of the passenger’s own seat',()=>{
  const {cars,read}=passengerListings()
  cars.push({body:1,x:0,z:-6,parking:{key:'lot/5'}})
  assert.equal(read(),'SUV · ↑ 6 m · $12 access')
})

test('Local listings reports no parked cars when only the occupied car is nearby',()=>{
  assert.equal(passengerListings().read(),'No parked cars nearby')
})

test('Local listings includes the same parked car again after the passenger leaves',()=>{
  const {city,read}=passengerListings()
  assert.equal(read(),'No parked cars nearby')
  city.passage.passengerCar=undefined
  city.p.x=1.61
  city.p.z=.16
  assert.equal(read(),'Sedan · ← 2 m · Member')
})

function parked(){
  const f=setup(),{city,events,offer}=f,inventory=createInventory(),id='lot/4'
  const pack=itemId('city-property','pack')
  city.state=new CityState({getItem:()=>null,setItem(){}})
  const property=bindCity(city.state,inventory,()=>720,n=>'resident/'+n)
  city.passage.front={}
  city.passage.start=(_,authorize)=>{events.push('entry');assert.ok(authorize())}
  city.witnesses=()=>[100067]
  let menu
  city.show=(_,__,choices)=>{menu=choices}
  function move(change){
    const producer='loose-prop'
    const request={actor:'player',producer,serial:inventory.serial(producer),minute:720,expected:{},changes:[change]}
    const plan=inventory.preview(request)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
  }
  return {...f,id,property,data:city.state.data,
    drop:()=>move({id:pack,kind:'drop',holder:'player',place:{anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}}),
    reclaim:()=>move({id:pack,kind:'move',holder:null,place:{actor:'player',slot:'back'}}),
    pocket:()=>move({id:inventory.keysFor(id)[0].id,kind:'move',holder:'player',place:{actor:'player',slot:'pocket1'}}),
    enter(pay){
      menu=undefined
      offer()()
      if(menu)menu.find(c=>c.field?.key===(pay?'connections.choice.get-keys-12':'connections.choice.steal-car'))[1]()
    }}
}

for(const prior of [false,true])for(const pay of [true,false])test(`${prior?'existing':'new'} ${pay?'member':'taken'} sedan needs its backpack before entry`,()=>{
  const {city,data,property,events,enter,drop,reclaim,id}=parked()
  if(prior)enter(pay)
  events.length=0
  drop()
  assert.equal(property.storage(),false)
  assert.equal(property.canDrive(id),false)
  const before=structuredClone([data.cash,data.keys,data.taken,data.incidents,data.reports,data.owed])
  enter(pay)
  assert.deepEqual(events,['connections.notice.retrieve-backpack-for-keys'])
  assert.equal(city.open,false)
  assert.deepEqual([data.cash,data.keys,data.taken,data.incidents,data.reports,data.owed],before)
  reclaim()
  assert.ok(property.storage())
  enter(pay);enter(pay)
  assert.deepEqual(events.slice(1),['entry','entry'])
  assert.ok(property.canDrive(id))
  assert.equal(data.cash,pay?33:45)
  assert.deepEqual(data.keys,pay?[id]:[])
  assert.deepEqual(data.taken,pay?[]:[id])
  assert.equal(data.incidents?.length??0,pay?0:1)
  assert.equal(data.owed,pay?0:48)
})

test('a reachable member key works without the backpack',()=>{
  const {property,events,enter,pocket,drop,id,data}=parked()
  enter(true);pocket();drop()
  assert.equal(property.storage(),false)
  assert.equal(property.canDrive(id),true)
  enter(true)
  assert.deepEqual(events,['entry','entry'])
  assert.equal(data.cash,33)
})

test('phone omits blocked, unsupported and locked front doors',()=>{
  for(const front of [undefined,{unsupported:true},{locked:true}]){
    const {city,events,offer}=setup()
    city.passage.front=front
    assert.equal(offer(),undefined)
    assert.deepEqual(events,[])
  }
})

test('the phone and the car page name the car in the player’s language',()=>{
  for(const [body,en,fr] of [[0,'Sedan','Berline'],[1,'SUV','VUS'],[2,'Hatchback','Voiture à hayon'],[3,'Sports car','Voiture sport']]){
    const {city,events}=setup(),car={body,parking:{key:'lot/4'}}
    let named
    city.drive.nearby=()=>car
    city.passage.preview=()=>({})
    city.home=(_,choices)=>{named=choices.map(([name])=>name)}
    city.phone()
    city.passage.front={}
    city.vehicle(car,city.passage.front)
    const title=events.at(-1)
    for(const field of [named.find(name=>english(name)===en),title]){
      assert.equal(english(field),en)
      assert.deepEqual([resolve(field,'fr-CA').text,resolve(field,'fr-CA').fallback],[fr,undefined])
    }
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
