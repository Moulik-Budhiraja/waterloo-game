import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId,profiles} from '../src/things/inventory-and-ownership/index.ts'

test('a borrowed key remains held but loses permission at the expiry minute, including after replay',()=>{
  const inventory=createInventory(),id=itemId('fixture','shed-key')
  const lock='garden-shed',uses=['unlock']
  const def={...profiles.key,credentials:[{lock,version:1,uses}]}
  inventory.register('fixture',1,{units:[{key:'shed-key',owner:'lender',def,place:{actor:'lender',slot:'pocket1'}}]})
  const loan={id,kind:'loan',recipient:'borrower',place:{actor:'borrower',slot:'pocket1'},uses,end:60}
  const request={producer:'fixture',serial:inventory.serial('fixture'),actor:'lender',minute:30,changes:[loan],expected:{}}
  const preview=inventory.preview(request)
  assert.equal(preview.status,'valid',preview.reason)
  assert.equal(inventory.commit({...request,expected:preview.expected}).status,'committed')

  for(const game of [inventory,createInventory(JSON.parse(JSON.stringify(inventory.save())))]){
    for(const minute of [59,60,61]){
      const access=game.access('borrower',id,lock,'unlock',{minute})
      assert.equal(game.get(id).holder,'borrower')
      assert.equal(game.get(id).owner,'lender')
      assert.equal(access.physical,true)
      assert.equal(access.permission,minute<60)
      assert.equal(access.reason,minute<60?'allowed':'unauthorised')
    }
  }
})
