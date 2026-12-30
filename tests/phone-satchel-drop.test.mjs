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
    activity,state,life:{},meals:new Map(),crowd:{encounters:new Encounters()},p:{elapsed:10},
    drive:{nearby:()=>undefined},devices:{client:'Phone',access:()=>false,options(){}},
    enabled:()=>true,counter:()=>point.product,servicePoint:()=>point,atTill:()=>false,witnesses:()=>[100067],
    panel:{hidden:true},home(_,choices){
      menu=choices;this.panel.hidden=false
      activity.sync('phone',{focus:{owner:'phone',page:'phone-home'}})
    },close(){this.panel.hidden=true;activity.sync('phone',{focus:null})}
  })
  const services={'inventory-and-ownership':inventory,'interaction-arbitration':{register:()=>()=>{}},
    'game-clock':{now:()=>({instant:720*60000})},'save-state':{snapshot:()=>({status:'durable'})}}
  install({city,player:city.p,rooms:{},get:k=>services[k],onCleanup:fn=>t.after(fn),checkpoint(){}},new FoodItems())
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
  return {city,d,inventory,property,point,action,drop,pickup}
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
  const phys={plan:{floor:()=>0},blocked:()=>blocked,wet:()=>false}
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
