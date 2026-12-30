import {partMask} from './mask.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import type {Handle,PhysicsService} from '../physics-and-ragdoll/service.ts'
import {publishLab,key} from './install.ts'
import {stations} from './stations.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {DamageModel} from '../damage-model/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {basement,gallery,hatch,planLab,capacity,sizes,type Model} from './plan.ts'
import {owner,prepareLab,type Options} from './render.ts'
import {retry} from './load.ts'

type Ticket=Awaited<ReturnType<typeof prepareLab>>
type Params=Options&{fixture?:Model,cancel?:boolean,distance?:number,guard?:boolean,trial?:string}
function valid(data:unknown):data is {lost:string[]}{
 return !!data&&typeof data==='object'&&'lost' in data&&Array.isArray(data.lost)&&
  data.lost.every(k=>typeof k==='string'&&/^teaching-lab-kit\/.+\/fixed\/bottle[0-9]+$/.test(k))
}
export default {
 id:'teaching-lab-kit',requires:['material-library','damage-model','physics-and-ragdoll'],version:1,accepts:valid,scope:'world',
 setup(ctx){
  const bridge=graphics.get(ctx.gfx)
  if(!bridge)return {}
  const damage=ctx.get<DamageModel>('damage-model')
  ctx.onCleanup(damage.bindOwner(owner))
  const solver=ctx.get<PhysicsService>('physics-and-ragdoll')
  const api=stations(),lostParts=new Set(valid(ctx.saved)?ctx.saved.lost:[])
  const aliases=new Map<Handle,Map<string,string>>()
  const locate=damage.locate
  const lookup:NonNullable<typeof locate>=(h,part,point)=>{
   const key=aliases.get(h)?.get(part)
   return key?{key}:locate?.(h,part,point)
  }
  damage.locate=lookup
  ctx.onCleanup(()=>{if(damage.locate===lookup)damage.locate=locate})
  const {renderer}=bridge
  type Live={current?:Ticket,drop?:VoidFunction,request?:AbortController,published:number,error:string,pending:Promise<void>,timeouts:number}
  const live=new Map<Room,Live>()
  let generation=0
  function cancel(state:Live){state.request?.abort();state.request=undefined}
  function clear(state:Live){
   cancel(state);state.drop?.();state.drop=undefined;state.current=undefined
  }
  function stage(r:Room,params:Params={}){
   const state=live.get(r)!
   cancel(state)
   const ctrl=state.request=new AbortController(),serial=++generation
   state.error='';state.timeouts=0
   const plan=r.l.b.ref==='QNC'?gallery():r.l.b.ref==='E3'?hatch():basement(params.fixture)
   if(params.fixture){
    plan[0].id+='/'+params.fixture+'/'+(params.trial??'default')
    if(params.distance){
     plan[0].z=15+params.distance+.374
     if(params.guard){
      const guard={...plan[0],id:plan[0].id+'/guard',model:'sign-machine' as const,z:15.35,y:1.3}
      plan.push(guard)
     }
    }
   }
   state.pending=retry(ctrl.signal,async signal=>{
    if(r.l.b.ref==='C2'&&!params.fixture&&plan.some(p=>!p.y&&(!r.fits(p.x,p.z,p.w,p.d,0,0,false)||r.h<p.height)))throw Error('C2 fit changed')
    try{return await prepareLab(plan,signal,renderer,ctx.camera,ctx.scene,params)}
    catch(e){if(signal.aborted&&!ctrl.signal.aborted)state.timeouts++;throw e}
   },8000,2000,t=>t.release()).then(ticket=>{
    if(ctrl.signal.aborted||live.get(r)!==state){ticket.release();return}
    if(params.guard){
     // QA inserts a broad metal shield from the existing sheet-metal plate.
     const shield=ticket.stations.at(-1)!
     ticket.group.children.at(-1)!.scale.set(4,3,1)
     for(const shape of shield.shapes)if(shape.type==='box')shape.size=[shape.size[0]*4,shape.size[1]*3,shape.size[2]]
    }
    state.drop?.();state.current=undefined;state.drop=publishLab(r,ticket,damage,solver,api,lostParts,ctx.checkpoint,aliases);state.current=ticket;state.published=serial
   }).catch(e=>{if(!ctrl.signal.aborted){state.error=String(e);console.warn(owner,state.error)}})
   return state.pending
  }
  function attach(r:Room){
   if(live.has(r)||!['C2/0','QNC/1','E3/2'].includes(r.l.b.ref+'/'+r.level))return
   if(r.l.b.ref==='C2'&&['060','072'].some(n=>r.zones.filter(z=>z.name==='C2 '+n).length!==1))return
   const state={pending:Promise.resolve(),published:0,error:'',timeouts:0}
   live.set(r,state)
   r.cleanup.push(()=>{if(live.delete(r))clear(state)})
   void stage(r)
  }
  const restore=()=>{for(const room of live.keys())void stage(room)}
  const lost=()=>{for(const state of live.values())clear(state)}
  renderer.domElement.addEventListener('webglcontextlost',lost)
  renderer.domElement.addEventListener('webglcontextrestored',restore)
  ctx.rooms.rendered.add(attach)
  for(const r of ctx.rooms.live.values())for(const layer of r.layers??[r])attach(layer)
  ctx.onCleanup(()=>{
   ctx.rooms.rendered.delete(attach);lost();live.clear()
   renderer.domElement.removeEventListener('webglcontextlost',lost)
   renderer.domElement.removeEventListener('webglcontextrestored',restore)
  })
  const service={...api,planLab,capacity,prepareLab,publishLab,releaseLab:(t:Ticket)=>t.release(),
   readStation:(id:string)=>({...[...live.values()].flatMap(s=>s.current?.stations??[]).find(p=>p.id===id),...api.readStation(id)})}
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   function active(){
    const room=ctx.rooms.active,state=room&&live.get(room)
    if(!room||!state)throw Error('No lab in active room')
    return {room,state}
   }
   const adapter={
    prepare(raw:unknown){
     const options=(raw??{}) as Params
     if(options.fixture&&!Object.hasOwn(sizes,options.fixture))throw Error('Unknown fixture')
     const {room,state}=active()
     if(options.cancel)cancel(state)
     else if(room)void stage(room,options)
     return {generation}
    },
    async ready(){const {state}=active();await state.pending;if(state.error||!state.current)throw Error(state.error||'No lab')},
    target(name:string):[number,number,number]{
     const {room,state:{current}}=active()
     const p=current?.stations.find(s=>s.id.endsWith('/'+name))??current?.stations[0]
     if(!p||!room)throw Error('Unloaded lab')
     const [x,z]=room.world(p.x,p.z)
     return [x,room.y+p.y+p.height/2,z]
    },
    observe:()=>{const {room,state:{current,published,error,timeouts}}=active();return {generation,published,error,timeouts,groups:room?.group.children.filter(g=>g.name===owner).length??0,stations:current?.stations.map(p=>service.readStation(p.id))??[],lost:[...lostParts]}},
    dispose:restore
   }
   ctx.onCleanup(registerCapture(owner,adapter))
   Object.assign(window,{labQA:{...adapter,...service,damage,solver,key,ctx,mask:()=>partMask(active().state.current!.group,renderer,ctx.camera)}})
   ctx.onCleanup(()=>{Reflect.deleteProperty(window,'labQA')})
  }
  return {service,save:()=>({lost:[...lostParts].sort()})}
 }
} satisfies Thing
