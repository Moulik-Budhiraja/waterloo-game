import {profile} from '../food-and-drink-items/grip.ts'
import {recipe,create,advance,condition} from '../food-and-drink-items/state.ts'
import {portion} from '../food-and-drink-items/catalogue.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Source,Pickup} from '../pick-up-and-hold/index.ts'
import {unit,utensils} from './index.ts'
import {defaults,both,type Profile} from '../held-props-and-grips/profiles.ts'
import {tray} from '../held-props-and-grips/families.ts'

export function grip(key:string):Profile{
 const r=unit(key)
 if(r.food)return profile(recipe(key),r.count!)
 const [w,h,d]=r.size.map(n=>n/1000)
 const paired=r.grips.length===2,under=['rice','cereal','noodle'].includes(r.form)
 const pinch=utensils.includes(r.form)||['bowl','side','purchase'].includes(r.form)
 const base=paired||under?tray(w,d):defaults[pinch?0:1]
 return {...base,kind:key,minimum:paired?2:1,mode:paired?'tray':under||pinch?'book':'cup',
  centre:paired?[0,-.34,.36]:[.22,-.32,.32],
  parts:[{part:'pantry',size:[w,h,d],centre:[r.centre/1000,h/2,0],cylinder:w===d}],
  patches:both(s=>{
   const patch=base.patches[s===1?'R':'L']
   const [x,y,z]=r.grips[paired&&s===1?1:0]
   return {...patch,part:'pantry',inferred:true,point:[x/1000,y/1000,z/1000],
    shape:under?'flat':pinch?'pinch':r.form==='mug'?'hook':patch.shape}
  })}
}

export function takeout(minutes:number){
 const meal=create('sample',recipe('takeout-1'),0,'pantry',1)
 const aged=advance(meal,[{until:240*60000,celsius:4},{until:(240+minutes)*60000,celsius:21}])
 return {age:aged.age/240000,condition:condition(aged),left:aged.left}
}

// Projection only. The recipe owner supplies the cumulative, committed cut.
// Replaying its receipt cannot charge the bag a second time.
export function dryPortions(key:string,id:string,receipt?:{id:string,key:string,cut:number}){
 const r=unit(key)
 if(r.food||!r.net||!r.count)throw Error('Not a pantry pack')
 const supported=receipt?.id===id&&receipt.key===key
 const left=r.count-(supported?receipt.cut:0)
 return {status:supported?'confirmed':'unsupported',left,...portion(r.net,r.count,left,r.mass-r.net),
  fold:r.form==='rice'&&left?20+180*left/r.count:undefined}
}

type Ticket=Omit<Source,'profile'|'available'|'inventory'|'issuer'> & {
 inventory:Inventory,issuer:string,key:string,available:()=>boolean,mayTake:()=>boolean,minute:()=>number
}
export function transfers(){
 const bound=new Map<string,Ticket>()
 let revision=0
 function read(actor:string,id:string){
  const t=bound.get(id)
  if(t?.available())return t.inventory.view(actor,id)
 }
 function preview(actor:string,id:string){
  const t=bound.get(id),u=t?.inventory.get(id)
  if(!t||!u||!read(actor,id)||u.holder||!('xyz' in u.place))return
  const hold=allowed(u,actor,'pickup',t.minute())
  if(!hold&&(actor!=='player'||!t.mayTake()))return
  return Object.freeze({issuer:t.issuer,id,revision:u.revision,generation:t.generation,operation:hold?'hold':'take'})
 }
 function bind(pickup:Pickup,t:Ticket){
  const u=t.inventory.get(t.id),r=unit(t.key)
  if(!u||bound.has(t.id)||u.def.kind!==r.form||u.gross!==r.mass||
    r.size.some((v,i)=>v!==u.def.size[i]))throw Error('Invalid pantry serving')
  if(!('xyz' in u.place)&&!u.holder)throw Error('Contained pickup unsupported')
  bound.set(t.id,t)
  try{
   const remove=pickup.register('kitchenware-and-pantry',++revision,[{...t,
    profile:grip(t.key),available:()=>!!preview('player',t.id)}])
   return ()=>{if(bound.get(t.id)===t){bound.delete(t.id);remove()}}
  }catch(e){bound.delete(t.id);throw e}
 }
 return {bind,read,preview,opportunities:(actor:string)=>Object.freeze([...bound.keys()].sort().flatMap(id=>preview(actor,id)??[]))}
}
