import * as T from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {openMaterials,surfaceAt,sampleSurface} from '../material-library/index.ts'
import {acquire,batch} from './finishes.ts'
import {fit,type Part} from './fit.ts'
import {planShell,type Bill,type Vec} from './plan.ts'
import {fitDoor,readCuts,resolvePose,home,dimensions,type Stock,type DoorCommand} from './doors.ts'
import {assembly,applyChange,adopt,breaches,profile,type Changes,type Change,type Assembly} from './changes.ts'
import {inventory,assignments,planRooms} from './inventory.ts'
import type {Request} from './selection.ts'
import {compact} from './detail.ts'
import {project,choose,type View} from '../level-of-detail/policy.ts'
import {torn} from './marks.ts'
export * from './plan.ts'
export * from './selection.ts'
export * from './inventory.ts'
export {profile} from './changes.ts'
export type {Change,Changes,DoorCommand,Part}

export type Registration={replaceParts:(parts:Part[],revision:number)=>void,release:()=>void}
type Release=NonNullable<ReturnType<typeof applyChange>>['released'][number]
export type Providers={parent:T.Object3D,renderer:T.WebGLRenderer,camera:T.Camera,
 register?:(id:string,group:T.Group,parts:Part[])=>Registration|(()=>void),
 barrier?:(pending:Promise<void>)=>void,changed?:Changes,compareLevels?:boolean,
 released?:(group:Release&{pose:number[]})=>void,foley?:(event:object)=>void,
 manifest?:(value:unknown)=>unknown,validated?:()=>Promise<void>,decode?:typeof loadLevel}
const owners=new WeakMap<T.WebGLRenderer,Set<string>>()

function position(records:ReturnType<typeof batch>,a:Assembly){
 for(const {mesh} of records.values()){
  const m=a.matrices.get(mesh.userData.link)
  if(!m)continue
  mesh.matrixAutoUpdate=false
  mesh.matrix.copy(m)
  for(const i of [12,13,14])mesh.matrix.elements[i]/=1000
  mesh.matrixWorldNeedsUpdate=true
 }
}
export function openShell(initial:Bill,providers:Providers,signal:AbortSignal){
 signal.throwIfAborted()
 const {parent,renderer,camera}=providers
 const taken=owners.get(renderer)??new Set<string>()
 const keys=assignments(initial)
 if(keys.some(k=>taken.has(k)))throw Error('duplicate ownership')
 let state=adopt(initial,providers.changed)
 keys.forEach(k=>taken.add(k));owners.set(renderer,taken)
 const materials=openMaterials(renderer),drop=acquire()
 let token=0,closed=false,controller:AbortController|undefined,bill=initial
 let pending=false
 const listeners=new Set<(e:object)=>void>()
 const emit=(event:string,detail:object)=>listeners.forEach(f=>f({event,...detail}))
 function draw(b:Bill,cuts:Stock,a:Assembly,s:Changes,merged=false){
  const layer=new T.Group(),cleanup:(()=>void)[]=[]
  // Let nearby opaque partitions establish depth before the exterior behind
  // them. A distant or overhead shell can still be occluded by nearer stock.
  layer.renderOrder=-1
  function dispose(){layer.removeFromParent();for(const f of cleanup.splice(0).reverse())f()}
  try{
   const records=batch(b,a.parts.concat(torn(b,s,cuts)),materials,layer,cleanup,s,merged)
   position(records,a)
   return {layer,records,dispose}
  }catch(error){dispose();throw error}
 }
 type Graphics=ReturnType<typeof draw>
 type Assets=Map<string,T.Object3D>[]
 type Active={proofs:Map<string,Partial<Record<1|2,number>>>,levels:Map<number,Graphics>,rings:Assets,leaves:Assets,level:number,group:T.Group,stock:Part[],cuts:Stock,a:Assembly,graphics:ReturnType<typeof draw>,generation:number,release:()=>void,
  registration?:Registration,stockCost:ReturnType<typeof costFor>[]}
 let active:Active|undefined,ready:Promise<void>
 function invalidate(){token++;controller?.abort()}
 async function stage(next:Bill,saved:Changes){
  if(closed||next.owner!==initial.owner||String(next.p.surfaces)!==String(initial.p.surfaces)||JSON.stringify(assignments(next))!==JSON.stringify(keys))throw Error('invalid shell replacement')
  invalidate()
  const generation=token,cancel=(controller=new AbortController()).signal
  const cleanup:(()=>void)[]=[]
  function dispose(){for(const f of cleanup.splice(0).reverse())f()}
  try{
   const costs:Active['stockCost']=[]
   async function load(key:string,variant:string){
    const response=await fetch('/assets/things/interior-shell-kit/'+key+'/manifest.json',{signal:cancel})
    if(!response.ok)throw Error('missing '+key)
    const json=await response.json(),asset=readAsset(providers.manifest?providers.manifest(json):json)
    const instance={instance:next.owner}
    if(asset.model!==key||asset.item!=='interior-shell-kit'||partsFor(asset,instance).length!==4||
     shapesFor(asset,instance).length<4||!socketsFor(asset,instance).length)throw Error('invalid stock')
    if(key===next.stock)await providers.validated?.()
    cancel.throwIfAborted()
    const levels=[]
    for(const i of [0,1,2]){
     const level=await (providers.decode??loadLevel)(asset,variant,i,cancel)
     cleanup.push(level.release)
     cancel.throwIfAborted()
     levels.push(level)
     costs.push(costFor(asset,variant,i,instance,1))
    }
    return levels.map(l=>l.parts)
   }
   const rings=await load(next.stock,'cut'),leaves=await load('joinery','stock')
   const stock=fit(next,rings[0])
   const cuts=readCuts(leaves[0])
   for(const o of next.openings)if(o.leaf)stock.push(...fitDoor(o,cuts))
   await materials.ready
   cancel.throwIfAborted()
   const group=new T.Group()
   group.name='shell/'+next.owner
   group.position.set(...next.p.origin);group.rotation.y=next.p.yaw
   const a=assembly(next,stock,saved)
   const current:Active={proofs:new Map(),rings,leaves,level:0,levels:new Map(),group,stock,cuts,a,generation,release:dispose,graphics:draw(next,cuts,a,saved),stockCost:costs}
   cleanup.push(()=>{
    current.graphics.dispose()
    for(const value of current.levels.values())value.dispose()
    current.levels.clear()
   })
   group.add(current.graphics.layer)
   group.updateMatrixWorld(true)
   await renderer.compileAsync(group,camera,parent instanceof T.Scene?parent:undefined)
   cancel.throwIfAborted()
   const before=active,registration=providers.register?.(next.owner,group,a.parts)
   if(typeof registration==='function')cleanup.push(registration)
   else if(registration){current.registration=registration;cleanup.push(()=>registration.release())}
   parent.add(group);cleanup.push(()=>group.removeFromParent())
   group.updateWorldMatrix(true,true)
   active=current;bill=next;state=saved
   before?.release()
   emit('shellReady',{generation})
  }catch(error){
   dispose()
   if(generation===token)emit('shellFailed',{generation,error:String(error)})
   throw error
  }
 }
 let latest:Promise<void>
 function retry(next=bill,saved?:Changes){
  const identity=adopt(next)
  const same=identity.stockGeneration===state.stockGeneration&&identity.source===state.source&&identity.wear===state.wear
  const snapshot=adopt(next,saved??(same?state:undefined))
  if(same&&snapshot.revision<state.revision)throw Error('stale revision')
  pending=true
  const job=stage(next,snapshot)
  ready=job.finally(()=>{if(job===latest)pending=false})
  latest=job
  providers.barrier?.(ready)
  return ready
 }
 const lost=()=>invalidate(),restore=()=>{if(!closed)void retry().catch(()=>{})}
 renderer.domElement.addEventListener('webglcontextlost',lost)
 renderer.domElement.addEventListener('webglcontextrestored',restore)
 function release(){
  if(closed)return
  closed=true;invalidate()
  renderer.domElement.removeEventListener('webglcontextlost',lost)
  renderer.domElement.removeEventListener('webglcontextrestored',restore)
  signal.removeEventListener('abort',release)
  active?.release();active=undefined;listeners.clear();drop();materials.release()
  keys.forEach(k=>taken.delete(k))
 }
 signal.addEventListener('abort',release,{once:true})
 function commit(current:Active,next:Changes,damage:boolean){
  const a=assembly(bill,current.stock,next)
  const replacement=damage?draw(bill,current.cuts,a,next):undefined
  try{current.registration?.replaceParts(a.parts,next.revision)}
  catch(error){replacement?.dispose();throw error}
  if(pending)invalidate()
  // Any change invalidates the view proof. Keep live sockets and hit tests at
  // full detail even while a qualified remote representation is displayed.
  current.level=0;current.proofs.clear()
  current.graphics.layer.visible=true
  for(const value of current.levels.values())value.dispose()
  current.levels.clear()
  if(replacement){
   current.graphics.dispose()
   current.graphics=replacement
   current.group.add(replacement.layer)
  }else position(current.graphics.records,a)
  current.group.updateWorldMatrix(true,true)
  if(!current.registration){
   current.a.parts.splice(0,current.a.parts.length,...a.parts)
   a.parts=current.a.parts
  }
  current.a=a
  state=next
 }
 const world=(point:Vec)=>new T.Vector3(...point).divideScalar(1000).applyMatrix4(active!.group.matrixWorld).toArray()
 function sockets(){
  return active?.a.sockets.map(s=>({...s,world:world(s.at)}))??[]
 }
 function sampleDoor(request:DoorCommand){
  const o=bill.openings.find(o=>o.id===request.id)
  if(!active||!o?.leaf||state.receipts.includes(request.receipt))return
  const before=state.doors[o.id]??home()
  const moving=active.a.parts.filter(p=>p.link?.startsWith(o.id+'/'))
  const result=resolvePose(o,bill.depth,before,request,moving,state.conditions,active.a.missing)
  if(!result)return
  const {angle,latched,direction,obstructed,end}=result,after={angle,latched}
  const {receipt,cause,forced,velocity,marker}=request
  const changed=angle!==before.angle||latched!==before.latched
  if(!changed&&!obstructed&&marker!=='lock'&&marker!=='release')return result
  const next={...state,revision:state.revision+1,doors:{...state.doors,[o.id]:after},receipts:[...state.receipts,receipt]}
  commit(active,next,false)
  const detail={owner:bill.owner,key:bill.owner+'/'+o.id,before,after,receipt,cause,revision:state.revision,pose:active.group.matrixWorld.toArray(),
   sockets:sockets().filter(s=>s.id.startsWith(o.id+'/')),direction,velocity,forced:!!forced,obstructed,end,leaf:o.leaf,core:o.leaf==='panelled'?'solid wood':'hollow core'}
  if(changed)emit('doorPose',detail)
  if(angle!==before.angle)emit('openingChanged',detail)
  if((marker&&((marker==='latch')?latched&&!before.latched:marker==='lock'||marker==='release'||direction!==0))||obstructed)
   providers.foley?.({...detail,marker:obstructed?'obstruction':marker})
  return result
 }
 function applyPart(change:Change){
  if(!active)return false
  const result=applyChange(bill,active.stock,active.a,state,change)
  if(!result)return false
  const {next,condition,before,released}=result
  const old=state
  const {id,receipt,cause,revision}=change
  const hit=active.a.parts.find(p=>p.id===id)
  commit(active,next,true)
  const detail={owner:bill.owner,key:bill.owner+'/'+id,receipt,cause,revision,pose:active.group.matrixWorld.toArray(),point:world(change.point)}
  emit('partChanged',{...detail,before:before??{cp:100},after:condition})
  for(const [door,after] of Object.entries(next.doors)){
   const was=old.doors[door]??home()
   if(was.latched!==after.latched)emit('doorPose',{...detail,key:bill.owner+'/'+door,before:was,after})
  }
  if(old.removed.length!==next.removed.length)emit('openingChanged',{...detail,before:old.removed,after:next.removed})
  if(hit&&!change.repair)providers.foley?.({...detail,marker:'impact',material:profile(hit),finish:hit.finish})
  for(const release of released)providers.released?.({...release,pose:detail.pose})
  return true
 }
 function ranges(level:number){
  if(!active||!level)return active?.graphics
  return active.levels.get(level)
 }
 function cost(level=active?.level??0){
  const records=ranges(level)?.records
  return {level,stock:active?.stockCost??[],draws:records?.size??0,textureBytes:0,
   triangles:records?[...records.values()].reduce((s,r)=>s+r.mesh.geometry.attributes.position.count/3,0):0}
 }
 async function prepareLevel(level:number){
  const current=active
  if(!current||![0,1,2].includes(level))throw Error('invalid shell level')
  if(ranges(level))return cost(level)
  const snapshot=state,cuts=readCuts(current.leaves[level])
  const target=level===2?compact(bill,state):{bill,rails:undefined}
  const parts=fit(target.bill,current.rings[level],target.rails)
  for(const o of bill.openings)if(o.leaf)parts.push(...fitDoor(o,cuts))
  const a=assembly(bill,parts,snapshot)
  const candidate=draw(bill,cuts,a,snapshot,true)
  try{
   await renderer.compileAsync(candidate.layer,camera,parent instanceof T.Scene?parent:undefined)
   if(active!==current||snapshot!==state)throw Error('superseded detail')
   if(ranges(level))candidate.dispose()
   else{
    candidate.layer.visible=false
    current.levels.set(level,candidate)
    current.group.add(candidate.layer)
    current.group.updateWorldMatrix(true,true)
   }
   return cost(level)
  }catch(error){candidate.dispose();throw error}
 }
 function signature(v:View){
  return JSON.stringify([v.profile,v.width,v.height,v.pass,v.signature])
 }
 function qualify(view:View,record:{level:1|2,extent:number,match:boolean,count:number,max:number,generation:number,revision:number}){
  if(!active||!view.signature||record.generation!==active.generation||record.revision!==state.revision||
    ![1,2].includes(record.level)||!ranges(record.level)||!record.match||!Number.isSafeInteger(record.count)||record.count<=0||
    !Number.isInteger(record.max)||record.max<0||record.max>2)return false
  const limit=project(new T.Box3().setFromObject(active.graphics.layer,true),view)
  if(!Number.isFinite(limit)||limit<=0||record.extent!==limit)return false
  const key=signature(view)
  active.proofs.set(key,{...active.proofs.get(key),[record.level]:limit})
  return true
 }
 function selectLevel(view:View,trial?:Partial<Record<1|2,number>>){
  if(!active)throw Error('unmounted shell')
  if(trial&&!providers.compareLevels)throw Error('comparison provider required')
  const proof=trial??active.proofs.get(signature(view))??{}
  const box=new T.Box3().setFromObject(active.graphics.layer,true)
  const extent=project(box,view)
  const options=([0,1,2] as const).filter(level=>ranges(level)).map(level=>{
   const {draws,triangles}=cost(level)
   const limit=level?proof[level]??-1:Infinity
   const qualified=!!materials.pack&&Number.isFinite(limit)&&draws<=[16,8,4][level]&&triangles<=[32000,8000,2000][level]
   return {level,limit,qualified,draws,triangles,missing:0,bytes:0}
  })
  const {winner}=choose(options,extent,view.profile)
  active.level=winner.level
  for(const opt of options)ranges(opt.level)!.layer.visible=opt.level===active.level
  return {extent,...cost()}
 }
 retry()
 return {get ready(){return ready},get pending(){return pending},retry,release,cancel:invalidate,sampleDoor,applyPart,
  read:()=>({generation:active?.generation??0,revision:state.revision,ranges:cost().draws,layers:active?.a.parts??[],
   planes:[0,-bill.depth],openings:bill.openings.map(o=>({...o,pose:o.leaf?{...(state.doors[o.id]??home())}:null})),sockets:bill.sockets,
   through:active?breaches(bill,active.a.missing):[],moving:sockets(),sweptBounds:bill.openings.filter(o=>o.leaf).map(o=>{
    const {fold,side}=dimensions(o)
    const z=side===1?0:-bill.depth,reach=fold?369:o.w
    return {id:o.id,x:[o.a-55,o.b+55],y:[0,o.h],z:side===1?[-90,reach]:[z-reach,z+90],floor:bill.p.level}
   }),degraded:!materials.pack,changes:structuredClone(state)}),
  surfaceAt(hit:T.Intersection){
   // A scene picker can hit a merged draw. Resolve its point on the full
   // binding so the owner still receives the original cell and material.
   if(active&&hit.face&&hit.object.parent!==active.graphics.layer){
    const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
    const ray=new T.Raycaster(hit.point.clone().addScaledVector(normal,.01),normal.negate(),0,.02)
    const original=ray.intersectObject(active.graphics.layer)[0]
    if(original)hit=original
   }
   const id=hit.object.userData.ids?.[hit.faceIndex??0]
   const part=active?.a.parts.find(p=>p.id===id)
   return {...surfaceAt({object:hit.object}),part:id,finish:hit.object.name,profile:part&&profile(part)}
  },
  ray(origin:T.Vector3,direction:T.Vector3){
   return active?new T.Raycaster(origin,direction).intersectObject(active.graphics.layer)[0]:undefined
  },
  sample(k:string,n=1){
   const r=active?.graphics.records.get(k)
   if(!r)throw Error('missing '+k)
   return sampleSurface(r.descriptor,{position:[.55,.23]},n===1?[[.001,0],[0,.001]]:[[.0625,0],[0,.0625]],renderer,materials,n,n===1?0:1)
  },
  cost,prepareLevel,selectLevel,qualify,materialStats:materials.stats,
  subscribe(f:(e:object)=>void){if(closed)throw Error('released');listeners.add(f);return ()=>listeners.delete(f)}
 }
}

// Owners may bind before entry (for glazing). No address, timer or input loop
// is created by the catalogue. Keep the legacy explicit-bill API available.
export function shellService(survey:()=>Promise<Parameters<typeof inventory>[0]>,signal:AbortSignal,legacy:(p:Bill['p'])=>boolean){
 const live=new Set<()=>Bill>()
 function open(b:Bill,providers:Providers,lifetime:AbortSignal=signal){
  signal.throwIfAborted()
  if(legacy(b.p))throw Error('legacy room '+b.owner)
  const controller=new AbortController()
  lifetime.throwIfAborted()
  const shell=openShell(b,providers,controller.signal)
  let current=b
  const read=()=>current
  live.add(read)
  function release(){
   controller.abort();live.delete(read)
   lifetime.removeEventListener('abort',release)
   signal.removeEventListener('abort',release)
  }
  lifetime.addEventListener('abort',release,{once:true})
  if(signal!==lifetime)signal.addEventListener('abort',release,{once:true})
  return {...shell,get ready(){return shell.ready},get pending(){return shell.pending},release,
   async retry(next=current,changed?:Changes){
    if(legacy(next.p))throw Error('legacy room '+next.owner)
    await shell.retry(next,changed)
    current=next
   }}
 }
 function request(plans:readonly Request[],provide:(bill:Bill)=>Providers,lifetime:AbortSignal=signal){
  const bills=planRooms(plans),handles:ReturnType<typeof open>[]=[]
  const release=()=>handles.forEach(h=>h.release())
  try{
   for(const bill of bills)handles.push(open(bill,provide(bill),lifetime))
   const ready=Promise.all(handles.map(h=>h.ready)).catch(e=>{release();throw e})
   return {bills,handles,ready,release}
  }catch(error){
   for(const h of handles)void h.ready.catch(()=>{})
   release()
   throw error
  }
 }
 return {planShell,planRooms,request,openShell:open,inventory:async(seed=37,reverse=false)=>{
  const data=await survey()
  signal.throwIfAborted()
  const source=reverse?{blocks:[...data.blocks].reverse(),shops:[...data.shops].reverse()}:data
  const bills=[...live].map(read=>read())
  return inventory(source,reverse?bills.reverse():bills,seed)
 }}
}
