import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Encounters} from '../src/encounters.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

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
