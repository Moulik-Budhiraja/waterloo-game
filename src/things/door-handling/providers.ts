import {Stager} from './stage.ts'
import type {Volume} from './hinge.ts'
import type {DoorWorld} from './world.ts'
import {canonical} from './district.ts'

type Stop=()=>void
type Result={status:string,revision?:number,reason?:string}
type Snapshot={key:string,generation:number,revision:number,q:number,matrix:readonly number[],
  parts:readonly string[],locked:boolean,power:boolean,held?:string,owner:string}
export type Command={phase:'contact'|'hold'|'drive'|'release'|'motor'|'resident',part:string,
  generation:number,side:1|-1,stance?:readonly number[],marker?:number,hand?:'L'|'R',target?:number}
export type Force={phase:'impact',generation:number,producer:string,incident:string,part:string,
  direction:readonly [number,number,number],velocity:readonly [number,number,number],material:string,
  strength:number,retention:string,point:readonly [number,number,number]}
export type Receipt={producer:string,serial:number,incident:string,generation:number,revision:number,
  part:string,condition:'removed'|'intact'}
export interface ExteriorDoors {
  read(key:string):Snapshot|undefined
  parts(key:string):readonly string[]
  sweep(key:string,from:number,to:number):unknown
  aperture(key:string,body:Volume):boolean
  request(key:string,revision:number,actor:string,serial:number,intent:Command):Result
  apply(key:string,revision:number,receipt:Receipt):Result
  subscribe(key:string,fn:()=>void):Stop
  suspendFallback(key:string):Stop
}
export interface StorefrontKit {
  bind(owner:string,revision:number,rows:readonly {key:string,provider:ExteriorDoors}[]):{ready:Promise<void>,release:Stop}
  apply(key:string,revision:number,value:Snapshot):void
  subscribe(key:string,fn:()=>void):Stop
}
export interface Breakage {
  read(key:string):{generation:number,revision:number}|undefined
  impact(key:string,actor:string,serial:number,hit:Force):Receipt|undefined
}
export type RecordSource={key:string,exterior:ExteriorDoors,storefront?:StorefrontKit,force?:Breakage}
type Row=RecordSource&{view:Snapshot}
const valid=(s:Snapshot|undefined,key:string):s is Snapshot=>!!s&&s.key===key&&Number.isSafeInteger(s.revision)&&s.revision>0&&
  Number.isSafeInteger(s.generation)&&s.generation>0&&s.matrix.length===16&&s.matrix.every(Number.isFinite)&&
  Number.isFinite(s.q)&&s.q>=0&&s.q<=1&&!!s.owner&&s.parts.every(Boolean)
const reject=(reason:string,revision?:number):Result=>({status:'refused',reason,revision})

// The physical owner retains the joint, part lifetimes and print mounts.
// A receipt only becomes observable after the owner publishes its revision.
export class Providers {
  private sets=new Map<string,{slot:Stager<Row[]>,revision:number}>()
  private rows=new Map<string,Row>()
  private receipts=new Map<string,{signature:string,result:Result}>()
  private child=0
  private force?:Breakage
  private world:DoorWorld
  constructor(world:DoorWorld){this.world=world}
  connect(force:Breakage){
    this.force=force
    return ()=>{if(this.force===force)this.force=undefined}
  }
  read(key:string){return this.rows.get(key)?.view}
  audit(city:string){return [...this.rows.values()].filter(r=>JSON.parse(r.key)[1]===city).map(r=>r.view)}
  aperture(key:string,body:Volume){return this.rows.get(key)?.exterior.aperture(key,body)}
  private refresh(row:Row){
    if(this.rows.get(row.key)!==row)return
    const value=row.exterior.read(row.key)
    if(!valid(value,row.key)||value.generation!==row.view.generation||value.revision<=row.view.revision)return
    row.view=Object.freeze(structuredClone(value))
    row.storefront?.apply(row.key,value.revision,row.view)
    this.world.emit('changed',row.view,{generation:value.generation})
  }
  bind(owner:string,revision:number,records:RecordSource[]){
    const prior=this.sets.get(owner)
    if(!owner||!Number.isSafeInteger(revision)||revision<=(prior?.revision??0)||!records.length||
      records.some(r=>!canonical(r.key))||new Set(records.map(r=>r.key)).size!==records.length)
      throw Error('Invalid owner set')
    const slot=prior?.slot??new Stager<Row[]>()
    const binding={slot,revision}
    this.sets.set(owner,binding)
    const ready=slot.replace(async signal=>{
      const stops:Stop[]=[],rows:Row[]=[]
      const release=()=>{for(const stop of stops.splice(0).reverse())stop()}
      signal.addEventListener('abort',release,{once:true})
      try{
        for(const r of records){
          signal.throwIfAborted()
          const view=r.exterior.read(r.key)
          if(!valid(view,r.key)||!r.exterior.parts(r.key).length)throw Error('Missing leaf or parts')
          const row:Row={...r,view:Object.freeze(structuredClone(view))}
          rows.push(row)
          stops.push(r.exterior.subscribe(r.key,()=>this.refresh(row)))
        }
        // A kit owns a complete window/door set. Bind it once even if
        // several adjacent leaves carry the same storefront registration.
        for(const kit of new Set(rows.map(r=>r.storefront))){
          if(!kit)continue
          const group=rows.filter(r=>r.storefront===kit)
          const lease=kit.bind(owner,revision,group.map(r=>({key:r.key,provider:r.exterior})))
          stops.push(()=>lease.release())
          await lease.ready
          signal.throwIfAborted()
          for(const row of group)stops.push(kit.subscribe(row.key,()=>this.refresh(row)))
        }
        return {value:rows,release}
      }catch(error){release();throw error}
    },rows=>{
      const keys=new Set(rows.map(r=>r.key))
      for(const r of rows){
        const current=this.rows.get(r.key),l=this.world.district.find(r.key)
        if(current&&!slot.current?.includes(current)||!current&&!l&&this.world.read(r.key))
          throw Error('Conflicting physical owner')
        if(l&&this.world.district.group(l)?.leaves.some(q=>!keys.has(q.key)))throw Error('Incomplete bank')
        const view=r.exterior.read(r.key)
        if(!valid(view,r.key)||view.generation!==r.view.generation||view.revision<r.view.revision)
          throw Error('Stale exterior')
        r.view=Object.freeze(structuredClone(view))
      }
      const stops:Stop[]=[]
      try{
        for(const r of rows){
          stops.push(r.exterior.suspendFallback(r.key))
          r.storefront?.apply(r.key,r.view.revision,r.view)
        }
      }catch(error){for(const stop of stops.reverse())stop();throw error}
      for(const r of slot.current??[])this.rows.delete(r.key)
      for(const r of rows)this.rows.set(r.key,r)
      this.world.district.handoff(keys)
      this.fallbacks.get(owner)?.()
      this.fallbacks.set(owner,()=>{for(const stop of stops.reverse())stop()})
      for(const r of rows)this.world.emit('ready',r.view,{generation:r.view.generation})
    }).then(status=>{
      if(status!=='live'){
        if(this.sets.get(owner)===binding){
          if(prior)this.sets.set(owner,prior)
          else this.sets.delete(owner)
        }
        throw Error('Door staging '+status)
      }
    })
    return {ready,release:()=>{
      if(this.sets.get(owner)===binding)this.remove(owner)
    }}
  }
  private fallbacks=new Map<string,Stop>()
  private remove(owner:string){
    const slot=this.sets.get(owner)?.slot
    if(!slot)return
    this.sets.delete(owner)
    const old=slot.current??[]
    for(const r of old)this.rows.delete(r.key)
    slot.clear();this.fallbacks.get(owner)?.();this.fallbacks.delete(owner)
    for(const r of old)this.world.emit('removed',r.view,{generation:r.view.generation})
  }
  dispose(){
    for(const owner of [...this.sets.keys()])this.remove(owner)
    this.force=undefined;this.receipts.clear()
  }
  command(key:string,revision:number,actor:string,serial:number,intent:Command|Force):Result{
    const row=this.rows.get(key),snapshot=row?.view??this.world.district.read(key)
    if(!snapshot||!actor||!Number.isSafeInteger(serial)||serial<1||snapshot.generation!==intent.generation)
      return reject('unknown or stale generation')
    const producer=intent.phase==='impact'?intent.producer:actor
    const id=JSON.stringify([key,intent.generation,producer,serial,intent.phase])
    const signature=JSON.stringify([actor,revision,intent])
    const prior=this.receipts.get(id)
    if(prior)return prior.signature===signature?prior.result:reject('serial conflict')
    if(snapshot.revision!==revision)return reject('stale revision',snapshot.revision)
    let result:Result
    if(intent.phase==='impact'){
      const force=row?.force??this.force,part=force?.read(key)
      if(!force||!part||part.generation!==intent.generation||part.revision!==revision||
        !intent.incident||!producer||![...intent.direction,...intent.velocity,...intent.point,intent.strength].every(Number.isFinite))
        return reject('unconfirmed impact')
      const r=force.impact(key,actor,serial,intent)
      if(!r||r.revision!==revision||r.generation!==intent.generation||r.incident!==intent.incident||
        r.producer!==producer||r.serial!==serial||r.part!==intent.part)return reject('unconfirmed receipt')
      result=row?row.exterior.apply(key,revision,r):this.world.district.apply(key,r)
    }else{
      if(!row||!row.exterior.parts(key).includes(intent.part))return reject('missing part')
      if(intent.target!==undefined){
        if(!(intent.target>=0&&intent.target<=1))return reject('invalid target')
        if(row.exterior.sweep(key,snapshot.q,intent.target))return reject('obstructed')
      }
      result=row.exterior.request(key,revision,actor,++this.child,intent)
    }
    this.receipts.set(id,{signature,result:Object.freeze({...result})})
    if(this.receipts.size>1024)this.receipts.delete(this.receipts.keys().next().value!)
    if(row)this.refresh(row)
    return result
  }
}
