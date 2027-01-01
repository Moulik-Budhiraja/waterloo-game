import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function disk(){
  let text=null
  return {full:false,getItem:()=>text,setItem(_,value){if(this.full)throw Error('QuotaExceededError');text=value}}
}
function play(storage){
  const state=new CityState(storage),p={elapsed:10},said=[]
  const city=Object.assign(Object.create(Connections.prototype),{state,p,until:0,panel:{hidden:true},hint:{}})
  const notify=city.notify
  city.notify=text=>{said.push(resolve(text,'en-CA').text);notify.call(city,text)}
  return {state,city,said,pass(seconds){
    for(let i=0;i<seconds*10;i++){p.elapsed+=.1;city.warnUnsaved()}
  }}
}

test('a full or blocked store says once that progress is not being saved, until saving works again',()=>{
  const storage=disk(),{state,city,said,pass}=play(storage)
  assert.ok(state.save());pass(10)
  assert.deepEqual(said,[])
  storage.full=true
  assert.ok(!state.save())
  // Let the notice for the refused action be read first.
  city.notify({id:'connections.notice.dropped-satchel',args:{}})
  pass(3)
  assert.equal(said.length,1)
  pass(2)
  assert.match(said[1],/isn’t being saved.*browser storage/)
  state.save();pass(30)
  assert.equal(said.length,2)
  storage.full=false
  assert.ok(state.save());pass(5)
  storage.full=true
  state.save();pass(5)
  assert.equal(said.length,3)
})

test('a refusal that clears at once stays quiet, and another tab gets its own message',()=>{
  const storage=disk(),{state,said,pass}=play(storage)
  state.canSave=()=>false
  assert.ok(!state.save());pass(.5)
  state.canSave=()=>true
  pass(10)
  assert.equal(state.unsaved,undefined)
  assert.deepEqual(said,[])
  // The other tab has paid for something since this one last read the wallet.
  const other=new CityState(storage)
  other.money=state.money={flush:()=>true}
  other.data.paymentSequence=5
  assert.ok(other.save())
  assert.ok(!state.save());pass(3)
  assert.equal(said.length,1)
  assert.match(said[0],/another tab. Reload/)
})
