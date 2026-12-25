import {Matrix4,Quaternion,Vector3} from 'three'
import type {Car} from '../../stalls.ts'
import {handling} from '../../road-contact.ts'
import {immutable,validate,type Definition,type Vec} from './models.ts'
export type {Definition} from './models.ts'

export const placements=[
  {source:'plaza-sedan',alias:'252.57/-243.25/0',record:'parked:8',model:'sedan',body:0,x:252.57,z:-243.25},
  {source:'plaza-utility',alias:'257.45/-246.19/1',record:'parked:9',model:'utility',body:1,x:257.45,z:-246.19}
] as const
export const identity=(source:string)=>JSON.stringify(['waterloo-walk','parked',source])
type Handle=Readonly<{id:string,generation:number,page:string}>
type Unit={model:string,alias:string,trim:ReturnType<typeof handling>,car?:Car,generation:number,leases:Map<string,Handle>}
function transform(frame:Definition['parts'][number]|Definition['sockets'][number]){
  return new Matrix4().compose(new Vector3(...frame.position),new Quaternion(...frame.rotation),new Vector3(1,1,1))
}
export function resolve(row:Definition,key:string,root:Matrix4){
  const socket=row.sockets.find(s=>s.key===key)
  if(!socket)return null
  const local=transform(socket)
  let parent:string|null=socket.part
  while(parent!==null){
    const part=row.parts.find(p=>p.key===parent)!
    local.premultiply(transform(part))
    parent=part.parent
  }
  const matrix=root.clone().multiply(local)
  const world=new Vector3().setFromMatrixPosition(matrix)
  return immutable({matrix:matrix.toArray(),world:world.toArray(),local:world.applyMatrix4(root.clone().invert()).toArray() as Vec})
}

import {occupancy} from './occupancy.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {condition,refineHits,type Request} from './condition.ts'
import {project} from './projection.ts'
export function createVehicles(damage?:DamageModel,redraw=()=>{}){
  const systems=new Map<string,ReturnType<typeof condition>>()
  function refresh(id:string){
    const u=units.get(id)
    if(u?.car){project(u.car.matrix,systems.get(id),rows.get(u.model)!.bounds[2]/2);redraw()}
  }
  const seats=occupancy()
  const rows=new Map<string,Definition>(),units=new Map<string,Unit>()
  const removeHits=damage&&refineHits(damage,alias=>{
    const p=placements.find(p=>p.alias===alias)
    if(!p)return
    const id=identity(p.source),unit=units.get(id)
    if(!unit?.car)return
    const [,roof,len]=rows.get(unit.model)!.bounds
    return {id,matrix:unit.car.matrix,length:len/2,post:p.body?.159:.246,base:p.body?1.089:.944,roof,
      bumper:systems.get(id)!.read().free.length===0}
  })
  let closed=false
  function define(input:Definition,signal?:AbortSignal){
    signal?.throwIfAborted()
    const row=validate(input)
    if(closed||row.revision<=(rows.get(row.model)?.revision??0))throw Error(row.model+' stale revision')
    rows.set(row.model,row)
    return row
  }
  function attach(p:typeof placements[number],page:string,car:Car){
    const id=identity(p.source)
    if(closed||!rows.has(p.model)||car.body!==p.body||car.parking?.key!==p.alias)throw Error(id+' source')
    let unit=units.get(id)
    if(!unit){
      unit={model:p.model,alias:p.alias,trim:handling(car),generation:0,leases:new Map()}
      units.set(id,unit)
      if(damage)systems.set(id,condition(id,rows.get(p.model)!,unit.trim.mass,unit.trim.electric,damage,()=>refresh(id)))
    }
    if(unit.car&&unit.car!==car)throw Error(id+' conflicting body')
    if(!unit.car){unit.car=car;unit.generation++;if(systems.has(id))project(car.matrix,systems.get(id),rows.get(unit.model)!.bounds[2]/2)}
    const handle=unit.leases.get(page)??Object.freeze({id,page,generation:unit.generation})
    unit.leases.set(page,handle)
    return handle
  }
  function detach(h:Handle){
    const unit=units.get(h.id)
    if(!unit||unit.leases.get(h.page)!==h)return false
    unit.leases.delete(h.page)
    if(!unit.leases.size){if(unit.car)project(unit.car.matrix,undefined,0);unit.car=undefined}
    return true
  }
  function read(id:string){
    const u=units.get(id)
    if(!u)return null
    return immutable({id,condition:systems.get(id)?.read(),alias:u.alias,model:u.model,...seats.manifest(id),trim:{...u.trim},generation:u.generation,
      presentation:u.car?'live':'unloaded',leases:[...u.leases.keys()].sort(),matrix:u.car?.matrix.toArray()})
  }
  function socket(h:Handle,key:string){
    const u=units.get(h.id)
    return u?.car&&u.leases.get(h.page)===h?resolve(rows.get(u.model)!,key,u.car.matrix):null
  }
  return {...seats,define,definition:(model:string)=>rows.get(model)??null,attach,detach,read,socket,
    powered:(id:string)=>systems.get(id)?.running()??true,
    part:(id:string,key:string)=>systems.get(id)?.part(key)??null,
    probe:(id:string)=>systems.get(id)?.probe(),
    ray:(id:string,...args:Parameters<ReturnType<typeof condition>['ray']>)=>systems.get(id)?.ray(...args),
    apply:(id:string,q:Request)=>systems.get(id)?.apply(q,units.get(id)?.car?.matrix),
    handle:(id:string,page:string)=>units.get(id)?.leases.get(page)??null,
    dispose(){closed=true;removeHits?.()
      for(const u of units.values())if(u.car)project(u.car.matrix,undefined,0)
      for(const c of systems.values())c.dispose()
      systems.clear();seats.close();units.clear();rows.clear()}}
}
export type VehicleService=ReturnType<typeof createVehicles>
