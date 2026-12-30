import {itemId,key,type Inventory} from '../inventory-and-ownership/index.ts'
import {decode,recipe} from './state.ts'

// Only the completed serving still in the player's hand, never packed dishes.
export function heldContainer(inventory:Inventory,plateOnly=false){
 return inventory.held('player').find(v=>{
  if(!v.grip||v.sealedBy||v.owner!=='player'||v.holder!=='player')return false
  if(v.def.kind!=='meal'&&(plateOnly||!v.def.kind.startsWith('empty-')))return false
  try{
   const record=decode(v.def.condition),u=record?.unit
   if(!u||u.left||u.id!==v.id)return false
   if(u.outcome==='shell')return !plateOnly&&!!u.from&&v.id===itemId('city-property',key('residue',u.from),1)&&
    v.def.kind==='empty-'+recipe(u.key).form
   // Reusable plates retain the original sale ID. Require the final bite and
   // direct counter sale, not a kitchen, gift or exchange item.
   return u.outcome==='dirty'&&u.recipient===undefined&&v.def.kind==='meal'&&recipe(u.key).form==='plate'&&
    record?.dose?.actor==='player'&&record.dose.index===u.count&&inventory.history(v.id).some(({terms})=>
     terms.producer==='city-property'&&terms.sale?.seller==='food-counter'&&terms.sale.buyer==='player'&&
     terms.changes.some(c=>c.id===v.id&&c.kind==='sell'&&c.place&&'actor' in c.place&&c.place.actor==='player'&&c.place.slot==='right'))
  }catch{return false}
 })
}
