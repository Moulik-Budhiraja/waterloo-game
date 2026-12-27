import {Vector3,Quaternion,Line3} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Handle} from '../physics-and-ragdoll/body.ts'
import type {Vec,Rotation,Part} from '../physics-and-ragdoll/shapes.ts'
import type {Access} from './index.ts'

export type Game='bristle'|'electronic'|'shuffleboard'
export const sectors=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
const zero=():Vec=>[0,0,0]
const axis=(q:Rotation)=>new Vector3(0,0,1).applyQuaternion(new Quaternion(...q))
const dt=1/120
export function region(x:number,y:number){
 const r=Math.hypot(x,y)*1000,a=Math.atan2(x,y)*10/Math.PI
 const index=Math.floor(a+.5)
 const divider=r>=15.9&&r<=170&&r*Math.sin((.5-Math.abs(a-index))*Math.PI/10)<=.50000001
 const wire=divider||[6.35,15.9,99,107,162,170].some(v=>Math.abs(v-r)<=.50000001)
 const ring=wire?'wire':r<6.35?'inner':r<15.9?'outer':r<99?'single':r<107?'triple':r<162?'single':r<170?'double':'miss'
 return {x,y,ring,sector:r>15.9&&r<170?sectors[(index+20)%20]:0}
}
export function measure(x:number,end:1|-1){
 const mm=Math.round(x*end*1e9)/1e6
 return {lines:[900,1500,1650].map(line=>mm-29-line),overhang:Math.max(0,mm+29-1800)}
}
type Piece={id:string,grams:number,pos:Vec,q:Rotation,v:Vec,w:Vec,status:'stored'|'held'|'free'|'lodged'|'wood'|'felt'|'floor',
 hit?:ReturnType<typeof region>,holder?:string}
export function barStock(id:string,kind:Game){
 const lane=kind==='shuffleboard',pieces:Piece[]=[]
 for(let i=0;i<(lane?8:3);i++)pieces.push({id:(lane?'weight-':'dart-')+i,grams:lane?300:kind==='electronic'?18:22,
  pos:lane?[(i<4?-1:1)*1.69,.811,(i%4-1.5)*.12]:[(i-1)*.052,1.29,.012],
  q:[0,0,0,1],v:zero(),w:zero(),status:lane?'wood':'stored'})
 return {id,kind,pieces,revision:0,intact:true,power:true,receipts:{} as Record<string,{serial:number,command:string}>}
}
export type BarState=ReturnType<typeof barStock>
type Episode={phase:string,id:string,time:number,point:Vec,impulse?:Vec,hit?:Piece['hit']}
const weight:Part={id:'steel',material:'steel',shape:{kind:'hull',vertices:Array.from({length:48},(_,i):Vec=>
 [.029*Math.cos(i*Math.PI/12),i<24?-.011:.011,.029*Math.sin(i*Math.PI/12)])}}
const dart:Part[]=[
 {id:'shaft',shape:{kind:'capsule',radius:.004,halfLength:.056},offset:[0,0,.085],orientation:[Math.SQRT1_2,0,0,Math.SQRT1_2]},
 {id:'point',shape:{kind:'hull',vertices:[[0,0,0],[.002,0,.025],[-.002,0,.025],[0,.002,.025],[0,-.002,.025]]}}]
export class Bar {
 physics=new PhysicsService()
 state:BarState
 time=0
 private fraction=0
 private bodies=new Map<string,Handle>()
 private listeners=new Set<(e:Episode)=>void>()
 private pending=false
 private lease?:{actor:string,p:Piece,at:number,phase:string,serial:number}
 private until=0
 private access:Access
 private save:()=>void
 constructor(state:BarState,access:Access=()=>true,save=()=>{}){
  this.state=structuredClone(state);this.access=access;this.save=save
  const world=this.physics
  for(const name of ["steel","wood","felt"])world.material(name,{friction:.4,restitution:.25})
  world.surface('steel','wood',{friction:.03,restitution:0})
  world.surface('steel','felt',{friction:.65,restitution:0})
  world.surface('steel','steel',{friction:.4,restitution:.65})
  world.surface('hard','hard',{friction:.4,restitution:.25})
  const solid=(id:string,position:Vec,half:Vec,material=id)=>{
   const r=world.registerBody({id,owner:state.id,position,mode:'static',parts:[{id,material,shape:{kind:'box',half}}]})
   if(!r.ok)throw Error(r.reason)
   this.bodies.set(id,r.handle)
  }
  solid('floor',[0,-.02,0],[3,.02,3],'hard')
  if(this.lane&&state.intact){
   solid('wood',[0,.77,0],[1.8,.03,.25])
   solid('felt',[0,.72,0],[1.9,.02,.35])
   for(const s of [-1,1]){
    solid('end'+s,[1.89*s,.79,0],[.01,.05,.35],'wood')
    solid('rail'+s,[0,.79,.34*s],[1.88,.05,.01],'wood')
   }
  }
  for(const p of this.state.pieces)if(['wood','felt','free','floor'].includes(p.status))this.body(p)
  world.on('impact',e=>{
   const p=this.state.pieces.find(p=>p.id===e.a.id||p.id===e.b?.id)
   if(p)this.emit('impact',p,undefined,e.point)
  })
 }
 get lane(){return this.state.kind==='shuffleboard'}
 subscribe(fn:(e:Episode)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
 private emit(phase:string,p:Piece,impulse?:Vec,point=p.pos){
  for(const fn of this.listeners)fn({phase,time:this.time,id:p.id,point:[...point],impulse,hit:p.hit})
 }
 private commit(){this.state.revision++;this.persist()}
 private persist(){
  try{this.save();this.pending=false}catch{this.pending=true}
 }
 private remove(id:string){
  const h=this.bodies.get(id)
  if(h)this.physics.remove(h)
  this.bodies.delete(id)
 }
 private body(p:Piece){
  this.remove(p.id)
  const r=this.physics.registerBody({id:p.id,owner:this.state.id,mode:p.status==='free'?'awake':'sleeping',
   mass:p.grams/1000,position:p.pos,orientation:p.q,velocity:p.v,spin:p.w,parts:this.lane?[weight]:dart})
  if(!r.ok)throw Error(r.reason)
  this.bodies.set(p.id,r.handle)
 }
 read(p:Piece,end:1|-1=1){return p.status==='wood'?measure(p.pos[0],end):null}
 reserve(actor:string,id:string,serial:number,revision=this.state.revision){
  const p=this.state.pieces.find(p=>p.id===id)
  if(!actor||!Number.isSafeInteger(serial)||serial<=(this.state.receipts[actor]?.serial??-1)||revision!==this.state.revision||
   !p||this.lease||this.time<this.until-1e-9||p.status==='free'||p.holder&&p.holder!==actor||!this.access(actor,id,undefined,p.pos))return false
  this.lease={actor,p,serial,at:this.time,phase:'reserved'};this.emit('reserved',p);return true
 }
 private grip(){
  const {actor,p}=this.lease!
  const target=p.status==='lodged'?new Vector3(...p.pos).addScaledVector(axis(p.q),.012).toArray():p.pos
  if(!this.access(actor,p.id,p.pos,target))return this.cancel(actor)
  this.remove(p.id)
  const attached=p.status==='lodged'
  p.pos=target;p.status='held';p.holder=actor;delete p.hit
  this.lease!.phase='grip';this.commit()
  if(attached)this.emit('retrieved',p)
  this.emit('grip',p)
 }
 drive(actor:string){
  if(this.lease?.actor!==actor||this.lease.phase!=='grip')return false
  this.lease.phase='drive';this.emit('drive',this.lease.p);return true
 }
 move(actor:string,pos:Vec,q:Rotation){
  const l=this.lease
  if(!l||l.actor!==actor||l.phase!=='drive'||!pos.every(Number.isFinite)||!q.every(Number.isFinite)||
   Math.abs(Math.hypot(...q)-1)>1e-6||!this.access(actor,l.p.id,l.p.pos,pos))return false
  if(this.lane&&this.state.intact){
   if(pos[1]<.81||Math.abs(pos[0])>1.851||Math.abs(pos[2])>.301)return false
   const span=new Line3(new Vector3(...l.p.pos),new Vector3(...pos))
   for(const other of this.state.pieces)if(other!==l.p&&other.status!=='held'){
    const center=new Vector3(...other.pos)
    const closest=span.closestPointToPoint(center,true,new Vector3())
    if(Math.abs(closest.y-center.y)<.022&&Math.hypot(closest.x-center.x,closest.z-center.z)<.058-1e-9)return false
   }
  }
  l.p.pos=[...pos];l.p.q=[...q];this.state.revision++;return true
 }
 launch(actor:string,serial:number,pos:Vec,v:Vec,q:Rotation=[0,0,0,1],w:Vec=zero()){
  const command=JSON.stringify([pos,v,q,w]),prior=this.state.receipts[actor]
  if(prior?.serial===serial)return prior.command===command
  const l=this.lease
  if(!l||serial!==l.serial||![...v,...w].every(Number.isFinite)||!this.move(actor,pos,q))return false
  const p=l.p
  p.v=[...v];p.w=[...w];p.status='free';delete p.holder
  try{this.body(p)}catch{
   p.status='held';p.holder=actor;p.v=zero();p.w=zero();return false
  }
  this.state.receipts[actor]={serial,command};this.commit()
  this.emit('release',p);this.recover(p);return true
 }
 cancel(actor:string){
  if(this.lease?.actor!==actor)return
  const p=this.lease.p
  this.emit('cancelled',p);this.recover(p)
 }
 private recovery?:Piece
 private recover(p:Piece){
  this.lease=undefined;this.until=this.time+.2;this.recovery=p;this.emit('recovery',p)
 }
 loseSupport(){
  if(!this.state.intact)return
  if(this.lease)this.cancel(this.lease.actor)
  this.state.intact=false
  for(const id of this.bodies.keys())if(id!=='floor'&&!this.state.pieces.some(p=>p.id===id))this.remove(id)
  for(const p of this.state.pieces)if(p.status!=='held'&&p.status!=='floor'&&p.status!=='stored'){
   p.status='free';delete p.hit;this.body(p);this.emit('detached',p)
  }
  this.commit()
 }
 private intercept(p:Piece){
  if(!this.state.intact||p.v[2]>=0||p.pos[2]<0||p.pos[2]+dt*p.v[2]>.15)return
  const start=new Vector3(...p.pos),v=new Vector3(...p.v)
  const at=(t:number)=>start.clone().addScaledVector(v,t).addScaledVector(new Vector3(0,-4.905,0),t*t)
  const t=-start.z/v.z,face=at(t)
  let hit=region(face.x,face.y-1.73),when=t
  // The wire crown lies ahead of the scoring plane.
  const crown=Math.max(0,(.001-start.z)/v.z),front=at(crown)
  const wire=region(front.x,front.y-1.73)
  if(wire.ring==='wire'){hit=wire;when=crown}
  let obstacle=false
  for(const other of this.state.pieces)if(other.status==='lodged'){
   const tip=new Vector3(...other.pos),shaft=new Line3(tip,tip.clone().addScaledVector(axis(other.q),.145))
   const gap=(time:number)=>{const point=at(time);return shaft.closestPointToPoint(point,true,new Vector3()).distanceTo(point)}
   // Conservative advancement to the first point on the occupied shaft.
   for(let s=0,k=0;k<64&&s<=Math.min(when,dt);k++){
    const d=gap(s)-.004
    if(d<1e-7){when=s;obstacle=true;break}
    s+=d/(v.length()+9.81*dt)
   }
  }
  if(when>dt||!obstacle&&Math.hypot(hit.x,hit.y)>.225)return
  const point=at(when),normal=axis(p.q)
  v.y-=9.81*when
  this.remove(p.id)
  if(!obstacle&&!['miss','wire'].includes(hit.ring)&&normal.z>=Math.SQRT1_2-1e-10&&-v.z>=2){
   p.hit=hit;p.pos=point.addScaledVector(normal,-.008).toArray();p.status='lodged';p.v=zero();p.w=zero()
   this.commit();this.emit('lodged',p,v.multiplyScalar(p.grams/1000).toArray(),face.toArray())
   if(this.state.kind==='electronic'&&this.state.power)this.emit('pulse',p)
  }else{
   const scale=Math.max(0,1+.4*1.25*v.z/(Math.hypot(v.x,v.y)||1))
   p.v=[v.x*scale,v.y*scale,-.25*v.z];p.pos=point.toArray()
   this.body(p);this.emit(obstacle?'obstructed':hit.ring==='wire'?'wire':'miss',p,v.sub(new Vector3(...p.v)).multiplyScalar(p.grams/1000).toArray())
  }
 }
 advance(seconds:number){
  if(!Number.isFinite(seconds)||seconds<0)return
  this.fraction+=seconds
  while(this.fraction>=dt-1e-10){
   this.fraction-=dt;this.time+=dt
   if(this.pending)this.persist()
   if(this.lease?.phase==='reserved'&&this.time>=this.lease.at+.2-1e-9)this.grip()
   if(this.recovery&&this.time>=this.until-1e-9){this.emit('available',this.recovery);this.recovery=undefined}
   if(!this.state.pieces.some(p=>p.status==='free'))continue
   if(!this.lane)for(const p of this.state.pieces)if(p.status==='free')this.intercept(p)
   this.physics.advance(dt)
   for(const p of this.state.pieces){
    const h=this.bodies.get(p.id)
    if(!h)continue
    const b=this.physics.read(h)!
    if(b.mode==='sleeping'&&p.status!=='free')continue
    p.pos=[...b.position];p.q=[...b.orientation!];p.v=[...b.velocity];p.w=[...b.spin];p.status='free'
    if(b.mode==='sleeping'){
     p.status=this.lane&&this.state.intact&&p.pos[1]>.7?p.pos[1]>.78?'wood':'felt':'floor'
     this.commit();this.emit('settled',p)
    }
   }
  }
 }
 dispose(){this.listeners.clear();this.physics.dispose()}
}
