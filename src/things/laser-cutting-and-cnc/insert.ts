import type {Process} from '../makerspace-equipment/thing.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {inserts} from './exports.ts'
import {cph,layout,product,stocks} from './stencil.ts'

export const insert:NonNullable<Process['insert']>=(spec,id)=>{
  const {variant,bed}=layout(id)
  const {asset,data}=spec
  const [input,output]=data.stores
  for(const stock of stocks)if(!input.types.includes(stock.material))input.types.push(stock.material)
  output.types.push(product)
  // A specialist may be mounted beside a legacy laser in the same room.
  if(variant==='rpc-1'){data.revision=2;return bed}
  const files=inserts[variant as keyof typeof inserts]
  Object.assign(asset,{item:'laser-cutting-and-cnc',model:variant,files,
    variants:[{id:variant,outputs:Object.keys(files),tint:{}}]})
  Object.assign(data,{variant})
  Object.assign(input,bin([1100,750,140],5000,4))
  const shape=(name:string)=>asset.parts.find(p=>p.id===name)!.shapes[0]
  const angle=Math.atan(.15)/2
  Object.assign(shape('guard'),{size:[variant==='cph'?1.32:1.08,.009,.81],rotation:[Math.sin(angle),0,0,Math.cos(angle)]})
  shape('bed').size[0]=variant==='cph'?1.29:1.06
  Object.assign(shape('shelves'),{center:[0,.5,.14],size:[1.14,.26,.78]})
  return bed
}

// Keep the same provider key, contents, titles, reservations and placement.
// Only the original CPH input needs an upgrade. Its new box contains the
// old one in every orientation. Inventory validates the entire graph.
export function upgrade(inv:Inventory,provider:string,id:string){
  if(!cph.includes(id))return
  const v=inv.get(itemId(provider,id)),input=v?.def.bins?.input
  if(!v||!input||input.inside.join('/')!=='950/650/140'||input.opening.join('/')!=='950/650/140')return
  const bins={...v.def.bins,input:{...input,...bin([1100,750,140],5000,4)}}
  inv.register(provider,v.version+1,{units:[{key:id,owner:v.owner,place:v.place,def:{...v.def,bins}}]})
}
