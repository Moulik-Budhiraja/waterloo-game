import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {account,cash,connect} from '../src/things/economy/thing.ts'
import {createRentals} from '../src/things/crafting-system/rentals.ts'

test('a repeat bench rental uses the station deposit revision, not another shop escrow',()=>{
  const inventory=createInventory(),store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const ctx={signal:new AbortController().signal,get:k=>k==='save-state'?store:inventory,onCleanup(){},checkpoint(){}}
  const {service:money}=connect(ctx,{instant:0,seed:[[cash,4500]],
    authorize:(q,id,action)=>action==='open'?q.actor==='world':JSON.parse(id)[0]===q.actor})
  const other=account('shop','escrow','tool-deposits'),vault=account('shop','escrow','station-deposits')
  assert.equal(money.open({producer:'tools',serial:1,actor:'world',reason:'tool deposits',place:'shop',instant:0,id:other,cents:0}).status,'committed')
  const rentals=createRentals(money,()=>0),bench={id:'bench',rental:{owner:'shop',cents:300}}
  assert.equal(rentals.pay('player',bench,300,1).status,'committed')
  assert.equal(rentals.giveBack('player',bench,1).status,'committed')
  const revisions=new Map(money.wallet('shop').map(p=>[p.id,p.revision]))
  assert.notEqual(revisions.get(other),revisions.get(vault))
  assert.equal(rentals.pay('player',bench,300,2).status,'committed')
  assert.deepEqual([cash,vault,other].map(id=>money.balance(id)),[4200,300,0])
})
