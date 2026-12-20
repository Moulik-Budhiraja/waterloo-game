import {validate} from '../feature-modules/storage.ts'
import {integer} from '../game-clock/calendar.ts'
import {identifier,members,validateOrder,validateManifest,type Order,type Unit,type UnitSnapshot} from './types.ts'
import {validPose} from './route.ts'

export type SavedUnit={unit:Unit,state:UnitSnapshot,target:number,departed:boolean}
export type SavedOwner={owner:string,source:string,generation:number,orders:Order[],units:SavedUnit[]}
export type Saved={owners:SavedOwner[]}

// Keep only changed units and their submitted intentions. A consumer that
// has not registered yet must survive an unrelated checkpoint unchanged.
export function accepts(value:unknown):value is Saved{
 try{
  validate(value)
  const {owners}=value as Saved
  if(!Array.isArray(owners))return false
  const names=new Set<string>(),ids=new Set<string>(),custody=new Set<string>()
  for(const record of owners){
   const {owner,source,generation,orders,units}=record
   if(names.has(owner)||!Array.isArray(orders)||!Array.isArray(units))return false
   names.add(owner)
   validateManifest(owner,{source,generation,units:units.map(s=>s.unit),coverage:[],
    depots:[...new Set(units.flatMap(s=>s.unit.depot?[s.unit.depot]:[]))]})
   const roster=new Map(units.map(s=>[s.unit.id,s.unit]))
   const byID=new Map<string,Order>()
   for(const [i,o] of orders.entries()){
    if(ids.has(o.id)||o.owner!==owner||o.generation!==generation||o.sequence!==i+1)return false
    ids.add(o.id);validateOrder(o,roster.get(o.unit)!)
    byID.set(o.id,o)
   }
   for(const {unit,state:s,target,departed} of units){
    for(const ref of new Set([unit.id,...members(unit)])){
     if(custody.has(ref))return false
     custody.add(ref)
    }
    const o=s.order===undefined?undefined:byID.get(s.order)
    if(s.owner!==owner||s.id!==unit.id||s.kind!==unit.kind||!validPose(s.pose)||
     !['idle','planning','moving','waiting','suspended','arrived'].includes(s.status)||
     typeof departed!=='boolean'||s.status!=='idle'&&(!o||o.unit!==unit.id)||
     s.order!==undefined&&!identifier(s.order)||!Number.isFinite(s.metres)||s.metres<0||
     !Number.isFinite(s.speed)||s.speed<0)return false
    integer(s.instant);integer(s.revision,1,Number.MAX_SAFE_INTEGER)
    integer(s.call,0,o?.calls.length??Number.MAX_SAFE_INTEGER)
    integer(target,0,o?o.calls.reduce((n,c)=>n+1+(c.via?.length??0),Number(!!o.returnTo)):Number.MAX_SAFE_INTEGER)
   }
  }
  return true
 }catch{return false}
}
