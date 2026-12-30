import {Matrix4,Vector3,Quaternion} from 'three'
import type {Definition,Furniture,Room,Vec,Pose} from '../furniture-asset-contract/index.ts'
import {overlaps,solid} from '../furniture-asset-contract/geometry.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {route} from '../home-electronics/links.ts'
import {define,family,rotation,type Recipe} from './catalogue.ts'

export type Context={
 room:Room,pose:Pose,backing:'rated'|'glass'|'missing',rating:number,
 children?:{grams:number,x:number,z:number}[],continuous:boolean,
 reach?:(point:string,hand:'left'|'right',angle:number)=>boolean,
 frequent?:string[],transfer?:boolean,turn?:boolean,clearDisplay?:boolean,
 tv?:{feet:[number,number],cable:number,approved:boolean,outlet:boolean,plug:[number,number],sight:boolean[],seat:boolean},
 load?:{size:Vec,grams:number,bay:string,margin:number}
}
export function height(model:string){return model==='study'?1125:model==='display'?1200:0}
export function origin(model:string):Pose{return {center:[0,height(model)/1000,0],rotation}}
function transform(p:Pose){
 const m=new Matrix4()
 const [x,y,z,w]=p.rotation
 return m.makeRotationFromQuaternion(new Quaternion(x,y,z,w)).setPosition(...p.center)
}
export function proposal(api:Furniture,def:Definition,context:Context){
 const {asset,data:d}=def,{room,pose,tv,load}=context
 const fail=(reason:string)=>({ok:false as const,reason})
 const byId=new Map(asset.sockets.map(s=>[s.id,s]))
 const socket=(id:string)=>byId.get(id)!
 const root=transform(room.support.pose).multiply(transform(pose))
 const world=(id:string)=>new Vector3(...socket(id).center).applyMatrix4(root).toArray()
 if(!context.continuous||d.installation.length&&context.backing!=='rated')return fail('support')
 // The empty shell alone does not reserve a loaded rack, an open tub,
 // or the screen and its control stance. Keep those spaces free too.
 const obstacles=room.obstacles.filter(o=>o.kind!=='transient').map(o=>solid(o))
 const reserved=d.slots.filter(s=>s.id.startsWith('bay-')).map(s=>s.bounds)
 if(tv&&byId.has('picture'))reserved.push('picture','control')
 if(asset.model==='tub')reserved.push('extract')
 if(obstacles.length)for(const id of reserved){
  const body=solid({...socket(id),type:'box'},root)
  if(obstacles.some(other=>overlaps(body,other)))return fail('clearance')
 }
 const children=context.children??[]
 let gross=d.dryGrams,x=0,z=0
 for(const {id,grams} of d.roles){
  const p=asset.parts.find(p=>p.id===id)!.shapes[0].center
  x+=grams*p[0];z+=grams*p[2]
 }
 const loads=children.map(c=>({...c}))
 if(tv){
  if(!['console','wall'].includes(asset.model)||tv.feet.length!==2||
    tv.feet.some(n=>!Number.isSafeInteger(n)||n<0||n>15000))return fail('feet')
  if(!tv.seat||tv.sight.length!==5||!tv.sight.every(Boolean))return fail('view')
  if(!tv.outlet||tv.plug.length!==2||!tv.plug.every(n=>n>0)||!(Math.hypot(...tv.plug)<=40)||
   !route([{id:'tv',mm:tv.cable,approved:tv.approved}]))return fail('power')
  tv.feet.forEach((grams,i)=>loads.push({grams,x:i?400:-400,z:0}))
 }
 if(load){
  const store=d.stores.find(b=>b.id===load.bay)
  if(!store||load.size.length!==3||load.grams>store.grams||!(load.margin>=0)||load.size.some((n,i)=>!(n>0&&n+(i===1?1:2)*load.margin<=store.inside[i])))return fail('size')
  const [cx,,cz]=socket(store.anchor).center
  if(['wire','deep'].includes(asset.model)){
   const rods=asset.parts.filter(p=>p.id.startsWith('rod-')).map(p=>p.shapes[0].center[0])
   if(!rods.some(x=>x<cx&&x>=cx-load.size[0]/2000)||!rods.some(x=>x>cx&&x<=cx+load.size[0]/2000))return fail('rods')
  }
  if(context.clearDisplay&&asset.model==='display')return fail('protected')
  loads.push({grams:load.grams,x:cx*1000,z:cz*1000})
 }
 for(const child of loads){
  if(!Number.isSafeInteger(child.grams)||child.grams<=0||![child.x,child.z].every(Number.isFinite))return fail('load')
  gross+=child.grams;x+=child.x*child.grams/1000;z+=child.z*child.grams/1000
 }
 if(!(gross<=context.rating))return fail('rating')
 const bases=d.bearings.filter(k=>!d.installation.includes(k)).map(k=>socket(k).center)
 if(bases.length&&(Math.abs(x/gross)>Math.max(...bases.map(p=>p[0]))||Math.abs(z/gross)>Math.max(...bases.map(p=>p[2]))))return fail('balance')
 for(const id of d.bearings){
  const gap=room.support.gap(world(id))
  if(gap===undefined||!(gap>=0&&gap<=.0010000001))return fail('bearing')
 }
 for(const id of context.frequent??[]){
  const slot=d.slots.find(s=>s.id===id)
  if(!slot||!context.transfer||!context.turn)return fail('access')
  const y=world(slot.plane)[1]-room.support.pose.center[1]
  if(y<.45||y>1.20000001)return fail('height')
 }
 for(const p of d.points)for(const hand of ['left','right'] as const){
  const shoulder=new Vector3(...socket(p.body).center)
  shoulder.x+=hand==='left'?-.18:.18
  const handle=new Vector3(...socket(p.targets.hand).center)
  shoulder.y=Math.min(shoulder.y+.4,handle.y+.35)
  const pivot=p.motion?new Vector3(...asset.parts.find(a=>a.id===p.motion!.part)!.pivot):null
  for(let degree=0;degree<=(p.motion?90:0);degree++){
   const angle=degree*(p.motion?.travel??0)/90
   if(!context.reach?.(p.id,hand,angle))return fail('arm')
   if(!obstacles.length)continue
   const tip=handle.clone()
   if(pivot)tip.sub(pivot).applyAxisAngle(new Vector3(0,1,0),angle).add(pivot)
   // Include 6 mm for the arc between degree samples on a 596 mm leaf.
   const arm=solid({type:'capsule',id:'arm',center:[0,0,0],rotation,radius:.056,
    a:shoulder.toArray(),b:tip.toArray()},root)
   if(obstacles.some(other=>overlaps(arm,other)))return fail('arm')
  }
 }
 const fit=api.fit(def,pose,{...room,required:d.points.map(p=>p.id)})
 if(!fit.ok)return fail(fit.reasons.join(','))
 const screen=byId.get('picture'),core=byId.get('screen-surface')
 const bridge=asset.parts.find(p=>p.id.startsWith('rail')&&p.shapes[0].center[1]===1.67)
 const clearances=screen&&core?[(1.44-screen.size[0])*500,
  bridge?(bridge.shapes[0].center[1]-.01-screen.center[1]-screen.size[1]/2)*1000:null,
  (screen.center[1]-screen.size[1]/2-core.center[1])*1000]:null
 return freeze({ok:true as const,model:asset.model,revision:d.revision,gross,fit,clearances,
  loads,stores:d.stores,slots:d.slots,installation:d.installation,
  leaves:[...new Set(d.points.flatMap(p=>p.motion?[p.motion.part]:[]))]})
}

export function HomeStorage(api:Furniture,recipes:Record<string,Recipe>){
 const entries=new Map<string,Definition>()
 const listeners=new Set<(id:string)=>void>()
 function get(id:string,variant='square'){
  if(!Object.hasOwn(recipes,id)||!['square','soft'].includes(variant))return
  const key=id+'/'+variant
  if(!entries.has(key)){
   entries.set(key,define(api,id,recipes[id],variant))
   queueMicrotask(()=>listeners.forEach(fn=>fn(id)))
  }
  return entries.get(key)!
 }
 function candidate(id:string,ctx:Context){
  const def=get(id)
  return def?proposal(api,def,ctx):{ok:false as const,reason:'unknown'}
 }
 return {get,recipe:(model:string)=>recipes[model],candidate,preview:({id,context}:{id:string,context:Context})=>candidate(id,context),
  catalogue:(role?:string)=>freeze(Object.keys(recipes).sort().filter(k=>!role||role===k).map(k=>get(k)!)),
  bays:(id:string,observer:string)=>observer&&get(id)?.data.slots.filter(s=>s.id.startsWith('bay-'))||[],
  audit:(city:string)=>({city,family,definitions:entries.size,installed:0,issued:0,provider:'pending'}),
  on(fn:(id:string)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  dispose(){entries.clear();listeners.clear()}}
}

export {programme,choices,style,stockFor,type Demand} from './programme.ts'
