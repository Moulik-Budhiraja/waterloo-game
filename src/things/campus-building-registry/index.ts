import type {Coverage,PlacementService,Placement,PlacementHandle,Rect} from '../placement-data/index.ts'
import {bounds,intersects} from '../placement-data/spatial.ts'
import {freeze} from '../placement-data/decode.ts'
import type {WorldStreaming,Provider} from '../world-streaming/index.ts'
import {abort,directory,type Header} from './directory.ts'
import {owner,display,unavailable,order,type Place,type Level,type Unavailable,type LookupResult,type Scope} from './identity.ts'
export {display} from './identity.ts'
export type {Place,PlaceGroup,Level,PlaceSummary,LookupResult,Scope} from './identity.ts'

export type Entrance=Readonly<{id:string,parent:string,level:string,anchor:Placement['anchor'],support:Placement['support'],
 part?:string,threshold?:Placement['anchor'],inside?:Placement['anchor'],outside?:Placement['anchor'],
 facing?:number,wallGap?:number,connects?:string,restriction?:string,evidence?:string,
 kind:string,approach:string|null,portal:string|null,stepFree:boolean|null,automation:boolean|null}>
type Local<T>=T|Unavailable
export interface CampusRegistry {
 local(id:string):Local<Place>
 byFootprint(source:string,id:string|number,part?:string):Local<Place>
 members(groupId:string):Local<readonly Place[]>
 entrances(id:string,level?:string|number):Local<readonly Entrance[]>
 levels(id:string):Local<readonly Level[]>
 inArea(rect:Rect):Local<readonly Place[]>
 display:typeof display
 resolve(text:string,scope?:Scope,signal?:AbortSignal):Promise<LookupResult>
 lookup(id:string,signal?:AbortSignal):Promise<LookupResult>
}

type Member=Readonly<{row:Placement,value:Place|Entrance}>
type Batch={places:readonly Member[],entrances:readonly Member[],coverage:Coverage[]}
const suffix=['places','entrances'] as const
const alias=(source:string,feature:string|number,part:string)=>JSON.stringify([source,String(feature),part])
function bind(row:Placement,family:typeof suffix[number]):Member{
 const {id,attributes:a,anchor,geometry}=row
 if(family==='places'){
  if(a.id!==id||!a.name||!Array.isArray(a.levels)||!['Polygon','MultiPolygon'].includes(geometry.type))
   throw Error('Invalid campus place '+id)
  return Object.freeze({row,value:freeze({...a,id,geometry,anchor} as Place)})
 }
 if(!a.parent||typeof a.level!=='string'||geometry.type!=='Point')throw Error('Invalid campus entrance '+id)
 return Object.freeze({row,value:freeze({...a,id,anchor,kind:row.variant,support:row.support} as Entrance)})
}

// A registration owns its pool. Batch publication may be rolled back by a
// subsequent provider, so only the streamer's committed samples grant access.
export function register(stream:WorldStreaming,placements:PlacementService,header:Header,session:AbortSignal,transport?:typeof fetch){
 const lifetime=new AbortController()
 const signal=AbortSignal.any([session,lifetime.signal])
 const remote=directory(header,signal,transport)
 const pool=new Map<string,{member:Member,refs:number}>()
 const cleanups=new Set<()=>void>()
 let handles=0,subscriptions=0
 const initial=new Set(stream.current()?.keys)
 let ready!:()=>void,fail!:(e:unknown)=>void
 const started=new Promise<void>((yes,no)=>{ready=yes;fail=no})
 if(!initial.size)ready()
 const provider:Provider={id:owner,layer:owner,async stage(page,request,local){
  const acquired:PlacementHandle[]=[]
  const ctrl=new AbortController()
  const timeout=AbortSignal.timeout(45000)
  const cancel=()=>ctrl.abort()
  timeout.addEventListener('abort',cancel,{once:true})
  const loading=AbortSignal.any([ctrl.signal,signal,request])
  let disposed=false,batch:Batch|undefined
  function check(){
   if(loading.aborted||disposed)throw abort()
   if(page.version!==stream.version)throw Error('Incompatible campus area. Reload session.')
  }
  function rollback(){
   if(!batch)return
   for(const m of [...batch.entrances,...batch.places])if(!--pool.get(m.row.id)!.refs)pool.delete(m.row.id)
   view=undefined
   batch=undefined
  }
  function dispose(){
   if(disposed)return
   disposed=true
   rollback()
   for(const h of acquired.reverse()){h.release();handles--}
   ctrl.abort()
   cleanups.delete(dispose)
  }
  cleanups.add(dispose)
  local.onCleanup(dispose)
  remote.begin()
  try{
   check()
   const rect=page.bounds as Rect
   bounds(rect)
   if(stream.key(rect[0],rect[1])!==page.key||rect[2]-rect[0]!==256||rect[3]-rect[1]!==256)
    throw Error('Invalid campus bounds')
   const groups:Member[][]=[]
   let areas:Coverage[]=[]
   for(const family of suffix){
    const layer=owner+'/'+family
    const {coverage}=await placements.coverage(layer,loading)
    check()
    if(family==='places')areas=coverage
    if(!coverage.length)throw Error('Missing survey coverage '+layer)
    const handle=await placements.query(layer,rect,loading)
    if(disposed||loading.aborted){handle.release();throw abort()}
    acquired.push(handle)
    handles++
    check()
    if(handle.revision!==header[family])throw Error('Campus revision changed. Reload session.')
    groups.push(handle.rows.map(r=>bind(r,family)))
   }
   return {
    publish(){
     check()
     if(batch)throw Error('Duplicate campus publication')
     const [places,entrances]=groups.map(rows=>rows.map(member=>{
      const id=member.row.id
      const bound=pool.get(id)??{member,refs:0}
      bound.refs++
      pool.set(id,bound)
      return bound.member
     }))
     batch=Object.freeze({places:Object.freeze(places),entrances:Object.freeze(entrances),coverage:areas})
     // Late registration has no ready notice. The streamer publishes its
     // entire startup transaction synchronously before this continuation.
     if(initial.delete(page.key)&&!initial.size)queueMicrotask(()=>{
      if(committed())ready()
      else fail(Error('Campus startup rolled back'))
     })
    },
    rollback,dispose,snapshot:()=>batch
   }
  }catch(e){
   if(initial.has(page.key))fail(e)
   dispose()
   throw e
  }finally{
   timeout.removeEventListener('abort',cancel)
   remote.end()
  }
 }}
 type View={places:Map<string,Place>,entrances:Map<string,Entrance>,footprints:Map<string,Place>,coverage:Coverage[],keys:readonly string[]}
 let view:View|undefined
 function committed(){
  const current=stream.current()
  if(signal.aborted||!current||current.version!==stream.version)return
  if(view?.keys===current.keys)return view
  const places=new Map<string,Place>(),entrances=new Map<string,Entrance>(),footprints=new Map<string,Place>()
  let coverage:Coverage[]=[]
  for(const key of current.keys){
   const sample=stream.sample(key,owner,owner) as Batch|undefined
   if(!sample?.places||!sample.entrances)return
   coverage=sample.coverage
   for(const m of sample.places){
    const p=m.value as Place
    if(places.has(p.id))continue
    places.set(p.id,p)
    for(const a of [...m.row.aliases,...p.footprints??[]])footprints.set(alias(a.source,a.feature,a.part),p)
   }
   for(const m of sample.entrances)entrances.set(m.row.id,m.value as Entrance)
  }
  return view={places,entrances,footprints,coverage,keys:current.keys}
 }
 const service:CampusRegistry={
  local:id=>committed()?.places.get(id)??unavailable,
  byFootprint:(source,id,part='')=>committed()?.footprints.get(alias(source,id,part))??unavailable,
  members(group){
   const rows=[...committed()?.places.values()??[]].filter(p=>p.parent===group)
   return rows.length?Object.freeze(rows.sort(order)):unavailable
  },
  entrances(id,level){
   const view=committed(),p=view?.places.get(id)
   if(!view||!p||p.entranceSurvey==='unknown'||p.entranceSurvey==='boundary only')return unavailable
   if(p.entranceIds?.some(e=>(level==null||String(level)===e.level)&&!view.entrances.has(e.id)))return unavailable
   return Object.freeze([...view.entrances.values()].filter(e=>e.parent===id&&(level==null||String(level)===e.level)).sort(order))
  },
  levels:id=>committed()?.places.get(id)?.levels??unavailable,
  inArea(rect){
   bounds(rect)
   const [x,z,X,Z]=rect
   if(x===X||z===Z)return Object.freeze([])
   const view=committed()
   if(!view)return unavailable
   const count=(Math.ceil(X/256)-Math.floor(x/256))*(Math.ceil(Z/256)-Math.floor(z/256))
   const loaded=view.keys.filter(k=>{
    const [i,j]=k.split('_').map(Number)
    return i*256<X&&j*256<Z&&(i+1)*256>x&&(j+1)*256>z
   })
   if(loaded.length!==count||!view.coverage.some(c=>c.state!=='unsurveyed'&&intersects(c.geometry,rect)))return unavailable
   return Object.freeze([...view.places.values()].filter(p=>intersects(p.geometry,rect)).sort(order))
  },
  display,lookup:remote.lookup,resolve:remote.resolve
 }
 const remove:(()=>void)[]=[]
 function stop(){
  signal.removeEventListener('abort',stop)
  lifetime.abort()
  view=undefined
  fail(abort())
  for(const f of remove.splice(0).reverse())f()
  subscriptions=0
  for(const dispose of cleanups)dispose()
 }
 signal.addEventListener('abort',stop,{once:true})
 try{
  signal.throwIfAborted()
  for(const event of ['request','staged','ready','leaving','removed','failed','cancelled'] as const){
   remove.push(stream.on(event,()=>{
    if(event==='ready'||event==='removed'||event==='failed')view=undefined
    if(event==='leaving')committed()
    if(event==='request')remote.required(true)
    if(event==='staged'||event==='failed'||event==='cancelled'||event==='ready')remote.required(false)
   }))
   subscriptions++
  }
  remove.push(stream.register(provider))
 }catch(e){started.catch(()=>{});stop();throw e}
 return {service,started,stop,inspect:()=>({handles,subscriptions,pending:remote.pending(),
  refs:Object.fromEntries([...pool].map(([id,m])=>[id,m.refs]))})}
}
