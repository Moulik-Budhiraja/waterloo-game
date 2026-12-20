import type {GameClock,Participant} from '../game-clock/index.ts'
import {max} from '../game-clock/calendar.ts'
import type {Handle,Navigation,Pose,Itinerary,Request} from '../navigation/index.ts'
import {key,type AreaKey,type WorldStreaming} from '../world-streaming/index.ts'
import {validate} from '../feature-modules/storage.ts'
import {certify,sample,sweep,type Target,type Route} from './route.ts'
import {accepts,type Saved,type SavedOwner} from './save.ts'
import type {Frame} from '../feature-modules/index.ts'
import {queue,schedule,type Queue} from './queue.ts'
import {members,validateManifest,validateOrder,type Adapter,type Notice,type Operator,type Order,type Unit,type UnitSnapshot,type Transition,type WorkReceipt} from './types.ts'
export type * from './types.ts'

export const id='offscreen-city-simulation'
type Registration={manifest:Operator,adapter:Adapter,sequence:number}
type Anchor={
 id:string,owner:string,revision:number,status:UnitSnapshot['status'],order?:string,call:number,target:number,
 pose:Pose,base:number,stamp:number,offset:number,stop:number,departed:boolean,
 gate?:string,reason?:string,edge?:string,lane?:number,row?:number,yaw?:number,cancelling?:boolean,replan?:string
}
type Trip={request:Order,targets:Target[]}
type Link={handle:Handle,route?:Route,cursor?:ReturnType<Navigation['cursor']>,revision:number,decision:number}
type Draft={
 queue:Queue,locks:Map<string,string>,waiters:Map<string,Set<string>>,
 changes:Map<string,Anchor>,events:Notice[],boundaries:number
}
type Options={
 checkpoint?:()=>void,signal?:AbortSignal,saved?:Saved,local?:Frame['local'],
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
 private locks=new Map<string,string>()
 private waiters=new Map<string,Set<string>>()
 private pending?:Draft
 private counts={anchors:0,boundaries:0,inspections:0,lateDiscards:0}
 constructor(clock:GameClock,nav:Navigation,world:WorldStreaming,options:Options={}){
  this.nav=nav;this.clock=clock;this.options=options;this.epoch=clock.now().instant
  try{
   options.signal?.throwIfAborted()
   this.local=options.local
   if(options.saved){
    if(!accepts(options.saved))throw Error('Invalid service save')
    for(const record of structuredClone(options.saved.owners))this.parked.set(record.owner,record)
   }
   const abort=()=>this.stop()
   options.signal?.addEventListener('abort',abort,{once:true})
   this.cleanup.push(()=>options.signal?.removeEventListener('abort',abort))
   this.cleanup.push(clock.participate(id,this.participant()))
   this.cleanup.push(clock.subscribe(id,message=>{
    if('reached' in message&&this.pending){
     const d=this.pending;this.pending=undefined;this.publish(d)
    }
   }))
   this.cleanup.push(nav.on('invalidated',e=>{
    const link=this.links.get(e.actor)
    if(link?.handle.generation===e.generation)this.invalidate(e.actor,e.reason??'route changed')
   }))
   this.cleanup.push(world.register({id,layer:'city-services',stage:(page,signal)=>{
    signal.throwIfAborted()
    // Abstract units neither own nor load scenery. Page snapshots are views
    // of the current committed clock, including late registrations.
    let active=false
    const remove=()=>{active=false}
    return {publish:()=>{active=true},rollback:remove,dispose:remove,
     snapshot:()=>active?this.area(page.key):[]}
   }}))
  }catch(error){this.stop();throw error}
 }
 update(frame:Frame){
  if(frame.tick<=this.tick||this.stopped)return
  this.tick=frame.tick;this.local=frame.local
 }
 private get now(){return this.clock.now().instant-this.epoch}
 private guard(){if(this.stopped)throw Error('Stopped city services')}
 private draft():Draft{
  return {queue:this.deadlines,locks:this.locks,waiters:this.waiters,changes:new Map(),events:[],boundaries:0}
 }
 private participant():Participant<Draft>{
  return {
   due:(_,through)=>{
    this.counts.inspections++
    return !!this.deadlines.heap.length&&this.deadlines.heap[0].time<=through-this.epoch
   },
   snapshot:()=>this.draft(),
   nextBoundary:(_,through,d)=>{
    const top=d.queue.heap[0]
    if(!top||top.time>through-this.epoch)return null
    return {id:'movement',instant:this.epoch+Math.ceil(top.time)}
   },
   advance(){/* Position is a function of the anchor and committed clock. */},
   reduce:(event,d,view)=>{
    const t=event.instant-this.epoch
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
  return a.offset+(a.status==='moving'?Math.max(0,t-a.stamp):0)
 }
 private read(a:Anchor,t:number):UnitSnapshot{
  const route=this.links.get(a.id)?.route,offset=this.offset(a,t)
  const p=route&&sample(route,offset)
  const eta=a.status==='moving'&&route&&!route.more&&!route.stops.slice(a.stop).some(s=>s.gate||s.opens!==undefined)
   ?this.epoch+Math.ceil(t+(route.ms-offset)):undefined
  const metres=a.base+(p?.metres??0)
  return {id:a.id,owner:a.owner,kind:this.units.get(a.id)!.kind,order:a.order,revision:a.revision,
   instant:this.epoch+Math.ceil(t),eta:eta!==undefined&&eta<=max?eta:undefined,status:a.status,pose:p?.pose??a.pose,metres,
   speed:a.status==='moving'?p?.speed??0:0,remaining:route?route.metres-(p?.metres??0):a.status==='arrived'?0:undefined,
   edge:p?.edge??a.edge,lane:p?.lane??a.lane,row:p?.row??a.row,yaw:p?.yaw??a.yaw,
   gate:a.gate,reason:a.reason,call:a.call}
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
  const route=this.links.get(unit)?.route,profile=this.units.get(unit)!.profile
  const end=a.status==='moving'?route!.stops[a.stop].at:a.offset
  const radius=profile.mode==='drive'?(profile.length??4.736)/2:profile.radius??.3
  const keys=sweep(route,this.read(a,a.stamp).pose,a.offset,end,radius)
  this.coverage.set(unit,keys)
  for(const k of keys){
   const page=this.pages.get(k)??new Set<string>()
   page.add(unit);this.pages.set(k,page)
  }
 }
 private publish(d:Draft,start=true){
  this.deadlines=d.queue;this.locks=d.locks;this.waiters=d.waiters
  this.counts.boundaries+=d.boundaries
  for(const [unit,a] of d.changes){
   this.states.set(unit,a)
   const link=this.links.get(unit)
   if(link?.route&&link.cursor&&a.offset/1000>link.cursor.current().time){
    const {metres,pose}=sample(link.route,a.offset)
    link.cursor.advance(unit,1,pose,metres,a.offset/1000)
   }
   if(a.status==='arrived'||a.status==='idle'||a.status==='suspended'||a.status==='planning'&&link?.route){
    this.detach(a)
   }
   this.index(unit,a)
  }
  if(d.events.some(e=>e.event==='released'))this.options.checkpoint?.()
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
  this.wake(d,gate,t)
 }
 private finishCancel(d:Draft,a:Anchor,t:number){
  a.cancelling=false;a.status='idle';a.gate=undefined;a.reason=undefined
  this.notice(d,a,t,'cancelled')
  this.notice(d,a,t,'released')
  a.order=undefined
 }
 private run(d:Draft,a:Anchor,time:number,interrupt?:(reason:string)=>void){
  const route=this.links.get(a.id)!.route!,trip=this.trips.get(a.order!)!
  const {request:o}=trip
  d.boundaries++
  if(a.status==='moving')a.offset=route.stops[a.stop].at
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
     a.call=target.call+1
     a.status='arrived'
     this.notice(d,a,time,'arrived')
     if(o.calls[target.call].operation){
      a.status='suspended';a.reason='work requires service owner'
      this.notice(d,a,time,'suspended');interrupt?.(a.reason);return
     }
    }
   }
   if(gate||opens!==undefined){
    const opening=opens===undefined?time:this.links.get(a.id)!.decision+opens
    let ready=time>=opening,recheck=ready?undefined:opening
    if(ready&&gate){
     const held=d.locks.get(gate)
     const grant=this.owners.get(a.owner)!.adapter.gate?.(gate,a.id,instant,this.local)
     ready=(!held||held===a.id)&&this.nav.available(gate)&&grant?.open===true
     if(!ready&&grant?.recheck!==undefined&&Number.isSafeInteger(grant.recheck)&&grant.recheck>instant)
      recheck=grant.recheck-this.epoch
     if(ready)d.locks.set(gate,a.id)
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
   const route=certify(answer,a.pose,request.profile,trip.targets.slice(a.target),request.departure)
   link.route=route
   link.cursor=this.nav.cursor(unit,a.pose,{...answer,seconds:route.ms/1000,metres:route.metres})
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
 async drain(){while(this.jobs.size)await Promise.all(this.jobs)}
 private invalidate(unit:string,reason:string){
  const a=this.states.get(unit)!
  if(a.status==='arrived'||a.status==='idle')return
  const t=this.now,d=this.draft(),next=this.edit(d,unit)
  if([...d.locks.values()].includes(unit)){
   // Retain the occupied sweep and certified exit. Replan only on clearance.
   next.replan=reason
   this.notice(d,next,t,'invalidated')
   this.publish(d,false)
   return
  }
  next.offset=this.offset(a,t);next.stamp=t
  next.status='planning';next.reason=reason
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
   const a=this.states.get(unit.id)!
   return a.revision?[{unit,state:this.read(a,this.now),target:a.target,departed:a.departed}]:[]
  })
  return {owner,source,generation,orders,units:changed}
 }
 save():Saved{
  const owners=[...this.parked.values()]
  for(const [owner,r] of this.owners)if(r.sequence)owners.push(this.snapshotOperator(owner))
  return JSON.parse(JSON.stringify({owners}))
 }
 registerOperator(owner:string,manifest:Operator,adapter:Adapter={}){
  this.guard()
  validate(manifest);validateManifest(owner,manifest)
  if(this.owners.has(owner))throw Error('Duplicate operator')
  const incoming=new Set<string>()
  for(const u of manifest.units){
   if(this.units.has(u.id))throw Error('Duplicate unit')
   for(const ref of new Set([u.id,...members(u)])){
    if(this.membership.has(ref)||incoming.has(ref))throw Error('Duplicate custody')
    incoming.add(ref)
   }
   if(u.shift)this.clock.active(u.shift)
  }
  for(const r of this.parked.values())if(r.owner!==owner){
   for(const {unit} of r.units)if([unit.id,...members(unit)].some(ref=>incoming.has(ref)))throw Error('Suspended custody')
  }
  const saved=this.parked.get(owner)
  const restore=new Map(saved?.units.map(s=>[s.unit.id,s]))
  if(saved){
   if(saved.generation!==manifest.generation||saved.source!==manifest.source)throw Error('Stale manifest')
   const roster=new Map(manifest.units.map(u=>[u.id,u]))
   for(const {unit} of saved.units){
    const current=roster.get(unit.id)
    if(!current||current.kind!==unit.kind||JSON.stringify(members(current))!==JSON.stringify(members(unit)))
     throw Error('Changed custody')
   }
   for(const o of saved.orders){
    if(this.trips.has(o.id))throw Error('Conflicting order')
    validateOrder(o,roster.get(o.unit)!)
   }
   for(const request of saved.orders)this.trips.set(request.id,{request,targets:targets(request)})
   this.parked.delete(owner)
  }
  const registration={manifest:structuredClone(manifest),adapter,sequence:saved?.orders.length??0}
  this.owners.set(owner,registration)
  for(const ref of incoming)this.membership.add(ref)
  for(const u of registration.manifest.units){
   const a:Anchor={id:u.id,owner,revision:0,status:'idle',call:0,target:0,pose:u.pose,yaw:u.yaw,base:0,stamp:this.now,offset:0,stop:0,departed:false}
   const prior=restore.get(u.id)
   if(prior){
    const {state:s,target,departed}=prior
    const resume=['planning','moving','waiting'].includes(s.status)
    Object.assign(a,{pose:s.pose,base:s.metres,lane:s.lane,edge:s.edge,row:s.row,yaw:s.yaw,call:s.call,target,departed,
     order:s.order,revision:s.revision+Number(resume),status:resume?'planning':s.status,reason:s.reason})
   }
   this.units.set(u.id,u);this.states.set(u.id,a);this.index(u.id,a)
  }
  for(const unit of restore.keys()){
   const a=this.states.get(unit)!
   if(a.status==='planning')this.plan(a)
  }
  return ()=>{
   if(this.owners.get(owner)!==registration)return
   if(registration.sequence)this.parked.set(owner,this.snapshotOperator(owner))
   for(const u of registration.manifest.units){
    const a=this.states.get(u.id)!
    this.detach(a);this.index(u.id)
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
   for(const ref of incoming)this.membership.delete(ref)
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
  const request=structuredClone(order)
  const d=this.draft(),state=this.edit(d,a.id)
  Object.assign(state,{revision:a.revision+1,status:'planning',order:order.id,call:0,target:0,base:0,
   stamp:this.now,offset:0,stop:0,departed:false,reason:undefined})
  owner.sequence=order.sequence
  this.trips.set(order.id,{request,targets:targets(request)})
  this.notice(d,state,this.now,'assigned');this.publish(d)
  return order.id
 }
 cancel(owner:string,order:string,revision:number){
  this.guard()
  const trip=this.trips.get(order),a=trip&&this.states.get(trip.request.unit)
  if(!a||a.owner!==owner||a.order!==order||a.revision!==revision||a.cancelling||a.status==='arrived')return false
  const d=this.draft(),state=this.edit(d,a.id)
  if([...d.locks.values()].includes(a.id))state.cancelling=true
  else{
   schedule(d.queue,a.id);state.offset=this.offset(a,this.now);state.stamp=this.now
   if(a.gate){
    const set=d.waiters.get(a.gate)
    set?.delete(a.id);if(!set?.size)d.waiters.delete(a.gate)
   }
   state.revision++
   this.finishCancel(d,state,this.now)
  }
  this.publish(d);return true
 }
 resume(order:string,revision:number){
  this.guard()
  const trip=this.trips.get(order),a=trip&&this.states.get(trip.request.unit)
  if(!trip||!a||a.order!==order||a.revision!==revision||a.status!=='suspended'||a.target>=trip.targets.length)return false
  this.check(trip.request)
  if(a.reason==='work requires service owner')return false
  const d=this.draft(),state=this.edit(d,a.id)
  state.revision++;state.stamp=this.now;state.status='planning';state.reason=undefined;state.departed=false
  this.notice(d,state,this.now,'resumed');this.publish(d)
  return true
 }
 // Remote travel is the sole writer until a live controller is enrolled.
 progress(_unit:string,_revision:number,_report:unknown){return false}
 work(_target:string,_through:number):WorkReceipt[]{return []}
 acknowledge(_receiptId:string){return false}
 on(event:Transition|'*',listener:(e:Notice)=>void){
  this.guard()
  const set=this.listeners.get(event)??new Set()
  this.listeners.set(event,set);set.add(listener)
  return ()=>{set.delete(listener);if(!set.size&&this.listeners.get(event)===set)this.listeners.delete(event)}
 }
 stats(){
  return {...this.counts,parked:this.parked.size,storage:this.storage,stateBytes:new TextEncoder().encode(JSON.stringify(this.save())).length,operators:this.owners.size,remote:this.units.size,live:0,sceneObjects:0,receipts:0,
   active:[...this.states.values()].filter(a=>!['idle','arrived'].includes(a.status)).length,
   queued:this.deadlines.heap.length,queuedReads:this.jobs.size,handles:this.links.size,
   reservations:this.locks.size,indexedPages:this.pages.size,subscriptions:this.listeners.size}
 }
 stop(){
  if(this.stopped)return
  this.stopped=true
  for(const remove of this.cleanup.splice(0).reverse())try{remove()}catch{console.warn('City service cleanup failed')}
  for(const link of this.links.values())this.nav.cancel(link.handle)
  this.parked.clear();this.links.clear();this.units.clear();this.membership.clear();this.owners.clear();this.states.clear()
  this.trips.clear();this.listeners.clear();this.jobs.clear();this.pages.clear();this.coverage.clear()
  this.locks.clear();this.waiters.clear();this.deadlines=queue();this.pending=undefined
 }
}
