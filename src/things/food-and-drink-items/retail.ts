import {freeze,check,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Quote} from '../economy/prices.ts'
import {eligible,loadOf,condition,advance,type Food} from './state.ts'
import {pointId,type VenuePoint} from './catalogue.ts'

export type Front={id:string,unit:Food,revision:number,branch:string,lot:string,seller:string,
 product:string,variant:string,city:string,channel:string,pack:string,restricted:boolean}
type Line={front:Front,buyer:string,quote:Quote}
export type Stock={
 read(id:string):Front|undefined
 acknowledge(front:Front,quality:string):boolean
 allowed(front:Front,actor:string):boolean
 pick(front:Front,actor:string):boolean
 checkout(line:Line,instant:number):string
}
export type Access={open:boolean,clear:boolean,level:boolean,front:boolean,distance:number}
const matches=(a:Front,b:Front)=>a.id===b.id&&a.branch===b.branch&&a.seller===b.seller&&a.lot===b.lot&&
 a.unit.key===b.unit.key&&a.revision===b.revision&&a.product===b.product&&a.variant===b.variant&&
 a.pack===b.pack&&a.city===b.city&&a.channel===b.channel&&a.restricted===b.restricted

// Physical stock is always read back from its issuer. No sale, title, or
// payment is inferred from drawing a shelf or from an offer near a register.
export function retail(inventory:Inventory,stock:Stock){
 function read(id:string,actor:string,instant:number){
  const f=stock.read(id),v=inventory.get(id)
  if(!f||!v||!actor||f.id!==id||f.unit.id!==id||v.owner!==f.seller||f.lot!==f.unit.batch||
   v.revision!==f.revision||v.sealedBy||v.def.mass!==loadOf(f.unit).gross||
   f.unit.opened||f.unit.left!==f.unit.count||v.def.portions!==f.unit.left||!stock.allowed(f,actor))return
  const u=advance(f.unit,[{until:instant}])
  if(!stock.acknowledge(f,condition(u))||!eligible(u))return
  return freeze(structuredClone(f))
 }
 function pick(snapshot:Front,actor:string,a:Access,instant:number){
  if(!a.open||!a.clear||!a.level||!a.front||!(a.distance>=0&&a.distance<=1.2))return false
  const f=read(snapshot.id,actor,instant)
  if(!f||!matches(f,snapshot)||inventory.get(f.id)?.holder)return false
  return stock.pick(f,actor)
 }
 function inspect(id:string,buyer:string,q:Quote,instant:number){
  const f=read(id,buyer,instant),v=inventory.get(id)
  if(!f||v?.holder!==buyer||!v.grip||q.basket.merchant!==f.seller||q.basket.place!==f.branch||
   q.lines.length!==1||q.basket.lines[0].quantity!==1||instant>=q.expires)return
  const row=q.lines[0].row
  if(row.seller!==f.seller||row.city!==f.city||row.product!==f.product||row.channel!==f.channel||
   row.variant!==f.variant||row.unit!==f.pack||q.lines[0].estimated)return
  return freeze({front:f,buyer,quote:structuredClone(q)})
 }
 function scan(id:string,buyer:string,quote:Quote,instant:number,elapsedMs:number){
  if(elapsedMs>=70)return inspect(id,buyer,quote,instant)
 }
 function tender(line:Line,instant:number,elapsedMs:number,contact:boolean){
  const {front:f,buyer,quote}=line
  if(!contact||!(elapsedMs>=(quote.tender.method==='cash'?670:190)))return 'interrupted'
  const current=inspect(f.id,buyer,quote,instant)
  if(!current||!matches(current.front,f))return 'stale'
  return stock.checkout(line,instant)
 }
 return {read,pick,scan,tender}
}

export function counters(){
 const adopted=new Map<string,symbol>()
 return {adopt(points:VenuePoint[]){
  const ids=points.map(pointId),generation=Symbol()
  check(ids.length&&new Set(ids).size===ids.length&&ids.every(id=>!adopted.has(id)),'counter binding')
  for(const id of ids)adopted.set(id,generation)
  return ()=>{for(const id of ids)if(adopted.get(id)===generation)adopted.delete(id)}
 },bound:(point:VenuePoint)=>adopted.has(pointId(point))}
}
