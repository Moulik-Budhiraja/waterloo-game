import {amber,advance,colour,initial,span,type Phase} from './fixed.ts'
import {cycle,green,heads,movements,revision,site,walk,walks,yellow,type Group,type Plan} from './plan.ts'
import type {GameClock} from '../game-clock/index.ts'
import {windowWait,type Window} from '../navigation/search.ts'

export type Role='walk'|'drive'|'ride'
export type Ticket={
 owner:string,actor:string,role:Role,support:string,direction:1|-1,generation:number,revision:number
}
type Change={event:string,site:string,movement:string,ticket:string,actor:string,revision:number,generation:number,instant:number,tick:number,reason:string}
export const key=(a:Ticket)=>JSON.stringify([a.owner,a.actor,a.role,a.direction,a.generation,a.revision])
const lamps={green:0,amber:1,red:2}
const unknown=(reason:string)=>Object.freeze({status:'unknown' as const,reason,allowed:false as const})
const minor='cross:2923'
const turn='stop:9:4'
const inbound='stop:17:1'

// The current road owner supplies through lanes, one northbound turn and a
// southbound merge. A turn also intersects the walk parallel to its approach.
export function conflict(a:string,b:string,turning=false){
 return movements.get(a)!==movements.get(b)||
  (a===inbound&&b==='cross:2922'||b===inbound&&a==='cross:2922')||
  turning&&(a===turn&&b===minor||b===turn&&a===minor)
}
export class Controller{
 plan:Plan
 phase:Phase
 generation:number
 tick=0
 stale=0
 private lenses:Float32Array
 private previous=''
 private lastService=''
 private held=new Map<string,string>()
 private turns=new Set<string>()
 private blocked=new Set<string>()
 private offers=new Map<string,string>()
 private exercise?:{normal:Phase,projection:number}
 private waiting=new Map<string,{ticket:Ticket,stage:string,latched:boolean}>()
 private listeners=new Map<string,Set<(event:Change)=>void>>()
 private invalidate:()=>void
 private stopped=false
 private residual=0
 private clock?:GameClock
 constructor(plan:Plan,instant:number,elapsed:number,lenses=new Float32Array(8),generation=1,invalidate=()=>{}){
  this.plan=plan;this.phase=initial(instant,elapsed);this.generation=generation
  this.lenses=lenses;this.invalidate=invalidate
  this.publish()
 }
 get ready(){return !this.stopped}
 private emit(event:string,movement='',ticket='',reason=''){
  const actor=this.waiting.get(ticket)?.ticket.actor??ticket
  const row=Object.freeze({event,site,movement,actor,ticket,revision,generation:this.generation,instant:this.phase.instant,tick:this.tick,reason})
  for(const name of [event,'*'])for(const listener of this.listeners.get(name)??[])try{listener(row)}catch(e){console.error(e)}
 }
 on(event:string,listener:(event:Change)=>void){
  const set=this.listeners.get(event)??new Set()
  this.listeners.set(event,set);set.add(listener)
  return ()=>{set.delete(listener);if(!set.size&&this.listeners.get(event)===set)this.listeners.delete(event)}
 }
 private changed(){
  this.invalidate()
  this.clock?.invalidate()
 }
 private publish(){
  this.offers.clear()
  const p=this.phase
  for(const h of heads)this.lenses[h.slot]=lamps[colour(p,h.group)]
  const status=p.group+':'+colour(p,p.group)
  if(status!==this.previous){this.previous=status;this.emit('phaseChanged','', '',status)}
  const served=p.start+':'+p.serving.join()
  if(served!==this.lastService){
   this.lastService=served
   for(const [id,{stage}] of this.waiting){
    if(!p.calls[id]){
     this.emit('served',stage,id)
     this.waiting.delete(id)
    }
   }
  }
 }
 bind(clock:GameClock){
  this.clock=clock
  const remove=clock.participate<Phase>('junctions',{
   snapshot:()=>this.exercise?.normal??this.phase,
   nextBoundary:()=>null,
   advance:(from,to,p)=>advance(p,p.instant+to-from,this.held.values()),
   reduce(){},
   validate:p=>Number.isSafeInteger(p.instant)&&p.start<=p.instant,
   commit:p=>{if(this.exercise)this.exercise.normal=p;else this.phase=p},
   restore:p=>{if(this.exercise)this.exercise.normal=p;else this.phase=p}
  })
  const off=clock.subscribe('junctions',r=>{
   if('kind' in r)return
   this.tick++;this.publish()
   if(r.reason!=='tick')this.invalidate()
  })
  return ()=>{off();remove();this.clock=undefined}
 }
 // The game clock projects duty/ION onto a separate service date. Its
 // eventual settlement is a normal clock transaction and must count once.
 projection(range?:{from:number,to:number}){
  if(range){
   if(!this.exercise){
    this.exercise={normal:this.phase,projection:range.from}
    this.phase=structuredClone(this.phase)
   }
   const delta=range.to-this.exercise.projection
   if(delta>0){this.step(delta/1000);this.exercise.projection=range.to}
  }else if(this.exercise){
   this.phase=this.exercise.normal;this.exercise=undefined;this.publish()
  }
 }
 step(seconds:number){
  if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid step')
  if(!seconds||this.stopped)return
  const total=this.residual+seconds*1000,delta=Math.round(total)
  advance(this.phase,this.phase.instant+delta,this.held.values())
  this.residual=total-delta;this.tick++;this.publish()
 }
 reset(instant:number,g:Group,recall=false){
  this.exercise=undefined
  this.phase=initial(instant,g*span(0),recall)
  this.held.clear();this.turns.clear();this.waiting.clear();this.blocked.clear()
  this.tick=this.stale=this.residual=0;this.generation++
  this.previous=this.lastService=''
  this.changed();this.publish()
 }
 controllerAt(id=site,instant=this.phase.instant){
  if(id!==site)return unknown('unmapped controller')
  const p=this.phase
  if(this.stopped||instant!==p.instant)return Object.freeze({status:'stale',reason:'not the committed tick'} as const)
  const t=p.instant-p.start,g=p.group
  const due=[green[g],green[g]+yellow,span(g)].find(n=>n>t)
  let earliest=due?p.start+due:null
  for(const id of p.serving){
   const end=walk+this.plan.times[walks.indexOf(id)].flashing
   if(t<end)earliest=Math.min(earliest??Infinity,p.start+(t<walk?walk:(Math.floor(t/500)+1)*500))
  }
  return Object.freeze({status:'known',site,aliases:Object.freeze([site,'Waterloo/University Ave W/Phillip St']),
   generation:this.generation,revision,tick:this.tick,instant,phase:g,band:'fixed',confidence:'inferred',fault:null,
   A:colour(p,0),B:colour(p,1),arrow:null,rail:false,earliestChange:earliest,
   reason:p.held?'occupied clearance':'fixed service'} as const)
 }
 aspect(movement:string,role:Role,instant=this.phase.instant){
  const g=movements.get(movement),i=walks.indexOf(movement)
  if(g===undefined||(i>=0)!==(role==='walk')||!['walk','drive','ride'].includes(role))return unknown('no legal association')
  const view=this.controllerAt(site,instant)
  if(view.status!=='known')return unknown(view.reason)
  const p=this.phase,t=p.instant-p.start,circle=colour(p,g)
  const served=i>=0&&p.serving.includes(movement)&&circle==='green'
  const remaining=served?walk+this.plan.times[i].flashing-t:0
  const signal=served&&t<walk?'walk':remaining>0?'flash':'hand'
  const allowed=i>=0?signal==='walk':circle==='green'
  return Object.freeze({...view,movement,role,circle,bicycle:i<0?circle:null,walk:signal,
   lit:signal!=='flash'||t%1000<500,digits:signal==='flash'?Math.ceil(remaining/1000):null,
   allowed,reason:allowed?'indicated':i>=0?signal:circle} as const)
 }
 conflicts(movement:string,rev=revision){
  if(rev!==revision||!movements.has(movement))return unknown('missing movement or revision')
  return Object.freeze({status:'known',ids:Object.freeze([...movements.keys()].filter(id=>conflict(movement,id,true)))})
 }
 locks(){return this.held.values()}
 occupancy(id=site,tick=this.tick){
  if(id!==site||tick!==this.tick)return unknown('missing site or tick')
  return Object.freeze([...this.held].map(([actor,movement])=>Object.freeze({actor,movement})))
 }
 private busy(movement:string,turning=false){
  for(const [actor,id] of this.held)if(conflict(movement,id,turning||this.turns.has(actor)))return true
  return false
 }
 gate(movement:string,turning=false){
  const pedestrian=walks.includes(movement),aspect=this.aspect(movement,pedestrian?'walk':'drive')
  const protect=(turning&&movement===turn&&this.protected(minor))||(movement===inbound&&this.protected('cross:2922'))
  return {walk:aspect.allowed,conflict:this.busy(movement,turning)||protect,exit:!this.blocked.has(movement),
   denied:aspect.status!=='known',available:true}
 }
 private protected(id:string){
  const a=this.aspect(id,'walk')
  return a.status==='known'&&a.walk!=='hand'
 }
 window(movement:string,elapsed:number):Window{
  const p=this.phase,g=movements.get(movement)!,isWalk=walks.includes(movement)
  const duration=isWalk?walk:green[g]
  const start=p.held?p.instant+(p.group===g?span(g===0?1:0):0):p.start+(p.group===g?0:span(p.group))
  const missed=isWalk&&p.group===g&&!p.serving.includes(movement)&&p.instant>p.start
  return {start:elapsed+(start-p.instant)/1000,duration:duration/1000,period:cycle/1000,
   ...missed?{notBefore:elapsed+(start+cycle-p.instant)/1000}:{},
   unknownWait:p.held||this.busy(movement)||this.blocked.has(movement)||
    isWalk&&!(p.recall&&!g||p.serving.includes(movement)||Object.values(p.calls).includes(movement))}
 }
 forecast(movement:string,arrival:number,profile:{mode:Role}){
  if(!Number.isSafeInteger(arrival)||arrival<this.phase.instant||this.aspect(movement,profile.mode).status!=='known')return unknown('invalid forecast')
  const w=this.window(movement,0),wait=windowWait(w,(arrival-this.phase.instant)/1000)
  return Object.freeze({status:'known',wait,firstEligible:w.unknownWait?null:arrival+Math.round(wait*1000),
   unknownWait:w.unknownWait,recheck:true,reason:w.unknownWait?'lower bound':'fixed window'})
 }
 private valid(ticket:Ticket,id:string,tick=this.tick){
  const ok=!this.stopped&&ticket.generation===this.generation&&ticket.revision===revision&&tick===this.tick&&
    typeof ticket.owner==='string'&&ticket.owner.length>0&&typeof ticket.actor==='string'&&ticket.actor.length>0&&movements.has(id)&&
    (walks.includes(id)?ticket.role==='walk'&&ticket.support==='ground'&&(ticket.direction===1||ticket.direction===-1):
    (ticket.role==='drive'||ticket.role==='ride')&&ticket.direction===1&&ticket.support==='lane:'+id.split(':')[1])
  if(!ok)this.stale++
  return ok
 }
 call(stage:string,ticket:Ticket,kind:'waiting'|'button'='waiting'){
  if(!walks.includes(stage)||kind!=='waiting'&&kind!=='button'||!this.valid(ticket,stage))return false
  const p=this.phase,id=key(ticket)
  if(p.calls[id])return p.calls[id]===stage
  if(p.group===movements.get(stage)&&p.instant-p.start<walk&&!p.held&&(p.start===p.instant||p.serving.includes(stage))){
   if(!p.serving.includes(stage)){
    p.serving.push(stage);this.changed();this.emit('served',stage,id)
   }
   return true
  }
  p.calls[id]=stage
  this.waiting.set(id,{ticket:{...ticket},stage,latched:kind==='button'})
  this.changed();this.emit('callAccepted',stage,id)
  return true
 }
 withdraw(ticket:Ticket){
  const id=key(ticket),stage=this.phase.calls[id],offer=this.offers.get(id)
  if(!stage&&!offer||!this.valid(ticket,stage??offer!))return false
  if(offer)this.offers.delete(id)
  if(!this.waiting.has(id)||this.waiting.get(id)?.latched)return !!offer
  delete this.phase.calls[id];this.waiting.delete(id);this.changed();this.emit('interrupted',stage,id)
  return true
 }
 requestEntry(actor:Ticket,movement:string,exit:boolean,tick=this.tick){
  if(!this.valid(actor,movement,tick))return false
  const id=key(actor),q=this.gate(movement),prior=this.offers.get(id)
  if(prior&&prior!==movement)return false
  const grant=exit===true&&q.exit&&q.walk&&!q.conflict
  if(grant){
   if(!prior)this.emit('granted',movement,id)
   this.offers.set(id,movement)
  }else{
   this.offers.delete(id)
   this.emit('refused',movement,id,!exit||!q.exit?'exit':q.conflict?'occupied':'indication')
  }
  return grant
 }
 acknowledge(ticket:Ticket,event:'entered'|'cleared',pose:{movement:string},tick:number){
  const id=key(ticket)
  if(!this.valid(ticket,pose.movement,tick))return false
  if(event==='entered'&&this.held.get(id)!==pose.movement&&this.offers.get(id)!==pose.movement)return false
  if(event!=='entered'&&event!=='cleared')return false
  return this.observe(ticket,pose.movement,event==='entered',tick)
 }
 // A cancelled trip can still own a physical sweep. Only the body owner
 // reports its rear clear. Do not release on ticket withdrawal or elapsed time.
 observe(actor:Ticket,movement:string,present:boolean,tick=this.tick,turning=false,authorized?:boolean){
  if(typeof present!=='boolean'||!this.valid(actor,movement,tick))return false
  const id=key(actor),prior=this.held.get(id)
  if(prior&&prior!==movement)return false
  if(present===!!prior)return true
  if(present){
   const q=this.gate(movement)
   const legal=authorized??(q.walk&&q.exit&&!q.conflict)
   this.offers.delete(id)
   this.held.set(id,movement)
   if(turning)this.turns.add(id)
   this.emit('entered',movement,id)
   if(!legal)this.emit('violation',movement,id)
  }else{
   this.held.delete(id);this.turns.delete(id);this.emit('cleared',movement,id)
   if(this.phase.held){advance(this.phase,this.phase.instant,this.held.values());this.publish()}
  }
  this.changed()
  return true
 }
 setExit(id:string,clear:boolean){
  if(!movements.has(id))throw Error('Unknown exit')
  if(clear)this.blocked.delete(id);else this.blocked.add(id)
  this.changed()
 }
 permit(id:string,gap:number,speed:number,turning=false,at=this.phase){
  const g=movements.get(id)
  if(g===undefined||walks.includes(id))return
  const q=this.gate(id,turning)
  if(q.conflict||!q.exit)return false
  const light=colour(at,g)
  return light==='green'||light==='amber'&&amber(gap,speed,(at.start+green[g]+yellow-at.instant)/1000)
 }
 stats(){
  return {bindings:Number(!this.stopped),groups:2,timers:0,queued:Object.keys(this.phase.calls).length,occupied:this.held.size,
   grants:this.offers.size,readers:this.listeners.size,stale:this.stale,retainedBytes:this.lenses.byteLength}
 }
 stop(){
  this.stopped=true;this.offers.clear();this.lenses.fill(-1);this.listeners.clear();this.waiting.clear();this.held.clear();this.turns.clear();this.blocked.clear()
 }
}
