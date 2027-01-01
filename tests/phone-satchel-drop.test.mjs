import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Encounters} from '../src/encounters.ts'
import {CityState} from '../src/city-state.ts'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId,key} from '../src/things/inventory-and-ownership/index.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

async function coffeeCounter(t){
  const {FoodItems}=await import('../src/things/food-and-drink-items/index.ts')
  const {install}=await import('../src/things/food-and-drink-items/live.ts')
  const activity=createActivity(),inventory=createInventory(),pack=itemId('city-property','pack')
  registerOwners(activity)
  const state=new CityState({getItem:()=>null,setItem(){}}),d=state.data
  const property=bindCity(state,inventory,()=>720,n=>'resident/'+n)
  property.handling.fit=()=>true
  const point={product:'coffee',x:0,y:0,z:0}
  let menu
  const city=Object.assign(Object.create(Connections.prototype),{
    activity,state,life:{},meals:new Map(),crowd:{encounters:new Encounters()},p:{x:0,y:0,z:0,heading:0,grounded:true,elapsed:10},
    drive:{nearby:()=>undefined},devices:{client:'Phone',access:()=>false,options(){}},
    enabled:()=>true,counter:()=>point.product,servicePoint:()=>point,atTill:()=>false,witnesses:()=>[100067],
    panel:{hidden:true},home(_,choices){
      menu=choices;this.panel.hidden=false
      activity.sync('phone',{focus:{owner:'phone',page:'phone-home'}})
    },close(){this.panel.hidden=true;activity.sync('phone',{focus:null})}
  })
  const services={'inventory-and-ownership':inventory,'interaction-arbitration':{register:()=>()=>{}},
    'resident-model':{minute:()=>720,resolve:(_,n)=>'resident/'+n},'game-clock':{now:()=>({instant:720*60000})},'save-state':{snapshot:()=>({status:'durable'})}}
  const physics={walls:{grid:{around:()=>[]}},viewCast:()=>1,wet:()=>false,blocked:()=>false,height:()=>0}
  install({city,player:city.p,rooms:{},avatar:{body:{}},physics,get:k=>services[k],onCleanup:fn=>t.after(fn),checkpoint(){}},new FoodItems())
  function move(change){
    const producer='loose-prop'
    const request={actor:'player',producer,serial:inventory.serial(producer),minute:720,expected:{},changes:[{id:pack,...change}]}
    const plan=inventory.preview(request)
    assert.equal(plan.status,'valid',plan.reason)
    assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
  }
  const action=id=>menu.find(c=>c.field?.key===id)?.[1]
  const drop=()=>move({kind:'drop',holder:'player',place:{anchor:key('loose',pack),city:'Waterloo',room:'exterior',level:0,xyz:[4,.107,5],q:[0,0,0,1]}})
  const pickup=()=>move({kind:'move',holder:null,place:{actor:'player',slot:'back'}})
  return {city,d,inventory,property,point,action,drop,pickup,pack,physics}
}

test('Phone Unpack waits for the backpack containing the same paid coffee to be reclaimed',async t=>{
  const {city,d,inventory,property,point,action,drop,pickup}=await coffeeCounter(t)
  assert.ok(city.buy('coffee',false,true,point))
  assert.ok(property.equip(false))
  const id=d.property.food,item=d.item
  drop()
  assert.equal(inventory.get(id).holder,null)
  const before=structuredClone([d.cash,d.item,inventory.get(id)])
  city.phone()
  assert.equal(action('inventory.food.unpack'),undefined)
  assert.equal(action('inventory.food.throw'),undefined)
  assert.equal(city.life.product,undefined)
  assert.deepEqual([d.cash,d.item,inventory.get(id)],before)
  city.close()
  pickup()
  city.phone()
  action('inventory.food.unpack')()
  assert.equal(city.open,false)
  assert.equal(city.life.product,'coffee')
  assert.equal(d.item,item)
  assert.equal(d.property.food,id)
  assert.equal(inventory.get(id).grip,1)
  assert.equal(d.cash,42)
})

test('Phone offers to drop empties only while the player carries some and stands on the ground',async t=>{
  const {city,d,inventory,point,action,pack,physics}=await coffeeCounter(t),said=[]
  city.notify=field=>said.push(field.key)
  const show=()=>{city.phone();return action('phone.home.empties')}
  assert.equal(show(),undefined)
  city.close()
  assert.ok(city.buy('coffee',false,true,point))
  const id=d.property.food,food=city.state.food
  said.length=0
  city.life.product='coffee';city.life.portions=3;city.life.started=0
  for(let n=0;n<3;n++){
    const bite=food.gesture()
    city.p.elapsed+=1.6
    assert.ok(bite.commit())
  }
  city.life.product=undefined
  const [cup]=inventory.contents(pack).filter(v=>v.def.kind==='empty-coffee')
  assert.ok(cup)
  assert.equal(inventory.get(id),undefined)
  for(const [key,value] of [['motion','sit'],['reading',1],['seat',{}]]){
    city.life[key]=value
    assert.equal(show(),undefined,key)
    city.close();delete city.life[key]
  }
  city.drive.car={}
  assert.equal(show(),undefined,'car')
  city.close();delete city.drive.car
  // The menu was open when the officer arrived.
  const late=show()
  d.custody={};late()
  assert.deepEqual([said.length,inventory.get(cup.id)],[0,cup],'custody')
  delete d.custody
  city.activity.sync('transport',{support:{id:'bus/1',role:'passenger'}})
  assert.equal(show(),undefined,'never on a bus')
  city.close();city.activity.sync('transport',{support:null})

  physics.blocked=()=>true
  show()()
  assert.equal(city.open,false)
  assert.deepEqual(said.splice(0),['connections.notice.move-to-a-clear-spot'])
  assert.deepEqual(inventory.get(cup.id),cup)
  physics.blocked=()=>false
  show()()
  assert.deepEqual(said,['connections.notice.dropped-empties'])
  assert.equal(inventory.get(cup.id).holder,null)
  assert.ok(inventory.get(cup.id).place.xyz)
  assert.equal(show(),undefined)
  for(const key of ['phone.home.empties','connections.notice.dropped-empties','connections.notice.dropped-some-empties'])
    assert.notEqual(resolve({key},'en-CA').text,resolve({key},'fr-CA').text)
})

test('Phone says when only some of the empties found room',async t=>{
  const {city,d,point,action,physics}=await coffeeCounter(t),said=[]
  for(let cup=0;cup<3;cup++){
    assert.ok(city.buy('coffee',false,true,point))
    Object.assign(city.life,{product:'coffee',portions:3,started:city.p.elapsed})
    while(d.item){
      const bite=city.state.food.gesture()
      city.p.elapsed+=1.6
      assert.ok(bite.commit())
      city.life.started=city.p.elapsed
    }
    city.life.product=undefined
  }
  city.notify=field=>said.push(field.key)
  const drop=()=>{city.phone();action('phone.home.empties')()}
  // A gap with no room for all three.
  physics.blocked=(x,y,z)=>Math.hypot(x-.5,z)>.16
  drop()
  assert.deepEqual(said.splice(0),['connections.notice.dropped-some-empties'])
  const rest=city.state.food.empties()
  assert.ok(rest>0&&rest<3)
  physics.blocked=()=>false
  drop()
  assert.deepEqual(said,['connections.notice.dropped-empties'])
  assert.equal(city.state.food.empties(),0)
})

for(const reclaim of [false,true])test(`Phone Take explains a dropped backpack before ${reclaim?'reclaim and retry':'direct paid collection'}`,async t=>{
  const {city,d,inventory,property,point,action,drop,pickup}=await coffeeCounter(t)
  function take(){
    action('phone.home.take')()
    assert.equal(city.open,false)
  }
  city.phone()
  drop()
  assert.equal(property.storage(),false)
  const before=structuredClone([d.cash,d.incidents,d.reports,d.owed,d.supply,d.property.food,d.item])
  take()
  assert.equal(city.notice.key,'connections.notice.retrieve-backpack-for-take')
  assert.match(resolve(city.notice,'en-CA').text,/backpack/)
  assert.match(resolve(city.notice,'fr-CA').text,/sac à dos/)
  assert.deepEqual([d.cash,d.incidents,d.reports,d.owed,d.supply,d.property.food,d.item],before)
  city.phone()
  assert.equal(action('phone.home.take'),undefined)
  city.close()
  if(reclaim){
    pickup()
    city.phone()
    take()
    assert.equal(d.cash,45)
    assert.equal(d.incidents.length,1)
    assert.equal(d.incidents[0].description,'Shoplifting')
    assert.equal(d.owed,6)
  }else{
    assert.ok(city.buy('coffee',false,true,point))
    assert.equal(d.cash,42)
    assert.equal(d.incidents?.length??0,0)
    assert.equal(property.storage(),false)
    city.equip()
    city.phone()
    assert.equal(typeof action('inventory.food.throw'),'function')
    city.close()
  }
  assert.equal(d.item.type,'coffee')
  assert.equal(d.item.stolen,reclaim)
  assert.equal(inventory.get(d.property.food).grip,1)
})

for(const packed of [false,true])test(`phone ${packed?'Unpack':'Take'} becomes available only after a successful satchel drop`,()=>{
  const activity=createActivity(),encounters=new Encounters(),id=42
  registerOwners(activity)
  encounters.carrying=id
  const hands={owner:'bag',kind:'satchel',id:String(id),hands:1}
  activity.sync('bag',{hands})
  let blocked=true,saves=0,menu
  const action=key=>menu.find(c=>c.field?.key===key)?.[1]
  const phys={height:()=>0,blocked:()=>blocked,wet:()=>false}
  const city=Object.assign(Object.create(Connections.prototype),{
    activity,crowd:{encounters,phys},p:{x:0,y:0,z:0,heading:0,elapsed:10},satchels:{},
    life:{},state:{data:packed?{item:{type:'drink',left:3,stolen:false}}:{},save(){saves++;return true}},drive:{nearby:()=>undefined},
    enabled:()=>true,counter:()=> 'drink',devices:{client:'Phone',access:()=>false,options(){}},
    // Replace only the panel presentation, retaining the real choice and activity gates.
    panel:{hidden:true},home(_summary,choices){
      this.panel.hidden=false
      activity.sync('phone',{focus:{owner:'phone',page:'phone-home'}})
      menu=choices
    },
    close(){this.panel.hidden=true;activity.sync('phone',{focus:null})}
  })
  city.phone()
  assert.equal(activity.read().focus.owner,'phone')
  assert.equal(city.allows('drop','bag'),false)
  assert.equal(action('phone.home.take'),undefined)
  assert.equal(action('inventory.food.unpack'),undefined)
  assert.equal(action('inventory.food.throw'),undefined)
  action('phone.home.satchel')()
  assert.equal(city.open,false)
  assert.equal(encounters.carrying,id)
  assert.equal(encounters.bags.size,0)
  assert.deepEqual(activity.read().hands,hands)
  assert.equal(saves,0)

  blocked=false
  city.phone()
  assert.equal(action('phone.home.take'),undefined)
  action('phone.home.satchel')()
  assert.equal(city.open,false)
  assert.equal(encounters.carrying,undefined)
  assert.deepEqual([...encounters.bags.keys()],[id])
  assert.equal(activity.read().hands,undefined)
  assert.equal(saves,1)

  city.phone()
  assert.equal(action('inventory.food.throw'),undefined)
  if(!packed){
    assert.equal(typeof action('phone.home.take'),'function')
    return
  }
  assert.equal(action('phone.home.take'),undefined)
  action('inventory.food.unpack')()
  assert.equal(city.open,false)
  assert.equal(city.life.product,'drink')
  assert.equal(city.life.portions,3)
  assert.equal(activity.read().hands.kind,'food')
  city.phone()
  assert.equal(action('inventory.food.unpack'),undefined)
  assert.equal(typeof action('inventory.food.throw'),'function')
})
