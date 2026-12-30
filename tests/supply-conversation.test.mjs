import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {Encounters} from '../src/encounters.ts'
import {pickupSpot,steward} from '../src/supply.ts'

const hooks=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:next(url,context)
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

const help='connections.choice.offer-to-help',wait='connections.button.wait-count-min'
const sign='connections.choice.sign-manifest'
function conversation(){
  const state=new CityState({getItem:()=>null,setItem(){}})
  const lin={id:steward,y:0,...pickupSpot},p={y:0,elapsed:10,z:lin.z},notices=[]
  const move=offset=>{lin.x=pickupSpot.x+offset;p.x=lin.x+.85}
  let minute=720,choices
  const city=Object.assign(Object.create(Connections.prototype),{
    state,life:{visible:()=>true},p,drive:{},cam:{yaw:Math.PI/2},stops:[],
    crowd:{selected:[lin],encounters:new Encounters(),flee:new Map(),dogs:{visible:new Set()}},
    panel:{hidden:true},devices:{conversation(){}},stockStamp:()=>minute,
    show(title,body,options){this.panel.hidden=false;choices=options},
    close(){this.panel.hidden=true;this.crowd.hold=undefined},
    notify:field=>notices.push(field.key),elapse:delta=>minute+=delta
  })
  city.stock()
  minute+=10
  const stock=city.stock()
  return {move,stock,notices,talk(){city.talk(lin)},action:key=>choices.find(c=>c.field?.key===key)?.[1]}
}

test('Lin can chat during a visit and handle the parcel back at pickup',()=>{
  const w=conversation()
  w.move(16)
  w.talk()
  assert.equal(w.action(help),undefined)
  assert.equal(w.action(wait),undefined)
  w.action('connections.choice.what-are-you-up-to')()
  w.action('connections.choice.see-you-around')()
  w.move(0)
  w.talk()
  assert.equal(typeof w.action(wait),'function')
  w.action(help)()
  w.action(sign)()
  assert.equal(w.stock.rescued,4)
  assert.deepEqual(w.notices,[])
})

for(const key of [help,wait,sign])test(`Lin rechecks the pickup boundary for ${key}`,()=>{
  const w=conversation()
  w.move(.49)
  w.talk()
  if(key===sign)w.action(help)()
  const choose=w.action(key)
  w.move(.5)
  choose()
  assert.deepEqual(w.notices,['connections.notice.handoff-interrupted-talk-to-lin-again'])
  assert.equal(w.stock.rescued,0)
  assert.equal(w.stock.minute,10)
  w.talk()
  assert.equal(w.action(help),undefined)
  assert.equal(w.action(wait),undefined)
})
