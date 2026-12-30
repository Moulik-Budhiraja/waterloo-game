import {cases,family,recipe,variants,type Bed} from './index.ts'
import {readAsset} from '../asset-pipeline/index.ts'

export async function manifest(key:string,signal:AbortSignal){
 signal.throwIfAborted()
 if(!variants.includes(key)&&!cases.includes(key))throw Error('Unknown bed')
 const response=await fetch('/assets/things/'+family+'/'+key+'/bed.json',{signal})
 signal.throwIfAborted()
 if(!response.ok)throw Error('Missing bed')
 const b:Bed=await response.json()
 signal.throwIfAborted()
 if(b.key!==key)throw Error('Wrong model')
 readAsset(recipe(b).asset)
 return b
}
function immutable<T>(value:T):T{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
   for(const child of Object.values(value))immutable(child)
   Object.freeze(value)
 }
 return value
}
export function definitions(stock:ReadonlyMap<string,Bed>){
 return immutable([...stock.keys()].sort().map(key=>{
   const {asset,data}=recipe(stock.get(key)!)
   return {key,asset:readAsset(asset),data:structuredClone(data)}
 }))
}
import {surface} from './storage.ts'
export type City='Waterloo'|'Kitchener'
export type Assignment={city:City,unit:string,level:number,room:string,type:string,supplier:string,
 key:string,model:string,owner:string,beneficiaries:(string|null)[],source:'saved'|'verified'|'required'|'inferred',loaded:boolean}
export function choose<T>(sorted:readonly T[],draw:number){
 if(!Number.isFinite(draw)||draw<0||draw>=1)throw RangeError('Invalid bedroom draw')
 return sorted[Math.floor(sorted.length*draw)]
}
export function finish(frame:number,head:number,ground:number,pattern:number){
 return Object.freeze({frame:choose(['metal','platform','timber','upholstered'],frame),
   head:choose(['dip','rise','round','straight'],head),ground:choose(['blue','cream','rust','teal'],ground),
   pattern:choose(['check','diamond','plain','stripe'],pattern)})
}
export function proposal(a:Assignment,b:Bed){
 if(b.key!==a.model||!a.owner||!a.key||!a.unit||!a.room||!a.supplier||!a.type||
   !['Waterloo','Kitchener'].includes(a.city)||!Number.isSafeInteger(a.level)||
   !['saved','verified','required','inferred'].includes(a.source)||typeof a.loaded!=='boolean')throw Error('Incomplete assignment')
 const {asset,data}=recipe(b)
 const places=data.points.filter(p=>p.verb==='lie')
 const tenants=a.beneficiaries.filter(id=>id!==null)
 const capacity=places.length||(b.model==='wardrobe'||b.model==='mirror'?2:1)
 if(a.beneficiaries.length>capacity||new Set(tenants).size!==tenants.length||tenants.some(id=>typeof id!=='string'||!id.trim()))throw Error('Invalid beneficiaries')
 const rest=places.map(({id,targets,body,exit},i)=>({id,targets,body,exit,owner:a.owner,home:a.unit,
   beneficiary:a.beneficiaries[i]??null,normal:[0,1,0],confirmed:false}))
 const contents=data.stores.map(({id,opening,inside,closure,grams,count,volume,types},i)=>({id,opening,inside,closure,owner:a.owner,
   grams,count,volume,types,joint:data.points.find(p=>p.store===id)?.motion,
   beneficiary:a.beneficiaries[capacity===1?0:i]??null,revision:1,
   role:b.key==='stand'?'bedside':['dresser','vanity','chest'].includes(b.key)&&i===2?'top-dresser':'clothing'}))
 const support=surface(b.key,[])
 const alarm=support&&{...support,listener:a.beneficiaries[0]??null,height:b.size[1]}
 const retail={model:b.key,cents:data.cents,positions:rest.map(p=>p.targets),card:[b.size[0]/2,0,b.size[2]/2],insert:b.insert}
 return immutable(structuredClone({assignment:a,rest,contents,alarm,retail,points:data.points.length,sockets:asset.sockets.length}))
}
type Providers={family:boolean,rest:boolean,storage:boolean}
const detached:Providers={family:false,rest:false,storage:false}
export function survey(requests:readonly Assignment[],stock:ReadonlyMap<string,Bed>,city?:City,providers:Providers=detached,failures=new Map<string,string>()){
 const rows=requests.filter(a=>!city||a.city===city).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0),keys=new Set<string>()
 const accepted:ReturnType<typeof proposal>[]=[],rejected:{key:string,reason:string}[]=[]
 for(const a of rows){
   if(keys.has(a.key))throw Error('Duplicate bedroom assignment '+a.key)
   keys.add(a.key)
   const b=stock.get(a.model)
   if(!b){rejected.push({key:a.key,reason:failures.get(a.model)??'unknown stock'});continue}
   try{accepted.push(proposal(a,b))}catch(e){rejected.push({key:a.key,reason:String(e)})}
 }
 const admitted=new Map(accepted.map(p=>[p.assignment.key,p]))
 const missing:{key:string,providers:string[]}[]=[]
 const groups=new Map<string,{city:City,unit:string,supplier:string,type:string,role:string,variant:string,source:string,assigned:number,admitted:number,rejected:number,unloaded:number,missing:number}>()
 for(const a of rows){
   const {city,unit,supplier,type,source,model:variant}=a
   const role=variants.includes(variant)?'bed':variant==='stand'||variant==='shelf'?'bedside':'storage'
   const labels={city,unit,supplier,type,role,variant,source},id=JSON.stringify(labels)
   const group=groups.get(id)??{...labels,assigned:0,admitted:0,rejected:0,unloaded:0,missing:0}
   const row=admitted.get(a.key)
   group.assigned++;group[row?'admitted':'rejected']++
   if(row){
     const absent:string[]=[]
     if(!providers.family)absent.push('Furnishings.registerFamily')
     if(row.rest.length&&!providers.rest)absent.push('registerRest')
     if(row.contents.length&&!providers.storage)absent.push('registerStorage')
     if(absent.length){group.missing++;missing.push({key:a.key,providers:absent})}
   }
   if(!a.loaded)group.unloaded++
   groups.set(id,group)
 }
 return immutable({requested:rows.length,unloaded:rows.filter(a=>!a.loaded).length,admitted:accepted.length,accepted,rejected,missing,groups:[...groups.values()]})
}

// Unloaded proposals use validated manifests only. Do not issue inventory, open
// a material pack or fetch a GLB simply to account for a room in the census.
export async function plan(requests:readonly Assignment[],stock:Map<string,Bed>,signal:AbortSignal,city?:City,providers:()=>Providers=()=>detached){
 const snapshot=structuredClone(requests).filter(a=>!city||a.city===city)
 const failures=new Map<string,string>()
 for(const key of [...new Set(snapshot.map(a=>a.model))].sort()){
   if(stock.has(key))continue
   try{
     const b=await manifest(key,signal)
     signal.throwIfAborted();stock.set(key,b)
   }catch(e){signal.throwIfAborted();failures.set(key,String(e))}
 }
 signal.throwIfAborted()
 return survey(snapshot,stock,city,providers(),failures)
}
