import {Box3,Matrix3,Vector3} from 'three'
import type {DamageModel} from '../damage-model/model.ts'
import {bands,type PartView,type Stage,type PartChange} from '../damage-model/parts.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import {check,compound,rotation,vec,rotateTensor} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService,Event,Handle,Part,State,Vec,Rotation} from '../physics-and-ragdoll/service.ts'

import {accepts,project,wet,envelope,type Stock,type Trace,type Patch,type Saved,type SavedPart,type Claim,type Result,type Water} from './aftermath.ts'
export type Piece={id:string,parts:Part[],mass:number,offset:Vec,orientation?:Rotation,cut:string}
export type Entry={stage:Stage,parts:Part[],anchors:string[],sockets:string[],effects:string[],openings:string[],
  retained:number,released:Piece[],finish:number}
export type Recipe={residue?:Trace[],key:string,generation:number,source:string,mass:number,material:string,entries:Entry[]}
export type Allocation={point:Vec,reaction:Vec,fraction:number,work:number,episode:string}
export type Binding={
 handle:Handle
 crew?:string
 // Durable owner journal, only for a committed failure ahead of this save.
 // Returns the complete post-exchange inventory including any older stock.
 recover?:(view:PartView,previous?:SavedPart)=>SavedPart|undefined
 restore?:(entry:Entry)=>Handle
 beforeReplace?:()=>void
 // Owners also swap their instance ranges, sockets, effects and joint limits here.
 project:(entry:Entry,part:PartView)=>void
 mask:(value:boolean)=>void
 allocation?:(change:PartChange,piece:string)=>Allocation|undefined
 draw:(id:string,state:State)=>void
 remove:(id:string)=>void
}
type RecordOfPart={recipe:Recipe,binding:Binding,view:PartView,handle?:Handle,generation:number}
type Loose={episodes:Map<string,string>,piece:string,key:string,handle:Handle,binding:Binding,material:string,revision:number}
type Notice={kind:string,key:string,id?:string,revision:number,time:number,material?:string,event?:Event,
 change?:PartChange,reason?:string,absorbed?:Vec,allocated?:Vec,receipt?:string}
// These catalogues already project their own meshes, openings, lights and seats.
// No loose stock is implied by a legacy damage registration.
function retained(view:PartView|undefined){
 return view&&['legacy/1','kitchen-fire/1','recovery/1'].includes(view.source)?view:undefined
}
function validate(r:Recipe,b:Binding,p:PartView,s:State){
 for(const t of r.residue??[]){
  check(['dust','glass'].includes(t.kind)&&Number.isFinite(t.radius??.2)&&(t.radius??.2)>0,'invalid trace')
  vec(t.offset??[0,0,0])
 }
 check(r.source===p.source&&r.material&&Number.isSafeInteger(r.generation)&&r.generation>=0&&
  r.mass>0&&Number.isFinite(r.mass)&&r.entries.length===5,'invalid recipe')
 check([b.project,b.mask,b.draw,b.remove].every(f=>typeof f==='function'),'missing owner callback')
 check(s.mode==='static'||Math.abs(s.mass-r.mass)<=.001,'parent mass')
 for(const [i,e] of r.entries.entries()){
  check(e.stage===bands[i]&&Number.isFinite(e.finish)&&e.finish>=0,'invalid stage')
  for(const ids of [e.anchors,e.sockets,e.effects,e.openings,e.released.map(x=>x.id)])
   check(ids.every(Boolean)&&new Set(ids).size===ids.length,'duplicate or empty id')
  check(e.parts.length||p.removable&&i===4,'missing collision')
  if(e.parts.length){
   compound(e.parts,r.material)
   check(e.retained>0||s.mode==='static','massless free remainder')
  }else check(e.retained===0,'retained stock without shape')
  check(e.released.length<=(i===4?64:0)&&e.retained>=0,'invalid release')
  let total=e.retained
  const inventory=new Set(e.parts.map(x=>x.id))
  for(const piece of e.released){
   check(piece.mass>0&&piece.cut,'missing mass or cut')
   vec(piece.offset);rotation(piece.orientation);compound(piece.parts,r.material)
   for(const part of piece.parts){
    check(!inventory.has(part.id),'duplicate stock')
    inventory.add(part.id)
   }
   total+=piece.mass
  }
  check(Math.abs(total-r.mass)<=.001,'mass imbalance')
 }
}

// A free parent already received the impulse in the contact solve.
export function launch(s:State,p:Piece,material:string,a?:Allocation){
 const q=rotation(s.orientation),arm=vec(p.offset).applyQuaternion(q)
 const centre=vec(s.position).add(arm),spin=vec(s.spin)
 const v=vec(s.velocity).add(spin.clone().cross(arm))
 q.multiply(rotation(p.orientation))
 const allocated=new Vector3(),absorbed=new Vector3()
 let fault=false
 if(s.mode==='static'&&a){
  try{
   absorbed.copy(vec(a.reaction))
   check(a.episode&&a.fraction>=0&&a.fraction<=1&&Number.isFinite(a.work)&&a.work>=0,'invalid transfer')
   const j=absorbed.clone().multiplyScalar(a.fraction)
   const torque=vec(a.point).sub(centre).cross(j)
   const inverse=rotateTensor(compound(p.parts,material).tensor,q).multiplyScalar(p.mass).invert()
   const turn=torque.clone().applyMatrix3(inverse)
   check((j.lengthSq()/p.mass+turn.dot(torque))/2<=a.work,'excess work')
   allocated.copy(j);absorbed.sub(j);v.addScaledVector(j,1/p.mass);spin.add(turn)
  }catch{fault=true}
 }
 return {fault,allocated:allocated.toArray(),absorbed:absorbed.toArray(),motion:{
  position:centre.toArray(),orientation:q.toArray(),velocity:v.toArray(),spin:spin.toArray()}}
}

export class BreakageService {
 private registry=new Map<string,RecordOfPart>()
 private loose=new Map<string,Loose>()
 private dirty=new Set<string>()
 private awake=new Set<string>()
 private queue=new Map<string,{stock:Stock,row:RecordOfPart,reason?:string}>()
 private chips=new Map<string,{patch:Patch,handle:Handle}>()
 private optional:{patch:Patch,velocity:Vec}[]=[]
 private listeners=new Map<string,Set<(n:Notice)=>void>>()
 private off:(()=>void)[]=[]
 private stopped=false
 private physics:PhysicsService
 private model:DamageModel
 private patches=new Map<string,Patch>()
 private supports=new Map<string,Handle>()
 private bySupport=new Map<Handle,Set<string>>()
 private moving=new Set<string>()
 private clouds=new Map<string,{time:number,position:Vec,radius:number}>()
 private archived=new Map<string,SavedPart>()
 private claims=new Map<string,Claim>()
 private cursors=new Map<string,number>()
 private receipts=new Map<string,[string,Result]>()
 private sequence=0
 private providers=new Set<(p:Patch)=>Water[]>()
 private stopRetry?:()=>void
 private retries=new Map<string,PartChange>()
 private checkpoint:()=>void
 storage='empty'
 damageStorage='empty'
 constructor(physics:PhysicsService,model:DamageModel,saved?:Saved,checkpoint=()=>{}){
  this.checkpoint=checkpoint
  if(saved){
   const data=structuredClone(saved)
   this.sequence=data.sequence
   for(const [source,n] of data.cursors??[])this.cursors.set(source,n)
   for(const p of data.parts)this.archived.set(p.key,p)
   for(const c of data.claims)this.claims.set(c.id,c)
   for(const [id,s,r] of data.receipts)this.receipts.set(id,[s,freeze(r)])
  }
  this.physics=physics;this.model=model
  this.off.push(physics.afterStep(()=>{
   if(this.queue.size&&!this.stopped)this.drain()
  }))
  this.off.push(model.subscribe(batch=>{
   const events:Notice[]=[]
   for(const change of [...batch].sort((a,b)=>a.target<b.target?-1:a.target>b.target?1:0))if(change.kind==='partChanged'||change.kind==='repairChanged'){
    const row=this.registry.get(change.target)
    if(!row){
     if(this.listeners.size&&retained(change.after)&&change.before.state!==change.after.state)
      events.push({kind:'stageChanged',key:change.target,revision:change.after.revision,time:physics.time,
       material:change.after.profile,receipt:change.after.last?.event,change})
     continue
    }
    if(change.after.revision<=row.view.revision)continue
    try{this.swap(row,change,events)}
    catch(error){this.retries.set(change.target,change);this.queueRetry();events.push({kind:'fault',key:change.target,time:physics.time,revision:change.after.revision,reason:String(error)})}
   }
   this.drain(events)
   for(const {patch,velocity} of this.optional.splice(0)){
    if(!physics.notifying&&this.awake.size+this.chips.size<64){
     const body=physics.registerBody({owner:'breakage-and-debris',id:patch.id,position:patch.position,
      velocity,level:patch.level,mass:.001,group:'fine',accepts:['debris-support'],
      parts:[{id:'grain',shape:{kind:'sphere',radius:.005}}]})
     if(body.ok){this.chips.set(patch.id,{patch,handle:body.handle});continue}
    }
    this.patches.set(patch.id,patch);this.locate(patch)
   }
   if(events.length||batch.some(c=>c.kind==="repairChanged"&&this.registry.has(c.target)))this.checkpoint()
   for(const event of events)this.emit(event)
  }))
 }
 private queueRetry(){
  this.stopRetry??=this.physics.beforeStep(()=>{
   for(const [key,c] of this.retries){
    const row=this.registry.get(key),events:Notice[]=[]
    if(!row)continue
    try{this.swap(row,c,events)}catch{continue}
    // During the solver notification pass registration is deferred. Keep
    // the release in the saved queue until the next completed step.
    for(const {patch} of this.optional.splice(0)){this.patches.set(patch.id,patch);this.locate(patch)}
    this.retries.delete(key);this.checkpoint()
    for(const event of events)this.emit(event)
   }
   if(!this.retries.size){this.stopRetry?.();this.stopRetry=undefined}
  },'tick')
 }
 private observePieces(){
  const physics=this.physics
  for(const kind of ['supportChange','impact','sleep','wake','removed','fault'] as const)
   this.off.push(physics.on(kind,e=>{
    if(kind==='removed')for(const id of this.bySupport.get(e.a)??[])this.moving.add(id)
    for(const h of [e.a,e.b]){
     if(!h||h.owner!=='breakage-and-debris')continue
     const chip=this.chips.get(h.id)
     if(chip?.handle===h&&kind==='supportChange'&&e.support){
      this.chips.delete(h.id)
      chip.patch.position=physics.read(h)!.position
      physics.remove(h)
      this.patches.set(h.id,chip.patch);this.locate(chip.patch,h)
      continue
     }
     const l=this.loose.get(h.id)
     if(!l||l.handle!==h)continue
     if(kind==='sleep')this.dirty.add(h.id)
     if(kind==='removed')this.dirty.delete(h.id)
     if(kind==='sleep'||kind==='removed')this.awake.delete(h.id)
     if(kind==='wake')this.awake.add(h.id)
     if(kind==='removed'){this.loose.delete(h.id);this.claims.delete(h.id);l.binding.remove(h.id)}
     if(kind==='impact'&&!(e.closing!>0))continue
     if(kind==='supportChange'&&!e.support)continue
     const name={supportChange:'supported',sleep:'slept',wake:'woke',impact:'impact',removed:'cleared',fault:'fault'}[kind]
     this.emit({kind:name,key:l.key,id:h.id,material:l.material,revision:l.revision,time:e.time,event:e})
    }
   }))
 }
 on(kind:string,listener:(n:Notice)=>void){
  const set=this.listeners.get(kind)??new Set()
  this.listeners.set(kind,set);set.add(listener)
  return ()=>set.delete(listener)
 }
 private emit(n:Notice){
  for(const kind of [n.kind,'*'])for(const listener of this.listeners.get(kind)??[])
   try{listener(freeze(n))}catch(error){console.error('breakage observer',error)}
 }
 register(def:Recipe,binding:Binding){
  const {key,generation}=def
  const view=this.model.readPart(key),s=this.physics.read(binding.handle)
  check(!this.stopped&&view&&s&&!this.registry.has(key),'missing or duplicate binding '+key)
  const recipe=freeze(structuredClone(def))
  validate(recipe,binding,view,s)
  const row:RecordOfPart={recipe,binding,view,handle:binding.handle,generation}
  let prior=this.archived.get(key)
  if(binding.recover&&view.broken&&view.last&&view.revision>(prior?.revision??0)){
   const recovered=binding.recover(view,prior&&freeze(structuredClone(prior)))
   if(recovered){
    check(recovered.key===key&&recovered.revision===view.revision&&recovered.receipt===view.last.event&&
     recovered.generation>=(prior?.generation??generation)&&
     accepts({parts:[recovered],sequence:0,claims:[],receipts:[]}),'invalid release journal '+key)
    prior=structuredClone(recovered)
   }
  }
  check(!prior||prior.source===recipe.source&&prior.revision<=view.revision,'quarantined '+key)
  const entry=recipe.entries[bands.indexOf(view.state)]
  if(!entry.parts.length){binding.mask(true);this.physics.remove(binding.handle);row.handle=undefined}
  else if(view.state!=='sound'){
   const result=this.physics.replaceParts(binding.handle,entry.parts,s.revision+1,recipe.material)
   if(!result.ok)throw Error(result.reason)
  }
  binding.project(entry,view)
  if(this.off.length===2)this.observePieces()
  if(prior){
   row.generation=prior.generation
   const installed:Handle[]=[]
   try{
    for(const x of prior.stock){
     const def=recipe.entries[4].released.find(d=>d.id===x.piece)
     check(def,'unknown saved stock')
     if(x.pending!==undefined||!x.sleeping&&this.awake.size+this.chips.size>=64){
      x.pending??=this.physics.tick
      this.queue.set(x.id,{stock:x,row});continue
     }
     const body=this.physics.registerBody({owner:'breakage-and-debris',id:x.id,position:x.position,
      orientation:x.orientation,velocity:x.velocity,spin:x.spin,level:x.level,mode:x.sleeping?'sleeping':'awake',
      parts:def.parts,mass:def.mass,material:recipe.material},true)
     if(!body.ok)throw Error(body.reason)
     installed.push(body.handle);if(!x.sleeping)this.awake.add(x.id);else this.dirty.add(x.id)
     this.loose.set(x.id,{episodes:this.episodes(x),key,handle:body.handle,binding,material:x.material,revision:x.revision,piece:x.piece})
    }
   }catch(error){
    for(const [id,q] of this.queue)if(q.row===row)this.queue.delete(id)
    for(const h of installed){this.dirty.delete(h.id);this.awake.delete(h.id);this.loose.delete(h.id);this.physics.remove(h)}
    throw error
   }
   for(const p of prior.patches){
    this.patches.set(p.id,p)
    this.locate(p)
   }
   this.archived.delete(key)
  }
  this.registry.set(key,row)
  return {status:'accepted',revision:view.revision,handle:binding.handle,unregister:()=>{
   if(this.registry.get(key)!==row)return
   this.archived.set(key,this.capture(row))
   for(const [id,q] of this.queue)if(q.row===row)this.queue.delete(id)
   for(const [id,c] of this.chips)if(c.patch.key===key){this.physics.remove(c.handle);this.chips.delete(id);this.clouds.delete(id)}
   this.registry.delete(key);this.retries.delete(key)
   for(const [id,l] of this.loose)if(l.key===key){this.dirty.delete(id);this.awake.delete(id);this.loose.delete(id);this.physics.remove(l.handle);binding.remove(id)}
   for(const [id,p] of this.patches)if(p.key===key)this.drop(id)
  }}
 }
 private swap(row:RecordOfPart,change:PartChange,events:Notice[]){
  const {recipe:r,handle:h,binding:b}=row,{after}=change
  const e=r.entries[bands.indexOf(after.state)],s=h&&this.physics.read(h)
  const base={key:r.key,revision:after.revision,material:after.profile,time:this.physics.tick/120,
   receipt:after.last?.event,change}
  if(change.restored){
   if(!h&&e.parts.length){
    check(b.restore,'missing restoration')
    row.handle=b.restore(e);b.mask(false)
   }
   row.generation++
  }
  if(s&&h&&JSON.stringify(r.entries[bands.indexOf(change.before.state)].parts)!==JSON.stringify(e.parts)){
   b.mask(true);b.beforeReplace?.()
   if(!e.parts.length){this.physics.remove(h);row.handle=undefined}
   else{
    const result=this.physics.replaceParts(h,e.parts,s.revision+1,r.material)
    if(!result.ok)throw Error(result.reason)
    if(s.mode==='awake'||s.mode==='sleeping'){
     // replaceParts conserves angular momentum. Subtract the departing
     // stock's share so a centred remainder keeps its pre-split spin.
     const q=rotation(s.orientation)
     const before=rotateTensor(new Matrix3().fromArray(s.inertia),q)
     const next=rotateTensor(compound(e.parts,r.material).tensor,q).multiplyScalar(e.retained)
     const angular=vec(s.spin).applyMatrix3(next).sub(vec(s.spin).applyMatrix3(before))
     const adjusted=this.physics.setMass(h,e.retained,{
      momentum:vec(s.velocity).multiplyScalar(e.retained-s.mass).toArray(),angular:angular.toArray()})
     if(!adjusted.ok)throw Error(adjusted.reason)
    }
    b.mask(false)
   }
  }
  row.view=after
  b.project(e,after)
  if(change.before.state!==after.state)events.push({...base,kind:'stageChanged'})
  if(!change.broken||!s)return
  for(const [i,t] of (r.residue??[]).entries()){
   const id=JSON.stringify([r.key,row.generation,after.revision,'trace',i])
   const position=vec(t.offset??[0,0,0]).applyQuaternion(rotation(s.orientation)).add(vec(s.position)).toArray()
   const p:Patch={id,key:r.key,revision:after.revision,level:s.level,position,radius:t.radius??.2,kind:t.kind,progress:0,high:[]}
   if(t.kind==='dust')this.clouds.set(id,{time:this.physics.time,position,radius:p.radius})
   if(t.chip){
    const v=vec(s.velocity).add(vec(s.spin).cross(vec(position).sub(vec(s.position))))
    this.optional.push({patch:p,velocity:v.toArray()})
   }else{this.patches.set(id,p);this.locate(p)}
  }
  const spent=new Map<string,number>()
  for(const piece of [...e.released].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
   const id=JSON.stringify([r.key,row.generation,after.revision,piece.id])
   let a=s.mode==='static'?b.allocation?.(change,piece.id):undefined
   if(a){
    const used=spent.get(a.episode)??0
    if(used+a.fraction>1)a={...a,fraction:NaN}
    else if(a.fraction>=0)spent.set(a.episode,used+a.fraction)
   }
   const {motion,allocated,absorbed,fault}=launch(s,piece,r.material,a)
   if(fault)events.push({...base,id,kind:'fault',reason:'invalid allocation '+a?.episode})
   this.queue.set(id,{row,stock:{id,piece:piece.id,material:after.profile,revision:after.revision,
    level:s.level,...motion,sleeping:false,pending:this.physics.tick}})
   events.push({...base,kind:'released',id,allocated,absorbed})
  }
 }
 private drain(events?:Notice[]){
  // A deferred registration can fail after returning its provisional handle.
  // Keep the durable stock queued until validation can run synchronously.
  if(this.physics.notifying||!this.queue.size)return
  for(const [id,q] of this.queue){
   if(this.awake.size+this.chips.size>=64)return
   const {row,stock:x}=q,r=row.recipe
   const piece=r.entries[4].released.find(p=>p.id===x.piece)!
   // Registration validates the saved source against the current broad phase.
   const body=this.physics.registerBody({owner:'breakage-and-debris',id,position:x.position,orientation:x.orientation,
    velocity:x.velocity,spin:x.spin,level:x.level,parts:piece.parts,mass:piece.mass,material:r.material,instigator:row.view.last?.actor})
   if(!body.ok){
    if(q.reason!==body.reason){
     q.reason=body.reason
     const n={key:r.key,id,kind:'fault',reason:q.reason,time:this.physics.time,revision:x.revision}
     if(events)events.push(n);else this.emit(n)
    }
    continue
   }
   this.queue.delete(id);this.awake.add(id)
   this.loose.set(id,{piece:x.piece,key:r.key,handle:body.handle,binding:row.binding,material:x.material,revision:x.revision,episodes:this.episodes(x)})
  }
 }
 cost(){
  const pending=[...this.queue.values()]
  return {awake:this.awake.size,active:[...this.awake,...this.chips.keys()],chips:this.chips.size,
   sleeping:this.loose.size-this.awake.size,pending:pending.length,
   oldest:pending.length?Math.max(0,this.physics.tick-pending[0].stock.pending!)/120:0,
   obstructions:pending.map(q=>q.reason),receipts:this.receipts.size}
 }
 // Keep one high water mark per ordered blast producer. Opaque receipts
 // have no ordering, so their exact IDs live until the piece is removed.
 private stream(id:string){
  const r=this.numbered(id)
  return r?'serial:'+r.source:'opaque:'+id
 }
 private episodes(x:Stock){
  return new Map((x.episodes??[]).map(id=>[this.stream(id),id]))
 }
 submitImpulse(id:string,episode:string,point:Vec,vector:Vec){
  const l=this.loose.get(id)
  if(!l||typeof episode!=='string'||!episode||this.physics.notifying||
    !this.awake.has(id)&&this.awake.size+this.chips.size>=64)return this.reject()
  const key=this.stream(episode),prior=l.episodes.get(key)
  if(prior&&(prior===episode||this.numbered(prior)!.n>=this.numbered(episode)!.n))return this.reject()
  const result=this.physics.impulseAt(l.handle,point,vector)
  if(!result.ok)return this.reject()
  l.episodes.set(key,episode);this.awake.add(id)
  this.checkpoint()
  return freeze({status:'accepted',accepted:[id],skipped:[],revision:l.revision})
 }
 read(key:string){
  const row=this.registry.get(key)
  if(!row){
   if(this.stopped||this.archived.has(key))return
   const view=retained(this.model.readPart(key))
   if(!view)return
   return freeze({stage:view.state,generation:view.repair?.revision??0,revision:view.revision,
    anchors:view.blocking?[key]:[],openings:view.blocking?[]:[key],pieces:[],residue:[],clouds:[]})
  }
  const {view,generation,recipe}=row,e=recipe.entries[bands.indexOf(view.state)]
  return freeze({stage:view.state,generation,revision:view.revision,anchors:e.anchors,openings:e.openings,
   pieces:[...this.loose.values()].filter(l=>l.key===key).map(l=>this.physics.read(l.handle)).filter(Boolean),residue:structuredClone([...this.patches.values()].filter(p=>p.key===key)),
   clouds:[...this.clouds].filter(([id])=>(this.patches.get(id)??this.chips.get(id)?.patch)?.key===key).map(([id,c])=>({id,...c,weight:envelope(this.physics.time-c.time)}))})
 }
 query(bounds:Box3,level:number,kinds?:string[]){
  const bodies=[...this.loose.values()].flatMap(l=>{
   const state=this.physics.read(l.handle)
   return state&&state.level===level&&(!kinds||kinds.includes(l.material))&&bounds.containsPoint(vec(state.position))?
    [{...state,revision:l.revision,material:l.material,key:l.key}]:[]
  })
  const traces=[...this.patches.values()].filter(p=>p.support&&p.level===level&&(!kinds||kinds.includes(p.kind))&&
   bounds.containsPoint(vec(p.position)))
  return freeze([...bodies,...structuredClone(traces)].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0))

 }
 private capture(row:RecordOfPart):SavedPart{
  const {recipe:{key,source},generation,view}=row
  return {key,source,generation,revision:view.revision,receipt:view.last?.event??'',
   patches:[...this.patches.values(),...[...this.chips.values()].map(c=>c.patch)].filter(p=>p.key===key),
   stock:[...[...this.queue.values()].filter(q=>q.row===row).map(q=>q.stock),...[...this.loose].flatMap(([id,l])=>{
    if(l.key!==key)return []
    const s=this.physics.read(l.handle)!
    return [{id,...(l.episodes.size?{episodes:[...l.episodes.values()]}:{}),revision:l.revision,piece:l.piece,material:l.material,position:s.position,orientation:s.orientation!,
     velocity:s.velocity,spin:s.spin,level:s.level,sleeping:s.mode==='sleeping'}]
   })]}
 }
 save():Saved{
  return structuredClone({parts:[...this.archived.values(),...[...this.registry.values()].filter(r=>r.view.revision>0).map(r=>this.capture(r))],
   cursors:[...this.cursors],sequence:this.sequence,claims:[...this.claims.values()],receipts:[...this.receipts].map(([id,[s,r]])=>[id,s,r] as [string,string,Result])})
 }
 private locate(p:Patch,ignore?:Handle){
  const old=p.support
  this.detach(p.id)
  delete p.support
  const h=project(this.physics,p,ignore)
  if(!h){this.moving.add(p.id);return}
  this.supports.set(p.id,h)
  const ids=this.bySupport.get(h)??new Set<string>()
  ids.add(p.id);this.bySupport.set(h,ids)
  if(h.owner!=='world'&&this.physics.read(h)?.mode!=='static')this.moving.add(p.id)
  if(old?.owner!==h.owner||old.id!==h.id){
   p.high=[]
   for(const provider of this.providers)for(const w of provider(structuredClone(p)))wet(p,w,true)
  }
 }
 private detach(id:string){
  const h=this.supports.get(id)
  if(h){
   const ids=this.bySupport.get(h)
   ids?.delete(id)
   if(!ids?.size)this.bySupport.delete(h)
   this.supports.delete(id)
  }
  this.moving.delete(id)
 }
 private drop(id:string){this.patches.delete(id);this.detach(id);this.clouds.delete(id)}
 bindExposure(provider:(p:Patch)=>Water[]){
  this.providers.add(provider)
  return ()=>this.providers.delete(provider)
 }
 exposure(){
  const removed:string[]=[]
  for(const [id,p] of this.patches){
   for(const provider of this.providers)if(provider(structuredClone(p)).some(w=>wet(p,w))){
    this.drop(id);removed.push(id)
    this.emit({kind:'cleared',key:p.key,id,revision:p.revision,time:this.physics.time})
    break
   }
  }
  if(this.patches.size||removed.length)this.checkpoint()
  return removed
 }
 reserve(id:string,claimant:string,revision:number){
  const l=this.loose.get(id),s=l&&this.physics.read(l.handle)
  if(!claimant||!l||l.revision!==revision||s?.mode!=='sleeping'||this.claims.has(id))return
  const token=JSON.stringify([id,claimant,++this.sequence])
  this.claims.set(id,{id,claimant,revision,token,position:s.position})
  this.checkpoint()
  return token
 }
 cancel(token:string){
  for(const [id,c] of this.claims)if(c.token===token){
   this.claims.delete(id);this.checkpoint();return true
  }
  return false
 }
 // Numbered streams compact only the contiguous final prefix. Keep the
 // newest receipt and out-of-order completions until every gap closes.
 private numbered(id:string){
  const m=/^(.+)\/([1-9]\d*)$/.exec(id)
  return m&&Number.isSafeInteger(+m[2])?{source:m[1],n:+m[2]}:undefined
 }
 private retired(id:string){
  const r=this.numbered(id)
  return r&&r.n<=(this.cursors.get(r.source)??0)
 }
 private remember(id:string,signature:string,result:Result){
  this.receipts.set(id,[signature,freeze(result)])
  const r=this.numbered(id)
  if(!r)return
  let n=this.cursors.get(r.source)??0
  while(this.receipts.has(r.source+'/'+(n+1))){
   if(n)this.receipts.delete(r.source+'/'+n)
   n++
  }
  if(n)this.cursors.set(r.source,n)
 }
 private reject():Result{return {status:'rejected',accepted:[],skipped:[],revision:this.sequence}}
 transfer(token:string,receipt:string):Result{
  const prior=this.receipts.get(receipt)
  if(this.stopped)return this.reject()
  if(prior)return prior[0]===token?prior[1]:this.reject()
  const c=[...this.claims.values()].find(x=>x.token===token)
  if(!c||!receipt||this.retired(receipt)||this.physics.notifying)return this.reject()
  const l=this.loose.get(c.id),s=l&&this.physics.read(l.handle)
  if(!l||s?.mode!=='sleeping'||c.revision!==l.revision||vec(s.position).distanceTo(vec(c.position))>.005)return this.reject()
  this.dirty.delete(c.id);this.awake.delete(c.id);this.loose.delete(c.id);this.claims.delete(c.id)
  this.physics.remove(l.handle);l.binding.remove(c.id)
  const result=freeze({status:'accepted',accepted:[c.id],skipped:[],mass:s.mass,material:l.material,revision:++this.sequence})
  this.remember(receipt,token,result);this.checkpoint()
  this.emit({kind:'transferred',id:c.id,key:l.key,revision:l.revision,receipt,time:this.physics.time})
  return result
 }
 clear(operation:string,targets:{id:string,revision:number}[],authority:string):Result{
  const signature=JSON.stringify([authority,targets]),prior=this.receipts.get(operation)
  if(this.stopped)return this.reject()
  if(prior)return prior[0]===signature?prior[1]:this.reject()
  if(!operation||this.retired(operation)||!authority||!targets.length||this.physics.notifying||new Set(targets.map(t=>t.id)).size!==targets.length)return this.reject()
  const result:Result={status:'accepted',accepted:[],skipped:[],revision:this.sequence+1}
  const notices:Notice[]=[]
  for(const {id,revision} of targets){
   if(!id||!Number.isSafeInteger(revision)||revision<0)return this.reject()
   const l=this.loose.get(id),target=l??this.patches.get(id),row=target&&this.registry.get(target.key)
   if(row&&authority!==row.view.owner&&authority!==row.binding.crew)return this.reject()
   if(!row||!target||target.revision!==revision||this.claims.has(id)||l&&this.physics.read(l.handle)?.mode!=='sleeping'){
    result.skipped.push(id);continue
   }
   result.accepted.push(id);notices.push({kind:'cleared',key:target.key,id,revision,receipt:operation,time:this.physics.time})
  }
  for(const id of result.accepted){
   const l=this.loose.get(id)
   if(l){this.dirty.delete(id);this.awake.delete(id);this.loose.delete(id);this.physics.remove(l.handle);l.binding.remove(id)}
   else this.drop(id)
  }
  this.sequence++;this.remember(operation,signature,result);this.checkpoint()
  for(const n of notices)this.emit(n)
  return result
 }
 present(){
  for(const [id,c] of this.clouds)if(this.physics.time-c.time>.25)this.clouds.delete(id)
  for(const id of [...this.moving]){
   const p=this.patches.get(id)!
   const h=this.supports.get(p.id),s=h&&this.physics.read(h)
   if(p.support&&s)p.position=vec(p.support.local).applyQuaternion(rotation(s.orientation)).add(vec(s.position)).toArray()
   else if(!h||h.owner!=='world')this.locate(p)
  }
  // Owners keep their sleeping instance until wake, removal or rebind.
  for(const id of this.awake)this.dirty.add(id)
  for(const id of this.dirty){
   const l=this.loose.get(id),s=l&&this.physics.read(l.handle)
   if(l&&s)l.binding.draw(id,s)
  }
  this.dirty.clear()
 }
 dispose(){
  if(this.stopped)return
  this.stopped=true;this.stopRetry?.()
  for(const off of this.off.reverse())off()
  for(const [id,l] of this.loose){this.physics.remove(l.handle);l.binding.remove(id)}
  for(const c of this.chips.values())this.physics.remove(c.handle)
  this.cursors.clear();this.dirty.clear();this.chips.clear();this.awake.clear();this.queue.clear()
  this.bySupport.clear();this.moving.clear();this.providers.clear();this.supports.clear();this.clouds.clear();this.patches.clear();this.retries.clear();this.claims.clear()
  this.archived.clear();this.receipts.clear()
  this.registry.clear();this.loose.clear();this.listeners.clear()
 }
}
