import {distSq} from '../../geo.ts'
import type {Driver} from '../../traffic.ts'
import type {Physics} from '../../physics.ts'
import {trafficLight} from '../../streets.ts'
import type {WorldStreaming,AreaKey,Page} from '../world-streaming/index.ts'
import {project,distance,point,mix,fits,type Edge,type Request,type Profile,type Pose,type Point,type Itinerary} from './search.ts'
export type {Request,Profile,Itinerary,Edge,Pose}
export type Gate=(actor:string,time:number)=>{walk:boolean,conflict:boolean,exit:boolean}
export type Progress=Pose&{tick:number,generation:number,revision:number,time:number}
export type Handle={request:Request,generation:number,revision:number,status:string,result:Promise<Itinerary|undefined>,
 route?:Itinerary,index:number,pose:Pose,metres:number,tick:number,waiting?:string,occupied?:string,exit?:Point,abort:AbortController,detach?:()=>void}
type Event={event:string,trip:string,actor:string,generation:number,revision:number,tick:number,edge?:string,support:string,distance:number,reason?:string}
type Batch={revision:number,edges:Edge[]}
type Patch=Pick<Edge,'id'|'closed'|'limit'>
function valid(e:Edge){
 return !!e.id&&!!e.support&&[...e.a,...e.b,e.start,e.end,e.width,e.limit??1].every(Number.isFinite)&&e.width>0&&distance(e.a,e.b)>0&&(e.limit??1)>=0
}
function freeze<T>(obj:T):T{
 if(obj&&typeof obj==='object'){for(const v of Object.values(obj))freeze(v);Object.freeze(obj)}
 return obj
}
export class Navigation{
 private pages=new Map<AreaKey,Edge[]>()
 private owners=new Map<string,Batch>()
 private changes=new Map<string,{revision:number,patch:Patch[]}>()
 private gates=new Map<string,{owner:string,read:Gate}>()
 private actors=new Map<string,Handle>()
 private occupied=new Map<string,Handle>()
 private listeners=new Map<string,Set<(e:Event)=>void>>()
 private counts:Record<string,number>={}
 private serial=0
 private jobs=0
 private cleanup:(()=>void)[]=[]
 private stopped=false
 elapsed=0
 tick=0
 private world:WorldStreaming
 private phys:Physics
 constructor(world:WorldStreaming,phys:Physics){
  this.world=world;this.phys=phys
  this.cleanup.push(world.register({id:'navigation',layer:'navigation',stage:(page:Page&{navigation?:Edge[]},signal)=>{
   const edges=page.navigation
   if(signal.aborted||!edges||!edges.every(valid)||new Set(edges.map(e=>e.id)).size!==edges.length)throw Error('Invalid navigation page '+page.key)
   const remove=()=>{if(this.pages.get(page.key)===edges)this.pages.delete(page.key)}
   return {publish:()=>{this.pages.set(page.key,edges)},snapshot:()=>edges,rollback:remove,dispose:remove}
  }}))
  this.cleanup.push(world.on('ready',()=>{
   for(const h of this.actors.values())if(h.route?.sections.slice(h.index).some(e=>!this.pages.has(world.key(...mix(e.a,e.b,.5)))&&e.id.startsWith('streets:')))this.invalidate(h,'area removed')
  }))
 }
 get ready(){return !this.stopped&&!!this.world.current()?.keys.every(k=>this.pages.has(k))}
 private edges(){
  const patches=new Map([...this.changes.values()].flatMap(x=>x.patch.map(p=>[p.id,p] as const)))
  const edges=[...this.pages.values(),...[...this.owners.values()].map(v=>v.edges)].flat()
  return patches.size?edges.map(e=>patches.has(e.id)?{...e,...patches.get(e.id)}:e):edges
 }
 on(name:string,fn:(e:Event)=>void){
  const list=this.listeners.get(name)??new Set()
  list.add(fn);this.listeners.set(name,list)
  return ()=>{list.delete(fn)}
 }
 private emit(h:Handle,event:string,reason?:string){
  const {actor,trip}=h.request
  const e={actor,trip,event,reason,generation:h.generation,revision:h.revision,tick:h.tick,edge:h.route?.sections[h.index]?.id,support:h.pose.support,distance:h.metres}
  this.counts[event]=(this.counts[event]??0)+1
  for(const name of [event,'*'])for(const fn of this.listeners.get(name)??[])try{fn(e)}catch(error){console.error(error)}
 }
 private finish(h:Handle,status:string,reason?:string){
  if(this.actors.get(h.request.actor)!==h)return
  this.actors.delete(h.request.actor);h.detach?.();h.abort.abort()
  h.status=status;this.emit(h,status,reason)
 }
 private invalidate(h:Handle,reason:string){
  if(h.occupied)return
  h.status='invalidated';this.emit(h,h.status,reason)
  h.request.start=h.pose;h.request.departure=this.elapsed
  h.abort.abort();h.abort=new AbortController();h.revision++;h.index=h.metres=0;h.route=undefined;h.waiting=undefined
  this.start(h)
 }
 private affected(ids:Set<string>){
  for(const h of this.actors.values())if(!h.route||h.route.sections.slice(h.index).some(e=>ids.has(e.id)||ids.has(e.gate??'')))this.invalidate(h,'network changed')
 }
 registerNetwork(owner:string,batch:Batch){
  const ids=new Set(this.edges().map(e=>e.id))
  if(!owner||this.owners.has(owner)||!Number.isSafeInteger(batch.revision)||batch.revision<0||batch.edges.some(e=>!valid(e)||ids.has(e.id)||!ids.add(e.id)))throw Error('Invalid network')
  const value=structuredClone(batch)
  this.owners.set(owner,value)
  return ()=>{if(this.owners.get(owner)===value){this.owners.delete(owner);this.affected(new Set(value.edges.map(e=>e.id)))}}
 }
 registerGate(owner:string,id:string,read:Gate){
  if(!owner||!id||this.gates.has(id))throw Error('Duplicate gate')
  const gate={owner,read};this.gates.set(id,gate);this.affected(new Set([id]))
  return ()=>{if(this.gates.get(id)===gate){this.gates.delete(id);this.affected(new Set([id]))}}
 }
 change(owner:string,revision:number,patch:Patch[]){
  const previous=this.changes.get(owner),ids=new Set(this.edges().map(e=>e.id))
  if(!owner||!Number.isSafeInteger(revision)||revision<=(previous?.revision??-1)||patch.some(p=>!ids.delete(p.id)||!Number.isFinite(p.limit??1)||(p.limit??1)<0||
   [...this.changes].some(([o,b])=>o!==owner&&b.patch.some(q=>q.id===p.id))))throw Error('Invalid change')
  const value={revision,patch:structuredClone(patch)}
  this.changes.set(owner,value);this.affected(new Set([...patch,...previous?.patch??[]].map(e=>e.id)))
  return ()=>{if(this.changes.get(owner)===value)this.change(owner,revision+1,[])}
 }
 clear(a:Point,b:Point,p:Profile,live=true){
  const n=Math.max(1,Math.ceil(distance(a,b)/.05)),r=p.radius??.3,h=p.height??1.74
  if(!fits(Number.MAX_VALUE,p)||!Number.isFinite(n))return false
  let lastY:number|undefined
  for(let i=0;i<=n;i++){
   const [x,z]=mix(a,b,i/n)
   if(!this.pages.has(this.world.key(x,z)))return false
   const y=this.phys.plan.floor(x,z)
   if(!Number.isFinite(y)||lastY!==undefined&&Math.abs(y-lastY)>.32||this.phys.wet(x,z)||this.phys.blocked(x,y+.08,z,r+1e-9,h,false,!live)||this.phys.roof(x,z,y)<y+h)return false
   lastY=y
  }
  return true
 }
 project(p:Pose,profile:Profile){
  const q=project(this.edges(),p,profile)
  return q&&this.clear(point(p),q.at,profile,false)?{...q,support:p.support}:{reason:'no clear attachment'}
 }
 async quote(request:Request,signal=new AbortController().signal){
  if(this.stopped||signal.aborted)throw new DOMException('Cancelled','AbortError')
  if(!this.ready)throw Error('Navigation pending')
  const worker=new Worker('/assets/things/navigation/search.js')
  this.jobs++
  try{
   let edges=this.edges()
   const gates=[...this.gates.keys()]
   while(true){
    if(signal.aborted||this.stopped)throw new DOMException('Cancelled','AbortError')
    const route=await new Promise<Itinerary|undefined>((resolve,reject)=>{
     const cancel=()=>reject(new DOMException('Cancelled','AbortError'))
     const done=()=>signal.removeEventListener('abort',cancel)
     signal.addEventListener('abort',cancel,{once:true})
     worker.onerror=e=>{done();reject(Error(e.message))}
     worker.onmessage=({data})=>{done();if(data.error)reject(Error(data.error));else resolve(data.route)}
     worker.postMessage({edges,request,gates})
    })
    if(!route||signal.aborted||this.stopped)return
    const bad=route.sections.find(e=>!this.clear(e.a,e.b,request.profile,false))
    if(!bad)return this.clear(point(route.goal),point(route.goal),request.profile,false)?freeze(route):undefined
    edges=edges.filter(e=>e.id!==bad.id)
   }
  }finally{worker.terminate();this.jobs--}
 }
 plan(request:Request,signal?:AbortSignal){
  const old=this.actors.get(request.actor)
  if(old)this.cancel(old)
  const h:Handle={request:structuredClone(request),generation:++this.serial,revision:1,status:'requested',result:Promise.resolve(undefined),index:0,pose:{...request.start},metres:0,tick:-1,abort:new AbortController()}
  this.actors.set(request.actor,h);this.emit(h,'requested')
  const cancel=()=>this.cancel(h)
  signal?.addEventListener('abort',cancel,{once:true});h.detach=()=>signal?.removeEventListener('abort',cancel)
  if(signal?.aborted)cancel();else this.start(h)
  return h
 }
 private start(h:Handle){
  const {signal}=h.abort
  h.status='pending';this.emit(h,'pending')
  h.result=this.quote(h.request,signal).then(route=>{
   if(signal.aborted)return
   if(!route){this.finish(h,'unreachable','no clear route');return}
   h.route=route;h.status='ready';this.emit(h,'ready')
   if(!route.sections.length)this.finish(h,'arrived')
   return route
  }).catch(error=>{if(!signal.aborted)this.finish(h,'failed',String(error));return undefined})
 }
 cancel(h:Handle){this.finish(h,'cancelled')}
 obstructed(h:Handle){if(h.status==='ready')this.invalidate(h,'blocked movement')}
 // Cars keep the earlier of their own stop line and the occupied sweep.
 holdingLimit(d:Driver){
  let limit=Infinity
  for(const [gate,h] of this.occupied){
   for(const e of h.route!.sections){
    if(e.gate!==gate||distSq(d.x,d.z,e.a,e.b)>45*45)continue
    for(let s=0;s<Math.min(40,limit+d.half+1);s+=.5){
     const [x,z]=d.lane.at(d.s+s)
     if(distSq(x,z,e.a,e.b)<(1.1+e.width/2)**2){
      limit=Math.min(limit,Math.max(0,s-d.half-.59));break
     }
    }
   }
  }
  return limit
 }
 available(id:string){return !this.occupied.has(id)}
 next(h:Handle,pose:Pose,time=this.elapsed){
  const e=h.route?.sections[h.index]
  if(h.abort.signal.aborted||!e)return {action:h.status}
  const p=h.request.profile
  if(pose.support!==e.support||distance(point(pose),point(h.pose))>.001){
   this.invalidate(h,'deviation');return {action:'replan'}
  }
  if(e.gate&&h.occupied!==e.gate){
   if(!h.waiting){h.waiting=e.gate;this.emit(h,'waiting')}
   const grant=this.gates.get(e.gate)?.read(h.request.actor,time)
   const green=!e.signal||trafficLight(time,...e.signal)==='green'
   if(!this.available(e.gate)||!(grant?grant.walk&&!grant.conflict&&grant.exit:green)||
    !h.route!.sections.slice(h.index).filter(s=>s.gate===e.gate).every(s=>this.clear(s.a,s.b,p)))return {action:'wait'}
  }
  return {action:'follow',target:e.b,edge:e}
 }
 advance(h:Handle,q:Progress){
  if(q.generation!==h.generation||q.revision!==h.revision||q.tick<=h.tick)return false
  if(h.abort.signal.aborted){
   if(h.occupied&&q.support===h.pose.support&&h.route?.sections.filter(e=>e.gate===h.occupied).every(e=>distSq(q.x,q.z,e.a,e.b)>(h.request.profile.radius??.3)**2))this.release(h)
   return false
  }
  const {edge:e}=this.next(h,h.pose,q.time)
  if(!e||q.support!==e.support)return false
  const a=point(h.pose),b=point(q),d=distance(a,b)
  if(!Number.isFinite(d)||!d||Math.abs(d+distance(b,e.b)-distance(a,e.b))>1e-6||!this.clear(a,b,h.request.profile))return false
  h.tick=q.tick;h.pose={x:q.x,z:q.z,support:q.support};h.metres+=d
  if(e.gate&&!h.occupied){
   h.occupied=e.gate;h.waiting=undefined;this.occupied.set(e.gate,h);this.emit(h,'entered')
  }
  if(h.exit&&h.route!.sections.filter(s=>s.gate===h.occupied).every(s=>distSq(...b,s.a,s.b)>(h.request.profile.radius??.3)**2))this.release(h)
  if(distance(b,e.b)<1e-8){
   h.index++
   const next=h.route!.sections[h.index]
   if(e.gate&&next?.gate!==e.gate)h.exit=e.b
   if(!next)this.finish(h,'arrived')
  }
  return true
 }
 private release(h:Handle){
  this.occupied.delete(h.occupied!);h.occupied=undefined;h.exit=undefined;this.emit(h,'cleared')
 }
 stats(){
  const edges=[...this.pages.values()].flat()
  return {areas:this.pages.size,sources:new Set(edges.map(e=>e.row)).size,splits:edges.length,owners:this.owners.size,
   pending:this.jobs,handles:this.actors.size,reservations:this.occupied.size,events:{...this.counts},subscriptions:this.listeners.size}
 }
 stop(){
  this.stopped=true
  for(const h of this.actors.values())this.cancel(h)
  for(const remove of this.cleanup.splice(0).reverse())remove()
  this.occupied.clear();this.listeners.clear();this.owners.clear();this.changes.clear();this.gates.clear();this.pages.clear()
 }
}
