import {Box3,Matrix3,Vector3} from 'three'
import type {DamageModel} from '../damage-model/model.ts'
import {bands,type PartView,type Stage,type PartChange} from '../damage-model/parts.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import {check,compound,rotation,vec,rotateTensor} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService,Event,Handle,Part,State,Vec,Rotation} from '../physics-and-ragdoll/service.ts'

export type Piece={id:string,parts:Part[],mass:number,offset:Vec,orientation?:Rotation,cut:string}
export type Entry={stage:Stage,parts:Part[],anchors:string[],sockets:string[],effects:string[],openings:string[],
  retained:number,released:Piece[],finish:number}
export type Recipe={key:string,generation:number,source:string,mass:number,material:string,entries:Entry[]}
export type Allocation={point:Vec,reaction:Vec,fraction:number,work:number,episode:string}
export type Binding={
 handle:Handle
 // Owners also swap their instance ranges, sockets, effects and joint limits here.
 project:(entry:Entry,part:PartView)=>void
 mask:(value:boolean)=>void
 allocation?:(change:PartChange,piece:string)=>Allocation|undefined
 draw:(id:string,state:State)=>void
 remove:(id:string)=>void
}
type RecordOfPart={recipe:Recipe,binding:Binding,view:PartView,handle?:Handle,generation:number}
type Loose={key:string,handle:Handle,binding:Binding,material:string,revision:number}
type Notice={kind:string,key:string,id?:string,revision:number,time:number,material?:string,event?:Event,
 change?:PartChange,reason?:string,absorbed?:Vec,allocated?:Vec,receipt?:string}
function validate(r:Recipe,b:Binding,p:PartView,s:State){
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
 private listeners=new Map<string,Set<(n:Notice)=>void>>()
 private off:(()=>void)[]=[]
 private stopped=false
 private physics:PhysicsService
 private model:DamageModel
 constructor(physics:PhysicsService,model:DamageModel){
  this.physics=physics;this.model=model
  this.off.push(model.subscribe(batch=>{
   const events:Notice[]=[]
   for(const change of batch)if(change.kind==='partChanged'){
    const row=this.registry.get(change.target)
    if(!row||change.after.revision<=row.view.revision)continue
    try{this.swap(row,change,events)}
    catch(error){events.push({kind:'fault',key:change.target,time:physics.time,revision:change.after.revision,reason:String(error)})}
   }
   for(const event of events)this.emit(event)
  }))
  }
 private observePieces(){
  const physics=this.physics
  for(const kind of ['supportChange','impact','sleep','wake','removed','fault'] as const)
   this.off.push(physics.on(kind,e=>{
    for(const h of [e.a,e.b]){
     if(!h||h.owner!=='breakage-and-debris')continue
     const l=this.loose.get(h.id)
     if(!l||l.handle!==h)continue
     if(kind==='removed'){this.loose.delete(h.id);l.binding.remove(h.id)}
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
  const entry=recipe.entries[bands.indexOf(view.state)]
  if(!entry.parts.length){binding.mask(true);this.physics.remove(binding.handle);row.handle=undefined}
  else if(view.state!=='sound'){
   const result=this.physics.replaceParts(binding.handle,entry.parts,s.revision+1,recipe.material)
   if(!result.ok)throw Error(result.reason)
  }
  binding.project(entry,view)
  if(this.off.length===1)this.observePieces()
  this.registry.set(key,row)
  return {status:'accepted',revision:view.revision,handle:binding.handle,unregister:()=>{
   if(this.registry.get(key)===row)this.registry.delete(key)
  }}
 }
 private swap(row:RecordOfPart,change:PartChange,events:Notice[]){
  const {recipe:r,handle:h,binding:b}=row,{after}=change
  const e=r.entries[bands.indexOf(after.state)],s=h&&this.physics.read(h)
  const base={key:r.key,revision:after.revision,material:after.profile,time:this.physics.tick/120,
   receipt:after.last?.event,change}
  if(change.restored)row.generation++
  if(s&&h&&JSON.stringify(r.entries[bands.indexOf(change.before.state)].parts)!==JSON.stringify(e.parts)){
   b.mask(true)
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
  const spent=new Map<string,number>()
  for(const piece of e.released){
   const id=JSON.stringify([r.key,row.generation,after.revision,piece.id])
   let a=s.mode==='static'?b.allocation?.(change,piece.id):undefined
   if(a){
    const used=spent.get(a.episode)??0
    if(used+a.fraction>1)a={...a,fraction:NaN}
    else if(a.fraction>=0)spent.set(a.episode,used+a.fraction)
   }
   const {motion,allocated,absorbed,fault}=launch(s,piece,r.material,a)
   if(fault)events.push({...base,id,kind:'fault',reason:'invalid allocation '+a?.episode})
   const body=this.physics.registerBody({owner:'breakage-and-debris',id,...motion,level:s.level,
    parts:piece.parts,mass:piece.mass,material:r.material,instigator:after.last?.actor})
   if(!body.ok)throw Error(body.reason)
   this.loose.set(id,{key:r.key,handle:body.handle,binding:b,material:after.profile,revision:after.revision})
   events.push({...base,kind:'released',id,allocated,absorbed})
  }
 }
 read(key:string){
  const row=this.registry.get(key)
  if(!row)return
  const {view,generation,recipe}=row,e=recipe.entries[bands.indexOf(view.state)]
  return freeze({stage:view.state,generation,revision:view.revision,anchors:e.anchors,openings:e.openings,
   pieces:[...this.loose.values()].filter(l=>l.key===key).map(l=>this.physics.read(l.handle)).filter(Boolean),residue:[]})
 }
 query(bounds:Box3,level:number,kinds?:string[]){
  return [...this.loose.values()].flatMap(l=>{
   const state=this.physics.read(l.handle)
   return state&&state.level===level&&(!kinds||kinds.includes(l.material))&&bounds.containsPoint(vec(state.position))?[state]:[]
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
 }
 present(){
  for(const [id,l] of this.loose){
   const s=this.physics.read(l.handle)
   if(s)l.binding.draw(id,s)
  }
 }
 dispose(){
  if(this.stopped)return
  this.stopped=true
  for(const off of this.off.reverse())off()
  for(const [id,l] of this.loose){this.physics.remove(l.handle);l.binding.remove(id)}
  this.registry.clear();this.loose.clear();this.listeners.clear()
 }
}
