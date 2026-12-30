import {coverage} from './mask.ts'
import {Box3,Vector3} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Contact} from '../damage-model/body.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {labPlan,legacy,owner,plan,swap} from './plan.ts'
import {prepare,type Ticket} from './render.ts'
import {connect} from './state.ts'

type Message={event:string,generation:number,ids?:string[],reason?:string}
type Listener=(event:Message)=>void
export default {
 id:'computer-lab-kit',requires:['asset-pipeline','material-library','damage-model'],scope:'world',
 setup(ctx){
  const bridge=graphics.get(ctx.gfx)
  if(!bridge)return {}
  const {renderer}=bridge,damage=ctx.get<DamageModel>('damage-model')
  const listeners=new Set<Listener>()
  let room:Room|undefined,current:Ticket|undefined,live:ReturnType<typeof connect>|undefined
  let request:AbortController|undefined,restore:VoidFunction|undefined,pending=Promise.resolve()
  let generation=0,published=0,error='',readyCount=0
  const emit=(event:string,extra:Partial<Message>={})=>{
   for(const fn of listeners)try{fn({event,generation,...extra})}catch(e){console.warn(owner,e)}
  }
  function subscribe(fn:Listener){listeners.add(fn);return ()=>listeners.delete(fn)}
  function cancel(){request?.abort();request=undefined}
  function remove(){
   cancel();live?.release();live=undefined
   current?.release();current=undefined;restore?.();restore=undefined
   if(published)emit('labRemoved')
   published=0
  }
  function release(){remove();room=undefined}
  const changed=(ids:string[])=>emit('labChanged',{ids})
  function stage(level=0,missing=false,hold?:Promise<void>){
   if(!room)throw Error('Pollock not loaded')
   cancel()
   const r=room,ctrl=request=new AbortController(),serial=++generation
   error=''
   pending=prepare(r,renderer,ctx.camera,ctx.scene,ctrl.signal,level,missing,hold).then(ticket=>{
    if(ctx.signal.aborted||ctrl.signal.aborted||room!==r){ticket.release();return}
    try{
     if(!restore)restore=swap(r)
     live?.release()
     live=connect(r,ticket,damage,changed)
    }catch(e){
     ticket.release()
     if(current)live=connect(r,current,damage,changed)
     else{restore?.();restore=undefined}
     throw e
    }
    current?.release();current=ticket;r.group.add(ticket.group)
    published=serial;readyCount++;emit('labReady')
   }).catch(e=>{
    if(ctrl.signal.aborted)return
    error=String(e);emit('labFailed',{reason:error});console.warn(owner,error)
   })
   return pending
  }
  function attach(r:Room){
   if(room===r||r.l.b.ref!=='CPH'||r.level!==1||!legacy.has(r))return
   release();room=r;r.cleanup.push(()=>{if(room===r)release()})
   void stage()
  }
  const restart=()=>{if(room)void stage()}
  renderer.domElement.addEventListener('webglcontextlost',remove)
  renderer.domElement.addEventListener('webglcontextrestored',restart)
  ctx.rooms.rendered.add(attach)
  for(const r of ctx.rooms.live.values())for(const layer of r.layers??[r])attach(layer)
  ctx.onCleanup(()=>{
   ctx.rooms.rendered.delete(attach);release();listeners.clear()
   renderer.domElement.removeEventListener('webglcontextlost',remove)
   renderer.domElement.removeEventListener('webglcontextrestored',restart)
  })
  const stations=(r=room)=>r===room?live?.stations()??[]:[]
  const snapshot=()=>({generation,published,error,readyCount,stations:stations(),feeds:live?.feeds()??0})
  const service={labPlan,stations,printers:()=>[],setPrinter:()=>undefined,
   mountLab(r:Room,layout:typeof plan){
    if(layout!==plan||!legacy.has(r))throw Error('Unknown lab')
    attach(r)
    return {ready:pending,snapshot,subscribe,release:()=>{if(room===r)release()}}
   },
   setPower:(id:string,rev:number,on:boolean)=>live?.update(id,rev,on),
   setSession:(id:string,rev:number,faces:string[]|null)=>live?.update(id,rev,faces),
   ray:(...args:Parameters<NonNullable<typeof live>['ray']>)=>live?.ray(...args)}
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   ctx.onCleanup(damage.bindOwner('lab-test'))
   let unblock:VoidFunction|undefined,receipt:Contact|undefined
   const first=()=>stations().find(s=>s.model==='fixed')!
   const face=()=>first().id+'/face'
   const socket=()=>first().sockets.find(s=>s.id==='face')!
   const observe=()=>{
    // Captures observe every kit, including while this lab is not loaded.
    const rows=stations(),fixed=rows.filter(s=>s.model==='fixed'),lead=fixed.at(0)
    return {generation,published,error,readyCount,level:current?.level??-1,
     groups:room?.group.children.filter(g=>g.name===owner).length??0,
     places:rows.length,fixed:fixed.length,working:fixed.filter(s=>s.working).length,
     screens:fixed.map(s=>s.screen),feeds:live?.feeds()??0,available:room?legacy.get(room)?.available:false,
     projectors:current?.inventory.filter(q=>q.p.model==='projector').length??0,
     rolls:current?.inventory.filter(q=>q.p.model==='roll').length??0,
     hp:damage.hp,storage:damage.storage,face:lead?damage.readPart(lead.id+'/face')?.cp??-1:-1,
     backing:lead?damage.readPart(lead.id+'/case')?.cp??-1:-1,faceSocket:!!lead?.sockets.some(s=>s.id==='face'),
     registrations:damage.manifest().filter(p=>p.owner===owner).length}
   }
   async function ready(){await pending;if(!current||error)throw Error(error||'Missing lab')}
   const qa={
    prepare:()=>stage(),ready,observe,target:()=>socket().world,dispose:()=>{unblock?.();restart()},
    place:()=>plan,lockWorld(seed:number){if(seed!==37)throw Error('Unknown seed');return snapshot()},
    stage:()=>stage(),settled:()=>pending,forceLevel:(level:number)=>stage(level),
    fault(mode:string){
     if(mode==='missing')return stage(0,true)
     if(mode==='hold'){void stage(0,false,new Promise<void>(resolve=>{unblock=resolve}));return}
     if(mode==='cancel')cancel()
     if(mode==='resolve')unblock?.()
    },
    mask:()=>coverage(renderer,ctx.camera,room!,current!.group),parts:snapshot,cost(reset=false){
     const result={...current!.counts}
     if(reset)current!.counts.colour=current!.counts.shadow=0
     return result
    },
    show(on:boolean){current!.group.visible=on},
    feeds(n:number){
     let i=0
     for(const [id,d] of live!.devices)if(d.p.model==='projector')live!.update(id,d.revision,i++<n)
    },
    contact(dose:number,mode='opening'){
     if(mode==='replay')return damage.applyBatch([receipt!])
     const {world:point,normal}=socket(),n=new Vector3(...normal),centre=new Vector3(...point)
     room!.group.updateWorldMatrix(true,true)
     const origin=centre.clone().addScaledVector(n,.3)
     const barriers=mode==='opening'?[]:[new Box3().setFromCenterAndSize(centre.addScaledVector(n,.15),new Vector3().setScalar(mode==='pane'?.004:.08))]
     const target=live!.ray(origin.toArray(),n.negate().toArray(),.301,barriers)
     if(target!==face())return {status:'blocked',target}
     const serial=damage.next('lab-test')
     receipt={target,producer:'lab-test',incident:'face',event:serial===1?'one':'two',serial,actor:'player',
      revision:damage.readPart(target)!.revision,cause:'tool',dose,bare:false,zone:'rightArm',time:damage.now,point,normal}
     return damage.applyBatch([receipt])
    },
    repair(clear:boolean){
     const target=face()
     const work=()=>({producer:'lab-test',serial:damage.next('lab-test'),target,actor:'player',incident:'replace',
      revision:damage.readPart(target)!.revision,job:'glass',receipt:'replace/'+damage.next('lab-test'),authorizedBy:owner})
     if(!damage.readPart(target)?.job){
      damage.beginRepair(work());damage.advanceRepair({...work(),phase:'working'})
     }
     return damage.finishRepair({...work(),amount:100,replacement:true,clear})
    }
   }
   ctx.onCleanup(registerCapture(owner,qa))
   Object.assign(window,{computerLabQA:qa})
   ctx.onCleanup(()=>{unblock?.();Reflect.deleteProperty(window,'computerLabQA')})
  }
  return {service}
 }
} satisfies Thing
