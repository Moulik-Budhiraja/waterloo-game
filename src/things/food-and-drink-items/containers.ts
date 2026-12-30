import {itemId,key,type Inventory,type View} from '../inventory-and-ownership/index.ts'
import {decode,recipe,type Food} from './state.ts'

// Reusable plates retain the original sale ID. Kitchen, gift and exchange
// items must not gain a player counter plate's placement options.
export function directPlate(inventory:Inventory,v:View,u:Food){
 return v.id===u.id&&v.holder==='player'&&v.owner==='player'&&!!v.grip&&!v.sealedBy&&
  u.recipient===undefined&&v.def.kind==='meal'&&recipe(u.key).form==='plate'&&
  inventory.history(v.id).some(({terms})=>terms.producer==='city-property'&&
   terms.sale?.seller==='food-counter'&&terms.sale.buyer==='player'&&
   terms.changes.some(c=>c.id===v.id&&c.kind==='sell'&&c.place&&'actor' in c.place&&c.place.actor==='player'&&c.place.slot==='right'))
}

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
   return u.outcome==='dirty'&&record?.dose?.actor==='player'&&record.dose.index===u.count&&directPlate(inventory,v,u)
  }catch{return false}
 })
}
