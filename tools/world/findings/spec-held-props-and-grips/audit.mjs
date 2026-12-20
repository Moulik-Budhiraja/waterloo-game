// Run from source with Node 24. All load trials use fresh, in-memory inventories.
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {inventory} from '../../../things/character-animation/inventory.mjs'
import {createInventory,profiles,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'

const consumers=(await load()).filter(i=>i.deps.includes('held-props-and-grips')).map(i=>i.id)
const bodies=inventory().map(b=>b.name)
const files=readdirSync('public/assets',{recursive:true}).filter(f=>/\.glb$/i.test(f))
const named=files.filter(f=>/bag|phone|umbrella|shovel|stroll|leash|coffee|satchel|tray|book|hockey|backpack/i.test(f.split('/').pop())).sort()
console.log({consumers:consumers.length,ids:consumers,bodies:bodies.length,skins:bodies,files:files.length,named})
const actor='probe',source='grip-audit',id=itemId(source,'test')
for(const [mass,length,worn=0] of [[5000,600],[5001,600],[5000,601],[20000,1200],[20001,1200],[20000,1201],[20000,1200,600],[19400,1200,600]]){
  const s=createInventory()
  const units=[{key:'test',def:{kind:'load',mass,size:[length,100,100]},owner:actor,place:{anchor:'desk',offsite:true}}]
  if(worn)units.push({key:'pack',def:profiles.pack,place:{actor,slot:'back'},owner:actor})
  s.register(source,1,{units})
  const q={producer:source,serial:s.serial(source),actor,minute:780,expected:{},changes:[{kind:'hold',id}]}
  const plan=s.preview(q)
  if(plan.status==='valid')assert.equal(s.commit({...q,expected:plan.expected}).status,'committed')
  const v=s.get(id)
  console.log({mass,length,worn,reason:plan.reason,place:v.place.slot,hands:v.grip})
}
