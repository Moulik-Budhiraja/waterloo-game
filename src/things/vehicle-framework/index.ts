import {Matrix4,Quaternion,Vector3} from 'three'
import type {Car} from '../../stalls.ts'
import {handling} from '../../road-contact.ts'
import {immutable,validate,type Definition,type Vec} from './models.ts'
export type {Definition} from './models.ts'

import {byAlias,byId,type Placement} from './parking.ts'
export const placements=[byAlias.get('252.57/-243.25/0')!,byAlias.get('257.45/-246.19/1')!]
export const identity=(source:string)=>JSON.stringify(['waterloo-walk','parked',source])
type Handle=Readonly<{id:string,generation:number,page:string}>
type Unit={model:string,alias:string,coat:number,trim:ReturnType<typeof handling>,car?:Car,generation:number,leases:Map<string,Handle>}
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
import {poseOf,reconcile,type Saved,type RecordRow} from './persistence.ts'
import {project} from './projection.ts'
export function createVehicles(damage?:DamageModel,redraw=()=>{},saved?:Saved,checkpoint=()=>{},grant=(alias:string)=>false){
  const records=new Map(structuredClone(saved?.units??[]).map(r=>[r.id,r]))
  const recovery=new Map<string,string>()
  for(const row of records.values()){
    const p=byId.get(row.id)
    if(!p)continue
    recovery.set(row.id,row.alias===(p.alias||p.record)?reconcile(row,!!p.alias&&grant(row.alias)):'conflict')
  }
  const listeners=new Set<(id:string)=>void>()
  let staging=0
  async function replace(load:()=>Promise<{row:Definition,dispose:()=>void}>){
    const generation=++staging
    const result=await load()
    try{
      if(closed||generation!==staging)return false
      define(result.row)
      return true
    }finally{result.dispose()}
  }
  function save():Saved{
    const next=new Map(records)
    for(const [id,system] of systems){
      const condition=system.save(),prior=records.get(id)
      if(!prior&&!condition.receipts.length&&!condition.revision)continue
      const unit=units.get(id)!
      const row=prior??{id,alias:unit.alias||byId.get(id)!.record,coat:unit.coat,stop:null,sequence:0,pending:null}
      next.set(id,{...row,condition})
    }
    return structuredClone({generator:1,catalogue:1,extensions:saved?.extensions??{},units:[...next.values()]})
  }
  function prepare(id:string,car:Car,exit:boolean){
    activate(id)
    const system=systems.get(id)
    if(!system||recovery.get(id)==='conflict')return
    const alias=car.parking!.key
    const row:RecordRow=records.get(id)??{id,alias,coat:car.coat,condition:system.save(),stop:null,sequence:0,pending:null}
    if(row.pending)return
    const t=row.pending={serial:row.sequence+1,exit,source:grant(alias),ack:false as boolean,pose:poseOf(car)}
    records.set(id,row)
    checkpoint()
    return (ok:boolean)=>{
      if(row.pending!==t||closed)return
      if(ok){
        t.ack=true
        checkpoint()
        reconcile(row,grant(alias))
      }else row.pending=null
      checkpoint()
    }
  }
  const systems=new Map<string,ReturnType<typeof condition>>()
  function refresh(id:string){
    const u=units.get(id)
    if(u?.car){project(u.car.matrix,systems.get(id),rows.get(u.model)!.bounds[2]/2);redraw()}
  }
  const seats=occupancy()
  const rows=new Map<string,Definition>(),units=new Map<string,Unit>()
  const removeHits=damage&&refineHits(damage,alias=>{
    const p=byAlias.get(alias)
    if(!p)return
    const id=identity(p.source),unit=units.get(id)
    if(!unit?.car)return
    activate(id)
    const [,roof,len]=rows.get(unit.model)!.bounds
    return {id,matrix:unit.car.matrix,length:len/2,post:p.body===1?.159:.246,base:[.944,1.089,.972,.917][p.body],roof,
      bumper:systems.get(id)!.read().free.length===0}
  })
  let closed=false
  function define(input:Definition,signal?:AbortSignal){
    signal?.throwIfAborted()
    const row=validate(input)
    if(closed||row.revision<=(rows.get(row.model)?.revision??0))throw Error(row.model+' stale revision')
    rows.set(row.model,row)
    // A checkpoint can reopen far from the original street. Hydrate only
    // changed records, without allocating a mesh or a local physics body.
    for(const key of records.keys()){
      const p=byId.get(key)
      if(p?.model!==row.model)continue
      const id=identity(p.source),saved=records.get(id)
      if(saved&&!units.has(id)&&recovery.get(id)!=='conflict')initialize(p,saved.coat)
    }
    return row
  }
  function initialize(p:Placement,coat:number){
    const id=identity(p.source)
    const unit:Unit={model:p.model,alias:p.alias,coat,
      trim:handling({body:p.body,coat,parking:p.alias?{key:p.alias,walls:[],half:0,len:0,top:0}:undefined}),
      generation:0,leases:new Map()}
    units.set(id,unit)
    if(records.has(id)||placements.includes(p))bindCondition(id,unit,p)
    return unit
  }
  // Keep untouched cars as leases only. Allocate damage listeners and the
  // loose-body solver on first interaction, never for a dormant street.
  function activate(id:string){
    if(closed||!damage||systems.has(id)||recovery.get(id)==='conflict')return
    const p=byId.get(id)
    if(!p||!rows.has(p.model))return
    const unit=units.get(id)??initialize(p,p.coat)
    bindCondition(id,unit,p)
  }
  function bindCondition(id:string,unit:Unit,p:Placement){
    if(!damage||systems.has(id))return
    systems.set(id,condition(id,rows.get(p.model)!,unit.trim.mass,unit.trim.electric,damage,
      ()=>refresh(id),records.get(id)?.condition,checkpoint))
    if(unit.car)project(unit.car.matrix,systems.get(id),rows.get(p.model)!.bounds[2]/2)
  }
  function attach(p:Placement,page:string,car:Car){
    const id=identity(p.source)
    if(closed||!rows.has(p.model)||car.body!==p.body||(car.parking?.key??'')!==p.alias)throw Error(id+' source')
    const unit=units.get(id)??initialize(p,car.coat)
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
    if(!unit.leases.size){if(systems.has(h.id))checkpoint();if(unit.car)project(unit.car.matrix,undefined,0);unit.car=undefined}
    return true
  }
  function read(id:string){
    const p=byId.get(id)
    const u=units.get(id)??(!closed&&p&&rows.has(p.model)&&!recovery.has(id)?initialize(p,p.coat):undefined)
    if(!u)return null
    return immutable({id,authority:u.generation*2+(u.car?0:1),controller:u.car?'local':'remote',recovery:recovery.get(id),condition:systems.get(id)?.read(),alias:u.alias,model:u.model,...seats.manifest(id),trim:{...u.trim},generation:u.generation,
      presentation:u.car?'live':'unloaded',leases:[...u.leases.keys()].sort(),matrix:u.car?.matrix.toArray()})
  }
  function socket(h:Handle,key:string){
    const u=units.get(h.id)
    return u?.car&&u.leases.get(h.page)===h?resolve(rows.get(u.model)!,key,u.car.matrix):null
  }
  function apply(id:string,q:Request,generation?:number){
    activate(id)
    const unit=units.get(id),system=systems.get(id)
    if(!unit||!system||generation!==undefined&&unit.generation*2+(unit.car?0:1)!==generation||recovery.get(id)==='conflict')return
    const fresh=system.next(q.producer)===q.serial
    const result=system.apply(q,unit.car?.matrix)
    if(fresh&&result.status==='accepted')for(const fn of [...listeners]){
      try{fn(id)}catch{console.warn('Vehicle listener failed')}
    }
    return result
  }
  return {...seats,activate,changed:()=>records.keys(),save,prepare,apply,replace,cancelLoad:()=>{staging++},
    // Keep parking coordinates in step with the solver after the exit
    // callback, while retaining the previous safe stop during a drive.
    parkedAt(id:string,car?:Car){
      const row=records.get(id)
      if(row?.stop&&car&&!row.pending&&car===units.get(id)?.car)row.stop=poseOf(car)
      return structuredClone(row?.stop)
    },

    protected:(id:string)=>recovery.get(id)==='conflict',
    subscribe(fn:(id:string)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    next:(id:string,producer:string)=>systems.get(id)?.next(producer)??1,
    define,definition:(model:string)=>rows.get(model)??null,attach,detach,read,socket,
    powered:(id:string)=>systems.get(id)?.running()??true,
    part(id:string,key:string){activate(id);return systems.get(id)?.part(key)??null},
    probe:(id:string)=>systems.get(id)?.probe(),
    ray:(id:string,...args:Parameters<ReturnType<typeof condition>['ray']>)=>systems.get(id)?.ray(...args),

    leases:(id:string)=>[...units.get(id)?.leases.keys()??[]],
    handle:(id:string,page:string)=>units.get(id)?.leases.get(page)??null,
    dispose(){if(closed)return;closed=true;listeners.clear();removeHits?.()
      for(const u of units.values())if(u.car)project(u.car.matrix,undefined,0)
      for(const c of systems.values())c.dispose()
      systems.clear();seats.close();units.clear();rows.clear()}}
}
export type RoadService=ReturnType<typeof createVehicles>
export type VehicleService=RoadService & ReturnType<typeof import('./providers.ts').providers> & ReturnType<typeof import('./bindings.ts').bindings>
