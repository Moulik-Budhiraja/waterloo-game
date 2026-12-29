import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'

test('registering contents refreshes existing container loads and ancestor weight only',()=>{
  const inventory=createInventory(),owner='player'
  const pack=itemId('gear','pack'),bag=itemId('gear','bag'),phone=itemId('gear','phone')
  inventory.register('gear',1,{units:[
    {key:'pack',owner,def:profiles.pack,place:{actor:owner,slot:'back'}},
    {key:'bag',owner,def:profiles.satchel,place:{parent:pack,slot:'main'}},
    {key:'phone',owner,def:profiles.phone,place:{actor:owner,slot:'pocket2'}}
  ]})
  const unrelated=inventory.get(phone)
  const loads=id=>{
    const {gross,loads:{main}}=inventory.get(id)
    return [gross,main.mass,main.slots]
  }
  assert.deepEqual([loads(pack),loads(bag)],[[1000,400,11],[400,0,8]])
  inventory.register('supplies',1,{units:[
    {key:'books',owner,def:profiles.books,place:{parent:bag,slot:'main'}}
  ]})
  assert.strictEqual(inventory.get(phone),unrelated)
  assert.deepEqual([loads(pack),loads(bag)],[[2500,1900,11],[1900,1500,7]])
})
