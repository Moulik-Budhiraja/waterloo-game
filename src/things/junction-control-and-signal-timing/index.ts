import {amber,advance,amberMs,budget,colour,deadline,departure,initial,period,span,type Phase,type Settings} from './fixed.ts'
import {movements,revision,walk,west,type Group,type Plan} from './plan.ts'
import {stopPassed,sweep,turnAllowed,zone,type Approach,type TurnCheck} from './turns.ts'
import {Staging,type Batch} from './staging.ts'
import type {GameClock,Civil} from '../game-clock/index.ts'
import {windowWait,type Window} from '../navigation/search.ts'

export type Role='walk'|'drive'|'ride'
export type Ticket={
 owner:string,actor:string,role:Role,support:string,direction:1|-1,generation:number,revision:number
}
type Change={event:string,site:string,movement:string,ticket:string,actor:string,revision:number,generation:number,instant:number,tick:number,reason:string}
export const key=(a:Ticket)=>JSON.stringify([a.owner,a.actor,a.role,a.direction,a.generation,a.revision])
const lamps={green:0,amber:1,red:2,flash:2,dark:3}
export const peakAt=({dayOfWeek:d,holidays,minuteOfDay:m}:Civil)=>d>0&&d<6&&!holidays.length&&(m>=420&&m<540||m>=960&&m<1080)
export const peaks={mask:[false,true,true,true,true,true,false],
 weekly:[{id:'am',start:420,end:540},{id:'pm',start:960,end:1080}],holiday:[]}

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
 private unresolved=new Set<string>()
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
 private staged=new Staging()
 private dataRevision:number=revision
 private failureAt=0
 private compensation=0
 private devices=new Map<string,{since:number,ready:boolean,committed?:boolean}>()
 private owns(id:string){return this.plan.roads.includes(id)||this.plan.walks.includes(id)}
 private now(){advance(this.phase,this.phase.instant,this.held.values());this.publish()}
 constructor(plan:Plan,instant:number,elapsed:number,lenses=new Float32Array(20),generation=1,invalidate=()=>{}){
  this.plan=plan;this.dataRevision=plan.revision;this.phase=initial(instant,elapsed,true,{mode:plan.mode},plan);this.generation=generation
  this.lenses=lenses;this.invalidate=invalidate
  this.publish()
 }
 get ready(){return !this.stopped}
 private emit(event:string,movement='',ticket='',reason=''){
  const actor=this.waiting.get(ticket)?.ticket.actor??ticket
  const row=Object.freeze({event,site:this.plan.site,movement,actor,ticket,revision:this.dataRevision,generation:this.generation,instant:this.phase.instant,tick:this.tick,reason})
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
  const dark=p.failure==='flash'&&(p.instant-this.failureAt)%1000>=500
  for(const h of this.plan.heads)this.lenses[h.slot]=dark||p.failed[h.id]?3:lamps[colour(p,h.group)]
  const status=p.group+':'+colour(p,p.group)+':'+p.arrows.join()+':'+p.peak
  if(status!==this.previous){this.previous=status;this.invalidate();this.emit('phaseChanged','', '',status)}
  const served=p.walkStart+':'+p.serving.join()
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
 bind(clock:GameClock,commission=false,checkpoint=()=>{}){
  const id='junctions.'+this.plan.site
  const schedule=clock.registerSchedule(id,'peak',peaks)
  if(commission){
   const now=clock.now(),midnight=clock.resolve(now.date,0)[0],progress=this.plan.offset
   const p=initial(midnight,progress,true,{mode:this.plan.mode},this.plan)
   for(const e of clock.between(id+'/peak',midnight,now.instant))advance(p,e.instant,[],e.kind==='start')
   advance(p,now.instant,[],clock.active(id+'/peak',now.instant).length>0)
   this.phase=p;this.publish()
  }
  this.clock=clock
  const remove=clock.participate<Phase>(id,{
   snapshot:()=>this.exercise?.normal??this.phase,
   nextBoundary:()=>null,
   advance:(from,to,p,v)=>advance(p,p.instant+(to-from),this.held.values(),peakAt(v.now)),
   reduce:(e,p)=>{p.pending=e.kind==='start'},
   validate:p=>Number.isSafeInteger(p.instant)&&p.start<=p.instant,
   commit:p=>{if(this.exercise)this.exercise.normal=p;else this.phase=p},
   restore:p=>{if(this.exercise)this.exercise.normal=p;else this.phase=p}
  })
  const off=clock.subscribe(id,r=>{
   if('kind' in r)return
   this.tick++;this.publish()
   if(r.reason!=='tick'){this.invalidate();checkpoint()}
  })
  return ()=>{off();remove();schedule();this.clock=undefined}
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
   if(delta>0){
    if(this.clock&&range.to>=946702800000)this.phase.pending=peakAt(this.clock.at(range.to))
    this.step(delta/1000);this.exercise.projection=range.to
   }
  }else if(this.exercise){
   this.phase=this.exercise.normal;this.exercise=undefined;this.publish()
  }
 }
 step(seconds:number){
  if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid step')
  if(!seconds||this.stopped)return
  const add=seconds*1000-this.compensation,total=this.residual+add,delta=Math.round(total)
  this.compensation=(total-this.residual)-add
  advance(this.phase,this.phase.instant+delta,this.held.values())
  this.residual=total-delta;this.tick++;this.publish()
 }
 reset(instant:number,g:Group,recall=false,settings:Settings={}){
  this.exercise=undefined
  this.phase=initial(instant,g*(span(0)+(settings.peak?12000:0)),recall,settings,this.plan)
  this.devices.clear();this.channelWalks.clear();this.staged.cancel();this.compensation=this.failureAt=0
  this.held.clear();this.unresolved.clear();this.turns.clear();this.waiting.clear();this.blocked.clear()
  this.tick=this.stale=this.residual=0;this.generation++
  this.previous=this.lastService=''
  this.changed();this.publish()
 }
 controllerAt(id=this.plan.site,instant=this.phase.instant){
  if(id!==this.plan.site)return unknown('unmapped controller')
  const p=this.phase
  if(this.stopped||instant!==p.instant)return Object.freeze({status:'stale',reason:'not the committed tick'} as const)
  const t=p.instant-p.walkStart,g=p.group
  let earliest=p.end===null?deadline(p):p.end+amberMs(p)+(p.instant>=p.end+amberMs(p)?(amberMs(p)===3000?1000:2000):0)
  if(p.greenStart>instant)earliest=Math.min(earliest,p.greenStart)
  for(const id of p.serving){
   const end=walk+p.walkTimes[id]
   if(t<end)earliest=Math.min(earliest,p.walkStart+(t<walk?walk:(Math.floor(t/500)+1)*500))
  }
  if(p.failure)earliest=p.failure==='flash'?p.instant+500-(p.instant-this.failureAt)%500:p.restart??Infinity
  const arrow=!p.arrows.length||p.failure?null:p.end===null?'green':instant<p.end+amberMs(p)?'amber':'red'
  return Object.freeze({status:'known',site:id,aliases:Object.freeze([id,this.plan.alias]),
   generation:this.generation,revision:this.dataRevision,tick:this.tick,instant,phase:g,mode:p.mode,
   band:p.peak?'peak':'off',confidence:'inferred',fault:p.failure,
   A:colour(p,0),B:colour(p,1),arrow,arrowIds:Object.freeze([...p.arrows]),rail:false,
   earliestChange:Number.isFinite(earliest)&&earliest>instant?earliest:null,
   reason:p.failure??(p.held?'occupied clearance':earliest===Infinity?'resting':p.mode+' service')} as const)
 }
 aspect(movement:string,role:Role,instant=this.phase.instant){
  const g=movements.get(movement),i=this.plan.walks.indexOf(movement)
  if(!this.owns(movement)||g===undefined||(i>=0)!==(role==='walk')||!['walk','drive','ride'].includes(role))return unknown('no legal association')
  const view=this.controllerAt(this.plan.site,instant)
  if(view.status!=='known')return unknown(view.reason)
  const p=this.phase,t=p.instant-p.walkStart,circle=colour(p,g)
  const served=i>=0&&p.serving.includes(movement)&&p.end===null&&!p.failure
  const remaining=served?walk+p.walkTimes[movement]-t:0
  const signal=served&&t<walk?'walk':remaining>0?'flash':'hand'
  const allowed=i>=0?signal==='walk':circle==='green'
  return Object.freeze({...view,movement,role,circle,bicycle:i<0?circle:null,walk:signal,
   lit:signal!=='flash'||t%1000<500,digits:signal==='flash'?Math.ceil(remaining/1000):null,
   allowed,reason:allowed?'indicated':i>=0?signal:circle} as const)
 }
 conflicts(movement:string,rev=this.dataRevision){
  if(rev!==this.dataRevision||!this.owns(movement))return unknown('missing movement or revision')
  return Object.freeze({status:'known',ids:Object.freeze([...this.plan.roads,...this.plan.walks].filter(id=>conflict(movement,id,true)))})
 }
 locks(){return this.held.values()}
 occupancy(id=this.plan.site,tick=this.tick){
  if(id!==this.plan.site||tick!==this.tick)return unknown('missing site or tick')
  return Object.freeze([...this.held].map(([actor,movement])=>Object.freeze({actor,movement})))
 }
 private busy(movement:string,turning=false){
  for(const [actor,id] of this.held)if(conflict(movement,id,turning||this.turns.has(actor)))return true
  return false
 }
 gate(movement:string,turning=false){
  const pedestrian=this.plan.walks.includes(movement),aspect=this.aspect(movement,pedestrian?'walk':'drive')
  const protect=(turning&&movement===turn&&this.protected(minor))||(movement===inbound&&this.protected('cross:2922'))
  return {walk:aspect.allowed,conflict:this.busy(movement,turning)||protect,exit:!this.blocked.has(movement),
   denied:aspect.status!=='known',available:true}
 }
 private protected(id:string){
  const a=this.aspect(id,'walk')
  return a.status==='known'&&a.walk!=='hand'
 }
 window(movement:string,elapsed:number):Window{
  const p=this.phase,g=movements.get(movement)!,isWalk=this.plan.walks.includes(movement)
  const round=period(p),duration=isWalk?walk:budget(p,g)
  const uncertain=p.mode!=='fixed'||p.held||!!p.failure||p.lefts.length>0||!!p.lead||p.pending!==p.peak||!!p.extension
  if(uncertain){
   // No periodic promise for actuated service. Quote only the irrevocable
   // lower bound to this change. A future caller may hold or extend it.
   let delay=0
   if(!p.failure&&!p.held&&p.group!==g&&!p.arrows.length){
    const end=p.end??Math.max(p.instant,p.floor,p.mode==='fixed'||p.mode==='semi'&&!p.group?p.greenStart+budget(p,p.group):p.gap)
    delay=Math.max(0,end+amberMs(p)+2000-p.instant)
   }
   return {start:elapsed,notBefore:elapsed+delay/1000,duration:1,period:1,unknownWait:true}
  }
  const start=p.start+(p.group===g?0:budget(p,p.group)+p.change+2000)
  const missed=isWalk&&p.group===g&&!p.serving.includes(movement)&&p.instant>p.start
  return {start:elapsed+(start-p.instant)/1000,duration:duration/1000,period:round/1000,
   ...missed?{notBefore:elapsed+(start+round-p.instant)/1000}:{},
   unknownWait:this.busy(movement)||this.blocked.has(movement)||
    isWalk&&!(p.recall&&!g||p.serving.includes(movement)||Object.values(p.calls).includes(movement))}
 }
 forecast(movement:string,arrival:number,profile:{mode:Role}){
  if(!Number.isSafeInteger(arrival)||arrival<this.phase.instant||this.aspect(movement,profile.mode).status!=='known')return unknown('invalid forecast')
  const w=this.window(movement,0),wait=windowWait(w,(arrival-this.phase.instant)/1000)
  return Object.freeze({status:'known',wait,firstEligible:w.unknownWait?null:arrival+Math.round(wait*1000),
   unknownWait:w.unknownWait,recheck:true,reason:w.unknownWait?'lower bound':'fixed window'})
 }
 private valid(ticket:Ticket,id:string,tick=this.tick){
  const prior=key(ticket)
  const continuity=this.held.get(prior)===id||this.phase.presence[prior]?.movement===id||this.phase.calls[prior]===id
  const ok=!this.stopped&&ticket.generation===this.generation&&(ticket.revision===this.dataRevision||continuity)&&tick===this.tick&&
    typeof ticket.owner==='string'&&ticket.owner.length>0&&typeof ticket.actor==='string'&&ticket.actor.length>0&&this.owns(id)&&
    (this.plan.walks.includes(id)?ticket.role==='walk'&&ticket.support==='ground'&&(ticket.direction===1||ticket.direction===-1):
    (ticket.role==='drive'||ticket.role==='ride')&&ticket.direction===1&&ticket.support==='lane:'+id.split(':')[1])
  if(!ok)this.stale++
  return ok
 }
 call(stage:string,ticket:Ticket,kind:'waiting'|'button'='waiting'){
  if(!this.plan.walks.includes(stage)||kind!=='waiting'&&kind!=='button'||!this.valid(ticket,stage))return false
  const p=this.phase,id=key(ticket)
  if(p.calls[id])return p.calls[id]===stage
  if(!p.failure&&!p.arrows.length&&p.end===null&&p.group===movements.get(stage)&&p.instant-p.walkStart<walk&&!p.held&&(p.start===p.instant||p.serving.includes(stage))){
   if(!p.serving.includes(stage)){
    p.serving.push(stage);p.floor=Math.max(p.floor,p.walkStart+walk+p.walkTimes[stage]);this.changed();this.emit('served',stage,id)
   }
   return true
  }
  p.calls[id]=stage;p.ages[id]=p.instant
  this.waiting.set(id,{ticket:{...ticket},stage,latched:kind==='button'})
  this.changed();this.emit('callAccepted',stage,id);this.now()
  return true
 }
 withdraw(ticket:Ticket){
  const id=key(ticket),stage=this.phase.calls[id],offer=this.offers.get(id)
  if(!stage&&!offer||!this.valid(ticket,stage??offer!))return false
  if(offer)this.offers.delete(id)
  if(!this.waiting.has(id)||this.waiting.get(id)?.latched)return !!offer
  delete this.phase.calls[id];delete this.phase.ages[id];this.waiting.delete(id);this.changed();this.emit('interrupted',stage,id)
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
  if(present===!!prior){if(present)this.unresolved.delete(id);return true}
  if(present){
   const q=this.gate(movement)
   const legal=authorized??(q.walk&&q.exit&&!q.conflict)
   this.offers.delete(id)
   this.held.set(id,movement);this.phase.restart=null
   if(turning)this.turns.add(id)
   this.emit('entered',movement,id)
   if(!legal)this.emit('violation',movement,id)
  }else{
   this.unresolved.delete(id);this.held.delete(id);this.turns.delete(id);this.emit('cleared',movement,id)
   if(this.phase.held||this.phase.failure==='recovering'||Object.keys(this.phase.calls).length)this.now()
  }
  this.changed()
  return true
 }
 setExit(id:string,clear:boolean){
  if(!this.owns(id))throw Error('Unknown exit')
  if(clear)this.blocked.delete(id);else this.blocked.add(id)
  this.changed()
 }
 permit(id:string,gap:number,speed:number,turning=false,at=this.phase){
  const g=movements.get(id)
  if(g===undefined||!this.plan.roads.includes(id))return
  const q=this.gate(id,turning)
  if(q.conflict||!q.exit)return false
  const light=colour(at,g)
  return light==='green'||light==='amber'&&amber(gap,speed,(at.end!+amberMs(at)-at.instant)/1000)
 }
 zones(){
  return [...this.plan.roads.map(id=>({id,range:zone()})),...this.phase.lefts.map(r=>({id:r.id,range:zone(r.kind==='advance')}))]
 }
 detect(t:Ticket,id:string,body:Approach|null,tick=this.tick){
  const p=this.phase,left=p.lefts.find(r=>r.id===id)
  const approach=left?this.plan.roads.find(m=>'lane:'+m.split(':')[1]===t.support&&movements.get(m)===left.group):id
  if(!approach||!this.plan.roads.includes(approach)||!this.valid(t,approach,tick))return false
  const actor=key(t),prior=p.presence[actor]
  if(body?.from!==undefined&&prior&&body.from<prior.since){this.stale++;return false}
  const sample=body&&sweep(body,p.instant,left?.kind==='advance')
  if(prior&&prior.movement!==id)return false
  if(sample?.present){
   if(prior)return true
   p.presence[actor]={movement:id,since:sample.first}
   this.emit('callAccepted',id,actor)
  }else{
   if(!prior&&!sample?.hit)return false
   departure(p,id,sample?.hit?sample.last:p.instant)
   delete p.presence[actor]
   this.emit('interrupted',id,actor,'detector cleared')
  }
  this.changed();this.now()
  return !!sample?.present
 }
 turn(id:string,q:TurnCheck){
  const p=this.phase,left=p.lefts.find(r=>r.id===id)
  if(p.failure||p.held)return false
  if(q.kind==='channel'){
   const channel=this.plan.channels.find(([row])=>id==='channel:'+row)
   if(!channel||this.channelWalks.has(channel[1]))return false
   return turnAllowed({...q,circle:false,arrow:false})
  }
  const g=left?.group??movements.get(id)
  if(g===undefined||!left&&!this.plan.roads.includes(id))return false
  const arrow=!!left&&p.arrows.includes(id)&&p.end===null
  if(!arrow&&(p.arrows.length||this.busy(id,true)||p.serving.some(s=>this.protected(s))))return false
  const circle=colour(p,g)
  return turnAllowed({...q,kind:left?.kind??q.kind,arrow,circle:circle==='green',
   redAllowed:q.redAllowed&&circle==='red'&&this.plan.site===west})
 }
 private channelWalks=new Set<number>()
 channel(row:number,present:boolean){
  if(!this.plan.channels.some(([,walk])=>walk===row))return false
  if(present)this.channelWalks.add(row);else this.channelWalks.delete(row)
  return true
 }
 fault(device:string,failed:boolean,version:number,generation=this.generation){
  const p=this.phase,detector=device.startsWith('detector:')&&this.zones().some(z=>z.id===device.slice(9))
  const lens=this.plan.heads.some(h=>h.id===device)
  if(this.stopped||generation!==this.generation||!Number.isSafeInteger(version)||version<1||typeof failed!=='boolean'||
   !lens&&!detector&&!['power','cabinet','signal'].includes(device)||version<(p.versions[device]??0)){this.stale++;return false}
  if(version===p.versions[device])return p.failed[device]===failed
  p.versions[device]=version
  if(p.failed[device]===failed)return true
  p.failed[device]=failed
  if(detector){
   if(failed)p.ages[device]=p.instant
   else{delete p.ages[device];departure(p,device.slice(9))}
  }else{
   const lost=this.plan.heads.some(h=>this.plan.heads.filter(o=>o.id.split(':')[1]===h.id.split(':')[1]).every(o=>p.failed[o.id]))
   const fault=p.failed.power?'dark':p.failed.cabinet||p.failed.signal||lost?'flash':p.failure?'recovering':null
   if(fault!==p.failure){
    p.failure=fault;p.restart=null;this.failureAt=p.instant
    p.serving=[];this.devices.clear()
   }
  }
  this.emit(failed?'failed':'restored',device)
  this.changed();this.now()
  return true
 }
 // All-way stop service. Repeated reads never add dwell. Keep a single
 // winner until physical contact, withdrawal, or a repaired cabinet.
 stopPermit(actor:string,id:string,gap:number,speed:number,priority:number,clear:boolean){
  const p=this.phase
  if(!this.plan.roads.includes(id)||!actor||!['flash','dark'].includes(p.failure??''))return false
  const prior=this.devices.get(actor)
  if(prior?.committed&&gap<.45)return clear&&!this.held.size&&!this.blocked.has(id)
  if(!(gap<.45&&gap>=-.59&&speed<.3&&speed>=0&&priority>=0&&priority<=1)){
   this.devices.delete(actor);return false
  }
  const entry=this.devices.get(actor)??{since:p.instant,ready:false}
  this.devices.set(actor,entry)
  entry.ready=clear&&!this.held.size&&!this.blocked.has(id)&&stopPassed(gap,speed,(p.instant-entry.since)/1000,priority)
  const first=[...this.devices].filter(([,r])=>r.ready).sort(([a,x],[b,y])=>x.since-y.since||(a<b?-1:1))[0]
  if(first?.[0]!==actor||[...this.devices.values()].some(r=>r.committed))return false
  entry.committed=true
  return true
 }
 leaveStop(actor:string){this.devices.delete(actor)}
 activeTime(ms:number){this.staged.step(ms)}
 stagePlans(batch:Batch,signal?:AbortSignal){
  if(this.stopped||!Number.isSafeInteger(batch.revision)||batch.revision<=this.dataRevision||
   batch.plan.site!==this.plan.site)return Promise.resolve('invalid')
  batch={...batch,keys:[...batch.keys],plan:structuredClone(batch.plan)}
  const expected=this.plan.site===west?['0_2','-1_2']:['1_-1']
  if(expected.some(k=>!batch.keys.includes(k)))return Promise.resolve('invalid')
  return this.staged.stage(batch,plan=>{
   // Only a compatible surveyed topology may replace live readers in place.
   if(this.stopped||batch.revision<=this.dataRevision||plan.revision!==batch.revision||
    JSON.stringify({...plan,revision:this.plan.revision,mode:this.plan.mode})!==JSON.stringify(this.plan)||
    !['semi','full','fixed'].includes(plan.mode))throw Error('Invalid generation')
   this.plan=structuredClone(plan);this.dataRevision=batch.revision;this.phase.mode=plan.mode
   this.changed();this.now();this.emit('changed')
  },signal)
 }
 save(){
  return structuredClone({site:this.plan.site,revision:this.dataRevision,tick:this.tick,
   phase:this.exercise?.normal??this.phase,residual:this.residual,compensation:this.compensation,
   held:[...this.held],turns:[...this.turns],blocked:[...this.blocked],waiting:[...this.waiting],
   failureAt:this.failureAt,devices:[...this.devices],channels:[...this.channelWalks],
   projection:this.exercise?{phase:this.phase,instant:this.exercise.projection}:null})
 }
 restore(data:ReturnType<Controller['save']>,sameOwners=false){
  if(data.site!==this.plan.site||data.revision!==this.dataRevision)throw Error('Unmatched save')
  const s=structuredClone(data)
  this.phase=s.phase;this.tick=s.tick;this.residual=s.residual;this.compensation=s.compensation
  this.failureAt=s.failureAt;this.blocked=new Set(s.blocked);this.channelWalks=new Set(s.channels)
  this.exercise=undefined
  if(s.projection){this.exercise={normal:s.phase,projection:s.projection.instant};this.phase=s.projection.phase}
  this.held=new Map(s.held);this.turns=new Set(s.turns);this.waiting=new Map(s.waiting)
  this.devices=new Map(s.devices)
  this.unresolved.clear()
  if(!sameOwners){
   // Re-key owned progress to the new host generation. Until the owner's
   // first complete pose sample the restored sweep remains a hard veto.
   for(const [old,id] of s.held){
    const fields=JSON.parse(old)
    fields[4]=this.generation;fields[5]=this.dataRevision
    const current=JSON.stringify(fields)
    this.held.delete(old);this.held.set(current,id);this.unresolved.add(current)
    if(this.turns.delete(old))this.turns.add(current)
   }
   this.devices.clear()
   for(const p of new Set([this.phase,s.phase])){
    p.presence={}
    for(const id of Object.keys(p.calls))if(!this.waiting.get(id)?.latched){
     delete p.calls[id];delete p.ages[id];this.waiting.delete(id)
    }
   }
  }
  this.publish()
 }
 // Called after an authoritative pose sweep, never on a page eviction.
 reconciled(owner:string){
  for(const actor of this.unresolved){
   if(JSON.parse(actor)[0]===owner)this.reconcile(actor,this.held.get(actor)!)
  }
 }
 // A restored unresolved sweep stays closed until its owner reports removal.
 reconcile(actor:string,id:string){
  if(this.held.get(actor)!==id)return false
  this.unresolved.delete(actor);this.held.delete(actor);this.turns.delete(actor)
  this.emit('cleared',id,actor,'owner reconciliation')
  this.changed();this.now();return true
 }
 stats(){
  return {bindings:Number(!this.stopped),groups:2,timers:Number(this.staged.active),queued:Object.keys(this.phase.calls).length+Object.keys(this.phase.presence).length,occupied:this.held.size,
   grants:this.offers.size,readers:this.listeners.size,stale:this.stale,retainedBytes:this.lenses.byteLength}
 }
 stop(){
  this.staged.cancel();this.stopped=true;this.offers.clear()
  for(const h of this.plan.heads)this.lenses[h.slot]=-1
  this.listeners.clear();this.waiting.clear();this.held.clear();this.unresolved.clear();this.turns.clear();this.blocked.clear()
 }
}
