import * as T from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {openMaterials,surfaceAt,sampleSurface} from '../material-library/index.ts'
import {acquire,batch} from './finishes.ts'
import {fit,type Part} from './fit.ts'
import type {Bill,Vec} from './plan.ts'
import {fitDoor,readCuts,resolvePose,home,dimensions,type Stock,type DoorCommand} from './doors.ts'
import {assembly,applyChange,adopt,breaches,profile,type Changes,type Change,type Assembly} from './changes.ts'
import {torn} from './marks.ts'
export * from './plan.ts'
export {profile} from './changes.ts'
export type {Change,Changes,DoorCommand,Part}

export type Registration={replaceParts:(parts:Part[],revision:number)=>void,release:()=>void}
type Release=NonNullable<ReturnType<typeof applyChange>>['released'][number]
export type Providers={parent:T.Object3D,renderer:T.WebGLRenderer,camera:T.Camera,
 register?:(id:string,group:T.Group,parts:Part[])=>Registration|(()=>void),
 barrier?:(pending:Promise<void>)=>void,changed?:Changes,
 released?:(group:Release&{pose:number[]})=>void,foley?:(event:object)=>void,
 manifest?:(value:unknown)=>unknown,validated?:()=>Promise<void>,decode?:typeof loadLevel}
const owners=new WeakMap<T.Object3D,Set<string>>()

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
 const taken=owners.get(parent)??new Set<string>()
 const keys=initial.p.surfaces.map(k=>k==='wall'?initial.owner:[initial.p.city,initial.p.building,initial.p.level,initial.p.room,k].join('/'))
 if(keys.some(k=>taken.has(k)))throw Error('duplicate ownership')
 let state=adopt(initial,providers.changed)
 keys.forEach(k=>taken.add(k));owners.set(parent,taken)
 const materials=openMaterials(renderer),drop=acquire()
 let token=0,closed=false,controller:AbortController|undefined,bill=initial
 let pending=false
 const listeners=new Set<(e:object)=>void>()
 const emit=(event:string,detail:object)=>listeners.forEach(f=>f({event,...detail}))
 function draw(b:Bill,cuts:Stock,a:Assembly,s:Changes){
  const layer=new T.Group(),cleanup:(()=>void)[]=[]
  function dispose(){layer.removeFromParent();for(const f of cleanup.splice(0).reverse())f()}
  try{
   const records=batch(b,a.parts.concat(torn(b,s,cuts)),materials,layer,cleanup,s)
   position(records,a)
   return {layer,records,dispose}
  }catch(error){dispose();throw error}
 }
 type Active={group:T.Group,stock:Part[],cuts:Stock,a:Assembly,graphics:ReturnType<typeof draw>,generation:number,release:()=>void,
  registration?:Registration,stockCost:ReturnType<typeof costFor>[]}
 let active:Active|undefined,ready:Promise<void>
 function invalidate(){token++;controller?.abort()}
 async function stage(next:Bill,saved:Changes){
  if(closed||next.owner!==initial.owner||String(next.p.surfaces)!==String(initial.p.surfaces))throw Error('invalid shell replacement')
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
    return levels[0].parts
   }
   const stock=fit(next,await load(next.stock,'cut'))
   const cuts=readCuts(await load('joinery','stock'))
   for(const o of next.openings)if(o.leaf)stock.push(...fitDoor(o,cuts))
   await materials.ready
   cancel.throwIfAborted()
   const group=new T.Group()
   group.name='shell/'+next.owner
   group.position.set(...next.p.origin);group.rotation.y=next.p.yaw
   const a=assembly(next,stock,saved)
   const current:Active={group,stock,cuts,a,generation,release:dispose,graphics:draw(next,cuts,a,saved),stockCost:costs}
   cleanup.push(()=>current.graphics.dispose())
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
 retry()
 return {get ready(){return ready},get pending(){return pending},retry,release,cancel:invalidate,sampleDoor,applyPart,
  read:()=>({generation:active?.generation??0,revision:state.revision,ranges:active?.graphics.records.size??0,layers:active?.a.parts??[],
   planes:[0,-bill.depth],openings:bill.openings.map(o=>({...o,pose:o.leaf?{...(state.doors[o.id]??home())}:null})),sockets:bill.sockets,
   through:active?breaches(bill,active.a.missing):[],moving:sockets(),sweptBounds:bill.openings.filter(o=>o.leaf).map(o=>{
    const {fold,side}=dimensions(o)
    const z=side===1?0:-bill.depth,reach=fold?369:o.w
    return {id:o.id,x:[o.a-55,o.b+55],y:[0,o.h],z:side===1?[-90,reach]:[z-reach,z+90],floor:bill.p.level}
   }),degraded:!materials.pack,changes:structuredClone(state)}),
  surfaceAt(hit:T.Intersection){
   const id=hit.object.userData.ids?.[hit.faceIndex??0]
   const part=active?.a.parts.find(p=>p.id===id)
   return {...surfaceAt({object:hit.object}),part:id,finish:hit.object.name,profile:part&&profile(part)}
  },
  ray(origin:T.Vector3,direction:T.Vector3){
   return active?new T.Raycaster(origin,direction).intersectObject(active.group)[0]:undefined
  },
  sample(k:string,n=1){
   const r=active?.graphics.records.get(k)
   if(!r)throw Error('missing '+k)
   return sampleSurface(r.descriptor,{position:[.55,.23]},n===1?[[.001,0],[0,.001]]:[[.0625,0],[0,.0625]],renderer,materials,n,n===1?0:1)
  },
  cost:()=>({stock:active?.stockCost??[],draws:active?.graphics.records.size??0,triangles:active?[...active.graphics.records.values()].reduce((s,r)=>s+r.mesh.geometry.attributes.position.count/3,0):0,textureBytes:0}),
  subscribe(f:(e:object)=>void){if(closed)throw Error('released');listeners.add(f);return ()=>listeners.delete(f)}
 }
}
