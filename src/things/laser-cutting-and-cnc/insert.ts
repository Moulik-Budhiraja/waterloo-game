import type {Process} from '../makerspace-equipment/thing.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {inserts} from './exports.ts'
import {routers} from './routerAssets.ts'
import {cph,layout,product,router,stocks} from './stencil.ts'

export const insert:NonNullable<Process['insert']>=(spec,id)=>{
  const {variant,bed}=layout(id)
  const {asset,data}=spec
  const [input,output]=data.stores
  if(router(id)){
    const small=variant==='compact',files=small?routers.compact:routers.flatbed
    Object.assign(asset,{item:'laser-cutting-and-cnc',model:variant,files,
      variants:[{id:variant,outputs:Object.keys(files),tint:{}}]})
    Object.assign(data,{variant})
    if(!input.types.includes('thin-birch-ply'))input.types.push('thin-birch-ply')
    output.types.push(product)
    const box=(name:string)=>asset.parts.find(p=>p.id===name)!.shapes[0]
    if(!small){
      Object.assign(output,bin([520,320,150],2000,1))
      Object.assign(box('shelves'),{center:[0,.5,.675],size:[.56,.26,.36]})
    }else{
      Object.assign(input,bin([680,480,140],5000,4))
      Object.assign(spec,{w:1.2,d:.9,h:1.55,size:[1200,1550,900]})
      data.size=spec.size
      for(const level of asset.levels)level.bounds=[1.2,1.55,.9]
      asset.sources[0].dimensions=[1.2,1.55,.9]
      for(const socket of asset.sockets){
        if(socket.id.startsWith('foot-')){
          socket.center[0]=Math.sign(socket.center[0])*.55
          socket.center[2]=Math.sign(socket.center[2])*.4
        }else if(socket.id==='installation'){
          socket.center[1]=.775
          socket.size=[1.2,1.55,.9]
        }else socket.center[2]-=.425
      }
      box('frame').size=[1.2,.9,.9]
      box('control').center[2]=.405
      Object.assign(box('shelves'),{center:[0,.5,.25],size:[.44,.26,.36]})
      Object.assign(box('guard'),{center:[0,1.08,.32],size:[.788,.12,.015]})
      Object.assign(box('head'),{center:[0,1.265,0],size:[.17,.57,.17]})
      box('bed').center[2]=-.055
      for(const part of asset.parts)if(part.shapes.length)part.pivot=part.shapes[0].center
    }
    return bed
  }
  for(const stock of stocks)if(!input.types.includes(stock.material))input.types.push(stock.material)
  output.types.push(product)
  // A specialist may be mounted beside a legacy laser in the same room.
  if(variant!=='rpc-long'&&variant!=='cph'){data.revision=2;return bed}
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
// The CPH input and full router output both grow. Each new box contains the
// old one in every orientation. Inventory validates the entire graph.
export function upgrade(inv:Inventory,provider:string,id:string){
  if(layout(id).variant==='flatbed'){
    const v=inv.get(itemId(provider,id)),output=v?.def.bins?.output
    if(!v||!output||output.inside.join('/')!=='400/300/150')return
    const bins={...v.def.bins,output:{...output,...bin([520,320,150],2000,1)}}
    inv.register(provider,v.version+1,{units:[{key:id,owner:v.owner,place:v.place,def:{...v.def,bins}}]})
    return
  }
  if(!cph.includes(id))return
  const v=inv.get(itemId(provider,id)),input=v?.def.bins?.input
  if(!v||!input||input.inside.join('/')!=='950/650/140'||input.opening.join('/')!=='950/650/140')return
  const bins={...v.def.bins,input:{...input,...bin([1100,750,140],5000,4)}}
  inv.register(provider,v.version+1,{units:[{key:id,owner:v.owner,place:v.place,def:{...v.def,bins}}]})
}
