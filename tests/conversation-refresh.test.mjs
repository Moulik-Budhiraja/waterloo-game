import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {character,Encounters} from '../src/encounters.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function conversation(id=100067){
  const resident={id,x:1,y:0,z:0,action:'talk'}
  const state=new CityState({getItem:()=>null,setItem(){}})
  state.remember(id).trust=1
  const crowd={selected:[resident],flee:new Map(),encounters:new Encounters(),dogs:{visible:new Set()}}
  let valid,choices
  const city=Object.assign(Object.create(Connections.prototype),{
    state,crowd,p:{x:0,y:0,z:0,elapsed:10},cam:{yaw:-Math.PI/2},drive:{},stops:[],
    life:{visible:(_p,_phys,x)=>x!==2},devices:{conversation(){}},panel:{hidden:true},
    numbers:{topic(_id,_choices,check){valid=check},offer(){},finish(){return ''}},
    show(_title,_text,menu){this.panel.hidden=false;choices=menu},close(){this.panel.hidden=true}
  })
  city.talk(resident)
  assert.equal(valid(),true)
  const refresh=(changes={})=>{city.p.elapsed+=.3;crowd.selected=[{...resident,...changes}]}
  const choose=key=>{
    const option=choices.find(c=>c.field?.key===key)
    assert.ok(option,key);option[1]()
  }
  return {city,crowd,valid,refresh,choose,id}
}

test('Trade numbers follows the held resident across crowd snapshots',()=>{
  const {city,crowd,valid,refresh,id}=conversation()
  refresh()
  assert.equal(valid(),true)
  crowd.selected=[]
  assert.equal(valid(),false)
  for(const changes of [{id:id+1},{x:4},{x:2},{y:2},{seat:{}}]){
    refresh(changes)
    assert.equal(valid(),false,JSON.stringify(changes))
  }
  refresh()
  crowd.hold=undefined
  assert.equal(valid(),false)
  crowd.hold=id
  crowd.flee.set(id,city.p.elapsed+1)
  assert.equal(valid(),false)
  crowd.flee.clear()
  crowd.encounters.active.set(id,{})
  assert.equal(valid(),false)
  crowd.encounters.active.clear()
  assert.equal(valid(),true)
  city.life.seat={}
  assert.equal(valid(),false)
})

for(const facing of [true,false])test(`job agreement checks the refreshed speaker ${facing?'ahead':'behind'}`,()=>{
  const id=Array.from({length:100},(_,i)=>100000+i).find(n=>character(n).interest<.4)
  assert.ok(id)
  const {city,choose,refresh}=conversation(id)
  choose('connections.choice.what-are-you-up-to')
  choose('connections.choice.i-could-pick-something-up')
  refresh({x:facing?1:-1})
  choose('connections.button.i-ll-bring-it-back-here-trade')
  assert.equal(city.state.data.work?.customer.id,facing?id:undefined)
})
