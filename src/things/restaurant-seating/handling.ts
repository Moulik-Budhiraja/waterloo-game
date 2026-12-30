import type {Furniture,Evidence,Placement} from '../furniture-asset-contract/index.ts'
import type {Inventory,Request} from '../inventory-and-ownership/index.ts'
import {itemId} from '../inventory-and-ownership/index.ts'
import {nest} from './stack.ts'

// A crew moves one real object at a time. No local flag can bring a stolen
// chair back. Only the owner of the matching storage anchor may restore it.
export function handling(api:Furniture,inventory:Inventory){
  function grip(id:string,actor:string,operation:string,e:Evidence){
    const state=api.read(id,actor)
    if(!('revision' in state))return
    const token=api.reserve({id,actor,producer:'restaurant-seating',operation,target:'lift',
      grip:true,expected:state.revision},e).token
    if(!token)return
    return {
      cancel:()=>api.release(token,'cancel'),
      contact:(now:Evidence,confirmed:boolean)=>api.contact(token,{...now,actor,target:'lift',confirmed})
    }
  }
  function transfer(id:string,actor:string,home:Placement,restore:boolean,minute:number,clear:()=>boolean){
    const v=inventory.get(id),anchor='restaurant-storage/'+id
    if(!v||id!==itemId(home.provider,home.key,home.issue)||v.owner!==home.owner||
      actor!==home.owner&&!home.permitted?.includes(actor)||!clear())return false
    if(restore?(!('offsite' in v.place)||v.place.anchor!==anchor):v.holder!==actor)return false
    const request:Request={producer:home.provider,serial:inventory.serial(home.provider),minute,actor,
      expected:{[id]:v.revision},changes:[{id,kind:restore?'move':'drop',place:restore?home.place:{anchor,offsite:true}}]}
    const plan=inventory.preview(request)
    return plan.status==='valid'&&inventory.commit({...request,expected:plan.expected}).status==='committed'
  }
  function stack(ids:string[],actor:string,frame:(id:string)=>string|undefined){
    if(new Set(ids).size!==ids.length)return
    return nest(ids.map(id=>{
      const view=api.read(id,actor),key=frame(id)
      return {frame:key??'',occupied:!key||!('grams' in view)||view.grams!==4200||!view.available.includes('sit-0')}
    }))
  }
  return {grip,transfer,stack}
}

// A stock owner supplies the actual destination (including the surface
// transform, dirty rack or consumption sink). Keep a tray exchange atomic.
export function moveStock(inventory:Inventory,producer:string,actor:string,minute:number,
  moves:{id:string,from:string,place:import('../inventory-and-ownership/index.ts').Place}[]){
  if(!moves.length||new Set(moves.map(m=>m.id)).size!==moves.length)return false
  const expected:Record<string,number>={}
  for(const {id,from} of moves){
    const unit=inventory.get(id)
    if(!unit||!('anchor' in unit.place)||unit.place.anchor!==from||JSON.parse(id)[0]!==producer)return false
    expected[id]=unit.revision
  }
  const q:Request={producer,actor,minute,serial:inventory.serial(producer),expected,
    changes:moves.map(({id,place})=>({id,kind:'move',place}))}
  const plan=inventory.preview(q)
  return plan.status==='valid'&&inventory.commit({...q,expected:plan.expected}).status==='committed'
}

// Stack membership is projected from placed Inventory anchors, so a held
// top chair no longer suppresses the last free seat. Bind as Providers.ready.
export function stackAccess(inventory:Inventory,id:string,candidates:()=>readonly string[]){
  return (point:string)=>{
    const place=inventory.get(id)?.place
    if(!place||!('xyz' in place))return false
    const above=candidates().some(other=>{
      const at=inventory.get(other)?.place
      return at&&'xyz' in at&&at.anchor==='nest/'+id
    })
    return !above&&(point==='lift'||!place.anchor.startsWith('nest/'))
  }
}
