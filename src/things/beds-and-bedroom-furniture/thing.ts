import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {family,variants,recipe,type Bed} from './index.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {bind,type openMaterials} from '../material-library/index.ts'
import {Mesh} from 'three'
import {stage} from './stage.ts'

export async function prepare(key:string,signal:AbortSignal,materials:ReturnType<typeof openMaterials>){
 if(!variants.includes(key))throw Error('Unknown bed')
 const response=await fetch('/assets/things/'+family+'/'+key+'/bed.json',{signal})
 if(!response.ok)throw Error('Missing bed')
 const b:Bed=await response.json()
 if(b.key!==key)throw Error('Wrong model')
 const {asset}=recipe(b)
 const model=await loadLevel(asset,'standard',0,signal),off:(()=>void)[]=[]
 let released=false
 function release(){if(!released){released=true;for(const f of off.reverse())f();model.release()}}
 try{
   await materials.ready;signal.throwIfAborted()
   if(!materials.pack)throw Error('Missing finishes')
   for(const [part,obj] of model.parts){
     if(!(obj instanceof Mesh))throw Error('Missing mesh')
     const h=bind(obj,{owner:key,part,family:part==='linen'?'fabric':'wood',wear:'clean',
       grain:[1,0]},materials)
     off.push(()=>h.release())
   }
   return {model,b,release,cost:costFor(asset,'standard',0,{instance:key},1)}
 }catch(e){release();throw e}
}
export default {
 id:'beds-and-bedroom-furniture',scope:'world',version:1,requires:['furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
   const furniture=ctx.get<Furniture>('furniture-asset-contract')
   const interactions=ctx.get<object>('furniture-interactions')
   const library=ctx.get<{open:()=>ReturnType<typeof openMaterials>}>('material-library')
   const tickets=new Set<Awaited<ReturnType<typeof prepare>>>()
   let materials:ReturnType<typeof openMaterials>|undefined
   const service={
     catalogue:()=>Object.freeze([...variants].sort()),
     async prepare(key:string,signal:AbortSignal){
       const ticket=await prepare(key,AbortSignal.any([ctx.signal,signal]),materials??=library.open())
       tickets.add(ticket);return ticket
     },
     release(ticket:Awaited<ReturnType<typeof prepare>>){if(tickets.delete(ticket))ticket.release()},
     audit:()=>({rest:'registerRest' in interactions,definitions:furniture.catalogue({family}).length}),
     stats:()=>({tickets:tickets.size,bytes:[...tickets].reduce((n,t)=>n+t.cost.downloadBytes,0)})
   }
   if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
     const local=window as unknown as {bedroomFurnitureQA?:ReturnType<typeof stage>}
     const qa=local.bedroomFurnitureQA=stage(ctx,service)
     ctx.onCleanup(()=>{qa.dispose();delete local.bedroomFurnitureQA})
   }
   ctx.onCleanup(()=>{tickets.forEach(service.release);materials?.release()})
   return {service}
 }
} satisfies Thing
