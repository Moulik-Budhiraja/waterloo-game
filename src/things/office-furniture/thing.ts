import {bind,openMaterials,plane} from '../material-library/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {Group,Mesh,MeshStandardMaterial} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {furniture,type Furniture,type Definition,type Vec} from '../furniture-asset-contract/index.ts'
import type {setup as interactions} from '../furniture-interactions/thing.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {define,layout,room,riding,type Kind,type Plan,type Manifest,type Block} from './index.ts'
import {createInventory,type Inventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {filing,meetings} from './rooms.ts'
import {operate} from './use.ts'
import {laboratory} from './qa.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

type Piece={screen?:{owner:string,part:string},id:string,def:Definition,root:Group,pose:{center:Vec,rotation:[number,number,number,number]},kind:Kind,release:()=>void,binding?:ReturnType<Furniture['bind']>}
export type Ticket={open:(id:string)=>boolean,ready:(id:string)=>boolean,room:()=>ReturnType<typeof room>,generation:number,group:Group,pieces:Piece[],plan:Plan,blocks:Block[],released:boolean}
export const labs=new WeakMap<Context['avatar'],ReturnType<typeof laboratory>>()
export function office(ctx:Context,api:Furniture,owners?:{inventory:Inventory,damage:DamageModel}){
 let generation=0,current:Ticket|undefined,index:Manifest|undefined
 const listeners=new Set<(event:string,t:Ticket)=>void>()
 const emit=(event:string,t:Ticket)=>{for(const fn of listeners)try{fn(event,t)}catch{/* observer */}}
 function release(t:Ticket){
  if(t.released)return
  t.released=true
  if(t===current)current=undefined
  t.group.removeFromParent()
  for(const p of [...t.pieces].reverse()){p.binding?.release();p.release()}
  emit('removed',t)
 }
 async function prepare(plan:Plan,signal:AbortSignal){
  const t:Ticket={open:()=>false,ready:()=>true,room:()=>room(t.blocks,t.plan.gap),generation:++generation,group:new Group(),pieces:[],plan:{...plan},blocks:[],released:false}
  try{
   index??=await (await fetch('/assets/things/office-furniture/manifest.json',{signal})).json() as Manifest
   const finish=plan.finish??3
   for(const {kind,x,z,yaw} of layout(plan)){
    const def=define(api,index,kind,finish),id=kind+'-'+t.pieces.length
    const pose={center:[x/1000,0,z/1000] as Vec,rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)] as [number,number,number,number]}
    const result=api.fit(def,pose,room([],plan.gap,true,kind==='board'))
    if(!result.ok)throw Error('Unsupported '+id+JSON.stringify(result.reasons))
    const asset=await loadLevel(def.asset,'stock',0,signal),root=asset.scene
    root.position.set(...pose.center);root.rotation.y=yaw
    const materials=openMaterials(graphics.get(ctx.gfx)!.renderer)
    const handles:ReturnType<typeof bind>[]=[]
    t.pieces.push({id,kind,pose,root,def,release(){
     handles.forEach(h=>h.release());materials.release();asset.release()
    }})
    await materials.ready;signal.throwIfAborted()
    root.traverse(o=>{
     if(!(o instanceof Mesh)||!(o.material instanceof MeshStandardMaterial))return
     o.castShadow=o.receiveShadow=true
     const m=o.material,wood=m.name==='wood',cloth=m.name==='cloth'
     if(!wood&&!cloth)return
     const frame=plane([0,0,0],[1,0,0],wood?[0,0,1]:[0,1,0])
     const surface=bind(o,{owner:'office-furniture',part:id,family:wood?'wood':'fabric',frame,seed:421,wear:'clean'},materials)
     if(wood&&t.pieces.length%3===0)surface.update({wear:'used'})
     handles.push(surface)
    })
    if(kind==='reception'){
     const pane=root.getObjectByName('part__pane__graphite__l0')
     const screens=def.asset.parts.filter(part=>part.shapes.some(shape=>shape.id==='glass'))
     if(!pane||screens.length!==1)throw Error('Missing or duplicate reception screen')
     // A host can adopt the existing pane and its sole collision part.
     const screen={owner:plan.screen??'office',part:screens[0].id}
     pane.userData.screen=screen;t.pieces[t.pieces.length-1].screen=screen
    }
    t.group.add(root)
   }
   signal.throwIfAborted()
   return t
  }catch(e){emit('failed',t);release(t);throw e}
 }
 function publish(t:Ticket){
  if(t.released||t.generation!==generation||ctx.signal.aborted){release(t);throw Error('stale office')}
  if(current===t)return t
  try{
   for(const p of t.pieces){
    const key='office/'+t.generation+'/'+p.id
    p.binding=api.bind(p.def,{provider:key,key,revision:1,owner:'venue',permitted:['player','resident'],
     place:{room:'office',level:0,city:'Waterloo',anchor:'floor',support:p.kind==='board'?'wall':'floor',xyz:p.pose.center,q:p.pose.rotation}},
     {room:()=>room(t.blocks,t.plan.gap,true,p.kind==='board'),open:k=>t.open(k),ready:k=>t.ready(k),project:(id,blocking)=>{
      if(id!=='caster')return
      const part=p.root.getObjectByName('part__caster__graphite__l0')
      if(part)part.visible=blocking
     },dismount:()=>emit('invalidated',t),perform:()=>true})
   }
  }catch(e){release(t);throw e}
  const old=current;current=t;if(old)release(old)
  emit('ready',t);return t
 }
 function station(id:string,observer:string){
  const p=current?.pieces.find(p=>p.id===id)
  if(p?.binding)return freeze({id,kind:p.kind,generation:current!.generation,pose:p.pose,screen:p.screen,physical:api.read(p.binding.id,observer)})
 }
 ctx.onCleanup(()=>{generation++;if(current)release(current);listeners.clear()})
 function preview(id:string,blocks:Block[]){
  const p=current?.pieces.find(p=>p.id===id)
  if(p)return api.fit(p.def,p.pose,room(blocks,current?.plan.gap,true,p.kind==='board'))
 }
 return {prepare,publish,release,station,candidate:layout,api,
  meeting:(t:Ticket)=>meetings(api,t),
  filing:(t:Ticket,sound:(id:string)=>void,fit:()=>boolean)=>filing(api,t,owners?.inventory??ctx.get<Inventory>('inventory-and-ownership'),sound,fit),
  caster(t:Ticket){
   if(t!==current)return false
   const chair=t.pieces.find(p=>p.kind==='chair')!
   const target=chair.binding!.keys.caster,damage=owners?.damage??ctx.get<DamageModel>('damage-model'),producer='furniture-asset-contract'
   const part=damage.readPart(target)
   if(!part||part.broken)return false
   const serial=damage.next(producer)
   return damage.applyBatch([{target,actor:'player',producer,serial,event:'caster-'+serial,incident:'caster-'+serial,revision:part.revision,
    point:[chair.pose.center[0],.02,chair.pose.center[2]-.315],normal:[0,1,0],zone:'torso',time:damage.now,cause:'explicit',dose:100}]).status==='accepted'&&damage.readPart(target)?.broken===true
  },
  controls(t:Ticket,fit:(lift:boolean)=>boolean,sound:(event:string)=>void){
   if(t!==current||t.released)throw Error('inactive station')
   return operate({api,preview},t,fit,sound)
  },
  catalogue:(kind?:Kind)=>api.catalogue({family:'office-furniture'}).filter(d=>!kind||d.asset.model.endsWith(kind)),
  preview,
  riding:(id:string)=>current?.pieces.some(p=>p.id===id&&p.kind==='chair')?riding:undefined,
  audit:()=>current?.pieces.map(p=>station(p.id,'player'))??[],
  stats:()=>current?.pieces.map(p=>costFor(p.def.asset,'stock',0,{instance:p.id},1))??[],
  on(fn:(event:string,t:Ticket)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
export default {id:'office-furniture',scope:'world',requires:['furniture-asset-contract','furniture-interactions','inventory-and-ownership','damage-model'],
 setup(ctx){
  const service=office(ctx,ctx.get<Furniture>('furniture-asset-contract'))
  ctx.get<ReturnType<typeof interactions>>('furniture-interactions')
  if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const owners={inventory:createInventory(),damage:new DamageModel()}
   const lab=laboratory(ctx,office(ctx,furniture(ctx.signal,owners),owners));labs.set(ctx.avatar,lab)
   ctx.onCleanup(()=>{lab.dispose();labs.delete(ctx.avatar)})
  }
  return {service}
 }} satisfies Thing
