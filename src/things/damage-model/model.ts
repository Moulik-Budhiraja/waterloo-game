import {causes,count,elapse,fresh,impactDose,key,nonnegative,player,severity,stand,strike,treat,treatments,
  validRegistration,vector,view,zones,type Aid,type Body,type Contact,type Operation as BodyOperation,type Registration,type State,type Vec} from './body.ts'

import type {Handle} from '../physics-and-ragdoll/service.ts'

import {damagePart,glass,matchesPart,partChange,partRegistration,partView,pristine,repairPart,validPart,validWork,
  type Part,type PartChange,type PartRegistration,type Repair,type Stage} from './parts.ts'
import {basement,basementMoves,type BayMove,type interior} from './catalogue.ts'
import {Exposures,validExposure,type Exposure} from './exposure.ts'

type Operation=BodyOperation|Repair
type RecordView=ReturnType<typeof view>
type Change={target:string,before:RecordView,after:RecordView}
type ReactionDose={target:string,dose:number,normal:Vec}
function opposite(q:Operation):ReactionDose|undefined{
  if(!('event' in q)||q.impact?.otherMass===undefined)return
  return {target:q.actor,dose:impactDose(q.impact.otherMass,q.impact.speed),normal:q.normal.map(n=>-n||0) as Vec}
}
export type Resolution={target:string,incident:string,event:string,cause:string,actor:string,dose:number,loss:number,
  before:number,after:number,state:State|Stage,reason:string,contact:Operation,reaction?:ReactionDose}
export type Event=({kind:'healthChanged'|'injuryChanged'|'bodyStateChanged'}&Change)|({kind:'partChanged'|'repairChanged'}&PartChange)|({kind:'resolved'}&Resolution)
export type Receipt={status:'accepted',id:string,changes:(Change|PartChange)[],results:Resolution[]}
type Result=Receipt|{status:'rejected',reason:string}
type Cursor={producer:string,serial:number,terms:string,receipt:Receipt}
export type Interval={key:string,start:number,end:number|null}
export type History={id:string,sequence:number,conditions:Interval[]}
export type Saved={spawn?:number,parts?:Part[],unmatched?:Part[],slcBays?:2,exposures?:Exposure[],history?:History[],
  ms:number,fraction:number,minute:number,remainder:number,adopted:boolean,bodies:Body[],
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
      key(w.incident)&&(w.start===undefined||count(w.start))&&count(w.work,20160)&&w.work>0&&[1,2,4].includes(w.care))
}
function validOperation(q:Operation){
  return key(q.incident)&&key(q.producer)&&key(q.target)&&key(q.actor)&&count(q.serial)&&q.serial>0&&count(q.revision)&&
    ('event' in q?!('receipt' in q)&&severity(q)!==undefined:q.cause==='repair'?validWork(q):treatments.includes(q.cause)&&key(q.receipt)&&
      (q.cause==='rest'?count(q.minutes!,limit):q.minutes===undefined))
}
function movePart(part:Part,to:BayMove){
  part.key=to.key
  if(part.last&&to.local)part.last={...part.last,point:to.local(part.last.point)}
}
function moveReceipt(cursor:Cursor,targets:ReadonlyMap<string,BayMove|undefined>){
  if(!cursor.receipt.changes.some(c=>targets.has(c.target)))return
  // Keep the original terms and serial for duplicate detection, even for a
  // batch whose only change was set aside. Never report it on a reused key.
  const receipt=structuredClone(cursor.receipt)
  const retained=({target}:{target:string})=>!targets.has(target)||targets.get(target)!==undefined
  receipt.changes=receipt.changes.filter(retained)
  receipt.results=receipt.results.filter(retained)
  for(const c of receipt.changes){
    const to=targets.get(c.target)
    if(!to||!('crossed' in c))continue
    c.target=to.key
    movePart(c.before,to)
    movePart(c.after,to)
  }
  // Preserve the historical batch if a retired part also claimed a destination.
  if(!unique(receipt.changes.map(c=>c.target)))return
  for(const r of receipt.results){
    const to=targets.get(r.target)
    if(!to)continue
    r.target=r.contact.target=to.key
    if(to.local&&'point' in r.contact)r.contact.point=to.local(r.contact.point)
  }
  cursor.receipt=receipt
}
function validCursor({producer,serial,terms:signature,receipt:r}:Cursor){
  if(!count(serial)||!serial||!key(signature)||r.status!=='accepted')return false
  const batch:Operation[]=JSON.parse(signature)
  if(!Array.isArray(batch)||!batch.every(validOperation)||batch.filter(q=>q.producer===producer).at(-1)?.serial!==serial||
    r.id!==JSON.stringify(batch.map(q=>[q.producer,q.serial])))return false
  return unique(r.changes.map(c=>c.target))&&r.changes.every(c=>
    c.target===c.before.key&&c.target===c.after.key&&('crossed' in c?validPart(c.before)&&validPart(c.after)&&
      terms(partChange(c.before,c.after))===terms(c):validBody(c.before)&&validBody(c.after))&&
    c.before.revision+1===c.after.revision&&c.before.maximum===c.after.maximum&&c.before.owner===c.after.owner)&&
    r.results.every(v=>v.incident===v.contact.incident&&v.target===v.contact.target&&v.actor===v.contact.actor&&
      v.cause===v.contact.cause&&terms(v.reaction)===terms(opposite(v.contact))&&validOperation(v.contact)&&key(v.event)&&
      ('event' in v.contact?v.event===v.contact.event&&v.dose===severity(v.contact):v.event===v.contact.receipt&&v.dose===0)&&
      count(v.before,100)&&count(v.after,100)&&v.loss===v.before-v.after&&
      ['standing','down','unconscious','critical','dead','sound','marked','damaged','failing','broken'].includes(v.state))
}
export function accepts(value:unknown):value is Saved{
  try{
    const s=value as Saved
    return count(s.spawn??0)&&(s.history===undefined||unique(s.history.map(h=>h.id))&&s.history.every(h=>count(h.sequence)&&h.sequence>0&&
      h.conditions.every(c=>key(c.key)&&count(c.start)&&(c.end===null||count(c.end)&&c.end>=c.start))))&&
      count(s.ms,limit)&&nonnegative(s.fraction)&&s.fraction<1&&count(s.minute,limit)&&count(s.remainder,59999)&&
      typeof s.adopted==='boolean'&&unique(s.completed)&&unique([...s.bodies,...s.parts??[]].map(b=>b.key))&&s.bodies.every(validBody)&&
      (s.slcBays===undefined||s.slcBays===2)&&(s.unmatched===undefined||s.unmatched.every(validPart))&&
      (s.parts??[]).every(validPart)&&unique((s.exposures??[]).map(e=>e.target+'/'+e.cause))&&(s.exposures??[]).every(validExposure)&&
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
export type Surface={key:string,local?:(point:Vec)=>Vec}
export type Placement={key:string,offscreen:true,binding?:never}|{key:string,binding:PartBinding,offscreen?:never}
export type PartBinding={
  handle?:Handle,part?:string,local?:(point:Vec)=>Vec,clear?:()=>boolean,
  project?:(part:ReturnType<typeof partView>)=>void
}
export class DamageModel{
  private geometry=new Map<string,PartBinding>()
  private shapes=new Map<Handle,Map<string,string>>()
  private retryProjection=new Set<string>()
  refreshMaterials?:()=>void
  locate?:(h:Handle,part:string,point:Vec)=>Surface|undefined
  surface(h:Handle,part:string,point:Vec):Surface|undefined{
    this.guard()
    const id=this.shapes.get(h)?.get(part)
    if(id)return {key:id,local:this.geometry.get(id)?.local}
    return this.locate?.(h,part,point)
  }
  private project(id:string){
    const binding=this.geometry.get(id)
    if(!binding?.project)return
    try{
      binding.project(this.readPart(id)!)
      this.retryProjection.delete(id)
    }catch(error){
      if(!this.retryProjection.has(id))console.warn('Damage projection failed',id,error)
      this.retryProjection.add(id)
    }
  }
  storage:import('../save-state/service.ts').Snapshot['status']='empty'
  private spawn=0
  newVehicle(){
    this.guard()
    if(this.delivering||!count(this.spawn+1))throw RangeError('Invalid spawn serial')
    return 'transient/'+ ++this.spawn
  }
  private ms=0
  private fraction=0
  private minute=0
  private remainder=0
  private parts=new Map<string,Part>()
  private restoredBays=new WeakSet<Part>()
  private unmatched=new Map<string,Part>()
  private slcBays?:2
  private declarations=new Map<string,PartRegistration>()
  private exposures=new Exposures()
  private bodies=new Map<string,Body>()
  private bindings=new Map<string,Registration>()
  private handles=new Map<Handle,string>()
  private owners=new Set<string>()
  private cursors=new Map<string,Cursor>()
  private completed=new Set<string>()
  private listeners=new Set<Listener>()
  private delivering=false
  private stopped=false
  private wake:string|null=null
  private history=new Map<string,History>()
  private physical=false
  private fallen=new Set<string>()
  // Most changed records have only calendar work. Never visit those at 60 Hz.
  private active=new Set<string>()
  private track(b:Body){
    if(b.key===player&&b.hp<50||b.state==='down'||b.state==='unconscious')this.active.add(b.key)
    else this.active.delete(b.key)
  }
  private checkpoint:()=>void
  private adopted=false
  constructor(saved?:Saved,checkpoint=()=>{}){
    this.checkpoint=checkpoint
    if(saved){
      if(!accepts(saved))throw Error('Invalid damage save')
      const s=structuredClone(saved)
      this.spawn=s.spawn??0;this.ms=s.ms;this.fraction=s.fraction;this.minute=s.minute;this.remainder=s.remainder
      this.wake=s.wake;this.adopted=s.adopted
      this.cursors=new Map(s.receipts.map(r=>[r.producer,r]))
      this.completed=new Set(s.completed)
      for(const h of s.history??[])this.history.set(h.id,h)
      for(const p of s.unmatched??[])this.keepUnmatched(p)
      this.slcBays=s.slcBays
      for(const p of s.parts??[]){
        this.parts.set(p.key,p)
        if(p.owner==='room'&&p.key.startsWith(basement+'/bay/'))this.restoredBays.add(p)
      }
      this.exposures=new Exposures(s.exposures)
      for(const b of s.bodies){
        if(b.key===player&&b.state!=='standing'&&!this.wake){
          stand(b,this.ms,this.minute)
          b.revision++
        }
        this.bodies.set(b.key,b);this.track(b)
      }
    }
    this.registerBody({key:player,kind:'player',maximum:100,owner:player})
    this.bindOwner('legacy')
    this.bindOwner('exposure')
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
    return structuredClone({spawn:this.spawn,ms:this.ms,fraction:this.fraction,minute:this.minute,remainder:this.remainder,
      parts:[...this.parts.values()],exposures:this.exposures.save(),
      ...(this.unmatched.size?{unmatched:[...this.unmatched.values()]}:{}),...(this.slcBays?{slcBays:this.slcBays}:{}),
      adopted:this.adopted,history:[...this.history.values()],bodies:[...this.bodies.values()],receipts:[...this.cursors.values()],
      completed:[...this.completed],wake:this.wake})
  }
  stop(){
    this.stopped=true;this.listeners.clear();this.bindings.clear();this.owners.clear()
    this.bodies.clear();this.cursors.clear();this.completed.clear()
    this.geometry.clear();this.shapes.clear();this.retryProjection.clear();this.locate=this.refreshMaterials=undefined
    this.parts.clear();this.unmatched.clear();this.declarations.clear();this.exposures=new Exposures()
    this.history.clear();this.handles.clear();this.active.clear();this.fallen.clear()
  }
  importConditions(h:History){
    this.guard()
    if(this.delivering||(this.history.get(h.id)?.sequence??0)>=h.sequence)return false
    this.history.set(h.id,structuredClone(h))
    return true
  }
  conditions(id:string,now:number){
    this.guard()
    const b=this.bodies.get('resident:'+id),old=this.history.get(id)
    if(!b&&!old)return
    const rows=old?structuredClone(old.conditions):[]
    if(b){
      for(const w of b.wounds){
        const start=Math.max(0,now-this.minute+(w.start??this.minute))
        rows.push({key:w.kind+'/'+w.zone,start,end:b.state==='dead'?null:now+Math.ceil(w.work/w.care)})
      }
      if(b.state!=='standing')rows.push({key:b.state,start:now,end:b.state==='critical'?now+b.due!-this.minute:null})
    }
    return rows
  }
  // One-way conversion of M1's numeric resident key, only after resolving its author.
  migrate(old:string,id:string){
    this.guard()
    const b=this.bodies.get(old)
    if(!b||old===id||b.kind!=='resident'||this.body(id)||this.delivering)return false
    this.bodies.delete(old);this.active.delete(old)
    const next={...b,key:id}
    this.bodies.set(id,next);this.track(next)
    return true
  }
  hasBody(id:string){this.guard();return this.bodies.has(id)||this.bindings.has(id)}
  stateOf(id:string){this.guard();return this.bodies.get(id)?.state??'standing'}
  bindPhysics(h:Handle,id:string){
    this.guard()
    if(!h||!this.hasBody(id)||this.handles.has(h))throw Error('Invalid actor handle')
    this.handles.set(h,id)
    let live=true
    return ()=>{
      if(live&&this.handles.get(h)===id)this.handles.delete(h)
      live=false
    }
  }
  unbindPhysics(h:Handle){this.guard();this.handles.delete(h)}
  boundKey(h:Handle){this.guard();return this.handles.get(h)}
  registerBody(r:Registration){
    this.guard()
    const prior=this.bodies.get(r.key)
    if(!validRegistration(r)||this.parts.has(r.key)||this.declarations.has(r.key)||this.bindings.has(r.key)||prior&&
      (r.owner!==prior.owner||r.kind!==prior.kind||r.maximum!==prior.maximum))throw Error('Invalid or ambiguous body')
    const binding={key:r.key,kind:r.kind,maximum:r.maximum,owner:r.owner}
    this.bindings.set(r.key,binding)
    return ()=>{if(this.bindings.get(r.key)===binding)this.bindings.delete(r.key)}
  }
  // An owner can publish a complete inventory before its first interaction.
  // Match by authored key, even when a stream page arrives out of order.
  registerManifest(inventory:PartRegistration[],placements:Placement[]){
    this.guard()
    const keys=inventory.map(r=>r.key)
    if(!unique(keys)||keys.length!==placements.length)throw Error('Incomplete or ambiguous damage manifest')
    if(keys.every((k,i)=>placements[i]?.offscreen===true&&placements[i].binding===undefined&&placements[i].key===k))
      return this.offscreen(inventory,keys)
    const rows=new Map(placements.map(p=>[p.key,p]))
    if(rows.size!==placements.length||keys.some(k=>!rows.has(k))||
      placements.some(p=>p.offscreen===true?p.binding!==undefined:!p.binding))
      throw Error('Incomplete or ambiguous damage manifest')
    // No projection or saved-part reconciliation until the entire manifest
    // has valid definitions and distinct, available solver handles.
    const claimed=new Map<Handle,Set<string>>()
    const prepared=inventory.map((r,i)=>{
      const def=this.definition(r)
      if(def.key!==keys[i])throw Error('Incomplete or ambiguous damage manifest')
      const binding=rows.get(def.key)!.binding
      this.checkBinding(binding,claimed)
      return {def,binding}
    })
    const off:(()=>void)[]=[]
    const release=()=>{while(off.length)off.pop()!()}
    try{
      for(const {def,binding} of prepared)this.attachPart(def,binding,off)
      return release
    }catch(error){
      release()
      throw error
    }
  }
  // Parked vehicles declare every panel together, without solver handles.
  // Validate the entire inventory before publishing it and release it as
  // one unit so each panel only needs its declaration.
  private offscreen(inventory:PartRegistration[],keys:string[]){
    const definitions=new Array<PartRegistration>(keys.length)
    for(let i=0;i<keys.length;i++){
      const def=this.definition(inventory[i])
      if(def.key!==keys[i])throw Error('Incomplete or ambiguous damage manifest')
      definitions[i]=def
    }
    for(const def of definitions)this.publishPart(def)
    return ()=>{
      while(definitions.length){
        const def=definitions.pop()!
        if(this.declarations.get(def.key)===def)this.declarations.delete(def.key)
      }
    }
  }
  private keepUnmatched(p:Part){
    // Enough for the entire 183-bay basement, even if every definition changes.
    this.unmatched.delete(p.key)
    this.unmatched.set(p.key,p)
    if(this.unmatched.size>256)this.unmatched.delete(this.unmatched.keys().next().value!)
  }
  private setAside(p:Part){
    console.warn('Unmatched saved damage part',p.key)
    this.keepUnmatched(p)
  }
  // Only mark the migration complete once the actual basement is available.
  // Checkpoints before the first visit must still carry the original records.
  restoreBasement(rows:ReturnType<typeof interior>){
    this.guard()
    if(this.slcBays)return
    const exposures=this.exposures.save()
    const targets=basementMoves(rows,this.parts,exposures)
    // Vacate all moving keys first. Adjacent bays may both need to move.
    const moving=new Map<string,Part>()
    for(const key of targets.keys()){
      const part=this.parts.get(key)
      if(part){moving.set(key,part);this.parts.delete(key)}
    }
    for(const [key,to] of targets){
      const part=moving.get(key)
      if(!to||this.parts.has(to.key)||this.hasBody(to.key)){
        targets.set(key,undefined)
        if(part)this.setAside(part)
      }else if(part){
        movePart(part,to)
        this.parts.set(to.key,part)
      }
    }
    // A losing timer belongs to the displaced record. Combining fractions
    // could double-count the same fire or transfer it to a different wall.
    for(const e of exposures)if(targets.has(e.target)&&!targets.get(e.target))
      console.warn('Discarded exposure for unmatched saved damage part',e.target,e.cause,e.remainder)
    this.exposures.retarget(targets)
    if(targets.size)for(const cursor of this.cursors.values())moveReceipt(cursor,targets)
    this.slcBays=2
  }
  private definition(r:PartRegistration){
    const def=partRegistration(r),old=this.parts.get(def.key)
    if(this.delivering||this.hasBody(def.key)||this.declarations.has(def.key)||
      old&&!(def.owner==='room'&&this.restoredBays.has(old))&&!matchesPart(old,def))throw Error('Invalid or ambiguous part '+def.key)
    return def
  }
  private publishPart(def:PartRegistration){
    const old=this.parts.get(def.key)
    if(old&&this.restoredBays.delete(old)&&!matchesPart(old,def)){
      this.parts.delete(def.key)
      this.exposures.retarget(new Map([[def.key,undefined]]))
      this.setAside(old)
    }
    this.declarations.set(def.key,def)
  }
  registerPart(r:PartRegistration,binding?:PartBinding){
    this.guard()
    const def=this.definition(r)
    this.checkBinding(binding)
    return this.attachPart(def,binding)
  }
  private checkBinding(binding?:PartBinding,claimed?:Map<Handle,Set<string>>){
    const {handle,part}=binding??{}
    if(binding&&((handle!==undefined||part!==undefined)&&(!handle||!key(part!))||
      [binding.clear,binding.project,binding.local].some(fn=>fn!==undefined&&typeof fn!=='function')))
      throw Error('Invalid part binding')
    if(!handle||!part)return
    if(this.shapes.get(handle)?.has(part)||claimed?.get(handle)?.has(part))throw Error('Ambiguous part handle')
    if(claimed){
      const set=claimed.get(handle)??new Set<string>()
      set.add(part)
      claimed.set(handle,set)
    }
  }
  private attachPart(def:PartRegistration,binding?:PartBinding,off?:(()=>void)[]){
    const {handle,part}=binding??{}
    if(handle&&part){
      const row=this.shapes.get(handle)??new Map<string,string>()
      row.set(part,def.key)
      this.shapes.set(handle,row)
    }
    this.publishPart(def)
    const release=()=>{
      if(this.declarations.get(def.key)!==def)return
      this.declarations.delete(def.key);this.retryProjection.delete(def.key);this.geometry.delete(def.key)
      if(handle){
        const row=this.shapes.get(handle)
        row?.delete(part!)
        if(!row?.size)this.shapes.delete(handle)
      }
    }
    // A binding can fail during projection, after its shape is already live.
    off?.push(release)
    if(binding){this.geometry.set(def.key,binding);if(this.parts.has(def.key)||!def.initial)this.project(def.key)}
    return release
  }
  private part(id:string){
    const r=this.declarations.get(id)
    return this.parts.get(id)??(r&&pristine(r))
  }
  readPart(id:string){
    this.guard()
    const changed=this.parts.get(id)
    if(changed)return freeze(structuredClone(partView(changed)))
    // An undamaged part is built fresh from scalar fields. Its empty loss
    // record already belongs to this read, so no second copy is needed.
    const def=this.declarations.get(id)
    return def&&freeze(partView(pristine(def)))
  }
  manifest(){
    this.guard()
    return [...this.declarations.values()].map(r=>({...r}))
  }
  expose(target:string,cause:Exposure['cause'],source:string,dose:number){
    this.guard()
    if(this.delivering||!this.owners.has(source)||!this.body(target)&&(!this.part(target)||cause==='breath'))
      throw Error('Invalid exposure')
    this.exposures.confirm(target,cause,source,dose)
  }
  beginRepair(q:Omit<Repair,'cause'|'phase'>){return this.applyBatch([{...q,cause:'repair',phase:'booked'}])}
  advanceRepair(q:Omit<Repair,'cause'|'phase'>&{phase:'working'|'covered'}){return this.applyBatch([{...q,cause:'repair'}])}
  cancelRepair(q:Omit<Repair,'cause'|'phase'>){return this.applyBatch([{...q,cause:'repair',phase:'cancelled'}])}
  finishRepair(q:Omit<Repair,'cause'|'phase'>){return this.applyBatch([{...q,cause:'repair',phase:'finished'}])}
  bindOwner(id:string){
    this.guard()
    if(!key(id)||this.owners.has(id))throw Error('Invalid or duplicate producer')
    this.owners.add(id)
    let live=true
    return ()=>{
      if(!live)return
      live=false;this.owners.delete(id);this.exposures.remove(id)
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
    return freeze([...this.bodies.values(),...this.parts.values()].filter(b=>b.owner===owner)
      .map(b=>'cp' in b?this.readPart(b.key)!:this.readBody(b.key)!))
  }
  subscribe(listener:Listener){
    this.guard()
    const fn:Listener=e=>listener(e)
    this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  private publish(changes:Change[],results:Resolution[],parts:PartChange[]=[]){
    const events:Event[]=[]
    for(const kind of ['healthChanged','injuryChanged','bodyStateChanged'] as const)
      for(const c of changes){
        const {before:a,after:b}=c
        if(kind==='healthChanged'?a.hp!==b.hp:kind==='injuryChanged'?terms(a.wounds)!==terms(b.wounds):a.state!==b.state)
          events.push({kind,...c})
      }
    for(const kind of ['partChanged','repairChanged'] as const)for(const c of parts){
      if(kind==='partChanged'?c.before.cp!==c.after.cp:terms(c.before.job)!==terms(c.after.job))events.push({kind,...c})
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
  completedReceipt(id:string){this.guard();return this.completed.has(id)}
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
    let signature:string
    try{signature=terms(actions)}catch{return rejected('malformed')}
    const next=new Map<string,number>()
    let retry:Receipt|undefined
    for(const q of actions){
      if(!this.owners.has(q.producer))return rejected('producer')
      const prior=this.cursors.get(q.producer)
      if(prior?.terms===signature){retry=prior.receipt;continue}
      const n=next.get(q.producer)??this.next(q.producer)
      if(q.serial!==n)return rejected('serial')
      next.set(q.producer,n+1)
      const b=this.body(q.target)??this.part(q.target)
      if(!b||b.revision!==q.revision||!count(b.revision+1))return rejected('revision')
      if('receipt' in q&&('cp' in b)!==(q.cause==='repair'))return rejected('kind')
    }
    if(retry)return next.size?rejected('stale'):freeze(retry)
    const drafts=new Map<string,Body>(),results:Resolution[]=[],seen=new Set<string>(),completed=new Set<string>()
    const materials=new Map<string,Part>()
    function resolve(q:Operation,before:number,after:number,state:State|Stage,dose:number,reason:string){
      const reaction=opposite(q),event='event' in q?q.event:q.receipt
      results.push({...(reaction?{reaction}:{}),target:q.target,incident:q.incident,event,cause:q.cause,actor:q.actor,dose,
        loss:before-after,before,after,state,reason,contact:q})
    }
    for(const q of actions){
      const hit='event' in q,event=hit?q.event:q.receipt
      if(seen.has(event))continue
      seen.add(event)
      const dose=hit?severity(q)!:0
      const part=materials.get(q.target)??this.part(q.target)
      if(part){
        const p=materials.get(q.target)??structuredClone(part),before=p.cp
        if(!hit&&q.cause!=='repair')return rejected('kind')
        if(!hit&&this.completed.has(event))return rejected('receipt')
        const reason=hit?damagePart(p,q,dose):q.cause==='repair'?repairPart(p,q):'kind'
        if(reason)return rejected(reason)
        if(!hit&&!before&&p.cp){
          try{if(this.geometry.get(q.target)?.clear?.()===false)return rejected('occupied')}
          catch{return rejected('occupied')}
        }
        if(!hit)completed.add(event)
        if(hit&&before===p.cp)continue
        materials.set(q.target,p)
        resolve(q,before,p.cp,partView(p).state,dose,q.cause)
        if(hit&&before&&!p.cp&&glass(p.profile)&&q.bare!==false&&['counter','fist','runningPunch'].includes(q.cause)){
          const source=drafts.get(q.actor)??this.body(q.actor)
          if(!source||!count(source.revision+1))return rejected('hand')
          const hand=structuredClone(source),hp=hand.hp
          const cut:Contact={producer:q.producer,serial:q.serial,incident:q.incident,event:event+'/cut',cause:'glass',
            actor:q.target,target:q.actor,revision:hand.revision,point:q.point,normal:q.normal.map(x=>-x||0) as Vec,
            zone:q.zone==='leftArm'?'leftArm':'rightArm',time:q.time}
          if(strike(hand,cut,5,this.ms,this.minute)){
            drafts.set(hand.key,hand)
            resolve(cut,hp,hand.hp,hand.state,5,'glass')
          }
        }
        continue
      }
      const b=drafts.get(q.target)??structuredClone(this.body(q.target)!)
      const before=b.hp
      if(hit){
        if(!strike(b,q,dose,this.ms,this.minute))continue
      }else{
        if(q.cause==='repair'||this.completed.has(event)||b.state==='dead'||!b.hp&&!['professional','firstAid','veterinary'].includes(q.cause))
          return rejected('unavailable')
        completed.add(event)
        treat(b,q,this.ms,this.minute)
        if(!before&&this.fallen.has(b.key)){b.state='down';b.due=this.ms}
      }
      drafts.set(q.target,b)
      resolve(q,before,b.hp,b.state,dose,b.state==='standing'?'standing':!b.hp?'zero':q.cause)
    }
    const changes:Change[]=[]
    for(const [target,b] of [...drafts].sort(([a],[b])=>compare(a,b))){
      const prior=this.body(target)!
      if(terms(prior)===terms(b))continue
      b.revision++
      changes.push({target,before:view(prior),after:view(b)})
    }
    const partChanges:PartChange[]=[]
    for(const [target,p] of [...materials].sort(([a],[b])=>compare(a,b))){
      p.revision++
      partChanges.push(partChange(this.part(target)!,p))
    }
    const receipt:Receipt=freeze({status:'accepted',id:JSON.stringify(actions.map(q=>[q.producer,q.serial])),changes:[...changes,...partChanges],results})
    if(!commit)return receipt
    for(const c of changes){
      const b=drafts.get(c.target)!
      this.bodies.set(c.target,b);this.track(b)
    }
    for(const [target,p] of materials)this.parts.set(target,p)
    for(const [producer,n] of next)this.cursors.set(producer,{producer,serial:n-1,terms:signature,receipt})
    for(const event of completed)this.completed.add(event)
    if(this.hp>0)this.wake=null
    this.delivering=true
    try{for(const c of partChanges)if(c.before.cp!==c.after.cp)this.project(c.target)}
    finally{this.delivering=false}
    this.publish(changes,results,partChanges)
    this.checkpoint()
    return receipt
  }
  // Existing synchronous producers only call this after their contact gate.
  contact(target:string,actor:string,cause:Contact['cause'],details:Partial<Pick<Contact,'landing'|'impact'|'dose'|'zone'|'point'|'normal'|'time'|'bare'>>={}){
    const serial=this.next('legacy'),incident='legacy/'+serial
    const r=this.applyBatch([{producer:'legacy',serial,incident,event:incident,target,actor,cause,
      revision:this.body(target)?.revision??this.part(target)?.revision??0,time:this.now,point:[0,0,0],normal:[1,0,0],zone:'torso',...details}])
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
    this.bodies.set(b.key,next);this.track(next)
    return {target:b.key,before:view(b),after:view(next)}
  }
  private expire(minutes=0,checkpoint=true){
    const changes:Change[]=[]
    for(const id of minutes?this.bodies.keys():this.active){
      const b=this.bodies.get(id)!
      if(b.state==='dead')continue
      const self=b.key===player,held=self?this.held:this.fallen.has(id)
      if(!minutes&&(b.due===null||b.due>this.ms||held&&(self||b.hp>0))&&
        !(self&&b.hp>0&&b.hp<50&&b.regen<=this.ms))continue
      const next=structuredClone(b)
      elapse(next,this.ms,this.minute,minutes,held)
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
    if(whole)for(const id of [...this.retryProjection])this.project(id)
    if(whole&&this.active.size)this.expire()
    if(whole)this.exposures.tick(whole,(target,cause,actor,dose,ago)=>{
      const record=this.body(target)??this.part(target)
      if(!record)return
      const producer='exposure',serial=this.next(producer),event=producer+'/'+serial
      this.applyBatch([{producer,serial,incident:event,actor,dose,event,target,cause,revision:record.revision,
        point:[0,0,0],normal:[0,1,0],zone:cause==='breath'?'systemic':'torso',time:this.ms-ago}])
    })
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
  holdPhysical(id=player){
    this.guard()
    if(id===player)this.physical=true
    else if(this.bodies.has(id))this.fallen.add(id)
  }
  // Losing an actor does not count as a supported return. Its remaining
  // medical deadline still runs offscreen.
  releasePhysical(id:string){
    this.guard()
    this.fallen.delete(id)
  }
  returned(id=player){
    this.guard()
    if(id!==player){
      if(!this.fallen.delete(id))return
      const b=this.bodies.get(id)
      if(b?.state==='down'){
        const next=structuredClone(b)
        stand(next,this.ms,this.minute)
        this.publish([this.update(b,next)],[])
        this.checkpoint()
      }
      return
    }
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
