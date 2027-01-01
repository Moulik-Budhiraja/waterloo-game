import {versioned} from '../../asset-versions.ts'
import {itinerary} from '../../shift.ts'
import {Cursor} from './cursor.ts'
import {Reader} from './reader.ts'
import {Calls} from './transfers.ts'
import type {Slice} from './paged.ts'
import type {Traffic} from '../../traffic.ts'
import type {Interiors} from '../../interiors.ts'
import {buildRooms,roomsOf,sweep,elevation,floorData} from './rooms.ts'
export {support,doorId,liftId} from './rooms.ts'
import {distSq} from '../../geo.ts'
import type {Driver} from '../../traffic.ts'
import type {Physics} from '../../physics.ts'
import {trafficLight} from '../../streets.ts'
import type {WorldStreaming,AreaKey,Page} from '../world-streaming/index.ts'
import {type Window,type Windows,project,distance,point,mix,fits,type Edge,type Request,type Profile,type Pose,type Point,type Itinerary} from './search.ts'
export type {Request,Profile,Itinerary,Edge,Pose}
export type Gate=(actor:string,time:number,edge?:Edge)=>{walk:boolean,conflict:boolean,exit:boolean,denied?:boolean,full?:boolean,ready?:boolean,available?:boolean,access?:string}
type GateHooks={
 permitDriver?:(d:Driver,time:number)=>boolean
 forecast?:(elapsed:number)=>Window
 transition?:(event:string,h:Handle)=>void
}
type Phase='call'|'board'|'destination'|'exit'
export type Progress=Pose&{tick:number,generation:number,revision:number,time:number}
export type Handle={request:Request,generation:number,revision:number,status:string,result:Promise<Itinerary|undefined>,
 resident?:number,route?:Itinerary,index:number,pose:Pose,metres:number,tick:number,landingReady?:Edge,replacement?:Request,phase?:Phase,cancelAfterExit?:boolean,replan?:string,waiting?:string,occupied?:string,exit?:Point,abort:AbortController,detach?:()=>void}
type Event={event:string,trip:string,actor:string,generation:number,revision:number,tick:number,edge?:string,support:string,distance:number,reason?:string}
type Batch={revision:number,edges:Edge[]}
type Patch=Pick<Edge,'id'|'closed'|'limit'>
function valid(e:Edge){
 return !!e.id&&!!e.support&&[...e.a,...e.b,e.start,e.end,e.width,e.limit??1].every(Number.isFinite)&&e.width>0&&(e.kind==="turn"||distance(e.a,e.b)>0)&&(e.limit??1)>=0
}
function freeze<T>(obj:T):T{
 if(obj&&typeof obj==='object'){for(const v of Object.values(obj))freeze(v);Object.freeze(obj)}
 return obj
}
export class Navigation{
 private recent?:{key:string,route:Itinerary}
 cursor(owner:string,start:Pose,route:Itinerary){return new Cursor(owner,start,route.metres,route.seconds)}
 private bans=new Map<string,Set<string>>()
 prohibit(actor:string,id:string){
  const set=this.bans.get(actor)??new Set<string>()
  if(!id||!actor||set.has(id))throw Error('Duplicate prohibition')
  set.add(id);this.bans.set(actor,set)
  const h=this.actors.get(actor)
  if(h&&(!h.route||h.route.sections.slice(h.index).some(e=>e.id===id)))this.invalidate(h,'movement prohibited')
  return ()=>{set.delete(id);if(!set.size&&this.bans.get(actor)===set)this.bans.delete(actor)}
 }
 private reader:Reader
 private costs=new Map<AreaKey,Slice['costs']>()
 private ports=new Map<AreaKey,Slice['ports']>()
 private peak=0
 private evictions=0
 private lifetime=new AbortController()
 private traffic?:Traffic
 private drivers=new Map<Driver,Handle>()
 private pages=new Map<AreaKey,Edge[]>()
 private owners=new Map<string,Batch>()
 private changes=new Map<string,{revision:number,patch:Patch[]}>()
 private gates=new Map<string,{owner:string,read:Gate,hooks:GateHooks}>()
 private gateRevision=0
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
 private rooms?:Interiors
 constructor(world:WorldStreaming,phys:Physics,rooms?:Interiors,traffic?:Traffic){
  this.traffic=traffic;this.reader=new Reader(world)
  this.rooms=rooms
  this.world=world;this.phys=phys
  this.cleanup.push(world.register({id:'navigation',layer:'navigation',stage:(page:Page&{navigation?:Edge[],navigationPorts?:Slice["ports"],navigationCosts?:Slice["costs"]},signal)=>{
   const edges=page.navigation
   if(signal.aborted||!edges||!edges.every(valid)||new Set(edges.map(e=>e.id)).size!==edges.length)throw Error('Invalid navigation page '+page.key)
   const remove=()=>{if(this.pages.get(page.key)===edges){this.pages.delete(page.key);this.ports.delete(page.key);this.costs.delete(page.key)}}
   return {publish:()=>{this.pages.set(page.key,edges);this.ports.set(page.key,page.navigationPorts??{});this.costs.set(page.key,page.navigationCosts)},snapshot:()=>page.navigationPorts?{edges,ports:page.navigationPorts,costs:page.navigationCosts}:edges,rollback:remove,dispose:remove}
  }}))
  this.cleanup.push(world.on('ready',()=>{
   this.recent=undefined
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
  return ()=>{list.delete(fn);if(!list.size&&this.listeners.get(name)===list)this.listeners.delete(name)}
 }
 private emit(h:Handle,event:string,reason?:string,id=h.occupied??h.waiting){
  const {actor,trip}=h.request
  const e={actor,trip,event,reason,generation:h.generation,revision:h.revision,tick:h.tick,edge:h.route?.sections[h.index]?.id,support:h.pose.support,distance:h.metres}
  if(id)this.gates.get(id)?.hooks.transition?.(event,h)
  this.counts[event]=(this.counts[event]??0)+1
  for(const name of [event,'*'])for(const fn of this.listeners.get(name)??[])try{fn(e)}catch(error){console.error(error)}
 }
 private finish(h:Handle,status:string,reason?:string){
  if(this.actors.get(h.request.actor)!==h)return
  for(const [d,v] of this.drivers)if(v===h){
   this.traffic?.guidance.delete(d);this.drivers.delete(d)
   if(status==='arrived')d.velocity=0
   else d.turn=d.lane.tail
  }
  this.actors.delete(h.request.actor);h.detach?.();h.abort.abort()
  h.status=status;this.emit(h,status,reason)
 }
 private invalidate(h:Handle,reason:string){
  if(h.occupied){h.replan=reason;return}
  h.landingReady=undefined
  h.phase=undefined;h.replan=undefined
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
 invalidateForecasts(){this.gateRevision++}
 registerGate(owner:string,id:string,read:Gate,hooks:GateHooks={}){
  if(!owner||!id||this.gates.has(id))throw Error('Duplicate gate')
  const gate={owner,read,hooks};this.invalidateForecasts();this.gates.set(id,gate);this.affected(new Set([id]))
  return ()=>{if(this.gates.get(id)===gate){this.gates.delete(id);this.invalidateForecasts();this.affected(new Set([id]))}}
 }
 change(owner:string,revision:number,patch:Patch[]){
  const previous=this.changes.get(owner),ids=new Set(this.edges().map(e=>e.id))
  if(!owner||!Number.isSafeInteger(revision)||revision<=(previous?.revision??-1)||patch.some(p=>!ids.delete(p.id)||!Number.isFinite(p.limit??1)||(p.limit??1)<0||
   [...this.changes].some(([o,b])=>o!==owner&&b.patch.some(q=>q.id===p.id))))throw Error('Invalid change')
  const value={revision,patch:structuredClone(patch)}
  this.invalidateForecasts();this.changes.set(owner,value);this.affected(new Set([...patch,...previous?.patch??[]].map(e=>e.id)))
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
 height(e:Edge,p:Point){return elevation(e,p,this.phys)}
 clearSection(e:Edge,a:Point,b:Point,p:Profile,live=true){
  if(p.mode==='drive')return !live||this.pages.has(this.world.key(...mix(a,b,.5)))
  if(!e.room)return this.clear(a,b,p,live)
  if(!this.rooms)return false
  const rooms=roomsOf(this.rooms),room=rooms.get(e.room)
  if(!room)return false
  if(e.kind==='lift'){
   const dest=rooms.get(e.to!)
   return !!dest&&[room,dest].every((r,i)=>{
    const at=i?b:a
    return sweep(this.phys,r,{...e,kind:'floor',y0:r.y,y1:r.y},at,at,p,live)
   })
  }
  return sweep(this.phys,room,e,a,b,p,live)
 }
 project(p:Pose,profile:Profile){
  if(profile.mode==='drive'){
   const q=project(this.edges(),p,profile)
   return q?{...q,support:p.support}:{reason:'no directed lane'}
  }
  if(this.rooms&&p.support!=='ground'){
   const room=roomsOf(this.rooms).get(p.support)
   if(room){
    const at=point(p),e:Edge={id:p.support,kind:'floor',surface:'floor',support:p.support,room:p.support,a:at,b:at,y0:room.y,y1:room.y,row:-1,start:0,end:0,width:Number.MAX_VALUE}
    if(fits(e.width,profile)&&this.clearSection(e,at,at,profile,false))return {edge:e,at,t:0,support:p.support,distance:0}
   }
   return {reason:'no clear attachment'}
  }
  const q=project(this.edges(),p,profile)
  return q&&this.clear(point(p),q.at,profile,false)?{...q,support:p.support}:{reason:'no clear attachment'}
 }
 async quote(request:Request,signal=new AbortController().signal):Promise<Itinerary|undefined>{
  if(this.stopped||signal.aborted)throw new DOMException('Cancelled','AbortError')
  if(!this.ready)throw Error('Navigation pending')
  signal=AbortSignal.any([signal,this.lifetime.signal])
  const drive=request.profile.mode==='drive'
  const remote=[request.start,...request.via??[],...request.alternatives??[request.goal]].some(p=>!this.pages.has(this.world.key(p.x,p.z)))
  // Only rule out a local standing point when no path is in reach.
  // If the nearest attachment is obstructed, the search can try another.
  if(request.standing&&!remote&&request.goal.support==='ground'&&!project(this.edges(),request.goal,request.profile))return
  const filter=(e:Edge)=>!this.bans.get(request.actor)?.has(e.id)&&drive===(e.kind==='turn'||e.kind==='drive')&&(!e.gate||!this.gates.get(e.gate)?.read(request.actor,request.departure,e).denied)&&!this.gates.get(e.id)?.read(request.actor,request.departure,e).denied
  const cacheKey=!remote&&!drive&&!this.gates.size&&!this.owners.size&&!this.bans.size&&!this.changes.size&&request.start.support==='ground'&&request.goal.support==='ground'&&!request.via&&!request.alternatives?JSON.stringify(request):''
  if(cacheKey&&this.recent?.key===cacheKey&&this.recent.route.sections.every(e=>this.clearSection(e,e.a,e.b,request.profile,false)))return this.recent.route
  const worker=new Worker(versioned('/assets/things/navigation/search.js'))
  this.jobs++
  try{
   let edges=remote?[]:this.edges().filter(filter)
   if(this.rooms&&!drive&&!remote){
    const rooms=roomsOf(this.rooms)
    const extra=buildRooms(rooms,this.phys,request,edges)
    for(const edge of [...extra]){
     if(edge.kind==='door'&&edge.gate&&this.gates.has(edge.gate)){
      edge.oneWay=true
      extra.push({...edge,id:edge.id+':reverse',a:edge.b,b:edge.a,support:edge.to??edge.support,to:edge.support,y0:edge.y1,y1:edge.y0})
     }
    }
    for(const e of extra){
     const grant=e.gate&&this.gates.get(e.gate)?.read(request.actor,request.departure,e)
     if(grant){
      e.closed=grant.available===false||grant.denied
      e.access=grant.access
     }
    }
    edges.push(...extra)
   }
   const avoid=request.profile.avoid
   if(avoid&&!remote&&!edges.some(e=>e.id!==avoid.edge&&e.support===request.start.support))return
   const revision=this.gateRevision
   const gates=[...this.gates.keys()],windows:Windows={}
   for(const [id,{hooks}] of this.gates)if(hooks.forecast)windows[id]=hooks.forecast(this.elapsed)
   let floor:ReturnType<typeof floorData>|undefined
   while(true){
    if(signal.aborted||this.stopped)throw new DOMException('Cancelled','AbortError')
    const route=await new Promise<Itinerary|undefined>((resolve,reject)=>{
     const cancel=()=>reject(new DOMException('Cancelled','AbortError'))
     const done=()=>signal.removeEventListener('abort',cancel)
     signal.addEventListener('abort',cancel,{once:true})
     worker.onerror=e=>{done();reject(Error(e.message))}
     worker.onmessage=async({data})=>{
      if(data.read){
       try{
        const k=data.read as AreaKey
        const page=this.pages.has(k)?{edges:this.pages.get(k)!,ports:this.ports.get(k)!,costs:this.costs.get(k)}:await this.reader.read(k,signal)
        signal.throwIfAborted()
        const patches=new Map([...this.changes.values()].flatMap(x=>x.patch.map(p=>[p.id,p] as const)))
        worker.postMessage({page:{ports:page.ports,costs:page.costs,edges:page.edges.filter(filter).map(e=>({...e,...patches.get(e.id)}))}})
       }catch(e){done();reject(e)}
       return
      }
      this.peak=Math.max(this.peak,data.peak);this.evictions+=data.evictions
      done();if(data.error)reject(Error(data.error));else {edges.push(...data.bends);resolve(data.route)}}
     worker.postMessage({edges,request,gates,floor,remote,windows})
    })
    if(signal.aborted||this.stopped)return
    if(revision!==this.gateRevision)return this.quote(request,signal)
    if(!route)return
    // A sidewalk can start just centimetres past a crossing. A guest
    // who stays at the destination must clear the actual approach,
    // including after a detour or a network change.
    const at=request.standing&&!route.more&&route.sections.at(-1)?.b
    if(at&&route.sections.some(e=>e.gate&&e.kind!=='door'&&e.kind!=='lift'&&
     distSq(...at,e.a,e.b)<=(request.profile.radius??.3)**2))return
    if(remote)return freeze(route)
    const bad=route.sections.find(e=>!this.clearSection(e,e.a,e.b,request.profile,false))
    if(!bad){
     if(!route.sections.length&&'reason' in this.project(route.goal,request.profile))return
     if(cacheKey&&route.sections.length===1&&!route.sections[0].gate)this.recent={key:cacheKey,route}
     return freeze(route)
    }
    if(!edges.some(e=>e.id===bad.id))return
    edges=edges.filter(e=>e.id!==bad.id)
    const room=this.rooms&&bad.room&&roomsOf(this.rooms).get(bad.room)
    floor=room&&bad.kind==='floor'&&!bad.id.includes(':bend:')?floorData(room,this.phys,bad,request.profile):undefined
   }
  }finally{worker.terminate();this.jobs--}
 }
 plan(request:Request,signal?:AbortSignal){
  const old=this.actors.get(request.actor)
  if(old?.occupied&&old.phase){
   old.replacement=structuredClone(request)
   return old
  }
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
 cancel(h:Handle){
  if(!this.stopped&&h.occupied&&h.phase){h.replacement=undefined;h.cancelAfterExit=true;return}
  this.finish(h,'cancelled')
 }
 async landing(h:Handle){
  const e=h.route?.sections[h.index],rooms=this.rooms&&roomsOf(this.rooms),dest=rooms?.get(e?.to??'')
  if(!dest||e?.kind!=='lift')return false
  await dest.ready
  if(h.abort.signal.aborted||h.route?.sections[h.index]!==e||!this.clearSection(e,e.a,e.b,h.request.profile))return false
  h.landingReady=e
  return true
 }
 acknowledge(h:Handle,phase:Phase,q:Pick<Progress,'tick'|'time'|'generation'|'revision'>){
  const e=h.route?.sections[h.index]
  if(!e?.gate||e.kind!=='lift'||h.abort.signal.aborted||q.generation!==h.generation||q.revision!==h.revision||q.tick<=h.tick)return false
  if(phase!==({waiting:'call',call:'board',board:'destination',destination:'exit'} as Record<string,Phase>)[h.phase??'waiting'])return false
  if(!h.occupied&&this.next(h,h.pose,q.time).action!=='transfer')return false
  if(phase==='board'&&h.landingReady!==e)return false
  if(phase==='exit'&&!this.clearSection(e,e.a,e.b,h.request.profile))return false
  h.tick=q.tick;h.phase=phase
  if(phase==='board'){
   h.occupied=e.gate;this.occupied.set(e.gate,h);h.waiting=undefined;this.emit(h,'entered')
  }
  if(phase==='exit'){
   h.pose={x:e.b[0],z:e.b[1],support:e.to!,y:e.y1}
   this.release(h);h.phase=undefined;h.landingReady=undefined;h.index++
   if(h.replacement){
    h.request=h.replacement;h.replacement=undefined;h.cancelAfterExit=false
    this.invalidate(h,'new destination')
   }else if(h.cancelAfterExit)this.finish(h,'cancelled')
   else if(h.replan)this.invalidate(h,h.replan)
   else if(!h.route?.sections[h.index])this.finish(h,'arrived')
  }
  return true
 }
 obstructed(h:Handle){if(h.status==='ready')this.invalidate(h,'blocked movement')}
 async detour(h:Handle,edge:Edge,at:Point){
  if(h.occupied||edge.gate&&!this.available(edge.gate)||h.status!=='ready'||h.phase)return
  const {pose,route,abort}=h
  const profile={...h.request.profile,avoid:{edge:edge.id,at}}
  // Keep the accepted route live while looking for another way. An empty
  // search, cancellation or a car driving away must not strand the walker.
  const departure=this.elapsed
  const alternative=await this.quote({...h.request,start:pose,departure,profile},abort.signal).catch(()=>undefined)
  if(!alternative?.sections.length||abort.signal.aborted||h.pose!==pose||h.route!==route||h.occupied)return
  if(!alternative.sections.every(s=>this.clearSection(s,s.a,s.b,profile)))return
  h.request.start=pose;h.request.departure=departure
  h.route=alternative;h.result=Promise.resolve(alternative);h.index=0;h.revision++;h.waiting=undefined
  this.emit(h,'ready','traffic detour')
 }
 // A cancelled guide no longer advances, but the crowd may still have
 // its resident on the crossing. Only the body owner can confirm clearance.
 reconcileWalks(locate:(id:number)=>Pick<Pose,'x'|'z'>|undefined){
  for(const [gate,h] of this.occupied){
   if(h.resident===undefined||!h.abort.signal.aborted||h.phase||h.request.profile.mode!=='walk')continue
   const body=locate(h.resident),radius=h.request.profile.radius??.3
   if(body&&h.route?.sections.some(e=>{
    if(e.gate!==gate)return false
    // An encounter can move sideways within the crossing, off its centre line.
    const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],length=Math.hypot(dx,dz)
    const x=body.x-e.a[0],z=body.z-e.a[1]
    if(!length)return Math.hypot(x,z)<=radius
    const along=(x*dx+z*dz)/length,side=Math.abs(x*dz-z*dx)/length
    return along>=-radius&&along<=length+radius&&side<=e.width/2+radius
   }))continue
   this.release(h)
  }
 }
 // Cars keep the earlier of their own stop line and the occupied sweep.
 holdingLimit(d:Driver){
  let limit=Infinity
  for(const [gate,h] of this.occupied){
   if(h.request.profile.mode==="drive")continue
   for(const e of h.route!.sections){
    if(e.kind==="lift"||e.kind==="door"||e.gate!==gate||distSq(d.x,d.z,e.a,e.b)>45*45)continue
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
  // A replacement guide continues the same physical crossing. Keep the
  // original ticket (and its traffic hold) until the body clears it.
  const continuing=e.gate&&e.kind!=='lift'&&h.resident!==undefined&&this.occupied.get(e.gate)?.resident===h.resident
  if(e.gate&&h.occupied!==e.gate&&!continuing){
   if(!h.waiting){h.waiting=e.gate;this.emit(h,'waiting')}
   const grant=this.gates.get(e.gate)?.read(h.request.actor,time,e)
   if(grant?.denied||grant?.available===false||grant?.access&&!p.grants?.includes(grant.access)){this.invalidate(h,"denied");return {action:"replan"}}
   if(e.kind==="lift"&&h.phase&&(grant?.full||grant?.ready===false))return {action:"wait"}
   const green=!e.signal||trafficLight(time,...e.signal)==='green'
   if(!this.available(e.gate)||!(grant?grant.walk&&!grant.conflict&&grant.exit:green))return {action:'wait'}
   const crossing=h.route!.sections.slice(h.index).filter(s=>s.gate===e.gate)
   const blocked=crossing.find(s=>!this.clearSection(s,s.a,s.b,p))
   if(blocked){
    // Report the obstructed section without granting entry, even when
    // the vehicle is beyond the first segment of the crossing.
    if(p.mode==='walk'&&!blocked.room&&crossing.every(s=>this.clearSection(s,s.a,s.b,p,false)))
     return {action:'wait',traffic:blocked}
    return {action:'wait'}
   }
  }
  if(e.kind==='lift')return {action:'transfer',lift:e}
  return {action:'follow',target:e.b,edge:e}
 }
 advance(h:Handle,q:Progress){
  if(q.generation!==h.generation||q.revision!==h.revision||q.tick<=h.tick)return false
  if(h.abort.signal.aborted){
   if(h.occupied&&h.request.profile.mode==='drive'){
    const gate=h.route?.sections.find(e=>e.gate===h.occupied)
    const section=h.route?.sections.find(e=>e.support===q.support&&e.kind==='drive'&&distSq(q.x,q.z,e.a,e.b)<1e-8)
    if(gate&&section){
     const s=section.start+distance(section.a,point(q))
     const past=section.support===gate.support?s-(gate.line??gate.end):s
     if(past>(h.request.profile.length??4.736)/2)this.release(h)
    }
   }else if(h.occupied&&q.support===h.pose.support&&h.route?.sections.filter(e=>e.gate===h.occupied).every(e=>distSq(q.x,q.z,e.a,e.b)>(h.request.profile.radius??.3)**2))this.release(h)
   return false
  }
  const {edge:e}=this.next(h,h.pose,q.time)
  if(!e||q.support!==e.support)return false
  const a=point(h.pose),b=point(q),d=distance(a,b)
  if(!Number.isFinite(d)||!d||Math.abs(d+distance(b,e.b)-distance(a,e.b))>1e-6||!this.clearSection(e,a,b,h.request.profile))return false
  h.tick=q.tick;h.pose={x:q.x,z:q.z,y:this.height(e,b),support:distance(b,e.b)<1e-8?e.to??e.support:e.support};h.metres+=d
  if(e.gate&&!h.occupied&&this.available(e.gate)){
   h.occupied=e.gate;h.waiting=undefined;this.occupied.set(e.gate,h);this.emit(h,'entered')
  }
  if(h.exit&&h.route!.sections.filter(s=>s.gate===h.occupied).every(s=>distSq(...b,s.a,s.b)>(h.request.profile.radius??.3)**2))this.release(h)
  if(distance(b,e.b)<1e-8){
   h.index++
   const next=h.route!.sections[h.index]
   if(e.gate&&h.occupied===e.gate&&next?.gate!==e.gate){
    if(e.kind==='door'&&e.metres>(h.request.profile.radius??.3))this.release(h)
    else h.exit=e.b
   }
   if(!next&&h.route?.more)this.continueRoute(h,q.time)
   else if(!next)this.finish(h,'arrived')
   else if(h.replan&&!h.occupied)this.invalidate(h,h.replan)
  }
  return true
 }
 private continueRoute(h:Handle,time:number){
  h.request.start=h.pose;h.request.departure=time
  h.index=0;h.route=undefined;h.revision++;h.waiting=undefined
  this.start(h)
 }
 shift(vehicle:string,owner:string){
  const route=itinerary(this.phys.plan.data.drives!)
  const stops=route.map(c=>{const {x,z}=c.getPoint(1);return {x,z,support:'bus'}})
  return Object.assign(this.calls(stops,vehicle,owner),{origin:route[0].getPoint(0),tangent:route[0].getTangent(0),profile:{mode:'drive',role:'coach'},stopsCount:stops.length})
 }
 calls(stops:Pose[],vehicle:string,owner:string){return new Calls(stops,vehicle,owner)}
 drive(d:Driver,h:Handle){
  const traffic=this.traffic
  if(!traffic||!h.route||h.status!=='ready'||h.request.profile.mode!=='drive'||this.drivers.has(d)||
     h.pose.support!=='lane:'+d.lane.index||distance([d.x,d.z],point(h.pose))>.001)throw Error('Driver does not match route')
  this.drivers.set(d,h)
  const turn=()=>{
   const e=h.route?.sections.slice(h.index).find(s=>s.kind==='turn')
   return e?{at:e.start,to:Number(e.to!.split(':')[1]),enter:e.end}:undefined
  }
  d.turn=turn()
  const before=(time:number)=>{
   if(!h.route||h.status!=='ready')return 0
   d.turn=turn()
   d.desired=Math.min(d.desired,h.request.profile.pace??Infinity)
   let limit=Infinity
   for(let i=h.index;i<h.route.sections.length;i++){
    const e=h.route.sections[i]
    if(e.support!=='lane:'+d.lane.index)break
    if(!this.pages.has(this.world.key(...mix(e.a,e.b,.5))))return Math.max(0,e.start-d.s)
    if(e.gate&&h.occupied!==e.gate){
     const gate=this.gates.get(e.gate),grant=gate?.read(h.request.actor,time,e)
     if(grant?.denied){this.invalidate(h,'denied');return 0}
     const allowed=gate?.hooks.permitDriver?.(d,time)??grant?.walk
     const blocked=grant&&(!allowed||!grant.exit||grant.conflict)||!this.available(e.gate)
     if(blocked||d.limit<=.001){
      if(!h.waiting&&e.start-d.s<=.001){h.waiting=e.gate;this.emit(h,'waiting')}
      if(blocked)limit=Math.min(limit,Math.max(0,e.start-d.s))
     }
    }
    if(e.kind==='turn')break
    if(i===h.route.sections.length-1)limit=Math.min(limit,Math.max(0,e.end-d.s))
   }
   return limit
  }
  const after=(time:number)=>{
   if(!h.route||h.status!=='ready')return
   const support='lane:'+d.lane.index
   h.tick++;h.pose={x:d.x,z:d.z,support}
   while(h.index<h.route.sections.length){
    const e=h.route.sections[h.index],changed=support!==e.support
    if(e.gate&&!h.occupied&&(changed||d.s>e.start+1e-8)){
     h.waiting=undefined;this.occupied.set(e.gate,h);h.occupied=e.gate;this.emit(h,'entered')
    }
    if(h.occupied){
     const gate=h.route.sections.find(q=>q.gate===h.occupied)!
     if(support!==gate.support?d.s>d.half:d.s>(gate.line??gate.end)+d.half)this.release(h)
    }
    if(e.kind==='turn'){
     if(support!==e.to||!changed&&d.s>=e.start)break
     this.emit(h,'turn')
    }else if(!changed&&d.s<e.end-1e-8)break
    h.metres+=e.metres;h.index++
   }
   if(!h.route.sections[h.index]&&h.route.more)this.continueRoute(h,time)
   else if(!h.route.sections[h.index]&&support===h.route.goal.support&&distance([d.x,d.z],point(h.route.goal))<=.001)this.finish(h,'arrived')
   else if(h.replan&&!h.occupied){this.elapsed=time;this.invalidate(h,h.replan)}
  }
  traffic.guidance.set(d,{before,after})
  return ()=>{if(this.drivers.get(d)===h)this.cancel(h)}
 }

 private release(h:Handle){
  const id=h.occupied!
  this.occupied.delete(id);h.occupied=undefined;h.exit=undefined;this.emit(h,'cleared',undefined,id)
 }
 stats(){
  const edges=[...this.pages.values()].flat()
  return {areas:this.pages.size,sources:new Set(edges.map(e=>e.row)).size,splits:edges.length,owners:this.owners.size,
   pending:this.jobs,reads:this.reader.count,peakBytes:this.peak,evictions:this.evictions,handles:this.actors.size,reservations:this.occupied.size,events:{...this.counts},subscriptions:this.listeners.size}
 }
 stop(){
  this.recent=undefined;this.stopped=true;this.lifetime.abort();this.reader.stop()
  for(const d of this.drivers.keys())this.traffic?.guidance.delete(d)
  this.drivers.clear();this.bans.clear()
  for(const h of this.actors.values())this.cancel(h)
  this.reconcileWalks(()=>undefined)
  for(const remove of this.cleanup.splice(0).reverse())remove()
  this.occupied.clear();this.listeners.clear();this.owners.clear();this.changes.clear();this.gates.clear();this.pages.clear();this.ports.clear();this.costs.clear()
 }
}
