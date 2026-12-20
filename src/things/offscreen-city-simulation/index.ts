import type {GameClock,Participant} from '../game-clock/index.ts'
import {max} from '../game-clock/calendar.ts'
import type {Handle,Navigation,Pose,Itinerary,Request} from '../navigation/index.ts'
import {key,type AreaKey,type WorldStreaming} from '../world-streaming/index.ts'
import {validate} from '../feature-modules/storage.ts'
import {certify,offsetAt,sample,sweep,validPose,type Target,type Route} from './route.ts'
import {accepts,reserved,type Saved,type SavedOwner} from './save.ts'
import type {Frame} from '../feature-modules/index.ts'
import {queue,schedule,type Queue} from './queue.ts'
import {acknowledge,append,capable,denied,effect,input,journal,operationKey,sweepBlade,throughTime,type Journal} from './work.ts'
import type {Span} from './types.ts'
import {Handoffs} from './live.ts'
import {members,type Group,type Report,validateManifest,validateOrder,type Adapter,type Notice,type Operator,type Order,type Unit,type UnitSnapshot,type Transition,type WorkReceipt} from './types.ts'
export {guideVehicle} from './traffic.ts'
export type * from './types.ts'

export const id='offscreen-city-simulation'
type Registration={manifest:Operator,adapter:Adapter,sequence:number,journal:Journal}
type Anchor={
 id:string,owner:string,revision:number,status:UnitSnapshot['status'],order?:string,call:number,target:number,
 pose:Pose,base:number,stamp:number,offset:number,stop:number,departed:boolean,
 elapsed?:number,spans?:Span[],load?:string[],passengers?:string[],
 live?:boolean,report?:Report,occupied?:string[],clearance?:[string,number][],blocked?:boolean,
 gate?:string,reason?:string,edge?:string,lane?:number,row?:number,yaw?:number,cancelling?:boolean,cancelSent?:boolean,replan?:string
}
type Trip={request:Order,targets:Target[]}
type Link={handle:Handle,route?:Route,cursor?:ReturnType<Navigation['cursor']>,revision:number,decision:number}
type Draft={
 queue:Queue,cancels:Queue,locks:Map<string,string>,waiters:Map<string,Set<string>>,
 skip?:boolean,changes:Map<string,Anchor>,events:Notice[],boundaries:number
}
type Options={
 recorded?:boolean,pointProbe?:boolean,checkpoint?:()=>void,signal?:AbortSignal,saved?:Saved,local?:Frame['local'],
 deliver?:(answer:Itinerary|undefined)=>Promise<Itinerary|undefined>
}
function targets(o:Order){
 const list:Target[]=[]
 o.calls.forEach((c,call)=>{
  for(const pose of c.via??[])list.push({pose})
  list.push({pose:c.pose,call})
 })
 if(o.returnTo)list.push({pose:o.returnTo})
 return list
}

export class CitySimulation{
 private clock:GameClock
 private nav:Navigation
 private epoch:number
 private options:Options
 private stopped=false
 private parked=new Map<string,SavedOwner>()
 private tick=0
 private local?:Frame['local']
 storage='empty'
 private owners=new Map<string,Registration>()
 private units=new Map<string,Unit>()
 private membership=new Set<string>()
 private states=new Map<string,Anchor>()
 private trips=new Map<string,Trip>()
 private links=new Map<string,Link>()
 private jobs=new Set<Promise<void>>()
 private listeners=new Map<string,Set<(e:Notice)=>void>>()
 private cleanup:(()=>void)[]=[]
 private pages=new Map<AreaKey,Set<string>>()
 private coverage=new Map<string,Set<AreaKey>>()
 private deadlines=queue()
 private cancels=queue()
 private operations=new Map<string,string>()
 private flushing=false
 private locks=new Map<string,string>()
 private waiters=new Map<string,Set<string>>()
 private pending?:Draft
 private bodies=new Handoffs()
 private resident=new Set<AreaKey>()
 private incoming=new Map<string,number>()
 private dirty=new Set<string>()
 private inStep=false
 private counts={samples:0,arrivals:0,anchors:0,boundaries:0,inspections:0,lateDiscards:0}
 constructor(clock:GameClock,nav:Navigation,world:WorldStreaming,options:Options={}){
  this.nav=nav;this.clock=clock;this.options=options;this.epoch=clock.now().instant
  try{
   options.signal?.throwIfAborted()
   this.local=options.local
   if(options.saved){
    if(!accepts(options.saved))throw Error('Invalid service save')
    for(const record of structuredClone(options.saved.owners)){
     this.parked.set(record.owner,record)
     for(const [key,order] of reserved(record))this.operations.set(key,order)
    }
   }
   const abort=()=>this.stop()
   options.signal?.addEventListener('abort',abort,{once:true})
   this.cleanup.push(()=>options.signal?.removeEventListener('abort',abort))
   this.cleanup.push(clock.participate(id,this.participant()))
   this.cleanup.push(clock.subscribe(id,message=>{
    if(!('reached' in message))return
    const d=this.pending
    if(d){
     this.pending=undefined;this.publish(d)
     if(!this.inStep)this.safePoint()
    }
    // A committed wait can end between cuts (including an interruption)
    // without enrolling this participant in a reduction at all.
    if(message.reason!=='tick'&&this.operations.size&&!d?.events.some(e=>e.receipt))
     this.options.checkpoint?.()
   }))
   this.cleanup.push(nav.on('invalidated',e=>{
    const link=this.links.get(e.actor)
    if(link?.handle.generation===e.generation)this.invalidate(e.actor,e.reason??'route changed')
   }))
   this.cleanup.push(world.register({id,layer:'city-services',stage:(page,signal,local)=>{
    signal.throwIfAborted()
    const k=page.key
    let active=false,retained=true
    const pending=[...this.pages.get(k)??[]].filter(id=>this.adapter(id))
    const release=()=>{
     if(!retained)return
     retained=false
     for(const id of pending){
      const count=this.incoming.get(id)??0
      if(count>1)this.incoming.set(id,count-1)
      else this.incoming.delete(id)
      this.dirty.add(id)
     }
    }
    // Preparing a preview may allocate a hidden ticket, but cannot acquire a body.
    for(const unit of pending){
     this.incoming.set(unit,(this.incoming.get(unit)??0)+1)
     this.prepare(unit)
    }
    const remove=()=>{
     if(active){this.resident.delete(k);this.mark(k)}
     active=false
     release()
     queueMicrotask(()=>this.safePoint())
    }
    local?.onCleanup(remove)
    const batch={publish:()=>{
     release();active=true;this.resident.add(k);this.mark(k)
     // Registration against an already committed window has no ready event.
     if(world.current?.()?.keys.includes(k))queueMicrotask(()=>{if(active)this.safePoint()})
    },rollback:remove,dispose:remove,snapshot:()=>active?this.area(k):[]}
    if(local?.target&&pending.length)return this.bodies.stagedFor(pending,signal).then(()=>batch)
    return batch
   }}))
   if(world.on){
    this.cleanup.push(world.on('ready',()=>{
     const next=new Set(world.current()?.keys)
     for(const k of this.resident)if(!next.has(k))this.mark(k)
     this.resident=next;this.safePoint()
    }))
    this.cleanup.push(world.on('removed',()=>this.safePoint()))
   }
  }catch(error){this.stop();throw error}
 }
 update(frame:Frame){
  if(frame.tick<=this.tick||this.stopped)return
  this.tick=frame.tick;this.local=frame.local
  for(const id of [...this.bodies.active])this.capture(id,frame.tick)
  this.inStep=false
  this.safePoint()
 }
 private get now(){return this.clock.now().instant-this.epoch}
 private guard(){if(this.stopped)throw Error('Stopped city services')}
 private draft():Draft{
  return {queue:this.deadlines,cancels:this.cancels,locks:this.locks,waiters:this.waiters,changes:new Map(),events:[],boundaries:0}
 }
 private participant():Participant<Draft>{
  return {
   due:(_,through)=>{
    this.counts.inspections++
    return !this.inStep&&this.bodies.active.size>0||(this.deadlines.heap[0]?.time??Infinity)<=through-this.epoch||
     (this.cancels.heap[0]?.time??Infinity)<=through-this.epoch
   },
   snapshot:()=>{
    const d=this.draft()
    if(!this.inStep&&this.bodies.active.size){
     // With no physics frame (preview or skip), reduce a copy from the last
     // controller report. Do not expose intermediate bodies or mutate locks.
     d.skip=true;d.queue=structuredClone(d.queue)
     for(const id of this.bodies.active){
      const a=this.edit(d,id)
      if(a.status==='moving'&&!a.report?.pinned){
       a.stamp=this.now
       this.schedule(d,a,a.stamp+this.links.get(id)!.route!.stops[a.stop].at-a.offset)
      }
     }
    }
    return d
   },
   nextBoundary:(after,through,d)=>{
    if(d.skip)for(const id of this.bodies.active){
     const a=d.changes.get(id)
     if(a?.report?.pinned&&a.status==='moving')return {id:'contact',instant:after+1}
    }
    const top=d.queue.heap[0],cancel=d.cancels.heap[0]
    if(cancel&&cancel.time<=through-this.epoch&&(!top||cancel.time<=Math.ceil(top.time)))
     return {id:'cancel',instant:this.epoch+cancel.time,kind:'cancel'}
    if(!top||top.time>through-this.epoch)return null
    return {id:'movement',instant:this.epoch+Math.ceil(top.time)}
   },
   advance:(_,through,d,view)=>{
    if(d.skip)for(const id of this.bodies.active){
     const a=this.edit(d,id)
     if(a.status!=='moving')continue
     if(a.report?.pinned){view.interrupt('live contact');continue}
     const t=through-this.epoch
     // The movement reducer owns the final cut, including a fractional
     // crossing within this millisecond.
     const at=this.links.get(id)!.route!.stops[a.stop].at
     if(a.offset+t-a.stamp<at){
      this.swept(a,a.offset+t-a.stamp,t)
      a.offset+=t-a.stamp;a.stamp=t
     }
    }
   },
   reduce:(event,d,view)=>{
    const t=event.instant-this.epoch
    while(d.cancels.heap.length&&d.cancels.heap[0].time<=t){
     const {id}=d.cancels.heap[0]
     schedule(d.cancels,id)
     this.cancelIn(d,this.edit(d,id),t)
    }
    while(d.queue.heap.length&&d.queue.heap[0].time<=t){
     const {time,id}=d.queue.heap[0]
     schedule(d.queue,id)
     this.run(d,this.edit(d,id),time,view.interrupt)
    }
   },
   validate:d=>[...d.changes.values()].every(a=>Number.isFinite(a.offset+a.base+a.stamp)),
   // The clock may still roll back another participant. Publish only on
   // its committed receipt, never on a preview or speculative reduction.
   commit:d=>{this.pending=d},restore:()=>{this.pending=undefined}
  }
 }
 private edit(d:Draft,unit:string){
  if(!d.changes.has(unit))d.changes.set(unit,{...this.states.get(unit)!})
  return d.changes.get(unit)!
 }
 private schedule(d:Draft,a:Anchor,time:number){
  const sequence=this.trips.get(a.order!)!.request.sequence
  schedule(d.queue,a.id,{time,owner:a.owner,id:a.id,sequence})
  if(time>max-this.epoch)a.reason='deadline out of range'
 }
 private offset(a:Anchor,t:number){
  return a.offset+(a.status==='moving'&&!a.live&&!a.blocked?Math.max(0,t-a.stamp):0)
 }
 private read(a:Anchor,t:number):UnitSnapshot{
  const route=this.links.get(a.id)?.route,offset=this.offset(a,t)
  if(route)this.counts.samples++
  const p=route&&sample(route,offset)
  const eta=a.status==='moving'&&!a.blocked&&route&&!route.more&&!route.stops.slice(a.stop).some(s=>s.gate||s.opens!==undefined)
   ?this.epoch+Math.ceil(t+(route.ms-offset)):undefined
  const metres=a.base+(p?.metres??0)
  const report=a.report,exact=report&&Math.abs(metres-report.metres)<1e-8
  const radius=this.units.get(a.id)!.wheelRadius
  const motion=report&&{wheel:report.wheel-(radius?(metres-report.metres)/radius:0),
   braking:report.braking,brake:report.brake}
  return {authority:a.live?'live':'remote',occupied:[...a.occupied??[]],clearance:a.clearance?.map(([k,v])=>[k,v]),motion,
   id:a.id,owner:a.owner,kind:this.units.get(a.id)!.kind,order:a.order,revision:a.revision,
   instant:this.epoch+Math.ceil(t),eta:eta!==undefined&&eta<=max?eta:undefined,status:a.status,pose:exact?report.pose:p?.pose??a.pose,metres,
   speed:a.status==='moving'&&!a.blocked?(exact?report.speed:p?.speed??0):0,remaining:route?route.metres-(p?.metres??0):a.status==='arrived'?0:undefined,
   edge:p?.edge??a.edge,lane:p?.lane??a.lane,row:p?.row??a.row,yaw:exact?report.yaw:p?.yaw??a.yaw,
   gate:a.gate,reason:a.reason,call:a.call,
   elapsedMs:a.elapsed===undefined?undefined:this.productive(a,t),load:a.load,passengers:a.passengers}
 }
 private notice(d:Draft,a:Anchor,t:number,event:Transition){
  d.events.push({...this.read(a,t),event})
 }
 unit(unit:string,instant=this.clock.now().instant){
  const a=this.states.get(unit),t=instant-this.epoch
  if(!a||!Number.isSafeInteger(instant)||t>this.now||t<Math.ceil(a.stamp))return
  this.counts.anchors++
  return structuredClone(this.read(a,t))
 }
 private adapter(id:string){
  const a=this.states.get(id)
  const adapter=a&&this.owners.get(a.owner)?.adapter
  return adapter?.stageLive?adapter:undefined
 }
 private reach(id:string){
  if(this.options.pointProbe)return 0
  const p=this.units.get(id)!.profile
  const body=p.mode==='drive'?Math.hypot(p.length??4.736,p.width??1.83)/2:p.radius??.3
  return Math.max(body,this.adapter(id)?.reach??0)
 }
 private group(id:string):Group{
  const a=this.states.get(id)!
  return structuredClone({unit:this.currentUnit(a),state:this.read(a,this.now)})
 }
 private mark(k:AreaKey){for(const id of this.pages.get(k)??[])if(this.adapter(id))this.dirty.add(id)}
 private prepare(id:string){
  const adapter=this.adapter(id)
  if(adapter)this.bodies.prepare(adapter,this.group(id))
 }
 private near(id:string,pose:Pose){
  const r=this.reach(id)
  if(!r)return this.resident.has(key(pose.x,pose.z))
  for(const k of sweep(undefined,pose,0,0,r))if(this.resident.has(k))return true
  return false
 }
 // The host calls this immediately before the clock and the traffic step.
 // A newly arriving remote vehicle finishes its last interval remotely.
 beforePhysics(){
  this.safePoint()
  this.inStep=true
 }
 safePoint(){
  if(this.stopped||this.inStep)return
  const due=[...this.dirty].sort()
  this.dirty.clear()
  for(const id of due){
   const adapter=this.adapter(id)
   if(!adapter)continue
   const a=this.states.get(id)!,q=this.group(id)
   if(a.blocked){
    const route=this.links.get(id)!.route!
    const at=route.stops[a.stop].at,probe=sample(route,Math.min(route.ms,at+1e-6))
    const test={...q,state:{...q.state,pose:probe.pose,metres:a.base+probe.metres}}
    if(this.near(id,probe.pose)){
     this.prepare(id)
     if(!this.bodies.ready(id,a.revision)||adapter.clear?.(test)===false){this.dirty.add(id);continue}
    }
    const draft=this.draft(),s=this.edit(draft,id)
    s.blocked=false;s.stamp=this.now;s.reason=undefined
    this.schedule(draft,s,this.now+(at-s.offset));this.notice(draft,s,this.now,'resumed')
    this.publish(draft);continue
   }
   const wanted=this.near(id,q.state.pose)
   if(a.live){
    if(!wanted){
     // A frozen page swap can occur outside the normal update. Ask for
     // the final controller reading unless this frame already supplied it.
     if(!a.report||a.report.instant!==q.state.instant)this.capture(id,this.tick)
     const final=this.states.get(id)
     if(!final?.live)continue
     if(final.report?.pinned){this.dirty.add(id);continue}
     const last=this.group(id)
     if(this.near(id,last.state.pose))continue
     this.bodies.leave(last)
     this.transfer(id,false)
    }
    continue
   }
   if(!wanted){
    if([...this.coverage.get(id)??[]].some(k=>this.resident.has(k)))this.prepare(id)
    else if(!this.incoming.has(id))this.bodies.cancel(id)
    continue
   }
   this.prepare(id)
   q.state.authority='live'
   if(this.bodies.enter(q))this.transfer(id,true)
   else this.dirty.add(id)
  }
 }
 private transfer(id:string,live:boolean){
  const d=this.draft(),a=this.edit(d,id),t=this.now,link=this.links.get(id)
  // Revoke the departing controller's progress capability before a future
  // re-entry, without invalidating a pending navigation request.
  if(!live&&a.order&&a.status!=='planning')a.revision++
  this.swept(a,this.offset(a,t),t)
  a.offset=this.offset(a,t);a.stamp=t;a.live=live
  if(link?.cursor){
   const {owner,revision}=link.cursor.current()
   link.cursor.transfer(owner,revision,live?'live:'+id:id)
  }
  if(!live&&a.status==='moving'){
   const stop=link!.route!.stops[a.stop]
   this.schedule(d,a,t+(stop.at-a.offset))
  }
  this.notice(d,a,t,'ownershipChanged')
  this.publish(d)
 }
 retryLive(id:string){
  this.guard()
  this.bodies.retry(id);this.dirty.add(id)
  this.safePoint()
 }
 private capture(id:string,tick:number){
  const g=this.group(id)
  const report=this.adapter(id)?.snapshotLive(g,tick)
  if(report&&!this.progress(id,g.state.revision,report)&&this.bodies.active.has(id))
   this.bodies.refresh(this.group(id))
 }
 private area(k:AreaKey){
  return [...this.pages.get(k)??[]].sort().map(u=>this.unit(u)!).filter(s=>key(s.pose.x,s.pose.z)===k)
 }
 private index(unit:string,a?:Anchor){
  for(const k of this.coverage.get(unit)??[]){
   const page=this.pages.get(k)!
   page.delete(unit);if(!page.size)this.pages.delete(k)
  }
  this.coverage.delete(unit)
  if(!a)return
  const route=this.links.get(unit)?.route
  const end=a.status==='moving'?route!.stops[a.stop].at:a.offset
  const radius=this.reach(unit)
  // Include both sides of a decreasing half-open cut in staging, while
  // authority itself remains an exact point/extent test.
  const keys=sweep(route,this.read(a,a.stamp).pose,a.offset,end,radius+1e-7)
  this.coverage.set(unit,keys)
  if(this.adapter(unit))this.dirty.add(unit)
  for(const k of keys){
   const page=this.pages.get(k)??new Set<string>()
   page.add(unit);this.pages.set(k,page)
  }
 }
 private publish(d:Draft,start=true){
  this.deadlines=d.queue;this.cancels=d.cancels;this.locks=d.locks;this.waiters=d.waiters
  this.counts.boundaries+=d.boundaries
  for(const [unit,a] of d.changes){
   if(d.skip&&a.live&&a.status==='moving'&&!a.report?.pinned){
    this.swept(a,a.offset+Math.max(0,this.now-a.stamp),this.now)
    a.offset+=Math.max(0,this.now-a.stamp);a.stamp=this.now
   }
   if(a.live&&a.status==='moving')schedule(d.queue,unit)
   const old=this.states.get(unit)!
   for(const ref of [...old.load??[],...old.passengers??[]])
    if(!a.load?.includes(ref)&&!a.passengers?.includes(ref))this.membership.delete(ref)
   this.states.set(unit,a)
   const link=this.links.get(unit)
   if(link?.route&&link.cursor&&a.offset/1000>link.cursor.current().time){
    const {metres,pose}=sample(link.route,a.offset)
    const {owner,revision}=link.cursor.current()
    link.cursor.advance(owner,revision,pose,metres,a.offset/1000)
   }
   if(a.status==='arrived'||a.status==='idle'||a.status==='suspended'||a.status==='planning'&&link?.route){
    this.detach(a)
   }
   this.index(unit,a)
   if(a.live&&(d.skip||!this.inStep)&&!a.report?.pinned)this.bodies.refresh(this.group(unit))
  }
  let checkpoint=false
  for(const e of d.events){
   if(e.event==='arrived')this.counts.arrivals++
   if(e.receipt){
    append(this.owners.get(e.owner)!.journal,e.receipt)
    const o=this.trips.get(e.order!)!.request,r=e.receipt
    if(!o.calls.slice(r.call+1).some(c=>c.operation&&c.target===r.target))this.operations.delete(r.target)
    checkpoint=true
   }
   if(e.event==='released'){
    schedule(this.cancels,e.id)
    const o=this.trips.get(e.order!)!.request
    for(const c of o.calls)if(c.operation&&this.operations.get(operationKey(c))===o.id)this.operations.delete(operationKey(c))
    checkpoint=true
   }
   if(e.event==='missed'||e.event==='suspended')checkpoint=true
  }
  if(checkpoint)this.flush()
  for(const e of d.events)for(const type of [e.event,'*']){
   for(const fn of [...this.listeners.get(type)??[]])try{fn(structuredClone(e))}catch{console.warn('City service observer failed')}
  }
  if(start)for(const a of d.changes.values()){
   if(a.status==='planning'&&!this.links.has(a.id)&&this.states.get(a.id)===a)this.plan(a)
  }
 }
 private detach(a:Anchor){
  const link=this.links.get(a.id)
  if(!link)return
  const q=this.read(a,a.stamp)
  a.pose=q.pose;a.base=q.metres;a.lane=q.lane;a.edge=q.edge;a.row=q.row;a.yaw=q.yaw;a.offset=0;a.stop=0
  this.links.delete(a.id)
  this.nav.cancel(link.handle)
 }
 private wake(d:Draft,gate:string,t:number){
  const waiters=d.waiters.get(gate)
  if(!waiters)return
  d.waiters.delete(gate)
  for(const unit of waiters)this.schedule(d,this.edit(d,unit),t)
 }
 private clear(d:Draft,a:Anchor,gate:string,t:number){
  if(d.locks.get(gate)!==a.id)return
  d.locks.delete(gate)
  a.occupied=a.occupied?.filter(g=>g!==gate)
  a.clearance=a.clearance?.filter(([g])=>g!==gate)
  this.wake(d,gate,t)
 }
 private currentUnit(a:Anchor){
  const u=this.units.get(a.id)!
  return {...u,...a.load?{load:a.load}:{},...a.passengers?{passengers:a.passengers}:{}}
 }
 private productive(a:Anchor,t:number){
  return (a.elapsed??0)+(a.status==='working'?Math.max(0,t-a.stamp):0)
 }
 private swept(a:Anchor,to:number,t:number){
  if(!a.spans||a.status!=='moving'||a.blocked||a.cancelling)return
  const blade=this.trips.get(a.order!)!.request.calls[a.call]?.blade
  const route=this.links.get(a.id)?.route
  if(blade&&route)a.spans=sweepBlade(a.spans,blade,route,a.offset,to,this.epoch+a.stamp,this.epoch+t)
 }
 private prepareWork(a:Anchor,d:Draft,index:number,t:number,partial=false){
  const {adapter,journal}=this.owners.get(a.owner)!
  const o=this.trips.get(a.order!)!.request,c=o.calls[index]
  if(!capable(adapter))throw Error('Missing work adapter')
  const instant=this.epoch+Math.ceil(t)
  const extra=[...journal.pending.map(p=>p.receipt),...d.events.flatMap(e=>e.receipt?[e.receipt]:[])]
  const q=input(adapter,this.currentUnit(a),c,instant,extra,a.spans,partial)
  const reason=q.unit.shift&&!this.clock.active(q.unit.shift,instant).length?'off shift':denied(adapter,q)
  return {o,c,adapter,q,reason}
 }
 private miss(a:Anchor,d:Draft,t:number,reason:string,interrupt?:(reason:string)=>void){
  a.status='suspended';a.stamp=t;a.reason=reason;a.elapsed=a.spans?undefined:0
  this.notice(d,a,t,'missed');interrupt?.(reason)
 }
 private complete(a:Anchor,d:Draft,t:number,partial=false,interrupt?:(reason:string)=>void){
  const i=a.spans?a.call:a.call-1
  const {o,c,adapter,q,reason}=this.prepareWork(a,d,i,t,partial)
  if(!partial&&(reason||a.spans&&!a.spans.length)){
   this.miss(a,d,t,reason??'no blade contact',interrupt)
   return false
  }
  const receipt=effect(adapter,o,i,q)
  if(c.release){
   const keep=(id:string)=>!c.release!.includes(id)
   a.load=a.load?.filter(keep);a.passengers=a.passengers?.filter(keep)
  }
  if(a.spans&&!partial)a.call++
  a.spans=undefined;a.elapsed=undefined
  if(!partial)a.status='arrived'
  d.events.push({...this.read(a,t),event:partial?'cancelled':'completed',receipt})
  return true
 }
 private startWork(a:Anchor,d:Draft,t:number,interrupt?:(reason:string)=>void){
  // Travel keeps its fractional cursor. Productive time starts at the
  // published integer arrival, never a fraction of a millisecond before.
  t=Math.ceil(t)
  const {c,reason}=this.prepareWork(a,d,a.call-1,t)
  if(reason){this.miss(a,d,t,reason,interrupt);return false}
  a.status='working';a.elapsed??=0;a.stamp=t
  this.notice(d,a,t,'workStarted')
  const left=(c.durationMs??0)-a.elapsed
  if(!left)return this.complete(a,d,t,false,interrupt)
  this.schedule(d,a,t+left)
  return false
 }
 private finishCancel(d:Draft,a:Anchor,t:number){
  a.blocked=false;a.cancelling=false;a.status='idle';a.gate=undefined;a.reason=undefined
  if(!a.cancelSent)this.notice(d,a,t,'cancelled')
  a.cancelSent=undefined
  this.notice(d,a,t,'released')
  a.order=undefined
 }
 private run(d:Draft,a:Anchor,time:number,interrupt?:(reason:string)=>void,contact=time){
  const route=this.links.get(a.id)?.route!,trip=this.trips.get(a.order!)!
  const {request:o}=trip
  d.boundaries++
  if(a.status==='working'){
   a.stamp=time
   if(!this.complete(a,d,time,false,interrupt))return
   if(!route){
    if(a.target<trip.targets.length){
     a.status='planning';a.revision++;interrupt?.('navigation pending')
    }else this.notice(d,a,time,'released')
    return
   }
  }
  if(a.status==='moving'){
   const stop=route.stops[a.stop],adapter=this.adapter(a.id)
   if(!a.live&&adapter){
    const next=sample(route,stop.at),probe=sample(route,Math.min(route.ms,stop.at+1e-6))
    const state=this.read(a,time)
    if((this.near(a.id,next.pose)||this.near(a.id,probe.pose))&&
     (adapter.clear?.(structuredClone({state,unit:this.currentUnit(a)}))===false||
      this.inStep&&!this.bodies.ready(a.id,a.revision))){
     // Last complete millisecond on the approach. Hold the original stop;
     // rechecking must neither consume this crossing nor bill the wait twice.
     const hold=Math.max(a.stamp,Math.ceil(time)-1)
     this.swept(a,this.offset(a,hold),hold)
     a.offset=this.offset(a,hold);a.stamp=hold;a.blocked=true;a.reason='occupied entry'
     this.notice(d,a,hold,'waiting')
     interrupt?.(a.reason);return
    }
   }
   this.swept(a,stop.at,contact)
   a.offset=stop.at
  }
  a.stamp=time
  const instant=this.epoch+Math.ceil(time)
  const shift=this.units.get(a.id)!.shift
  if(!a.departed&&shift&&!this.clock.active(shift,instant).length){
   a.status='suspended';a.reason='off shift'
   if(a.gate)d.waiters.get(a.gate)?.delete(a.id)
   this.notice(d,a,time,'suspended');interrupt?.(a.reason);return
  }
  if(a.gate){
   const set=d.waiters.get(a.gate)
   set?.delete(a.id)
   if(!set?.size)d.waiters.delete(a.gate)
  }
  while(a.stop<route.stops.length){
   const {at,gate,clear,opens,target}=route.stops[a.stop]
   if(at>a.offset){
    const event=!a.departed?'departed':a.status==='waiting'?'resumed':undefined
    a.status='moving';a.departed=true;a.gate=undefined;a.reason=undefined
    if(event)this.notice(d,a,time,event)
    if(o.calls[a.call]?.blade&&!a.spans&&!a.cancelling){
     const {reason}=this.prepareWork(a,d,a.call,time)
     if(reason){a.spans=[];this.miss(a,d,time,reason,interrupt);return}
     a.spans=[];this.swept(a,a.offset,time)
     this.notice(d,a,time,'workStarted')
    }
    this.schedule(d,a,time+(at-a.offset))
    return
   }
   if(clear){
    this.clear(d,a,clear,time)
    if((a.cancelling||a.replan)&&![...d.locks.values()].includes(a.id)){
     if(a.cancelling)this.finishCancel(d,a,time)
     else{
      a.status='planning';a.reason=a.replan;a.replan=undefined;a.revision++
      interrupt?.('navigation pending')
     }
     return
    }
   }
   if(target){
    a.target++
    if(target.call!==undefined&&!a.cancelling){
     const c=o.calls[target.call]
     a.call=target.call+1
     a.status='arrived'
     this.notice(d,a,time,'arrived')
     if(c.operation){
      a.stop++
      if(c.blade){
       a.call--;a.spans??=[]
       if(!this.complete(a,d,time,false,interrupt))return
      }else if(!this.startWork(a,d,time,interrupt))return
      continue
     }
    }
   }
   if(gate||opens!==undefined){
    const opening=opens===undefined?time:this.links.get(a.id)!.decision+opens
    let ready=time>=opening,recheck=ready?undefined:opening
    if(ready&&gate){
     const held=d.locks.get(gate)
     const grant=held===a.id?undefined:this.owners.get(a.owner)!.adapter.gate?.(gate,a.id,instant,this.local)
     ready=held===a.id||!held&&this.nav.available(gate)&&grant?.open===true
     if(!ready&&grant?.recheck!==undefined&&Number.isSafeInteger(grant.recheck)&&grant.recheck>instant)
      recheck=grant.recheck-this.epoch
     if(ready){
      d.locks.set(gate,a.id)
      a.occupied=[...new Set([...a.occupied??[],gate])]
      const exit=route.stops.slice(a.stop).find(s=>s.clear===gate)
      if(exit&&!a.clearance?.some(([g])=>g===gate))
       a.clearance=[...a.clearance??[],[gate,a.base+sample(route,exit.at).metres]]
     }
    }
    if(!ready){
     const first=a.status!=='waiting'||a.gate!==gate
     a.status='waiting';a.gate=gate;a.reason=gate?'gate':'opening'
     if(gate){
      const set=d.waiters.get(gate)??new Set<string>()
      set.add(a.id);d.waiters.set(gate,set)
     }
     if(first)this.notice(d,a,time,'waiting')
     if(recheck!==undefined)this.schedule(d,a,recheck)
     else if(!gate||!d.locks.has(gate))interrupt?.('waiting for '+gate)
     return
    }
   }
   a.stop++
  }
  if(route.more){
   a.status='planning';a.revision++;interrupt?.('navigation pending')
  }else{
   a.status='arrived';a.reason=undefined;a.gate=undefined
   this.notice(d,a,time,'released')
  }
 }
 recheck(gate:string){
  this.guard()
  const d=this.draft(),t=this.now
  this.wake(d,gate,t)
  while(d.queue.heap.length&&d.queue.heap[0].time<=t){
   const unit=d.queue.heap[0].id
   schedule(d.queue,unit);this.run(d,this.edit(d,unit),t)
  }
  this.publish(d)
 }
 private request(a:Anchor,trip:Trip):Request{
  const u=this.units.get(a.id)!,o=trip.request
  const points=trip.targets.slice(a.target).map(t=>t.pose)
  return {actor:u.id,trip:o.id,vehicle:u.vehicle,start:a.pose,goal:points.at(-1)!,
   via:points.slice(0,-1),knowledge:o.knowledge,departure:this.nav.elapsed+Math.max(0,o.earliest-this.clock.now().instant)/1000,profile:u.profile}
 }
 private plan(a:Anchor){
  const unit=a.id,trip=this.trips.get(a.order!)!
  const request=this.request(a,trip)
  const handle=this.nav.plan(request)
  const link:Link={handle,revision:a.revision,decision:Math.max(this.now,trip.request.earliest-this.epoch)}
  this.links.set(unit,link)
  const current=()=>!this.stopped&&this.links.get(unit)===link&&this.states.get(unit)?.revision===link.revision
  const job=handle.result.then(async answer=>{
   if(this.options.deliver)answer=await this.options.deliver(answer)
   if(!current()){this.counts.lateDiscards++;return}
   if(!answer)throw Error(handle.status==='unreachable'?'unreachable':handle.status)
   const route=certify(answer,a.pose,request.profile,trip.targets.slice(a.target),request.departure,this.adapter(unit)?this.reach(unit):0)
   // After a reload the centre can already be beyond a junction while the
   // vehicle's tail still occupies it. The remaining route then has no gate.
   for(const [clear,through] of a.clearance??[]){
    if(route.stops.some(s=>s.clear===clear))continue
    route.stops.push({clear,at:offsetAt(route,through-a.base)})
    route.stops.sort((a,b)=>a.at-b.at||Number(!!b.clear)-Number(!!a.clear))
   }
   link.route=route
   link.cursor=this.nav.cursor(a.live?'live:'+unit:unit,a.pose,{...answer,seconds:route.ms/1000,metres:route.metres})
   const d=this.draft(),state=this.edit(d,unit)
   const start=Math.max(this.now,trip.request.earliest-this.epoch)
   if(start>this.now){
    state.status='waiting';state.reason='preparation'
    this.schedule(d,state,start)
   }
   else this.run(d,state,start)
   this.publish(d)
  }).catch(error=>{
   if(!current()){this.counts.lateDiscards++;return}
   const d=this.draft(),state=this.edit(d,unit)
   state.status='suspended';state.reason=String(error.message??error);state.stamp=this.now
   this.notice(d,state,this.now,'failed');this.publish(d)
  }).finally(()=>this.jobs.delete(job))
  this.jobs.add(job)
 }
 async drain(){
  while(this.jobs.size)await Promise.all(this.jobs)
  this.safePoint()
  await this.bodies.drain()
  this.safePoint()
 }
 private invalidate(unit:string,reason:string){
  const a=this.states.get(unit)!
  if(a.status==='arrived'||a.status==='idle')return
  const t=this.now,d=this.draft(),next=this.edit(d,unit)
  if(a.status==='working'){
   // Keep the already confirmed stop. Only the following leg needs a route.
   this.detach(next);this.states.set(unit,next);return
  }
  if([...d.locks.values()].includes(unit)){
   // Retain the occupied sweep and certified exit. Replan only on clearance.
   next.replan=reason
   this.notice(d,next,t,'invalidated')
   this.publish(d,false)
   return
  }
  this.swept(next,this.offset(a,t),t)
  next.offset=this.offset(a,t);next.stamp=t
  next.blocked=false;next.status='planning';next.reason=reason
  this.notice(d,next,t,'invalidated')
  schedule(d.queue,unit)
  if(a.gate)d.waiters.get(a.gate)?.delete(unit)
  // Navigation has begun replacing the mutable handle. Reissue from our
  // committed interpolated pose, never from its previous vertex.
  const link=this.links.get(unit)!
  const q=this.read(next,t)
  next.pose=q.pose;next.base=q.metres;next.lane=q.lane;next.edge=q.edge;next.row=q.row;next.yaw=q.yaw
  next.revision++;next.gate=undefined;next.offset=0;next.stop=0;next.departed=false
  this.links.delete(unit)
  this.publish(d,false)
  queueMicrotask(()=>{
   this.nav.cancel(link.handle)
   if(this.states.get(unit)===next)this.plan(next)
  })
 }
 private snapshotOperator(owner:string):SavedOwner{
  const {source,generation,units}=this.owners.get(owner)!.manifest
  const orders=[...this.trips.values()].filter(t=>t.request.owner===owner).map(t=>t.request)
  const changed=units.flatMap(unit=>{
   const a={...this.states.get(unit.id)!}
   if(!a.revision)return []
   this.swept(a,this.offset(a,this.now),this.now)
   const index=this.cancels.index.get(a.id)
   return [{unit,state:this.read(a,this.now),spans:a.spans,target:a.target,departed:a.departed,
    cancelAt:index===undefined?undefined:this.epoch+this.cancels.heap[index].time,cancelling:a.cancelling,cancelSent:a.cancelSent,replan:a.replan}]
  })
  return {owner,source,generation,orders,units:changed,journal:this.owners.get(owner)!.journal}
 }
 save():Saved{
  const owners=[...this.parked.values()]
  for(const [owner,r] of this.owners)if(r.sequence)owners.push(this.snapshotOperator(owner))
  return JSON.parse(JSON.stringify({owners}))
 }
 registerOperator(owner:string,manifest:Operator,adapter:Adapter={}){
  this.guard()
  validate(manifest);validateManifest(owner,manifest)
  if(adapter.stageLive&&[adapter.stageLive,adapter.snapshotLive,adapter.releaseLive].some(f=>typeof f!=='function'))
   throw Error('Incomplete live controller')
  const reach=adapter.stageLive?adapter.reach??0:0
  if(!Number.isFinite(reach)||reach<0)throw Error('Invalid live reach')
  if(this.owners.has(owner))throw Error('Duplicate operator')
  const saved=this.parked.get(owner)
  const restore=new Map(saved?.units.map(s=>[s.unit.id,s]))
  const incoming=new Set<string>()
  for(const u of manifest.units){
   if(this.units.has(u.id))throw Error('Duplicate unit')
   const prior=restore.get(u.id)?.state
   for(const ref of new Set([u.id,...members({...u,load:prior?.load??u.load,passengers:prior?.passengers??u.passengers})])){
    if(this.membership.has(ref)||incoming.has(ref))throw Error('Duplicate custody')
    incoming.add(ref)
   }
   if(u.shift)this.clock.active(u.shift)
  }
  for(const r of this.parked.values())if(r.owner!==owner){
   for(const {unit,state} of r.units)if([unit.id,...members({...unit,load:state.load??unit.load,passengers:state.passengers??unit.passengers})].some(ref=>incoming.has(ref)))throw Error('Suspended custody')
  }
  if(saved){
   if(saved.orders.some(o=>o.calls.some(c=>c.operation))&&!capable(adapter))throw Error('Missing work adapter')
   if(saved.generation!==manifest.generation||saved.source!==manifest.source)throw Error('Stale manifest')
   const roster=new Map(manifest.units.map(u=>[u.id,u]))
   for(const {unit} of saved.units){
    const current=roster.get(unit.id)
    const custody=(u:Unit)=>JSON.stringify([u.vehicle,u.crew,u.passengers??[],u.load??[]])
    if(!current||current.kind!==unit.kind||custody(current)!==custody(unit))
     throw Error('Changed custody')
   }
   for(const o of saved.orders){
    if(this.trips.has(o.id))throw Error('Conflicting order')
    validateOrder(o,roster.get(o.unit)!)
   }
   for(const request of saved.orders)this.trips.set(request.id,{request,targets:targets(request)})
   this.parked.delete(owner)
  }
  const registration={manifest:structuredClone(manifest),adapter,sequence:saved?.orders.length??0,journal:saved?.journal??journal()}
  this.owners.set(owner,registration)
  for(const ref of incoming)this.membership.add(ref)
  for(const u of registration.manifest.units){
   const a:Anchor={id:u.id,owner,revision:0,status:'idle',call:0,target:0,pose:u.pose,yaw:u.yaw,base:0,stamp:this.now,offset:0,stop:0,departed:false}
   a.load=u.load;a.passengers=u.passengers
   const prior=restore.get(u.id)
   if(prior){
    const {state:s,target,departed}=prior
    a.spans=prior.spans;a.elapsed=s.elapsedMs;a.load=s.load??u.load;a.passengers=s.passengers??u.passengers
    a.cancelling=prior.cancelling;a.cancelSent=prior.cancelSent;a.replan=prior.replan;a.occupied=s.occupied;a.clearance=s.clearance
    for(const gate of a.occupied??[])this.locks.set(gate,u.id)
    if(s.motion)a.report={...s.motion,pose:s.pose,metres:s.metres,speed:s.speed,yaw:s.yaw??0,instant:s.instant,tick:0}
    const resume=['planning','moving','waiting'].includes(s.status)
    Object.assign(a,{pose:s.pose,base:s.metres,lane:s.lane,edge:s.edge,row:s.row,yaw:s.yaw,call:s.call,target,departed,
     order:s.order,revision:s.revision+Number(resume),status:resume?'planning':s.status,reason:s.reason})
   }
   this.units.set(u.id,u);this.states.set(u.id,a);this.index(u.id,a)
  }
  for(const unit of restore.keys()){
   const a=this.states.get(unit)!
   const cancelAt=restore.get(unit)!.cancelAt
   if(cancelAt!==undefined){
    const sequence=this.trips.get(a.order!)!.request.sequence
    schedule(this.cancels,unit,{time:Math.max(this.now+1,cancelAt-this.epoch),owner,id:unit,sequence})
   }
   if(a.status==='working'){
    const c=this.trips.get(a.order!)!.request.calls[a.call-1]
    this.schedule(this.draft(),a,this.now+c.durationMs!-a.elapsed!)
   }
   if(a.status==='planning')this.plan(a)
  }
  if(registration.journal.pending.length)this.flush()
  return ()=>{
   if(this.owners.get(owner)!==registration)return
   if(registration.sequence)this.parked.set(owner,this.snapshotOperator(owner))
   for(const u of registration.manifest.units){
    const a=this.states.get(u.id)!
    this.bodies.leave(this.group(u.id));this.dirty.delete(u.id)
    this.detach(a);this.index(u.id)
    schedule(this.cancels,u.id)
    for(const ref of [a.id,...members(this.currentUnit(a))])this.membership.delete(ref)
    this.units.delete(u.id);this.states.delete(u.id);schedule(this.deadlines,u.id)
    if(a.gate){
     const pending=this.waiters.get(a.gate)
     pending?.delete(u.id)
     if(!pending?.size)this.waiters.delete(a.gate)
    }
    for(const [gate,unit] of this.locks)if(unit===u.id){
     this.locks.delete(gate);this.recheck(gate)
    }
   }
   for(const [key,trip] of this.trips)if(trip.request.owner===owner)this.trips.delete(key)
   this.owners.delete(owner)
  }
 }
 private check(o:Order){
  this.guard()
  const owner=this.owners.get(o.owner),a=this.states.get(o.unit),u=this.units.get(o.unit)
  if(!owner||!a||!u||o.generation!==owner.manifest.generation||a.owner!==o.owner)throw Error('Stale or unknown owner')
  validateOrder(o,u)
  if(!u.crew.length||u.available===false||u.shift&&!this.clock.active(u.shift,Math.max(this.clock.now().instant,o.earliest)).length)
   throw Error('Unavailable unit')
  return {owner,a,u}
 }
 quote(o:Order,signal?:AbortSignal){
  const {a}=this.check(o)
  const state={...a,pose:this.read(a,this.now).pose,target:0}
  return this.nav.quote(this.request(state,{request:o,targets:targets(o)}),signal)
 }
 submit(order:Order){
  this.guard();validate(order)
  if(['newer','corrupt','unsupported','migration-failed','conflict'].includes(this.storage))throw Error('Unavailable ownership')
  for(const r of this.parked.values())if(r.orders.some(o=>o.id===order.id))throw Error('Suspended order')
  const prior=this.trips.get(order.id)
  if(prior){
   if(JSON.stringify(prior.request)!==JSON.stringify(order))throw Error('Conflicting order')
   return prior.request.id
  }
  const {owner,a}=this.check(order)
  if(a.status!=='idle'&&a.status!=='arrived')throw Error('Unit busy')
  if(order.sequence!==owner.sequence+1||order.issued!==this.clock.now().instant)throw Error('Stale order')
  const reservations=new Set<string>()
  for(const c of order.calls)if(c.operation){
   if(!capable(owner.adapter))throw Error('Missing work adapter')
   const key=operationKey(c)
   if(this.operations.has(key))throw Error('Reserved operation')
   if(reservations.has(key)){
    const allowed=owner.adapter.readTarget(key,order.issued).operations??[]
    const calls=order.calls.filter(c=>c.target===key&&c.operation)
    let previous=-1
    for(const call of calls){
     const next=allowed.indexOf(call.operation!)
     if(next<=previous)throw Error('Unordered operation')
     previous=next
    }
   }
   reservations.add(key)
  }
  const request=structuredClone(order)
  for(const key of reservations)this.operations.set(key,order.id)
  const d=this.draft(),state=this.edit(d,a.id)
  Object.assign(state,{revision:a.revision+1,status:'planning',order:order.id,call:0,target:0,base:0,
   stamp:this.now,offset:0,stop:0,departed:false,reason:undefined})
  state.report=undefined;state.blocked=false
  owner.sequence=order.sequence
  this.trips.set(order.id,{request,targets:targets(request)})
  this.notice(d,state,this.now,'assigned');this.publish(d)
  return order.id
 }
 cancel(owner:string,order:string,revision:number,instant=this.clock.now().instant){
  this.guard()
  const trip=this.trips.get(order),a=trip&&this.states.get(trip.request.unit)
  if(!a||a.owner!==owner||a.order!==order||a.revision!==revision||a.cancelling||a.status==='arrived')return false
  if(!Number.isSafeInteger(instant)||instant<this.clock.now().instant||instant>max)return false
  if(instant>this.clock.now().instant){
   schedule(this.cancels,a.id,{id:a.id,owner,time:instant-this.epoch,sequence:trip!.request.sequence})
   return true
  }
  const d=this.draft()
  this.cancelIn(d,this.edit(d,a.id),this.now)
  this.publish(d);return true
 }
 private cancelIn(d:Draft,a:Anchor,t:number){
  if(!a.order||a.status==='arrived')return
  schedule(d.cancels,a.id)
  this.swept(a,this.offset(a,t),t)
  if(a.spans?.length){this.complete(a,d,t,true);a.cancelSent=true}
  a.elapsed=undefined;a.spans=undefined
  if(a.occupied?.length){
   a.cancelling=true
   if(a.status==='working'||a.status==='suspended'){
    schedule(d.queue,a.id)
    a.stamp=t
    if(this.links.get(a.id)?.route){a.status='arrived';this.run(d,a,t)}
    else{a.revision++;a.status='planning'}
   }
   return
  }
  schedule(d.queue,a.id);a.offset=this.offset(a,t);a.stamp=t
  if(a.gate){
   const set=d.waiters.get(a.gate)
   set?.delete(a.id);if(!set?.size)d.waiters.delete(a.gate)
  }
  a.revision++
  this.finishCancel(d,a,t)
 }
 pause(order:string,revision:number,reason='paused'){
  this.guard()
  const trip=this.trips.get(order),a=trip&&this.states.get(trip.request.unit)
  if(!a||a.order!==order||a.revision!==revision||a.status!=='working')return false
  const d=this.draft(),state=this.edit(d,a.id)
  state.elapsed=trip!.request.calls[a.call-1].interruption==='restart'?0:this.productive(a,this.now)
  schedule(d.queue,a.id)
  state.status='suspended';state.stamp=this.now;state.reason=reason
  this.notice(d,state,this.now,'suspended');this.publish(d)
  return true
 }
 resume(order:string,revision:number){
  this.guard()
  const trip=this.trips.get(order),a=trip&&this.states.get(trip.request.unit)
  if(!trip||!a||a.order!==order||a.revision!==revision||a.status!=='suspended'||a.elapsed===undefined&&a.target>=trip.targets.length)return false
  this.check(trip.request)
  if(a.elapsed!==undefined){
   const d=this.draft(),state=this.edit(d,a.id)
   if(this.prepareWork(a,d,a.call-1,this.now).reason)return false
   state.revision++;state.reason=undefined;state.stamp=this.now
   this.notice(d,state,this.now,'resumed')
   if(this.startWork(state,d,this.now)){
    if(state.target<trip.targets.length)state.status='planning'
    else this.notice(d,state,this.now,'released')
   }
   this.publish(d)
   return true
  }
  const d=this.draft(),state=this.edit(d,a.id)
  if(a.spans&&!a.spans.length)state.spans=undefined
  state.revision++;state.stamp=this.now;state.status='planning';state.reason=undefined;state.departed=false
  this.notice(d,state,this.now,'resumed');this.publish(d)
  return true
 }
 // A report confirms cumulative distance, not the distance predicted by the
 // clock. Cross every intervening stop on a detached draft so a rejected
 // sweep cannot leave an arrival, grant, or updated cursor behind.
 progress(id:string,revision:number,r:Report){
  return this.confirm(id,revision,r,false)
 }
 recorded(id:string,revision:number,r:Report){
  return !!this.options.recorded&&this.confirm(id,revision,r,true)
 }
 private confirm(id:string,revision:number,r:Report,recorded:boolean){
  const prior=this.states.get(id),route=this.links.get(id)?.route
  if(this.stopped||!prior||!!prior.live===recorded||prior.revision!==revision||!route||
   !['moving','waiting'].includes(prior.status)||!r||!validPose(r.pose)||r.instant!==this.clock.now().instant||
   !Number.isSafeInteger(r.tick)||r.tick<0||this.inStep&&r.tick!==this.tick||
   prior.report&&r.tick<=prior.report.tick||![r.metres,r.speed,r.wheel,r.yaw,r.brake].every(Number.isFinite)||
   r.speed<0||r.brake<0||r.brake>1||typeof r.braking!=='boolean'||
   r.pinned!==undefined&&typeof r.pinned!=='boolean')return false
  const current=sample(route,prior.offset).metres,metres=r.metres-prior.base
  if(metres<current-1e-8||metres>route.metres+1e-8||prior.status!=='moving'&&
   (metres>current+1e-8||r.speed>0))return false
  const offset=Math.max(prior.offset,offsetAt(route,metres)),p=sample(route,offset).pose
  if(p.support!==r.pose.support||Math.hypot(p.x-r.pose.x,p.z-r.pose.z)>.001)return false
  const d=this.draft(),a=this.edit(d,id),t=this.now
  if(a.status==='moving'&&route.stops[a.stop].at<=offset){
   d.queue=structuredClone(d.queue);d.locks=new Map(d.locks);d.waiters=structuredClone(d.waiters)
   schedule(d.queue,id)
   while(a.status==='moving'&&route.stops[a.stop].at<=offset){
    // A report may cross several page or clearance cuts. Interpolate the
    // contact times along its confirmed arc, keeping notices on the report.
    const metresAtCut=sample(route,route.stops[a.stop].at).metres
    const contact=metres>current?prior.stamp+(t-prior.stamp)*(metresAtCut-current)/(metres-current):t
    this.run(d,a,t,undefined,contact)
    if(a.status==='moving')a.stamp=contact
    // The outgoing driver owns the entire final physics step, including
    // any overshoot beyond the rear-clearance cut. Never cross a denied gate.
    if(a.status!=='moving'&&a.offset+1e-7<offset){
     if(!prior.cancelling||a.status!=='idle')return false
     for(const e of d.events)if(e.id===id&&(e.event==='cancelled'||e.event==='released'))
      Object.assign(e,{pose:r.pose,metres:r.metres,lane:sample(route,offset).lane,yaw:r.yaw})
    }
   }
  }
  this.swept(a,offset,t)
  a.offset=offset;a.stamp=t;a.report=structuredClone(r)
  if(recorded&&a.status==='moving')this.schedule(d,a,t+(route.stops[a.stop].at-offset))
  this.publish(d)
  return true
 }
 work(target:string,through=this.clock.now().instant):WorkReceipt[]{
  if(!Number.isSafeInteger(through)||through>this.clock.now().instant)return []
  const facts=new Map<string,WorkReceipt>()
  const add=(r:WorkReceipt)=>{
   if(r.target!==target)return
   if(r.instant<=through)facts.set(r.id,r)
   else if(r.spans){
    const spans=throughTime(r.spans,through)
    if(spans.length){
     // An earlier read must not expose the full, later treatment amount.
     const adapter=this.owners.get(r.owner)?.adapter,trip=this.trips.get(r.order)
     if(adapter&&capable(adapter)&&trip){
      const unit=this.units.get(r.unit)!,call=trip.request.calls[r.call]
      const q=input(adapter,unit,call,through,[],spans,true)
      facts.set(r.id,effect(adapter,trip.request,r.call,q))
     }else facts.set(r.id,{...r,instant:through,spans,partial:true,delta:null})
    }
   }
  }
  for(const {adapter,journal} of this.owners.values()){
   if(capable(adapter))for(const r of adapter.readTarget(target,through).receipts)add(r)
   for(const p of journal.pending)add(p.receipt)
  }
  for(const r of this.parked.values())for(const p of r.journal?.pending??[])add(p.receipt)
  const active=this.operations.get(target)
  if(active){
   const o=this.trips.get(active)?.request
   const a=o&&{...this.states.get(o.unit)!}
   if(o&&a?.spans&&o.calls[a.call]?.target===target){
    this.swept(a,this.offset(a,this.now),this.now)
    a.spans=throughTime(a.spans,through)
    if(a.spans.length){
     const {adapter,q}=this.prepareWork(a,this.draft(),a.call,through-this.epoch,true)
     add(effect(adapter,o,a.call,q))
    }
   }
  }
  return structuredClone([...facts.values()].sort((a,b)=>a.instant-b.instant||(a.id<b.id?-1:a.id>b.id?1:0)))
 }
 acknowledge(receiptId:string){
  this.guard()
  const r=this.owners.get(receiptId.split('/')[0])
  if(!r||!capable(r.adapter)||!acknowledge(r.journal,receiptId,r.adapter,this.clock.now().instant))return false
  if(!this.flushing)this.options.checkpoint?.()
  return true
 }
 // Persist authority before offering deltas. The target owns its own durable
 // transaction. A thrown, refused or unverified write leaves the receipt here.
 flush(){
  this.deliver(true)
 }
 // A host flush is itself the checkpoint. Only retry records that already
 // reached storage, without asking the host to save recursively.
 hostSave(){
  if(this.storage==='durable')this.deliver(false)
  return this.save()
 }
 private deliver(checkpoint:boolean){
  if(this.flushing||this.stopped)return
  this.flushing=true
  try{
   if(checkpoint)this.options.checkpoint?.()
   if(this.options.checkpoint&&this.storage!=='durable')return
   let changed=false
   for(const {adapter,journal} of this.owners.values())if(capable(adapter)){
    for(const {receipt:r} of [...journal.pending])try{
     if(this.acknowledge(r.id)||adapter.applyReceipt(structuredClone(r))&&this.acknowledge(r.id))changed=true
    }catch{/* Retry at the next explicit flush. */}
   }
   if(changed&&checkpoint)this.options.checkpoint?.()
  }finally{this.flushing=false}
 }
 // Keep the supplied roster separate from the admitted-unit index so
 // coverage checks can reconcile both directions, including empty operators.
 sources(){
  const orders=new Map<string,Order[]>()
  for(const {request:o} of this.trips.values()){
   const group=orders.get(o.owner)??[]
   group.push(o);orders.set(o.owner,group)
  }
  return structuredClone([...this.owners].map(([owner,r])=>({owner,manifest:r.manifest,orders:orders.get(owner)??[]})))
 }
 inventory(){
  return [...this.states.values()].map(a=>{
   const {manifest:m}=this.owners.get(a.owner)!,u=this.units.get(a.id)!
   const o=a.order?this.trips.get(a.order)?.request:undefined
   return {owner:a.owner,source:m.source,generation:m.generation,coverage:[...m.coverage],unit:u.id,
    vehicle:u.vehicle,kind:u.kind,depot:u.depot,shift:u.shift,status:a.status,
    reason:!u.crew.length?'unstaffed':u.available===false?'unavailable':a.reason,
    route:this.links.get(a.id)?.route?.pieces.map(({edge:e})=>({
     id:e.id,row:e.row,support:e.support,direction:(e.direction??1)*(e.reverse?-1:1)})),
    support:u.pose.support,order:a.order,stops:o?.calls.map(c=>({id:c.id,support:c.pose.support,
     direction:c.blade&&Math.sign(c.blade.to-c.blade.from)}))??[]}
  }).sort((a,b)=>a.unit<b.unit?-1:1)
 }
 on(event:Transition|'*',listener:(e:Notice)=>void){
  this.guard()
  const set=this.listeners.get(event)??new Set()
  this.listeners.set(event,set);set.add(listener)
  return ()=>{set.delete(listener);if(!set.size&&this.listeners.get(event)===set)this.listeners.delete(event)}
 }
 counters(){return {...this.counts}}
 stats(){
  const journals=[...this.owners.values(),...this.parked.values()].flatMap(o=>o.journal?[o.journal]:[])
  const pending=journals.reduce((n,j)=>n+j.pending.length,0)
  const durable=journals.reduce((n,j)=>n+j.high+j.sparse.length,0)
  return {...this.counts,parked:this.parked.size,storage:this.storage,stateBytes:new TextEncoder().encode(JSON.stringify(this.save())).length,operators:this.owners.size,remote:this.units.size-this.bodies.active.size,live:this.bodies.active.size,sceneObjects:this.bodies.active.size,
   transfers:{...this.bodies.counts,staged:this.bodies.staged,pending:this.bodies.pending},receipts:pending+durable,pending,durable,operations:this.operations.size,
   active:[...this.states.values()].filter(a=>!['idle','arrived'].includes(a.status)).length,
   queued:this.deadlines.heap.length,queuedReads:this.jobs.size,handles:this.links.size,
   reservations:this.locks.size,indexedPages:this.pages.size,subscriptions:this.listeners.size}
 }
 stop(){
  if(this.stopped)return
  this.stopped=true
  for(const id of this.bodies.active)this.bodies.leave(this.group(id))
  this.bodies.stop()
  for(const remove of this.cleanup.splice(0).reverse())try{remove()}catch{console.warn('City service cleanup failed')}
  for(const link of this.links.values())try{this.nav.cancel(link.handle)}catch{console.warn('Service route cleanup failed')}
  this.parked.clear();this.links.clear();this.units.clear();this.membership.clear();this.owners.clear();this.states.clear()
  this.trips.clear();this.listeners.clear();this.jobs.clear();this.pages.clear();this.coverage.clear()
  this.incoming.clear();this.resident.clear();this.dirty.clear()
  this.locks.clear();this.waiters.clear();this.deadlines=queue();this.cancels=queue();this.operations.clear();this.pending=undefined
 }
}
