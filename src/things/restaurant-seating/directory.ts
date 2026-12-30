import {freeze} from '../inventory-and-ownership/graph.ts'
import type {Table} from './groups.ts'

export const consumers=['quick-service-restaurant-interiors','sit-down-restaurant-interiors',
  'table-cooking-restaurant-interiors','cafe-and-bakery-interiors','bubble-tea-and-dessert-interiors',
  'pub-and-bar-interiors','banquet-and-club-halls','game-euchre-and-cards'] as const
type Consumer=typeof consumers[number]
type Polygon=readonly (readonly [number,number])[]
// Optional evidence is supplied by the layout, equipment and service owners.
// Unknown clearance or stock is never permission to place anything.
export type Evidence={
  delivery?:Polygon,accessible?:string[],host?:string,bill?:string,cutout?:Polygon,rating?:number,
  exclusion?:Polygon,appliance?:string,dishes?:Polygon[],work?:Polygon,outlet?:string,washable?:boolean,
  benchColour?:string,cup?:Polygon,counter?:string,rail?:number,rank?:number,stack?:string[],teardown?:boolean,
  deck?:Polygon
}
type Event={key:string,before:number,revision:number,generation:number,cause:'ready'|'changed'|'removed'}
type Entry={table:Table,evidence:Evidence,revision:number,generation:number}
export function directory(){
  const entries=new Map<string,Entry>(),listeners=new Set<(event:Event)=>void>()
  const deals=new Map<string,symbol>()
  let generation=0,revision=0,busy=false
  const queue:(()=>void)[]=[]
  function transact(fn:()=>void){
    queue.push(fn)
    if(busy)return
    busy=true
    try{while(queue.length)queue.shift()!()}finally{busy=false}
  }
  function replace(tables:readonly Table[],facts:ReadonlyMap<string,Evidence>=new Map()){
    const next=new Map(tables.map(t=>[t.key,t]))
    if(next.size!==tables.length)throw Error('Duplicate dining table')
    const snapshot=new Map(tables.map(t=>[t.key,freeze(structuredClone(facts.get(t.key)??{}))]))
    transact(()=>{
      const events:Event[]=[]
      generation++
      for(const key of [...new Set([...entries.keys(),...next.keys()])].sort()){
        const prior=entries.get(key),table=next.get(key),evidence=snapshot.get(key)!
        if(prior&&table&&JSON.stringify([prior.table,prior.evidence])===JSON.stringify([table,evidence]))continue
        deals.delete(key)
        revision++
        if(table)entries.set(key,{table:freeze(table),evidence,revision,generation})
        else entries.delete(key)
        events.push({key,before:prior?.revision??0,revision,generation,cause:!table?'removed':prior?'changed':'ready'})
      }
      for(const event of events)for(const fn of [...listeners])try{fn(freeze(event))}catch{/* independent readers */}
    })
  }
  function read(key:string,consumer:Consumer){
    const entry=entries.get(key)
    if(!entry||!consumers.includes(consumer))return
    const {table:t,evidence:e,revision,generation}=entry
    const places=t.places,occupied=places.filter(p=>p.occupied)
    const angle=(p:typeof places[number])=>(Math.atan2(p.x-t.x,p.z-t.z)-t.yaw+Math.PI*4)%(Math.PI*2)
    const fields=[
      {small:places.length<=2,counter:e.counter,delivery:e.delivery},
      {joinable:places.filter(p=>p.available).map(p=>p.key),accessible:e.accessible,host:e.host,bill:e.bill,courses:places.map(p=>p.surface)},
      {cutout:e.cutout,rating:e.rating,exclusion:e.exclusion,appliance:e.appliance,dishes:e.dishes},
      {bank:places,work:e.work,outlet:e.outlet},
      {washable:e.washable,benchColour:e.benchColour,cup:e.cup},
      {variant:t.kind,counter:e.counter,rail:e.rail},
      {rank:e.rank,capacity:places.length,stack:e.stack,teardown:!occupied.length&&e.teardown===true},
      {cyclic:occupied.sort((a,b)=>angle(a)-angle(b)),orientation:t.yaw,deck:deals.has(key)?undefined:e.deck}
    ]
    return freeze({table:t,revision,generation,...fields[consumers.indexOf(consumer)]})
  }
  function deal(key:string,expected:number){
    const entry=entries.get(key)
    if(!entry||entry.revision!==expected||deals.has(key)||!entry.evidence.deck?.length||
      !entry.table.places.some(p=>p.occupied)||entry.table.places.some(p=>p.surface?.items.length))return
    const token=Symbol()
    deals.set(key,token)
    const valid=()=>deals.get(key)===token
    return {valid,release(){if(valid())deals.delete(key)}}
  }
  return {replace,read,deal,on(fn:(event:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    stop(){replace([]);listeners.clear()},size:()=>entries.size}
}
