import {causes,count,elapse,fresh,key,nonnegative,player,severity,stand,strike,treat,treatments,
  validRegistration,vector,view,zones,type Aid,type Body,type Contact,type Operation,type Registration,type State} from './body.ts'

type RecordView=ReturnType<typeof view>
type Change={target:string,before:RecordView,after:RecordView}
type Resolution={target:string,incident:string,event:string,cause:string,actor:string,dose:number,loss:number,
  before:number,after:number,state:State,reason:string,contact:Operation}
export type Event=({kind:'healthChanged'|'injuryChanged'|'bodyStateChanged'}&Change)|({kind:'resolved'}&Resolution)
export type Receipt={status:'accepted',id:string,changes:Change[],results:Resolution[]}
type Result=Receipt|{status:'rejected',reason:string}
type Cursor={producer:string,serial:number,terms:string,receipt:Receipt}
export type Saved={ms:number,fraction:number,minute:number,remainder:number,adopted:boolean,bodies:Body[],
  receipts:Cursor[],completed:string[],wake:string|null}
const unique=(rows:string[])=>rows.every(key)&&new Set(rows).size===rows.length
const limit=Number.MAX_SAFE_INTEGER-30000
function validBody(b:Body){
  const last=b.last
  return validRegistration(b)&&count(b.hp,b.maximum)&&count(b.revision)&&count(b.grace)&&count(b.regen)&&
    ['standing','down','unconscious','critical','dead'].includes(b.state)&&
    (b.hp>0)===(b.state==='standing'||b.state==='down')&&
    (b.key!==player||!['dead','critical'].includes(b.state))&&
    (b.state==='standing'||b.state==='dead'?b.due===null:b.due!==null&&count(b.due))&&
    (last===null||key(last.event)&&key(last.incident)&&key(last.actor)&&causes.includes(last.cause)&&
      zones.includes(last.zone)&&vector(last.point)&&vector(last.normal)&&nonnegative(last.time)&&count(last.dose,200))&&
    unique(b.wounds.map(w=>w.zone+'/'+w.kind))&&b.wounds.every(w=>zones.includes(w.zone)&&w.zone!=='systemic'&&
      ['bruise','cut','burn','fracture'].includes(w.kind)&&['light','moderate','severe'].includes(w.grade)&&
      key(w.incident)&&count(w.work,20160)&&w.work>0&&[1,2,4].includes(w.care))
}
function validOperation(q:Operation){
  return key(q.incident)&&key(q.producer)&&key(q.target)&&key(q.actor)&&count(q.serial)&&q.serial>0&&count(q.revision)&&
    ('event' in q?severity(q)!==undefined:treatments.includes(q.cause)&&key(q.receipt)&&
      (q.cause==='rest'?count(q.minutes!,limit):q.minutes===undefined))
}
function validCursor({producer,serial,terms:signature,receipt:r}:Cursor){
  if(!count(serial)||!serial||!key(signature)||r.status!=='accepted')return false
  const batch:Operation[]=JSON.parse(signature)
  if(!Array.isArray(batch)||!batch.every(validOperation)||batch.filter(q=>q.producer===producer).at(-1)?.serial!==serial||
    r.id!==JSON.stringify(batch.map(q=>[q.producer,q.serial])))return false
  return unique(r.changes.map(c=>c.target))&&r.changes.every(c=>
    c.target===c.before.key&&c.target===c.after.key&&validBody(c.before)&&validBody(c.after)&&
    c.before.revision+1===c.after.revision&&c.before.maximum===c.after.maximum&&c.before.owner===c.after.owner)&&
    r.results.every(v=>v.incident===v.contact.incident&&v.target===v.contact.target&&v.actor===v.contact.actor&&
      v.cause===v.contact.cause&&validOperation(v.contact)&&key(v.event)&&
      ('event' in v.contact?v.event===v.contact.event&&v.dose===severity(v.contact):v.event===v.contact.receipt&&v.dose===0)&&
      count(v.before,100)&&count(v.after,100)&&v.loss===v.before-v.after&&
      ['standing','down','unconscious','critical','dead'].includes(v.state))
}
export function accepts(value:unknown):value is Saved{
  try{
    const s=value as Saved
    return count(s.ms,limit)&&nonnegative(s.fraction)&&s.fraction<1&&count(s.minute,limit)&&count(s.remainder,59999)&&
      typeof s.adopted==='boolean'&&unique(s.completed)&&unique(s.bodies.map(b=>b.key))&&s.bodies.every(validBody)&&
      (s.wake===null||key(s.wake)&&s.bodies.some(b=>b.key===player&&b.state==='unconscious'))&&
      unique(s.receipts.map(r=>r.producer))&&s.receipts.every(validCursor)
  }catch{return false}
}
function freeze<T>(v:T):T{
  if(v&&typeof v==='object'&&!Object.isFrozen(v)){
    for(const child of Object.values(v))freeze(child)
    Object.freeze(v)
  }
  return v
}
const terms=(v:unknown)=>JSON.stringify(v,(_,a)=>a&&typeof a==='object'&&!Array.isArray(a)?
  Object.fromEntries(Object.keys(a).sort().map(k=>[k,a[k]])):a)
const rejected=(reason:string):Result=>({status:'rejected',reason})
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
type Listener=(events:readonly Event[])=>void
export class DamageModel{
  storage:import('../save-state/service.ts').Snapshot['status']='empty'
  private ms=0
  private fraction=0
  private minute=0
  private remainder=0
  private bodies=new Map<string,Body>()
  private bindings=new Map<string,Registration>()
  private owners=new Set<string>()
  private cursors=new Map<string,Cursor>()
  private completed=new Set<string>()
  private listeners=new Set<Listener>()
  private delivering=false
  private stopped=false
  private wake:string|null=null
  private physical=false
  private checkpoint:()=>void
  private adopted=false
  constructor(saved?:Saved,checkpoint=()=>{}){
    this.checkpoint=checkpoint
    if(saved){
      if(!accepts(saved))throw Error('Invalid damage save')
      const s=structuredClone(saved)
      this.ms=s.ms;this.fraction=s.fraction;this.minute=s.minute;this.remainder=s.remainder
      this.wake=s.wake;this.adopted=s.adopted
      this.cursors=new Map(s.receipts.map(r=>[r.producer,r]))
      this.completed=new Set(s.completed)
      for(const b of s.bodies){
        if(b.key===player&&b.state!=='standing'&&!this.wake){
          stand(b,this.ms,this.minute)
          b.revision++
        }
        this.bodies.set(b.key,b)
      }
    }
    this.registerBody({key:player,kind:'player',maximum:100,owner:player})
    this.bindOwner('legacy')
  }
  private guard(){
    if(this.stopped)throw new DOMException('Damage generation stopped','AbortError')
  }
  get now(){this.guard();return this.ms}
  get minutes(){this.guard();return this.minute}
  get incapacitated(){this.guard();return (this.bodies.get(player)?.state??'standing')!=='standing'}
  get needsCare(){this.guard();const b=this.bodies.get(player);return !!b&&(b.hp<b.maximum||!!b.wounds.length)}
  get hp(){this.guard();return this.bodies.get(player)?.hp??100}
  get deadline(){this.guard();return this.bodies.get(player)?.due??null}
  get held(){return this.physical||!!this.wake}
  save():Saved{
    this.guard()
    return structuredClone({ms:this.ms,fraction:this.fraction,minute:this.minute,remainder:this.remainder,
      adopted:this.adopted,bodies:[...this.bodies.values()],receipts:[...this.cursors.values()],
      completed:[...this.completed],wake:this.wake})
  }
  stop(){
    this.stopped=true;this.listeners.clear();this.bindings.clear();this.owners.clear()
    this.bodies.clear();this.cursors.clear();this.completed.clear()
  }
  registerBody(r:Registration){
    this.guard()
    const prior=this.bodies.get(r.key)
    if(!validRegistration(r)||this.bindings.has(r.key)||prior&&
      (r.owner!==prior.owner||r.kind!==prior.kind||r.maximum!==prior.maximum))throw Error('Invalid or ambiguous body')
    const binding={key:r.key,kind:r.kind,maximum:r.maximum,owner:r.owner}
    this.bindings.set(r.key,binding)
    return ()=>{if(this.bindings.get(r.key)===binding)this.bindings.delete(r.key)}
  }
  bindOwner(id:string){
    this.guard()
    if(!key(id)||this.owners.has(id))throw Error('Invalid or duplicate producer')
    this.owners.add(id)
    let live=true
    return ()=>{
      if(!live)return
      live=false;this.owners.delete(id)
      if(!this.stopped&&id==='knockout-and-wake-up'&&this.wake)this.finishWake(this.wake,false)
    }
  }
  private body(id:string){
    const r=this.bindings.get(id)
    return this.bodies.get(id)??(r&&fresh(r))
  }
  readBody(id=player){
    this.guard()
    const b=this.body(id)
    return b&&freeze(structuredClone(view(b)))
  }
  listChanged(owner:string){
    this.guard()
    return freeze([...this.bodies.values()].filter(b=>b.owner===owner).map(b=>this.readBody(b.key)!))
  }
  subscribe(listener:Listener){
    this.guard()
    const fn:Listener=e=>listener(e)
    this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  private publish(changes:Change[],results:Resolution[]){
    const events:Event[]=[]
    for(const kind of ['healthChanged','injuryChanged','bodyStateChanged'] as const)
      for(const c of changes){
        const {before:a,after:b}=c
        if(kind==='healthChanged'?a.hp!==b.hp:kind==='injuryChanged'?terms(a.wounds)!==terms(b.wounds):a.state!==b.state)
          events.push({kind,...c})
      }
    for(const r of [...results].sort((a,b)=>compare(a.target,b.target)))events.push({kind:'resolved',...r})
    if(!events.length)return
    freeze(events)
    this.delivering=true
    try{
      for(const fn of [...this.listeners])if(this.listeners.has(fn)){
        try{fn(events)}catch(e){console.warn('Damage listener failed',e)}
      }
    }finally{this.delivering=false}
  }
  next(producer:string){this.guard();return (this.cursors.get(producer)?.serial??0)+1}
  preview(input:Operation[]){return this.batch(input,false)}
  applyBatch(input:Operation[]){return this.batch(input,true)}
  recover(q:Aid){return this.applyBatch([q])}
  private batch(input:Operation[],commit:boolean):Result{
    this.guard()
    if(this.delivering||!Array.isArray(input)||!input.length)return rejected('invalid')
    let actions:Operation[]
    try{
      actions=structuredClone(input)
      if(!actions.every(validOperation))return rejected('malformed')
    }catch{return rejected('malformed')}
    actions.sort((a,b)=>Number('receipt' in a)-Number('receipt' in b)||compare(a.producer,b.producer)||a.serial-b.serial)
    const signature=terms(actions),next=new Map<string,number>()
    let retry:Receipt|undefined
    for(const q of actions){
      if(!this.owners.has(q.producer))return rejected('producer')
      const prior=this.cursors.get(q.producer)
      if(prior?.terms===signature){retry=prior.receipt;continue}
      const n=next.get(q.producer)??this.next(q.producer)
      if(q.serial!==n)return rejected('serial')
      next.set(q.producer,n+1)
      const b=this.body(q.target)
      if(!b||b.revision!==q.revision||!count(b.revision+1))return rejected('revision')
    }
    if(retry)return next.size?rejected('stale'):freeze(retry)
    const drafts=new Map<string,Body>(),results:Resolution[]=[],seen=new Set<string>(),completed=new Set<string>()
    for(const q of actions){
      const b=drafts.get(q.target)??structuredClone(this.body(q.target)!)
      const before=b.hp,hit='event' in q,event=hit?q.event:q.receipt
      if(seen.has(event))continue
      seen.add(event)
      const dose=hit?severity(q)!:0
      if(hit){
        if(!strike(b,q,dose,this.ms,this.minute))continue
      }else{
        if(this.completed.has(event)||b.state==='dead'||!b.hp&&!['professional','firstAid','veterinary'].includes(q.cause))
          return rejected('unavailable')
        completed.add(event)
        treat(b,q,this.ms,this.minute)
      }
      drafts.set(q.target,b)
      results.push({target:q.target,incident:q.incident,event,cause:q.cause,actor:q.actor,dose,loss:before-b.hp,
        before,after:b.hp,state:b.state,reason:b.state==='standing'?'standing':!b.hp?'zero':q.cause,contact:q})
    }
    const changes:Change[]=[]
    for(const [target,b] of [...drafts].sort(([a],[b])=>compare(a,b))){
      const prior=this.body(target)!
      if(terms(prior)===terms(b))continue
      b.revision++
      changes.push({target,before:view(prior),after:view(b)})
    }
    const receipt:Receipt=freeze({status:'accepted',id:JSON.stringify(actions.map(q=>[q.producer,q.serial])),changes,results})
    if(!commit)return receipt
    for(const c of changes)this.bodies.set(c.target,drafts.get(c.target)!)
    for(const [producer,n] of next)this.cursors.set(producer,{producer,serial:n-1,terms:signature,receipt})
    for(const event of completed)this.completed.add(event)
    if(this.hp>0)this.wake=null
    this.publish(changes,results)
    this.checkpoint()
    return receipt
  }
  // Existing synchronous producers only call this after their contact gate.
  contact(target:string,actor:string,cause:Contact['cause'],details:Partial<Pick<Contact,'landing'|'impact'|'dose'|'zone'|'point'|'normal'|'time'>>={}){
    const serial=this.next('legacy'),incident='legacy/'+serial
    const r=this.applyBatch([{producer:'legacy',serial,incident,event:incident,target,actor,cause,
      revision:this.body(target)?.revision??0,time:this.now,point:[0,0,0],normal:[1,0,0],zone:'torso',...details}])
    return r.status==='accepted'?r.results[0]:undefined
  }
  complete(cause:Aid['cause'],receipt:string,minutes?:number){
    const serial=this.next('legacy')
    return this.recover({producer:'legacy',serial,incident:receipt,receipt,target:player,actor:player,cause,
      revision:this.body(player)!.revision,...(minutes===undefined?{}:{minutes})})
  }
  adopt(h?:{cause:string,seen?:boolean}){
    this.guard()
    if(this.adopted)return
    this.adopted=true
    if(!h?.seen&&h&&(h.cause==='Slip'||h.cause==='Fall')&&!this.bodies.has(player))
      this.contact(player,'environment',h.cause==='Slip'?'slip':'landing',{zone:'leftLeg',dose:10})
  }
  private update(b:Body,next:Body){
    if(!count(b.revision+1))throw RangeError('Revision exhausted')
    next.revision++
    this.bodies.set(b.key,next)
    return {target:b.key,before:view(b),after:view(next)}
  }
  private expire(minutes=0,checkpoint=true){
    const changes:Change[]=[]
    for(const b of this.bodies.values()){
      const self=b.key===player
      if(!minutes&&(b.due===null||b.due>this.ms||b.state==='critical'||self&&this.held)&&
        !(self&&b.hp>0&&b.hp<50&&b.regen<=this.ms))continue
      const next=structuredClone(b)
      elapse(next,this.ms,this.minute,minutes,self&&this.held)
      if(terms(next)!==terms(b))changes.push(this.update(b,next))
    }
    if(changes.length){
      this.publish(changes.sort((a,b)=>compare(a.target,b.target)),[])
      if(checkpoint)this.checkpoint()
    }
  }
  advance(dt:number){
    this.guard()
    if(this.delivering||!nonnegative(dt)||this.ms+dt*1000>limit)throw RangeError('Invalid elapsed time')
    // Retain fractions between 60/120 Hz frames, removing machine noise at integer boundaries.
    const t=this.fraction+dt*1000,whole=Math.floor(t+1e-9)
    this.ms+=whole;this.fraction=Math.max(0,t-whole)
    if(whole)this.expire()
  }
  calendar(milliseconds:number){
    this.guard()
    if(this.delivering||!count(milliseconds,limit-60000))throw RangeError('Invalid clock change')
    const total=this.remainder+milliseconds,minutes=Math.floor(total/60000)
    if(!count(this.minute+minutes,limit))throw RangeError('Clock exhausted')
    this.remainder=total%60000;this.minute+=minutes
    if(minutes)this.expire(minutes)
  }
  // The physical owner supplies the first supported return, including low movement.
  holdPhysical(){this.guard();this.physical=true}
  returned(){
    this.guard()
    if(!this.physical)return
    this.physical=false
    this.releasePlayer()
  }
  private releasePlayer(checkpoint=true){
    const b=this.bodies.get(player)
    if(!b||b.state==='standing'||this.held)return
    const next=structuredClone(b)
    stand(next,this.ms,this.minute)
    this.publish([this.update(b,next)],[])
    if(checkpoint)this.checkpoint()
  }
  acceptWake(episode:string){
    this.guard()
    if(this.hp||this.wake||!key(episode))return false
    this.wake=episode
    if(!this.delivering)this.checkpoint()
    return true
  }
  finishWake(episode:string,success:boolean){
    this.guard()
    if(this.delivering||this.wake!==episode)return false
    this.wake=null
    if(success)this.releasePlayer(false)
    else this.expire(0,false)
    this.checkpoint()
    return true
  }
  resumeWake(){
    this.guard()
    if(this.wake&&!this.owners.has('knockout-and-wake-up'))this.finishWake(this.wake,false)
  }
  get wakeEpisode(){this.guard();return this.wake}
}
