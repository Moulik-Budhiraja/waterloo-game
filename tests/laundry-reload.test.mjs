import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'
import {adapters} from '../src/things/inventory-and-ownership/providers.ts'

const fresh=()=>({owner:'player',id:'dry-shirt',state:'basket',seconds:0})
const id=itemId('laundry','dry-shirt',1),duration=6

test('the completed MKV shirt restores without reissuing or rewriting it',()=>{
  const s=createInventory(),api=adapters(s,()=>720),shirt=fresh()
  assert.ok(api.restoreLaundry(shirt,duration))
  assert.deepEqual(shirt,fresh())
  assert.equal(s.get(id).def.condition,'basket')
  shirt.changed=()=>api.laundry(shirt)
  shirt.seconds=duration;shirt.state='folded';shirt.changed()
  const saved=JSON.parse(JSON.stringify(s.save()))
  let writes=0
  const restored=createInventory(saved,()=>writes++),load=fresh()
  assert.ok(adapters(restored,()=>720).restoreLaundry(load,duration))
  assert.deepEqual(load,{...fresh(),state:'folded',seconds:duration})
  assert.equal(restored.get(id).def.condition,'folded')
  assert.equal(restored.get(id).place.anchor,'folded')
  assert.deepEqual(restored.byProvider('laundry').map(v=>v.id),[id])
  assert.equal(writes,0)
})
