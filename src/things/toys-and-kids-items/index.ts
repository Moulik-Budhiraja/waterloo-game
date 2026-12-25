import {reconcile,propose,type Programme,type Context,provider} from './household.ts'
import {transfers} from './transfer.ts'
import {itemId} from '../inventory-and-ownership/index.ts'
import type {Placement,Providers} from '../furniture-asset-contract/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {define,fit,type Furniture,type Extension,type Definition,type Pose,type Room,type Vec} from '../furniture-asset-contract/index.ts'
import {readAsset,loadLevel,costFor} from '../asset-pipeline/index.ts'
import {bin,freeze} from '../inventory-and-ownership/graph.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {stroller} from '../held-props-and-grips/families.ts'

export const models=['stroller','chair','mat','engine','coach','caboose','block','animal','pack-s','pack-m','pack-l','scooter-s','scooter-l','ball-3','ball-4','ball-5']
export const colours=[0x367c80,0xc14e36,0xe3aa36,0x465582]
export const origin:Pose={center:[0,0,0],rotation:[0,0,0,1]}
type Metadata={kind:string,key:string,style:number,size:Vec,grams:number,cents:number}
export type Model=ReturnType<typeof readAsset>&{kids:Metadata}
const profile={fabric:'upholstery',wood:'wood',metals:'steel',plastics:'plastic'} as const
export function extension(a:Model):Extension{
 const {kind:family,key,size,grams:dryGrams,cents}=a.kids
 const chair=family==='chair',pack=family==='pack'
 const roles=a.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),
  profile:profile[p.slots[0] as keyof typeof profile],breakable:true,removable:false,children:[]}))
 const names=(prefix:string)=>a.sockets.filter(s=>s.id.startsWith(prefix)).map(s=>s.id).sort()
 const entry=names('entry'),lift=names('lift')
 const d:Extension={version:1,revision:1,valuationRevision:1,variant:'base',family,size,dryGrams,cents,
  kind:chair?'chair':'functional',mount:'free',supports:['floor','shelf'],bearings:names('bearing'),installation:[],
  roles,hands:lift.length===1?1:2,grips:[{id:'carry',operators:[lift]}],points:[],stores:[],slots:[],levels:[a.sockets,a.sockets,a.sockets]}
 if(chair){
  d.points.push({id:'seat',part:'bucket',socket:'pelvis',verb:'sit',handler:'child-seat',profiles:['supported-child'],
   entry,exit:entry,body:'clear',required:roles.map(r=>r.id).filter(id=>id!=='tray'),spaces:['seat'],
   targets:{pelvis:'pelvis',left:'left',right:'right',facing:'facing'}})
  d.slots.push({id:'dish',plane:'plane',bounds:'dish-115',grams:1000})
 }
 if(pack){
  const i=['pack-s','pack-m','pack-l'].indexOf(key)
  const inside:Vec=[size[0]-40,size[1]-50,[100,120,150][i]]
  d.stores.push({...bin(inside,[3000,5000,10000][i],[6,9,12][i]),id:'main',anchor:'mouth',types:['block','train','animal','paperback','school-supply'],
   rotations:[0,1,2,3,4,5],closure:'open',lock:null,point:'mouth'})
  d.points.push({id:'mouth',part:'body',socket:'hand',verb:'use',handler:'storage',profiles:['adult'],entry,exit:entry,
   body:'clear',required:['body'],spaces:['mouth'],store:'main',targets:{hand:'hand',stance:'stance',facing:'facing'}})
 }
 return d
}
export function accepted(a:Model,owner?:Furniture){
 const d=extension(a),r=owner?owner.define(a,d):define(a,d)
 if(!r.ok)throw Error(JSON.stringify(r.errors))
 return r.definition
}
export function seat(def:Definition,placement:ReturnType<typeof fit>,e:{profile:string,carer:boolean,transfer:boolean,body:boolean,failed:string[],clear:(socket:string)=>boolean}){
 const point=def.data.points.find(p=>p.verb==='sit')
 if(!point||!placement.ok||!placement.points.some(p=>p.id===point.id&&p.usable)||!point.profiles.includes(e.profile)||
  !e.carer||!e.transfer||!e.body||point.required.some(id=>e.failed.includes(id)))return
 const slot=def.data.slots[0]
 const bounds=['dish-115','dish-180'].find(id=>e.clear(id))
 return {point,dish:bounds&&!e.failed.includes('tray')?{...slot,bounds}:undefined}
}
export function canLift(def:Definition,free:number,load:number,failed:string[],sweep:boolean){
 const d=def.data
 return sweep&&free>=d.hands&&d.dryGrams+load<=20000&&(!['mat','chair','stroller'].includes(d.family)||!load)&&
  d.grips[0].operators[0].every(id=>def.asset.sockets.some(s=>s.id===id&&!failed.includes(s.part)))
}
export function fixture(def:Definition,gap=0):Room{
 return {instance:'fixture',connected:true,obstacles:[],required:def.data.points.map(p=>p.id),route:()=>true,
  support:{id:'floor',pose:origin,ancestors:[],gap:([,y])=>y+gap}}
}
export function appearance(style:number,palette:number,ordinal=0){
 return {style:Number(style>=.5),palette:(Math.floor(palette*4)+ordinal)%4}
}
export function eligible(key:string,age:number){
 if(!Number.isInteger(age)||age<0||age>=18)return false
 if(key.startsWith('pack-'))return age>=4&&key===(age<8?'pack-s':age<=12?'pack-m':'pack-l')
 if(key.startsWith('ball-'))return age>=4&&key===(age<8?'ball-3':age<=13?'ball-4':'ball-5')
 if(key.startsWith('scooter-'))return age>=3&&key===(age<8?'scooter-s':'scooter-l')
 if(['stroller','chair'].includes(key))return age<3
 return age<=12&&(key==='mat'||key==='animal'||age>=3)
}
export function collection(owner:Furniture,inventory:Inventory,signal:AbortSignal){
 let rows:Definition[]=[]
 const listeners=new Set<(event:object)=>void>()
 const handles=new Map<string,()=>void>()
 let generation=0
 function emit(event:object){
  for(const fn of [...listeners])try{fn(freeze(event))}catch{/* independent observers */}
 }
 async function attach(def:Definition,p:Placement,pending:Promise<Providers&{release:()=>void}>){
  const id=itemId(p.provider,p.key,p.issue),current=generation
  const h=await pending
  try{
   signal.throwIfAborted()
   if(current!==generation)throw new DOMException('Stopped','AbortError')
   if(!inventory.get(id))throw Error('unissued')
   const handle=owner.bind(def,p,h)
   const off=owner.subscribe({id},e=>emit({...e,generation:current,state:'changed'}))
   function release(){
    if(handles.get(id)!==release)return
    handle.release();off();handles.delete(id);h.release()
    emit({id,generation:current,state:'removed'})
   }
   handles.set(id,release)
   emit({id,generation:current,state:'ready',revision:inventory.get(id)?.revision})
   return {...handle,release}
  }catch(e){h.release();if(current===generation&&!signal.aborted)emit({id,state:'unavailable',generation:current});throw e}
 }
 let pending:Promise<Definition[]>|undefined
 async function prepare(){
  const start=generation
  const all=await Promise.all(models.flatMap(k=>[0,1].map(async style=>{
   const model=k+'-'+style
   const response=await fetch('/assets/things/toys-and-kids-items/'+model+'/manifest.json',{signal})
   if(!response.ok)throw Error(model)
   const a=readAsset(await response.json()) as Model
   if(a.model!==model||a.kids.key!==k||a.kids.style!==style)throw Error(model)
   accepted(a)
   return a
  })))
  signal.throwIfAborted()
  if(start!==generation)throw new DOMException("Stopped","AbortError")
  rows=freeze(all.map(a=>accepted(a,owner)).sort((a,b)=>a.key.localeCompare(b.key)))
  return rows
 }
 return {
  ready(){
   const current=generation
   return pending??=prepare().catch(e=>{if(generation===current)pending=undefined;throw e})
  },
  attach,
  transfers:(activity:PlayerActivity)=>transfers(inventory,owner,activity,signal),
  reconcile(homes:Programme[],context:(p:Programme)=>Context|undefined,draw:Context["draw"]){signal.throwIfAborted();return reconcile(rows,homes,context,draw)},
  propose(p:Programme,c:Context){signal.throwIfAborted();return propose(rows,p,c)},
  read(id:string,observer:string){
   if(!inventory.get(id)||!inventory.byProvider(provider).some(v=>v.id===id))return
   return handles.has(id)?owner.read(id,observer):inventory.view(observer,id)
  },
  on(fn:(event:object)=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}},
  audit(city:string){
   const stock=inventory.byProvider(provider).filter(v=>'city' in v.root&&v.root.city===city)
   return freeze({city,source:provider,installed:stock.filter(v=>handles.has(v.id)).length,
    issued:stock.length,roles:stock.map(v=>v.def.kind).sort()})
  },
  catalogue(role?:string,age?:number){
   signal.throwIfAborted()
   return freeze(rows.filter(d=>{const k=(d.asset as Model).kids.key
    return (!role||role===k||role===d.data.family)&&(age===undefined||eligible(k,age))}))
  },
  registration(d:Definition,p:Parameters<Furniture['registration']>[1]){
   const unit=owner.registration(d,p)
   return d.data.family==='pack'?{...unit,def:{...unit.def,socket:'back'}}:unit
  },
  fit:owner.fit,inventory,control:stroller(.48),load:(d:Definition,level=0)=>loadLevel(d.asset,d.data.variant,level,signal),
  cost:(d:Definition,level=0)=>costFor(d.asset,d.data.variant,level,{instance:d.key},1),
  clear(){generation++;for(const release of [...handles.values()].reverse())release();listeners.clear();rows=[];pending=undefined}
 }
}
export type KidsItems=ReturnType<typeof collection>
export const collections=new WeakMap<object,KidsItems>()
