import {family,recipe,origin,type Bed} from './index.ts'
import {surface} from './storage.ts'
import {freeze,itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Furniture,Placement,Providers,Room} from '../furniture-asset-contract/index.ts'

export const options=[
 ['timber','tube','padded','platform'],['straight','rounded','rise','dip'],
 ['cream','teal','rust','blue'],['plain','stripe','check','diamond']
]
export function choose(draws:number[],lists=options){
 if(draws.length!==lists.length||draws.some(v=>!(v>=0&&v<1)))throw RangeError('Invalid bedroom draw')
 if(lists.some(list=>!list.length))return
 return lists.map((list,i)=>list[Math.floor(draws[i]*list.length)])
}
export type Assignment={placement:Placement,unit:string,source:string,roomType:string,beneficiaries:(string|null)[]}
export function describe(b:Bed,a:Assignment){
 const {placement:p,unit,source,roomType,beneficiaries}=a,{data}=recipe(b)
 const id=itemId(p.provider,p.key,p.issue)
 if(beneficiaries.length!==Math.max(1,b.places.length)||!unit||!source||!roomType)throw Error('Missing bedroom assignment')
 const places=data.points.filter(pt=>pt.verb==='lie').map((pt,i)=>({
   side:pt.id,owner:beneficiaries[i],home:unit,normal:[0,1,0],body:pt.body,targets:pt.targets,
   support:b.places[i],exit:pt.exit,token:null
 }))
 const stores=data.stores.map(s=>({id:s.id,opening:s.opening,inside:s.inside,anchor:s.anchor,
   beneficiary:beneficiaries[0],revision:p.revision,owner:p.owner,
   role:b.model==='stand'?'bedside':s.id==='drawer2'?'top-dresser':'clothing'}))
 return freeze({id,unit,source,roomType,model:b.key,owner:p.owner,city:p.place.city,room:p.place.room,level:p.place.level,
   revision:p.revision,places,stores,clock:surface(b.model,[]),retail:{cents:data.cents,size:b.size,
   card:[b.size[0]/2,0,b.size[2]/2],positions:places.map(v=>v.side),insert:b.insert}})
}
type Row=ReturnType<typeof describe>
export const consumers={
 'furniture-and-mattress-store-interiors':'retail',
 'closet-and-wardrobe-contents':'stores',
 'lie-down-and-sleep':'places',
 'alarm-clocks':'clock'
} as const
type Consumer=keyof typeof consumers
function payload(row:Row,key:Consumer){
 const value=row[consumers[key]]
 if(!value||Array.isArray(value)&&!value.length)return []
 return [{id:row.id,unit:row.unit,city:row.city,room:row.room,level:row.level,revision:row.revision,value}]
}
export function supply(api:Furniture){
 const active=new Map<string,Row>()
 const snapshot=(city?:string)=>freeze([...active.values()].filter(r=>!city||r.city===city).sort((a,b)=>a.id.localeCompare(b.id)))
 const disposers=new Map<string,()=>void>()
 const listeners=new Map<Consumer,(rows:ReturnType<typeof payload>)=>void>()
 const readers=new Set<(rows:readonly Row[])=>void>()
 function notify(){
   const rows=snapshot()
   for(const read of [...readers])try{read(rows)}catch(e){console.error(e)}
   for(const [key,read] of [...listeners])try{read(freeze(rows.flatMap(r=>payload(r,key))))}catch(e){console.error(e)}
 }
 function register(key:Consumer,read:(rows:ReturnType<typeof payload>)=>void){
   if(!Object.hasOwn(consumers,key)||listeners.has(key))throw Error('Unknown or duplicate bedroom consumer')
   read(freeze(snapshot().flatMap(r=>payload(r,key))))
   listeners.set(key,read)
   return ()=>{if(listeners.get(key)===read)listeners.delete(key)}
 }
 function attach(b:Bed,a:Assignment,inventory:Inventory,room:Room,hooks:Providers){
   const row=describe(b,a),p=a.placement,unit=inventory.get(row.id)
   if(disposers.has(row.id)||!unit||unit.owner!==p.owner||!('xyz' in unit.place)||
      unit.place.city!==row.city||unit.place.room!==row.room||unit.place.level!==row.level)throw Error('Missing or stale issue')
   const {asset,data}=recipe(b),r=api.define(asset,data)
   if(!r.ok)throw Error(JSON.stringify(r.errors))
   const fit=api.fit(r.definition,{...origin(),center:unit.place.xyz,rotation:unit.place.q as [number,number,number,number]},room)
   if(!fit.ok)throw Error(fit.reasons.join(','))
   const handle=api.bind(r.definition,p,hooks)
   const off=inventory.subscribe({object:row.id},()=>{
     const current=inventory.get(row.id)
     if(current&&'xyz' in current.place){
       const {city,room,level}=current.place
       active.set(row.id,freeze({...row,city,room,level,revision:p.revision+current.revision}))
     }else active.delete(row.id)
     notify()
   })
   function release(){
     if(disposers.get(row.id)!==release)return
     handle.release();off();active.delete(row.id);disposers.delete(row.id);notify()
   }
   disposers.set(row.id,release)
   active.set(row.id,row);notify()
   return {row,release}
 }
 return {attach,snapshot,register,dispose(){readers.clear();listeners.clear();for(const off of [...disposers.values()])off()},subscribe(read:(rows:readonly Row[])=>void){
   read(snapshot());readers.add(read);return ()=>readers.delete(read)
 },audit:(city?:string)=>({family,placements:snapshot(city),registrations:[...listeners.keys()].sort(),missing:Object.keys(consumers).filter(k=>!listeners.has(k as Consumer))})}
}
