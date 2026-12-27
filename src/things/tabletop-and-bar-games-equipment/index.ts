import {Quaternion,Vector3} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Handle} from '../physics-and-ragdoll/body.ts'
import type {Vec} from '../physics-and-ragdoll/shapes.ts'

export const kinds=['deck','dice','chess','go','trading','party'] as const
export type Kind=typeof kinds[number]
type Rotation=[number,number,number,number]
type Piece={key:string,model:string,size:Vec,grams:number,cell:number,slot:number,face?:number,holder?:string,
 visible:boolean,missing:boolean,position:Vec,orientation:Rotation,velocity:Vec,spin:Vec,moving:boolean}
type SetState={id:string,kind:Kind,open:boolean,revision:number,pieces:Piece[],order:number[],boxed:number[],cursor:number,
 receipts:Record<string,{serial:number,command:string,result:number}>}
type Request={actor:string,key:string,revision:number,serial:number,source:'touch'|'resident'|'key',repeat?:boolean}
type Command={pair?:boolean,action:'spill'|'open'|'close'|'shuffle'|'euchre'|'deal'|'flip'|'place'|'throw'|'gather'|'reveal',target?:Vec,velocity?:Vec,spin?:Vec,orientation?:Rotation}
type Event={phase:string,id:string,actor:string,revision:number,time:number,serial:number,point?:Vec}
export type Access=(actor:string,key:string,from?:Vec,to?:Vec)=>boolean
const zero=():Vec=>[0,0,0]
const upright=():Rotation=>[0,0,0,1]
export function site(kind:Kind,index:number):Vec{
 const [cols,rows,pitch]=kind==='chess'?[8,8,30]:kind==='go'?[9,9,25]:[4,3,50]
 return [((cols-1)/2-index%cols)*pitch,6,(Math.floor(index/cols)-(rows-1)/2)*pitch]
}
export function tray(kind:Kind,i:number):Vec{
 if(kind==='party'&&i>=5)return [0,4+(28-i)*.3,45]
 const [cols,rows,pitch]=kind==='chess'?[4,8,30]:kind==='go'?[9,9,25]:kind==='trading'?[6,6,25]:[5,1,25]
 return [((cols-1)/2-i%cols)*pitch,4,kind==='party'?-45:(Math.floor(i/cols)-(rows-1)/2)*pitch]
}
export function stock(id:string,kind:Kind):SetState{
 const pieces:Piece[]=[]
 function add(model:string,width:number,height:number,grams:number,face?:number,slot=0){
  const cell=pieces.length,position:Vec=kind==='deck'?[0,1+(51-cell)*.3,0]:kind==='dice'?[cell?9:-9,1,0]:
   slot?site(kind,slot-1):tray(kind,cell)
  pieces.push({key:model+'-'+cell,model,cell,size:[width,height,model==='card'?88:width],grams,face,slot,
   position,orientation:upright(),velocity:zero(),spin:zero(),visible:false,missing:false,moving:false})
 }
 if(kind==='deck')for(let i=0;i<52;i++)add('card',63,.3,2,i)
 if(kind==='dice')for(let i=0;i<2;i++)add('die',16,16,5)
 if(kind==='chess')for(const side of [0,1]){
  for(let i=0;i<8;i++)add('pawn',20,22,6,undefined,(side?49:9)+i)
  for(const [i,k] of [0,1,2,3,4,2,1,0].entries())
   add(['rook','knight','bishop','queen','king'][k],20,[27,31,34,37,40][k],[8,8,9,10,12][k],undefined,(side?57:1)+i)
 }
 if(kind==='go')for(let i=0;i<81;i++)add('stone',21,7,3)
 if(kind==='trading'){
  for(let i=0;i<12;i++)add('house',20,24,6)
  for(let i=0;i<24;i++)add('tile',22,3,2)
 }
 if(kind==='party'){
  for(let i=0;i<4;i++)add('pawn',16,24,4,54+i)
  add('die',16,16,5)
  for(let i=0;i<24;i++)add('card',63,.3,2,54+i%4)
 }
 return {kind,id,revision:0,pieces,open:kind==='deck',order:pieces.filter(p=>p.model==='card').map(p=>p.cell),boxed:[],cursor:0,receipts:{}}
}
export function upward(q:Rotation){
 const up=new Vector3(0,1,0).applyQuaternion(new Quaternion(...q).invert())
 const normals=[up.y,up.x,up.z,-up.z,-up.x,-up.y]
 const high=Math.max(...normals)
 return high>=Math.cos(Math.PI/18)-1e-12?normals.indexOf(high)+1:null
}
export class Portable {
 state:SetState
 private lease?:Request
 private start=0
 private until=0
 private phase='available'
 private resting=new Map<number,Handle>()
 private poses:{time:number,position:Vec,orientation:Rotation}[]=[]
 private excursion=0
 private handles=new Map<number,Handle>()
 private listeners=new Set<(e:Event)=>void>()
 private pending=false
 time=0
 physics=new PhysicsService()
 private clear:Access
 private checkpoint:()=>void
 private draw:()=>number
 constructor(state:SetState,clear:Access=()=>true,checkpoint=()=>{},draw=Math.random){
  this.clear=clear;this.checkpoint=checkpoint;this.draw=draw
  this.state=structuredClone(state)
  const physics=this.physics
  physics.surface('hard','hard',{friction:.6,restitution:.2})
  for(const [id,y,w,d] of [['table',.74,.6,.4],['floor',-.02,3,3]] as const)
   physics.registerBody({owner:state.id,id,mode:'static',position:[0,y,0],parts:[{id,shape:{kind:'box',half:[w,.02,d]}}]})
  physics.on('impact',e=>this.emit('impact',e.point))
  for(const p of this.state.pieces)if(p.moving)this.launch(p)
 }
 setAccess(clear:Access){this.clear=clear}
 suspend(){if(this.lease)this.release(this.lease.actor);this.persist()}
 markMissing(key:string,missing:boolean){
  const p=this.state.pieces.find(q=>q.key===key)
  if(!p||p.missing===missing||p.moving)return false
  if(this.lease?.key===key)this.release(this.lease.actor)
  p.missing=missing
  if(missing){
   this.state.order=this.state.order.filter(i=>i!==p.cell)
   this.state.boxed=this.state.boxed.filter(i=>i!==p.cell)
   delete p.holder
  }
  this.state.revision++;this.persist();this.emit(missing?'removed':'ready');return true
 }
 subscribe(fn:(e:Event)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
 private emit(phase:string,point?:Vec){
  const e={phase,id:this.state.id,actor:this.lease?.actor??'',serial:this.lease?.serial??0,time:this.time,revision:this.state.revision,point}
  for(const fn of this.listeners)fn(structuredClone(e))
 }
 read(viewer:string){
  const {pieces,kind,revision,id,open,order,boxed}=this.state
  return {id,kind,revision,open,undealt:order.length,boxed:boxed.length,
   grams:(kind==='deck'?10:kind==='dice'?8:420)+pieces.reduce((n,p)=>n+(p.missing?0:p.grams),0),
   pieces:pieces.map(p=>{
    const {cell,face,...rest}=structuredClone(p)
    if(p.model==='card'&&!p.visible&&p.holder!==viewer)return {model:'card',holder:p.holder,back:true}
    return {...rest,face:p.model==='die'?(p.moving?null:upward(p.orientation)):face}
   })}
 }
 reserve(r:Request){
  const s=this.state
  if(!r.actor||Object.hasOwn(Object.prototype,r.actor)||!Number.isSafeInteger(r.serial)||r.repeat||this.lease||this.time+1e-9<this.until||r.revision!==s.revision||
    r.serial<=(s.receipts[r.actor]?.serial??-1)||!this.clear(r.actor,r.key))return false
  if(!['lid','pack'].includes(r.key)){
   const p=s.pieces.find(p=>p.key===r.key)
   if(!s.open||!p||p.missing||p.moving||p.holder&&p.holder!==r.actor||s.boxed.includes(p.cell)||
      s.order.includes(p.cell)&&s.order[0]!==p.cell)return false
  }
  this.start=this.time;this.lease={...r};this.phase='reserved';this.emit(this.phase);return true
 }
 drive(actor:string){
  if(this.phase!=='grip'||this.lease?.actor!==actor)return false
  this.poses=[];this.excursion=0;this.phase='drive';this.start=this.time;this.emit(this.phase);return true
 }
 sample(actor:string,position:Vec,orientation:Rotation=upright()){
  if(this.phase!=='drive'||actor!==this.lease?.actor||!position.every(Number.isFinite)||
     !orientation.every(Number.isFinite)||Math.abs(Math.hypot(...orientation)-1)>1e-5)return false
  const last=this.poses.at(-1),key=this.lease.key
  const start=this.state.pieces.find(p=>p.key===key)?.position
  if(last?.time===this.time||!this.clear(actor,key,last?.position??start,position))return false
  if(start)this.excursion=Math.max(this.excursion,new Vector3(...start).distanceTo(new Vector3(...position)))
  this.poses.push({time:this.time,position:[...position],orientation:[...orientation]})
  if(this.poses.length>2)this.poses.shift()
  return true
 }
 drop(r:Request,supported:boolean){
  const [first,last]=this.poses
  if(!first||!last)return false
  if(supported)return this.operate(r,{action:'place',target:last.position})
  const dt=last.time-first.time
  const delta=new Quaternion(...last.orientation).multiply(new Quaternion(...first.orientation).invert())
  const axis=new Vector3(delta.x,delta.y,delta.z).normalize().multiplyScalar(2*Math.atan2(Math.hypot(delta.x,delta.y,delta.z),delta.w)/dt)
  const velocity=new Vector3(...last.position).sub(new Vector3(...first.position)).multiplyScalar(.001/dt)
  const h=this.state.pieces.find(p=>p.key===r.key)?.size[1]??0
  const [x,y,z]=last.position
  return this.operate(r,{action:'throw',target:[x/1000,.76+(y+h/2)/1000,z/1000],orientation:last.orientation,
   velocity:[velocity.x,velocity.y,velocity.z],spin:[axis.x,axis.y,axis.z]})
 }
 release(actor:string){
  if(this.lease?.actor!==actor)return
  this.emit('cancelled');this.recover()
 }
 private recover(){this.phase='recovery';this.emit(this.phase);this.until=this.time+.2;this.lease=undefined}
 private persist(){try{this.checkpoint();this.pending=false}catch{this.pending=true}}
 advance(dt:number){
  if(!Number.isFinite(dt)||dt<0)throw Error('Invalid time')
  this.time+=dt
  if(this.pending)this.persist()
  if(this.lease&&this.phase==='reserved'&&this.time+1e-9>=this.start+.2){
   const {actor,key}=this.lease
   if(!this.clear(actor,key))this.release(actor)
   else{this.phase='grip';this.emit(this.phase)}
  }
  if(this.phase==='recovery'&&this.time+1e-9>=this.until){this.phase='available';this.emit(this.phase)}
  if(!this.handles.size)return
  this.physics.advance(dt)
  for(const [i,h] of this.handles){
   const body=this.physics.read(h)!,p=this.state.pieces[i]
   p.position=[body.position[0]*1000,body.position[1]*1000-760-p.size[1]/2,body.position[2]*1000]
   p.orientation=[...body.orientation!];p.velocity=[...body.velocity];p.spin=[...body.spin]
   if(body.mode==='sleeping'){
    p.moving=false;this.handles.delete(i);this.resting.set(i,h);this.state.revision++;this.persist();this.emit('settled')
   }
  }
 }
 private launch(p:Piece){
  const [x,y,z]=p.position,[w,h,d]=p.size
  const prior=this.resting.get(p.cell)
  if(prior){this.physics.remove(prior);this.resting.delete(p.cell)}
  const result=this.physics.registerBody({owner:this.state.id,id:p.key,position:[x/1000,.76+(y+h/2)/1000,z/1000],
   orientation:p.orientation,velocity:p.velocity,spin:p.spin,mass:p.grams/1000,mode:'awake',
   parts:[{id:'body',shape:{kind:'box',half:[w/2000,h/2000,d/2000]}}]})
  if(!result.ok)throw Error(result.reason)
  this.handles.set(p.cell,result.handle)
 }
 operate(r:Request,c:Command){
  const s=this.state,previous=s.receipts[r.actor],command=JSON.stringify([r,c])
  if(previous?.serial===r.serial)return previous.command===command?previous.result:false
  if(this.phase!=='drive'||!this.lease||JSON.stringify(this.lease)!==JSON.stringify(r)||s.revision!==r.revision)return false
  const p=s.pieces.find(p=>p.key===r.key)
  const cancel=()=>{this.release(r.actor);return false as const}
  for(const v of [c.target,c.velocity,c.spin,c.orientation])if(v&&(v.length!==(v===c.orientation?4:3)||!v.every(Number.isFinite)))return cancel()
  if(!this.clear(r.actor,r.key,p?.position,c.target))return cancel()
  const tap=this.excursion<=3&&this.time-this.start<=.30000001&&(!c.target||!!p&&new Vector3(...p.position).distanceTo(new Vector3(...c.target))<=3)
  switch(c.action){
   case 'open':
   case 'close':
    if(r.key!=='lid'||!tap||s.open===(c.action==='open')||s.pieces.some(a=>a.moving||a.holder))return cancel()
    s.open=!s.open
    break
   case 'euchre':
    if(r.key!=='pack'||s.kind!=='deck'||s.order.length!==52)return cancel()
    s.boxed=s.order.filter(i=>i%13>0&&i%13<8)
    s.order=[0,13,26,39].flatMap(i=>[8,9,10,11,12,0].map(j=>i+j))
    break
   case 'shuffle':
    if(!tap||r.key!=='pack'||!s.open)return cancel()
    for(let i=s.order.length-1;i>0;i--){
     const j=Math.floor(this.draw()*(i+1))
     ;[s.order[i],s.order[j]]=[s.order[j],s.order[i]];s.cursor++
    }
    break
   case 'deal':
    if(!p||s.order[0]!==p.cell||tap||!c.target)return cancel()
    s.order.shift();p.holder=r.actor;p.position=[...c.target];break
   case 'flip':
   case 'reveal':
    if(!p||p.model!=='card'||s.order.includes(p.cell)||!tap)return cancel()
    if(!this.clear(r.actor,'flip-arc',p.position,[p.position[0],p.position[1]+p.size[0]/2,p.position[2]]))return cancel()
    p.visible=c.action==='reveal'||!p.visible;break
   case 'spill':{
    if(r.key!=='pack'||!s.open||!s.order.length||!c.target||c.target[1]<.76)return cancel()
    const [x,y,z]=c.target
    const before=structuredClone(s.pieces)
    const released:number[]=[]
    try{
     for(const [i,cell] of s.order.entries()){
      const card=s.pieces[cell]
      card.position=[1000*x,1000*(y-.76)+(s.order.length-1-i)*.30,1000*z]
      card.velocity=[...c.velocity??zero()];card.spin=[...c.spin??zero()];card.moving=true
      this.launch(card);released.push(cell)
     }
    }catch{
     for(const cell of released){this.physics.remove(this.handles.get(cell)!);this.handles.delete(cell)}
     s.pieces=before;return cancel()
    }
    s.order=[];break
   }
   case 'gather':
    if(r.key!=='pack'||s.pieces.some(a=>a.moving||a.holder&&a.holder!==r.actor||
     a.model==='card'&&!a.missing&&!this.clear(r.actor,a.key,a.position,[0,1,0])))return cancel()
    s.order=s.pieces.filter(a=>a.model==='card'&&!a.missing).map(a=>a.cell);s.boxed=[]
    for(const [index,i] of s.order.entries()){
     const a=s.pieces[i],prior=this.resting.get(i)
     if(prior){this.physics.remove(prior);this.resting.delete(i)}
     a.position=[0,1+(s.order.length-1-index)*.3,0];a.orientation=upright()
     a.visible=false;delete a.holder
    }
    break
   case 'place':{
    if(!p||!c.target||s.order.includes(p.cell)||c.velocity?.some(Boolean))return cancel()
    let [x,y,z]=c.target,slot=0
    const count=s.kind==='chess'?64:s.kind==='go'?81:12
    const standing=!c.velocity||!c.velocity.some(Boolean)
    for(let i=0;i<count&&standing&&!['deck','dice'].includes(s.kind);i++){
     const a=site(s.kind,i)
     if(Math.hypot(x-a[0],z-a[2])>(s.kind==='chess'?30:s.kind==='go'?25:50)/4||!this.clear(r.actor,r.key,c.target,a))continue
     ;[x,y,z]=a;slot=i+1;break
    }
    for(const q of s.pieces){
     if(q===p||q.missing||q.holder||q.moving||s.order.includes(q.cell)||!q.slot&&q.position[1]<6)continue
     if(Math.abs(x-q.position[0])<(p.size[0]+q.size[0])/2&&Math.abs(z-q.position[2])<(p.size[2]+q.size[2])/2){
      if(q.model==='tile'&&p.model==='house')y=q.position[1]+q.size[1]
      else return cancel()
     }
    }
    const prior=this.resting.get(p.cell)
    if(prior){this.physics.remove(prior);this.resting.delete(p.cell)}
    p.position=[x,y,z];p.slot=slot;delete p.holder;break
   }
   case 'throw':{
    if(!p||!c.target||s.order.includes(p.cell)||c.orientation&&Math.abs(Math.hypot(...c.orientation)-1)>1e-5)return cancel()
    if(c.pair&&(s.kind!=='dice'||s.pieces.some(q=>q.moving||q.missing||q.holder)))return cancel()
    const [x,y,z]=c.target
    p.position=[x*1000,(y-.76)*1000-p.size[1]/2,z*1000];p.velocity=c.velocity??zero();p.spin=c.spin??zero()
    p.orientation=c.orientation??upright();p.moving=true;p.slot=0;delete p.holder
    this.launch(p)
    if(c.pair&&s.kind==='dice'){
     const other=s.pieces[1-p.cell]
     other.position=[-p.position[0],p.position[1],p.position[2]]
     other.velocity=[-p.velocity[0],p.velocity[1],p.velocity[2]]
     other.spin=[p.spin[0],p.spin[1],-p.spin[2]]
     other.moving=true;this.launch(other)
    }
    break
   }
   default:return cancel()
  }
  s.revision++
  s.receipts[r.actor]={serial:r.serial,command,result:s.revision}
  this.persist();this.emit('release');this.emit(c.action);this.recover()
  return s.revision
 }
 dispose(){this.physics.dispose();this.listeners.clear()}
}
export function equipment(saved:unknown,checkpoint:()=>void){
 const sets=new Map<string,Portable>()
 const prior=saved as {version:number,sets:SetState[]}|undefined
 const attach=(state:SetState,access?:Access)=>{
  if(sets.has(state.id))throw Error('Duplicate kit')
  const kit=new Portable(state,access,checkpoint)
  sets.set(state.id,kit);return kit
 }
 if(prior?.version===1)for(const state of prior.sets)attach(state,()=>false)
 return {catalogue:()=>[...kinds],station:(id:string)=>sets.get(id),
  issue:(id:string,kind:Kind,access:Access)=>attach(stock(id,kind),access),
  read:(id:string,viewer:string)=>sets.get(id)?.read(viewer),
  save:()=>({version:1,sets:Array.from(sets.values(),k=>structuredClone(k.state))}),
  update(dt:number){for(const k of sets.values())k.advance(dt)},
  dispose(){for(const k of sets.values())k.dispose();sets.clear()}}
}
