import {Matrix4} from 'three'
import {porterFloor,porterOrigin,porterYaw} from '../../porter-plan.ts'
import {readAsset,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import {watch} from './bridge.ts'
import type {Point} from './index.ts'
import type {Patch,TraversalService} from './service.ts'
import type {Life} from '../../life.ts'
import type {Physics} from '../../physics.ts'

const root='/assets/things/traversal-markup/'
async function get(path:string,signal:AbortSignal){
  const response=await fetch(path,{signal})
  if(!response.ok)throw Error(path+' HTTP '+response.status)
  return response.text()
}
export async function digest(text:string){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
export async function family(name:string,signal:AbortSignal,read=get){
  const {revision,...manifest}=JSON.parse(await read(root+name+'.json',signal))
  const file=manifest.files[0]
  if(manifest.version!==1||manifest.family!==name||!/^([a-f0-9]{64})\.json$/.test(file)||
    revision!==await digest(JSON.stringify(manifest)+'\n'))throw Error(name+' manifest digest')
  const raw=await read(root+file,signal)
  if(await digest(raw)+'.json'!==file)throw Error(name+' digest mismatch')
  const data=JSON.parse(raw) as {source:string,profiles:Patch[],occurrences:string[],trim:{center:Point,size:Point}[]}
  if(data.source!==manifest.source||!data.profiles.length)throw Error(name+' source')
  return data
}
export function install(service:TraversalService,physics:Physics,signal:AbortSignal,life:Pick<Life,'occupancy'|'seat'|'furnitureFree'>){
  const site=physics.streetActivity
  if(!site)return
  const steps=service.loads.read(0,'steps',signal,s=>family('steps',s),data=>{
    service.visits.decodes++
    const pose=new Matrix4().makeRotationY(porterYaw).setPosition(porterOrigin[0],0,porterOrigin[1])
    const handle=service.bind({owner:'porter-skin',instance:'porter/approach',variant:'rest',revision:data.source,
      level:0,pose,solids:data.trim.map((q,i)=>({...q,id:'trim-'+i})),parts:Array.from({length:8},(_,i)=>'tread-'+i),patches:data.profiles,walking:porterFloor})
    return handle.release
  })
  const court=service.loads.read(0,'court',signal,async s=>{
    const [data,asset]=await Promise.all([family('court',s),get('/assets/things/asset-pipeline/court-bench/manifest.json',s)])
    return {data,asset:readAsset(JSON.parse(asset))}
  },({data,asset})=>{
    service.visits.decodes++
    const cleanup:(()=>void)[]=[]
    const release=()=>cleanup.splice(0).reverse().forEach(fn=>fn())
    try{
      for(const collection of [site.furniture,site.southTables])for(const item of collection.items){
        const south=collection===site.southTables
        const group=south?'south':item.id<data.occurrences.length?'court':'tatham'
        const variant=south?(item.model==='Backless'?'Dining':item.model):data.occurrences[item.id]??item.model
        const patch=data.profiles.find(p=>p.profile.variant===variant)
        if(!patch||patch.profile.model!==item.model)throw Error('unknown furniture '+variant)
        // Survey position, not draw pool index, identifies each fixed placement.
        const instance=group+'/'+item.x+','+item.z
        const seats=item.seats.map(q=>site.points.at(q.x,q.z)?.find(p=>p===q))
        const active=()=>{
          const state={instance,present:item.present,timber:item.timber}
          if(item.model!=='Backed')return state.present&&state.timber
          const timber=partsFor(asset,state).some(p=>p.id==='timber')
          return timber&&shapesFor(asset,state).some(p=>p.id==='seat')&&socketsFor(asset,state).length===3
        }
        const solids=item.model==='Backed'?shapesFor(asset,{instance}).flatMap(s=>
          s.type==='box'&&s.id!=='seat'?[{id:s.id,center:s.center,size:s.size,rotation:s.rotation}]:[]):[]
        const h=service.bind({instance,solids,
          proxy:hit=>hit.body.owner==='world'&&item.barriers.some(b=>
            hit.body.id==='outdoor/'+[...b.a,...b.b,b.r,b.base,b.top].join('/')),owner:'arts-furniture',variant,level:0,revision:data.source,
          pose:item.matrix,parts:['timber'],patches:[patch],active:active(),
          occupied:key=>seats.some((p,i)=>!!p&&patch.profile.sockets?.[i].id===key&&
            (p===life.seat?.point||life.furnitureFree?.(p)===false||life.occupancy?.free(p)===false)),
          walking:(x,z)=>site.plan.terrain.at(x,z)})
        cleanup.push(h.release,watch(item,()=>h.update({active:active(),pose:item.matrix})))
      }
      return release
    }catch(e){release();throw e}
  })
  for(const job of [steps,court])job.catch(e=>{if(!signal.aborted)console.warn('traversal unavailable',e)})
}
