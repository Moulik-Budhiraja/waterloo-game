import * as T from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {openMaterials,surfaceAt,sampleSurface} from '../material-library/index.ts'
import {acquire,batch} from './finishes.ts'
import {fit,type Part} from './fit.ts'
import type {Bill} from './plan.ts'
export * from './plan.ts'
type Snapshot={revision:number,removed:string[],receipt:string,cause:string}
type Providers={parent:T.Object3D,renderer:T.WebGLRenderer,camera:T.Camera,
 register?:(id:string,group:T.Group,parts:Part[])=>()=>void,
 barrier?:(pending:Promise<void>)=>void,changed?:Snapshot,
 manifest?:(value:unknown)=>unknown,validated?:()=>Promise<void>,decode?:typeof loadLevel}
const owners=new WeakMap<T.Object3D,Set<string>>()
export function openShell(initial:Bill,providers:Providers,signal:AbortSignal){
 signal.throwIfAborted()
 const {parent,renderer,camera}=providers
 const taken=owners.get(parent)??new Set<string>()
 const keys=initial.p.surfaces.map(k=>k==='wall'?initial.owner:[initial.p.city,initial.p.building,initial.p.level,initial.p.room,k].join('/'))
 if(keys.some(k=>taken.has(k)))throw Error('duplicate ownership')
 keys.forEach(k=>taken.add(k));owners.set(parent,taken)
 const materials=openMaterials(renderer),drop=acquire()
 let token=0,closed=false,controller:AbortController|undefined,bill=initial
 let snapshot=providers.changed??{revision:0,removed:[],receipt:'',cause:'initial'}
 let pending=false
 const listeners=new Set<(e:object)=>void>()
 const emit=(event:string,detail:object)=>listeners.forEach(f=>f({event,...detail}))
 type Active={group:T.Group,parts:Part[],records:ReturnType<typeof batch>,generation:number,release:()=>void,bill:Bill,
  state:Snapshot,stockCost:ReturnType<typeof costFor>[]}
 let active:Active|undefined,ready:Promise<void>
 function invalidate(){token++;controller?.abort()}
 async function stage(next:Bill,state:Snapshot){
  if(closed||next.owner!==initial.owner||String(next.p.surfaces)!==String(initial.p.surfaces))throw Error('invalid shell replacement')
  invalidate()
  const generation=token,local=controller=new AbortController(),cancel=local.signal
  const cleanup:(()=>void)[]=[]
  function dispose(){for(const f of cleanup.splice(0).reverse())f()}
  try{
   const response=await fetch('/assets/things/interior-shell-kit/'+next.stock+'/manifest.json',{signal:cancel})
   if(!response.ok)throw Error('missing '+next.stock)
   const json=await response.json(),asset=readAsset(providers.manifest?providers.manifest(json):json)
   const instance={instance:next.owner}
   if(asset.model!==next.stock||asset.item!=='interior-shell-kit'||partsFor(asset,instance).length!==4||
    shapesFor(asset,instance).length!==4||!socketsFor(asset,instance).length)throw Error('invalid stock')
   await providers.validated?.()
   cancel.throwIfAborted()
   const levels=[]
   for(const i of [0,1,2]){
    const level=await (providers.decode??loadLevel)(asset,'cut',i,cancel)
    cleanup.push(level.release)
    cancel.throwIfAborted()
    levels.push(level)
   }
   await materials.ready
   cancel.throwIfAborted()
   const group=new T.Group()
   group.name='shell/'+next.owner
   group.position.set(...next.p.origin);group.rotation.y=next.p.yaw
   const parts=fit(next,levels[0].parts).filter(p=>!state.removed.includes(p.id))
   const records=batch(next,parts,materials,group,cleanup)
   group.updateMatrixWorld(true)
   await renderer.compileAsync(group,camera,parent instanceof T.Scene?parent:undefined)
   cancel.throwIfAborted()
   const before=active,unregister=providers.register?.(next.owner,group,parts)
   if(unregister)cleanup.push(unregister)
   parent.add(group);cleanup.push(()=>group.removeFromParent())
   active={group,parts,records,generation,release:dispose,bill:next,state,stockCost:levels.map((_,i)=>costFor(asset,'cut',i,instance,1))}
   bill=next;snapshot=state
   before?.release()
   emit('shellReady',{generation})
   if(before&&before.state.revision!==state.revision)emit('partChanged',{before:before.state,after:state,owner:bill.owner,pose:group.matrixWorld.toArray()})
  }catch(error){
   dispose()
   if(generation===token)emit('shellFailed',{generation,error:String(error)})
   throw error
  }
 }
 let latest:Promise<void>
 function retry(next=bill,state=snapshot){
  pending=true
  const job=stage(next,state)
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
 retry()
 return {get ready(){return ready},get pending(){return pending},retry,release,cancel:invalidate,
  read:()=>({generation:active?.generation??0,revision:snapshot.revision,ranges:active?.records.size??0,layers:active?.parts??[],
   planes:[0,-bill.depth],openings:active?.bill.openings??[],sockets:active?.bill.sockets??[],sweptBounds:[],degraded:!materials.pack,
   changes:{version:1,stock:bill.stock,owner:bill.owner,wear:bill.p.wear,...snapshot}}),
  sampleDoor:()=>null,
  applyPart(next:Snapshot){
   if(!Number.isSafeInteger(next.revision)||next.revision<=snapshot.revision||!next.receipt||!next.removed.every(x=>typeof x==='string'))throw Error('stale or invalid revision')
   return retry(bill,structuredClone(next))
  },
  surfaceAt(hit:T.Intersection){
   const id=hit.object.userData.ids?.[hit.faceIndex??0]
   return {...surfaceAt({object:hit.object}),part:id,finish:hit.object.name}
  },
  ray(origin:T.Vector3,direction:T.Vector3){
   return active?new T.Raycaster(origin,direction).intersectObject(active.group)[0]:undefined
  },
  sample(k:string,n=1){
   const r=active?.records.get(k)
   if(!r)throw Error('missing '+k)
   return sampleSurface(r.descriptor,{position:[.55,.23]},n===1?[[.001,0],[0,.001]]:[[.0625,0],[0,.0625]],renderer,materials,n,n===1?0:1)
  },
  cost:()=>({stock:active?.stockCost??[],draws:active?.records.size??0,triangles:active?[...active.records.values()].reduce((s,r)=>s+r.mesh.geometry.attributes.position.count/3,0):0,textureBytes:0}),
  subscribe(f:(e:object)=>void){if(closed)throw Error('released');listeners.add(f);return ()=>listeners.delete(f)}
 }
}
