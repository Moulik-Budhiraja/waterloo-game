import test from 'node:test'
import assert from 'node:assert/strict'
import {bindCity} from '../src/things/inventory-and-ownership/city.ts'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'

function collect(count){
  const data={keys:[],taken:[],cash:45}
  const city={data,save(){return this.property.save(()=>true)}}
  const inventory=createInventory(),binding=bindCity(city,inventory,()=>780,n=>'resident/'+n)
  const pack=itemId('city-property','pack')
  inventory.register('supplies',1,{units:Array.from({length:count},(_,i)=>({
    key:String(i),owner:'player',place:{parent:pack,slot:'main'},def:{kind:'notebook',mass:100,size:[150,100,10]}
  }))})
  binding.handling.fit=()=>true
  const item={type:'drink',left:3,stolen:false}
  assert(binding.order(item,2,()=>{data.item=item;data.cash-=2;city.save();return true},false,true))
  const id=data.property.food
  for(let i=0;i<count;i++)assert.deepEqual(inventory.get(itemId('supplies',String(i))).place,{parent:pack,slot:'main'})
  assert.equal(inventory.get(id).grip,1)
  assert.equal(binding.storage(),true)
  return {binding,inventory,data,id}
}

test('a worn full pack refuses travel stow without losing the held drink',()=>{
  const {binding,inventory,data,id}=collect(12)
  const before=structuredClone(inventory.get(id))
  assert.equal(binding.equip(false),false)
  assert.deepEqual(inventory.get(id),before)
  assert.equal(data.property.food,id)
  assert.equal(data.item.left,3)
})

for(const count of [12,11])test(`travel food preflight is nonmutating with ${12-count} free slots`,()=>{
  const {binding,inventory,data}=collect(count)
  const before=structuredClone([data,inventory.save()])
  const allowed=binding.canStowFood()
  assert.equal(allowed,count===11)
  assert.deepEqual([data,inventory.save()],before)
  assert.equal(binding.equip(false),allowed)
})
