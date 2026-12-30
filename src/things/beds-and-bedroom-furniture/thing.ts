import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {family,cases,variants,recipe,type Bed} from './index.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {bind,type openMaterials} from '../material-library/index.ts'
import {Mesh} from 'three'
import {accepts,empty,cabinet,surface,type Provider} from './storage.ts'
import {display} from './display.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {stage} from './stage.ts'
import {definitions,manifest,plan,survey,finish,proposal,type Assignment,type City} from './supply.ts'
import {roomBatch} from './batch.ts'

export async function prepare(key:string,signal:AbortSignal,materials:ReturnType<typeof openMaterials>){
 const b=await manifest(key,signal)
 signal.throwIfAborted()
 const {asset}=recipe(b)
 const model=await loadLevel(asset,'standard',0,signal),off:(()=>void)[]=[]
 const finishes:ReturnType<typeof bind>[]=[]
 let released=false
 function release(){if(!released){released=true;for(const f of off.reverse())f();model.release()}}
 try{
   await materials.ready;signal.throwIfAborted()
   if(!materials.pack)throw Error('Missing finishes')
   for(const [part,obj] of model.parts){
     if(!(obj instanceof Mesh))throw Error('Missing mesh')
     const h=bind(obj,{owner:key,part,family:part==='linen'?'fabric':part==='glass'?'glass':part.startsWith('rail')?'metals':'wood',wear:'clean',
       grain:[1,0]},materials)
     finishes.push(h);off.push(()=>h.release())
   }
   const wear=(wear:'clean'|'used'|'worn')=>finishes.forEach(h=>h.update({wear}))
   return {model,b,release,wear,cost:costFor(asset,'standard',0,{instance:key},1)}
 }catch(e){release();throw e}
}
export default {
 id:'beds-and-bedroom-furniture',scope:'world',version:1,accepts,requires:['furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
   const furniture=ctx.get<Furniture>('furniture-asset-contract')
   const interactions=ctx.get<object>('furniture-interactions')
   const library=ctx.get<{open:()=>ReturnType<typeof openMaterials>}>('material-library')
   const tickets=new Set<Awaited<ReturnType<typeof prepare>>>()
   let materials:ReturnType<typeof openMaterials>|undefined
   const state=accepts(ctx.saved)?structuredClone(ctx.saved):empty()
   const attached=new Map<Awaited<ReturnType<typeof prepare>>,ReturnType<typeof cabinet>>()
   const stock=new Map<string,Bed>()
   const cities=new Map<Awaited<ReturnType<typeof prepare>>,string>()
   let unregister:(()=>void)|undefined,registering=false
   const providers=()=>({family:!!unregister,rest:'registerRest' in interactions&&typeof interactions.registerRest==='function',
     storage:'registerStorage' in interactions&&typeof interactions.registerStorage==='function'})
   const service={
     finish,roomBatch,
     plan:(assignments:readonly Assignment[],signal:AbortSignal,city?:City)=>plan(assignments,stock,AbortSignal.any([ctx.signal,signal]),city,providers),
     async register(parent:{registerFamily:(source:string,revision:number,rows:ReturnType<typeof definitions>)=>()=>void},signal:AbortSignal){
       const lifetime=AbortSignal.any([ctx.signal,signal])
       lifetime.throwIfAborted()
       if(unregister||registering)throw Error('Bedroom family already registered')
       registering=true
       try{
         for(const key of service.catalogue())if(!stock.has(key)){
           const b=await manifest(key,lifetime)
           lifetime.throwIfAborted();stock.set(key,b)
         }
         const remove=parent.registerFamily(family,1,definitions(stock))
         const release=()=>{
           if(unregister!==release)return
           unregister=undefined;lifetime.removeEventListener('abort',release);remove()
         }
         unregister=release
         if(lifetime.aborted){release();lifetime.throwIfAborted()}
         lifetime.addEventListener('abort',release,{once:true})
         return release
       }finally{registering=false}
     },
     proposal:(a:Assignment,t:Awaited<ReturnType<typeof prepare>>)=>tickets.has(t)?proposal(a,t.b):undefined,
     survey:(assignments:readonly Assignment[],city?:City)=>survey(assignments,stock,city,providers()),
     folds:(id:string)=>state.folds[id]&&Object.freeze([...state.folds[id]]),
     setFold(id:string,side:number,mm:number,expected:number,receipt:string,vacant:boolean){
       const key=JSON.stringify([id,receipt]),folds=state.folds[id]
       if(!vacant||!receipt||!Array.isArray(folds)||folds[side]!==expected||![0,250,600].includes(mm)||state.receipts.includes(key))return false
       folds[side]=mm;state.receipts.push(key);ctx.checkpoint();return true
     },
     surface,
     bindStorage(ticket:Awaited<ReturnType<typeof prepare>>,inventory:Inventory,provider:Provider,permit:(actor:string,part:string)=>boolean){
       if(!tickets.has(ticket))throw Error('Released bedroom fixture')
       const p=provider.placement,id=itemId(p.provider,p.key,p.issue)
       if(attached.has(ticket)||!inventory.get(id))throw Error('Missing issue or duplicate binding')
       const binding=cabinet(furniture,inventory,ticket.b,state,id,permit,()=>ctx.checkpoint(),(part,cue)=>{
         const mesh=ticket.model.parts.get(part)
         if(!mesh)return
         const [x,y,z]=p.place.xyz
         ctx.sound.engine?.piano(cue==='start'?128:82,.033,.061,0,{x,y,z},'effects')
       },provider)
       attached.set(ticket,binding);cities.set(ticket,p.place.city)
       return binding
     },
     display,
     catalogue:()=>Object.freeze([...variants,...cases].sort()),
     async prepare(key:string,signal:AbortSignal){
       const ticket=await prepare(key,AbortSignal.any([ctx.signal,signal]),materials??=library.open())
       if(signal.aborted||ctx.signal.aborted){ticket.release();throw new DOMException('Stopped','AbortError')}
       stock.set(key,structuredClone(ticket.b));tickets.add(ticket);return ticket
     },
     release(ticket:Awaited<ReturnType<typeof prepare>>){if(tickets.delete(ticket)){
       attached.get(ticket)?.release();attached.delete(ticket);cities.delete(ticket);ticket.release()
     }},
     audit:(city?:City)=>Object.freeze({city,published:city?[...cities.values()].filter(c=>c===city).length:attached.size,
       registrations:Number(!!unregister),stock:stock.size,...providers(),
       definitions:furniture.catalogue({family}).length}),
     stats:()=>({tickets:tickets.size,bytes:[...tickets].reduce((n,t)=>n+t.cost.downloadBytes,0)})
   }
   if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
     const local=window as unknown as {bedroomFurnitureQA?:ReturnType<typeof stage>}
     const qa=local.bedroomFurnitureQA=stage(ctx,service)
     ctx.onCleanup(()=>{qa.dispose();delete local.bedroomFurnitureQA})
   }
   ctx.onCleanup(()=>{unregister?.();tickets.forEach(service.release);stock.clear();materials?.release()})
   return {service,save:()=>structuredClone(state)}
 }
} satisfies Thing
