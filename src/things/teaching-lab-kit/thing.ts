import {partMask} from './mask.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'
import {local} from '../../geo.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {DamageModel} from '../damage-model/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {basement,planLab,capacity,sizes,type Model} from './plan.ts'
import {owner,prepareLab,type Options} from './render.ts'
import {retry} from './load.ts'

type Ticket=Awaited<ReturnType<typeof prepareLab>>
type Params=Options&{fixture?:Model,cancel?:boolean}
function publishLab(room:Room,ticket:Ticket){
 const walls=new Set<Barrier>()
 for(const p of ticket.stations){
  if(p.model.startsWith('sign'))continue
  for(const s of p.shapes){
   if(s.type!=='box')continue
   const [x,y,z]=s.center,[w,h,d]=s.size
   const pt=room.world(...local(p.x,p.z,p.yaw,x,z))
   const [qx,qy,qz,qw]=s.rotation
   const vertical=1-2*(qx*qx+qz*qz),dx=2*(qx*qy-qz*qw),dz=2*(qy*qz+qx*qw)
   const height=h*Math.abs(vertical)+d*Math.hypot(dx,dz)
   const depth=d*Math.abs(vertical)+h*Math.hypot(dx,dz)
   const angle=room.yaw+p.yaw+(dx||dz?Math.atan2(dx,dz):0)
   for(const wall of room.barriers.box(...pt,w,depth,angle,room.y+p.y+y-height/2,height))walls.add(wall)
  }
 }
 room.group.add(ticket.group)
 return ()=>{
  for(const [key,row] of room.barriers.grid.cells)if(row.some(b=>walls.has(b))){
   const kept=row.filter(b=>!walls.has(b))
   if(kept.length)room.barriers.grid.cells.set(key,kept)
   else room.barriers.grid.cells.delete(key)
  }
  ticket.release()
 }
}
export default {
 id:'teaching-lab-kit',requires:['material-library','damage-model'],scope:'world',
 setup(ctx){
  const bridge=graphics.get(ctx.gfx)
  if(!bridge)return {}
  const damage=ctx.get<DamageModel>('damage-model')
  ctx.onCleanup(damage.bindOwner(owner))
  const {renderer}=bridge
  let room:Room|undefined,current:Ticket|undefined,drop:VoidFunction|undefined,request:AbortController|undefined
  let generation=0,published=0,error='',pending=Promise.resolve(),timeouts=0
  function cancel(){request?.abort();request=undefined}
  function clear(){
   cancel();drop?.();drop=undefined;current=undefined;room=undefined
  }
  function stage(r:Room,params:Params={}){
   cancel()
   const ctrl=request=new AbortController(),serial=++generation
   error='';timeouts=0
   const plan=basement(params.fixture)
   pending=retry(ctrl.signal,async signal=>{
    if(plan.some(p=>!p.y&&(!r.fits(p.x,p.z,p.w,p.d,0,0,false)||r.h<p.height)))throw Error('C2 fit changed')
    try{return await prepareLab(plan,signal,renderer,ctx.camera,ctx.scene,params)}
    catch(e){if(signal.aborted&&!ctrl.signal.aborted)timeouts++;throw e}
   },8000,2000,t=>t.release()).then(ticket=>{
    if(ctrl.signal.aborted||room!==r){ticket.release();return}
    drop?.();drop=publishLab(r,ticket);current=ticket;published=serial
   }).catch(e=>{if(!ctrl.signal.aborted){error=String(e);console.warn(owner,error)}})
   return pending
  }
  function attach(r:Room){
   if(r===room||r.l.b.ref!=='C2'||r.level!==0)return
   if(['060','072'].some(n=>r.zones.filter(z=>z.name==='C2 '+n).length!==1))return
   clear();room=r
   r.cleanup.push(()=>{if(room===r)clear()})
   void stage(r)
  }
  const restore=()=>{if(room)void stage(room)}
  const lost=()=>{cancel();drop?.();drop=undefined;current=undefined}
  renderer.domElement.addEventListener('webglcontextlost',lost)
  renderer.domElement.addEventListener('webglcontextrestored',restore)
  ctx.rooms.rendered.add(attach)
  for(const r of ctx.rooms.live.values())for(const layer of r.layers??[r])attach(layer)
  ctx.onCleanup(()=>{
   ctx.rooms.rendered.delete(attach);clear()
   renderer.domElement.removeEventListener('webglcontextlost',lost)
   renderer.domElement.removeEventListener('webglcontextrestored',restore)
  })
  const service={planLab,capacity,prepareLab,publishLab,releaseLab:(t:Ticket)=>t.release(),
   readStation:(id:string)=>current?.stations.find(p=>p.id===id)}
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const adapter={
    prepare(raw:unknown){
     const options=(raw??{}) as Params
     if(options.fixture&&!Object.hasOwn(sizes,options.fixture))throw Error('Unknown fixture')
     if(options.cancel)cancel()
     else if(room)void stage(room,options)
     return {generation}
    },
    async ready(){await pending;if(error||!current)throw Error(error||'No C2 lab')},
    target(name:string):[number,number,number]{
     const p=current?.stations.find(s=>s.id.endsWith('/'+name))??current?.stations[0]
     if(!p||!room)throw Error('Unloaded lab')
     const [x,z]=room.world(p.x,p.z)
     return [x,room.y+p.y+p.height/2,z]
    },
    observe:()=>({generation,published,error,timeouts,groups:room?.group.children.filter(g=>g.name===owner).length??0,stations:current?.stations??[]}),
    dispose:restore
   }
   ctx.onCleanup(registerCapture(owner,adapter))
   Object.assign(window,{labQA:{...adapter,planLab,capacity,mask:()=>partMask(current!.group,renderer,ctx.camera)}})
   ctx.onCleanup(()=>{Reflect.deleteProperty(window,'labQA')})
  }
  return {service}
 }
} satisfies Thing
