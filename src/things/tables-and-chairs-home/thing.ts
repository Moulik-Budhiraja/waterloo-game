import * as T from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {furniture,type Furniture} from '../furniture-asset-contract/index.ts'
import {createInventory,freeze} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {graphics} from '../material-library/bridge.ts'
import {catalogue,design,family} from './catalogue.ts'
import {layout,type Request} from './layout.ts'
import {assemble,enclosure} from './render.ts'
import {session} from './seating.ts'

type Library=Parameters<typeof assemble>[3]
type Ticket={id:string,request:Request,city:string,floor:number,scene:T.Object3D}
function service(api:Furniture,lib:Library,signal:AbortSignal){
 const pending=new Map<string,AbortController>(),live=new Map<string,Awaited<ReturnType<typeof stage>>>()
 const listeners=new Set<(event:string,id:string)=>void>()
 function publishEvent(event:string,id:string){for(const fn of listeners)try{fn(event,id)}catch{/* isolate observers */}}
 async function stage(t:Ticket,ctrl:AbortController){
  const g=layout(t.request),render=await assemble(g,t.request,api,lib,ctrl.signal)
  try{
   ctrl.signal.throwIfAborted();signal.throwIfAborted()
   const seats=session(api,g,render.defs,t.floor,t.city,t.id)
   render.root.position.y=t.floor
   t.scene.add(render.root)
   return {g,render,seats,city:t.city,dispose(){seats.dispose();render.dispose()}}
  }catch(e){render.dispose();throw e}
 }
 function release(id:string){
  pending.get(id)?.abort();pending.delete(id)
  const group=live.get(id)
  if(group){group.dispose();live.delete(id);publishEvent('removed',id)}
 }
 return {catalogue:(filter:{era?:string,name?:string}={})=>freeze(catalogue.filter(m=>(!filter.era||m.era===filter.era)&&(!filter.name||m.name===filter.name)).sort((a,b)=>a.model.localeCompare(b.model))),
  candidate:(r:Request)=>freeze(layout(r)),preview:(_:string,r:Request)=>freeze(layout(r)),
  async publish(t:Ticket){
   if(live.has(t.id)||pending.has(t.id))throw Error('Duplicate group')
   const ctrl=new AbortController()
   pending.set(t.id,ctrl)
   try{
    const result=await stage(t,ctrl)
    if(ctrl.signal.aborted||signal.aborted){result.dispose();throw Error('Cancelled')}
    live.set(t.id,result);publishEvent('ready',t.id);return result
   }catch(e){publishEvent('failed',t.id);throw e}finally{if(pending.get(t.id)===ctrl)pending.delete(t.id)}
  },release,places:(id:string)=>freeze(structuredClone(live.get(id)?.g.seats??[])),
  surface(id:string){const p=live.get(id)?.g.pieces.find(p=>design(p.name).load)
   if(p)return freeze({...p,...design(p.name,p.era)})},
  on(fn:(event:string,id:string)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  audit:(city:string)=>[...live].filter(([,g])=>g.city===city).map(([id])=>id).sort(),
  stats:()=>({groups:live.size,pending:pending.size}),
  dispose(){for(const k of [...pending.keys(),...live.keys()])release(k);listeners.clear()}
 }
}
function lab(ctx:Context,lib:Library){
 const renderer=graphics.get(ctx.gfx)!.renderer,scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.02,100)
 const floor=3.099
 scene.background=new T.Color(0xc5d8e2)
 const sun=new T.DirectionalLight(0xfff3df,2.2)
 sun.position.set(6,9,5)
 scene.add(new T.HemisphereLight(0xfff9ef,0xb1a59c,1.5),sun)
 const api=furniture(ctx.signal,{inventory:createInventory(),damage:new DamageModel()})
 const owner=service(api,lib,ctx.signal)
 let room:Awaited<ReturnType<typeof enclosure>>|undefined,group:Awaited<ReturnType<typeof owner.publish>>|undefined
 let current:ReturnType<ReturnType<typeof session>['actor']>|undefined,n=0
 const bodies=new Map<string,typeof ctx.avatar>()
 function reset(){
  current?.dispose();current=undefined
  if(group)owner.release('home-'+n)
  group=undefined
 }
 function pose(i=0,actor='player'){
  current?.dispose()
  if(!bodies.has(actor))bodies.set(actor,ctx.people.createBody(actor==='player'?ctx.avatar.model:ctx.people.models[0],actor==='player'?-1:0).identify(family,actor))
  const body=bodies.get(actor)!
  scene.add(body.group);body.group.visible=true
  current=group!.seats.actor(group!.g.seats[i],body,actor)
  current.draw()
  return current.inspect()
 }
 function record(mode='wide'){
  const p=current?.p
  camera.fov=mode==='chase'?68:76
  if(mode==='wide'){camera.position.set(6.8,floor+2.7,7.5);camera.lookAt(4,floor+.88,4)}
  else if(mode==='close'){camera.position.set(5.42,floor+1.31,5.66);camera.lookAt(4,floor+.57,4)}
  else if(mode==='detail'){camera.position.set(2.32,floor+1.37,5.91);camera.lookAt(3.78,floor+.76,4.47)}
  else{
   const yaw=p?.heading??0
   camera.position.set((p?.x??4)+Math.sin(yaw)*2.2,floor+1.7,(p?.z??7.5)+Math.cos(yaw)*2.2)
   camera.rotation.set(-.14,yaw,0,'YXZ')
  }
  camera.updateProjectionMatrix()
  const auto=renderer.autoClear,old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(null);renderer.autoClear=true;renderer.info.reset()
   renderer.render(scene,camera)
   return {image:renderer.domElement.toDataURL('image/jpeg',.93),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }finally{renderer.autoClear=auto;renderer.setRenderTarget(old)}
 }
 return {reset,force:layout,pose,record,catalogue,
  async prepare(r:Request={}){
   reset()
   room??=await enclosure();room.update(r);scene.add(room.scene);room.scene.position.y=floor
   group=await owner.publish({id:'home-'+ ++n,request:r,city:['formal','counter'].includes(r.kind??'')?'Kitchener':'Waterloo',floor,scene})
   const bounds=new T.Box3().setFromObject(group.render.root,true).getSize(new T.Vector3()).toArray()
   return {...group.g,bounds,fixturesUsed:['Dining','Furnishings','room layout','household permission','isolated Inventory and DamageModel']}
  },compete:(id:string)=>current!.compete(id),traverse:(back=false)=>current!.traverse(back),input:(key:string,down=true)=>current!.input(key,down),
  obstacle:(kind:string)=>current!.obstacle(kind),advance:(ms:number)=>current!.advance(ms),inspect:()=>current?.inspect()??owner.stats(),
  dispose(){reset();room?.dispose();room=undefined;for(const b of bodies.values()){b.releaseRig();b.material.dispose()}bodies.clear()},
  stop(){this.dispose();owner.dispose();api.clear()}}
}
export default {id:'tables-and-chairs-home',scope:'world',requires:['furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
  const api=ctx.get<Furniture>('furniture-asset-contract'),lib=ctx.get<Library>('material-library')
  ctx.get('furniture-interactions')
  const owner=service(api,lib,ctx.signal)
  ctx.onCleanup(owner.dispose)
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const host=window as unknown as {walk?:{homeTablesQA?:ReturnType<typeof lab>}}
   let frame=0
   const attach=()=>{
    if(!host.walk){frame=requestAnimationFrame(attach);return}
    const qa=host.walk.homeTablesQA=lab(ctx,lib)
    ctx.onCleanup(()=>{qa.stop();if(host.walk?.homeTablesQA===qa)delete host.walk.homeTablesQA})
   }
   attach();ctx.onCleanup(()=>cancelAnimationFrame(frame))
  }
  return {service:owner}
 }
} satisfies Thing
