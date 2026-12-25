import {Accounts,type Delivery} from './accounts.ts'
import type {Residents} from '../resident-model/index.ts'
import {resolve,validate,valid,range,head,distance,type Event,type Pose,type Scene,type Facts,type Sample,type Vec} from './senses.ts'
export type * from './senses.ts'
type Notice=Facts & {type:'begin'|'change'|'end'|'instant',time:number,handle:string,direction?:number}
type Reader=(time:number)=>Pose|undefined
type Population=(time:number,event?:Sample,only?:string)=>{rows:Map<string,Pose>,numbers:Map<string,number>}
type Provider=(sample:Sample,time:number)=>Scene|undefined
type Listener={id:string,filter?:(n:Notice)=>boolean,fn:(n:Notice)=>void}
type Track={handle:string,key:string,position?:Event['points'][number],direction?:number}
type Stream={event:Event,start:number,next:number,end:number,changes:Event[],tracks:Map<string,Track>}
type Receipt={status:'disposed'|'committed'|'invalid'|'duplicate'|'pending'}
const cell=(n:number)=>Math.floor(n/16)
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
const copy=structuredClone
export function interpolate(a:Pose,b:Pose,t:number):Pose{
 if(t>=1)return b
 if(a.revision!==b.revision||a.world!==b.world)return a
 const mix=(p:Vec,q:Vec)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t})
 const delta=(b.yaw??0)-(a.yaw??0),arc=Math.atan2(Math.sin(delta),Math.cos(delta))
 return {...a,...mix(a,b),eye:a.eye&&b.eye?mix(a.eye,b.eye):a.eye,
 yaw:a.yaw===undefined?undefined:a.yaw+(arc===-Math.PI?Math.PI:arc)*t,pitch:(a.pitch??0)+((b.pitch??0)-(a.pitch??0))*t}
}
// A changed revision marks an instantaneous discontinuity. Only positions
// interpolate between two snapshots of the same moving source.
function atTime(s:Stream,time:number){
 while(s.changes.length&&s.changes[0].time<=time)s.event=s.changes.shift()!
 const a=s.event,b=s.changes[0]
 if(!b||a.world!==b.world||a.revision!==b.revision||a.motionRevision!==b.motionRevision)return a
 const t=(time-a.time)/(b.time-a.time)
 function move<T extends Vec>(p:T,q?:Vec){
  if(!q)return p
  return {...p,x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t}
 }
 return {...a,points:a.points.map(p=>move(p,b.points.find(q=>q.role===p.role))),sound:a.sound&&move(a.sound,b.sound)}
}
export class Perception{
 private memory?:Accounts
 attach(residents:Residents){this.memory=new Accounts(residents)}
 account(id:string,handle:string,fields:readonly string[]){return this.memory?.account(id,handle,fields)}
 relay(from:string,to:string,handle:string,fields:readonly string[],delivery:Delivery){return this.memory?.relay(from,to,handle,fields,delivery)}
 correct(id:string,handle:string,fields:readonly string[],time:number){return this.memory?.correct(id,handle,fields,time)}
 private observers=new Set<(event:Readonly<Event>)=>void>()
 onEvent(listener:(event:Readonly<Event>)=>void){
  if(!this.stopped)this.observers.add(listener)
  return ()=>{this.observers.delete(listener)}
 }
 private publish(e:Event,rows:{id:string,n:Notice}[]){
  const result=this.memory?.record(e,rows.map(({id,n})=>({id,n:{...n,origin:id}})))
  if(result&&result.status!=='committed')this.diagnostic('Account '+result.status)
  this.queue.push(...rows)
  if(!this.observers.size)return
  const event=copy(e)
  const freeze=(value:unknown)=>{
   if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.freeze(value)
    Object.values(value).forEach(freeze)
   }
  }
  freeze(event)
  for(const fn of [...this.observers])if(this.observers.has(fn)){
   try{fn(event)}catch{this.observers.delete(fn);this.diagnostic('Detached failed event listener')}
  }
 }
 // Snapshot all rays before the action owner mutates either body.
 private population?:Population
 setPopulation(read?:Population){this.population=read}
 get hasPopulation(){return !!this.population}
 private count=0
 get tests(){return this.count}
 private capture(e:Sample,time:number,poses=new Map<string,Pose>()){
  const {rows,numbers}=this.population?.(time,e)??{rows:new Map<string,Pose>(),numbers:new Map<string,number>()}
  for(const [id,o] of poses)rows.set(id,o)
  for(const [id,reader] of this.readers){
   rows.delete(id)
   try{
    const pose=reader(time)
    if(pose)rows.set(id,pose)
   }catch{this.diagnostic('Failed pose reader')}
  }
  const grid=new Map<string,Map<string,Pose>>(),candidates=new Map<string,Pose>()
  for(const [id,o] of rows){
   if(id===e.actor||o.world!==e.world||!valid(o)||!valid(head(o)))continue
   const a=head(o),k=cell(a.x)+','+cell(a.z)
   if(!grid.has(k))grid.set(k,new Map())
   grid.get(k)!.set(id,o)
  }
  function gather(p:Vec,r:number){
   for(let i=cell(p.x-r);i<=cell(p.x+r);i++)for(let j=cell(p.z-r);j<=cell(p.z+r);j++)
    for(const [id,o] of grid.get(i+','+j)??[])if(!candidates.has(id))candidates.set(id,copy(o))
  }
  for(const p of e.points)gather(p,40)
  if(e.sound)gather(e.sound,range(e.sound))
  return {candidates,numbers}
 }
 async delayed(event:Event,geometry:Promise<{revision:number,scene:Scene}>):Promise<Receipt>{
  const receipt=this.accept(event)
  if(receipt.status!=='committed')return receipt
  const e=copy(event),{candidates:poses}=this.capture(e,e.time)
  const result=await geometry.catch(()=>undefined)
  if(this.stopped)return {status:'disposed'}
  if(!result||result.revision!==e.revision){
   this.diagnostic('Unavailable scene revision')
   return {status:'invalid'}
  }
  const rows:{id:string,n:Notice}[]=[]
  for(const id of [...poses.keys()].sort(compare)){
   if(id===e.actor)continue
   const facts=resolve(poses.get(id)!,e,result.scene)
   if(facts.visible||facts.heard)rows.push({id,n:{...facts,type:'instant',handle:crypto.randomUUID(),time:e.time}})
  }
  this.publish(e,rows);this.flush()
  return receipt
 }
 prepare(sample:Sample,poses:Map<string,Pose>=new Map(),time=this.now){
  const e={...copy(sample),owner:'live',time:Math.max(time,this.now),serial:1}
  const rows:{id:string,n:Notice}[]=[]
  const {candidates,numbers}=this.capture(e,e.time,poses)
  poses=candidates
  for(const id of [...poses.keys()].sort(compare)){
   if(id===e.actor)continue
   const pose=poses.get(id)!
   if(e.points.every(p=>distance(head(pose),p)>40)&&(!e.sound||distance(head(pose),e.sound)>range(e.sound)))continue
   const facts=this.probe(pose,e,e.time)
   if(facts.visible||facts.heard)rows.push({id,n:{...facts,type:'instant',handle:crypto.randomUUID(),time:e.time}})
  }
  let used=false
  return {numbers,facts:new Map(rows.map(({id,n})=>[id,copy(n)])),commit:()=>{
   if(used||this.stopped)return false
   used=true
   e.serial=(this.marks.get(e.owner)??0)+1
   if(this.accept(e).status!=='committed')return false
   this.publish(e,rows);this.flush()
   return true
  }}
 }
 private readers=new Map<string,Reader>()
 private scenes=new Set<Provider>()
 private listeners=new Set<Listener>()
 private marks=new Map<string,number>()
 private streams=new Set<Stream>()
 private queue:{id:string,n:Notice}[]=[]
 private draining=false
 private stopped=false
 private now=0
 private diagnostic:(reason:string)=>void
 private audit?:(sample:number,time:number)=>void
 constructor(diagnostic:(reason:string)=>void=()=>{},audit?:(sample:number,time:number)=>void){
  this.diagnostic=diagnostic;this.audit=audit
 }
 track(id:string,read:Reader){
  if(!id||this.stopped)throw Error('Invalid observer')
  const token:Reader=t=>read(t)
  if(this.readers.has(id))for(const s of this.streams)this.close(s,id,this.now)
  this.readers.set(id,token)
  this.flush()
  return ()=>{if(this.readers.get(id)===token){
   this.readers.delete(id)
   for(const s of this.streams)this.close(s,id,this.now)
   this.flush()
  }}
 }
 registerScene(provider:Provider){
  const token:Provider=(e,t)=>provider(e,t)
  if(!this.stopped)this.scenes.add(token)
  return ()=>{this.scenes.delete(token)}
 }
 listen(id:string,filter:Listener['filter'],fn:Listener['fn']){
  const l={id,filter,fn}
  if(!this.stopped)this.listeners.add(l)
  return ()=>{this.listeners.delete(l)}
 }
 private scene(e:Sample,time:number){
  for(const provider of [...this.scenes].reverse()){
   const scene=provider(copy(e),time)
   if(scene)return scene
  }
 }
 probe(observer:Pose|string,e:Sample,time=this.now,debug?:unknown[]):Facts{
  if(this.stopped||!validate(e)||typeof observer==='string'&&observer===e.actor)return {}
  const o=typeof observer==='string'?(this.readers.has(observer)?this.readers.get(observer)!(time):this.population?.(time,e,observer).rows.get(observer)):observer
  if(!o)return {}
  try{
   const scene=this.scene(e,time)
   if(scene)return copy(resolve(o,e,scene,debug))
  }catch{}
  this.diagnostic('Unavailable scene revision')
  return {}
 }
 private flush(){
  if(this.draining)return
  this.draining=true
  try{
   while(this.queue.length){
    const {id,n}=this.queue.shift()!
    for(const l of [...this.listeners])if(l.id===id&&this.listeners.has(l)){
     try{if(!l.filter||l.filter(copy(n)))l.fn(copy(n))}
     catch{this.listeners.delete(l);this.diagnostic('Detached failed listener')}
    }
   }
  }finally{this.draining=false}
 }
 private close(s:Stream,id:string,time:number){
  const track=s.tracks.get(id)
  if(track){this.queue.push({id,n:{type:'end',handle:track.handle,time}});s.tracks.delete(id)}
 }
 private sample(e:Event,time:number,s?:Stream){
  const {candidates}=this.capture(e,time)
  const rows:{id:string,n:Notice}[]=[]
  const ids=new Set([...candidates.keys(),...s?.tracks.keys()??[]])
  for(const id of [...ids].sort(compare)){
   const o=candidates.get(id)
   if(o)this.count++
   const facts=o?this.probe(o,e,time):{}
   if(!facts.visible&&!facts.heard){if(s)this.close(s,id,time);continue}
   const old=s?.tracks.get(id),handle=old?.handle??crypto.randomUUID()
   const first=facts.visible?.points[0]?.role,p=first?e.points.find(p=>p.role===first):undefined
   let position=p,direction=old?.direction
   if(p&&old?.position&&old.position.role===p.role){
    const a=old.position
    if(distance(a,p)>=.25)direction=Math.atan2(p.x-a.x,a.z-p.z)
    else position=a
   }else direction=undefined
   const key=JSON.stringify([facts,direction])
   if(old?.key!==key)rows.push({id,n:{...facts,direction,handle,time,type:s?old?'change':'begin':'instant'}})
   s?.tracks.set(id,{handle,key,position,direction})
  }
  this.publish(e,rows)
 }
 private accept(e:Event):Receipt{
  if(this.stopped)return {status:'disposed'}
  const prev=this.marks.get(e.owner)??0
  if(typeof e.owner!=='string'||!e.owner||!Number.isSafeInteger(e.serial)||e.serial<1||e.serial>prev+1||!validate(e)||this.memory&&!this.memory.valid(e)||!Number.isFinite(e.time)||e.time<this.now)return {status:'invalid'}
  if(e.serial<=prev)return {status:'duplicate'}
  this.marks.set(e.owner,e.serial)
  return {status:'committed'}
 }
 emit(event:Event){
  const r=this.accept(event)
  if(r.status==='committed'){const e=copy(event);this.advanceTo(e.time);this.sample(e,e.time);this.flush()}
  return r
 }
 begin(event:Event){
  const r=this.accept(event),s:Stream={start:event.time,event:r.status==='committed'?copy(event):event,next:0,end:Infinity,changes:[],tracks:new Map()}
  if(r.status==='committed')this.streams.add(s)
  return {...r,change:(e:Event)=>{
   if(!this.streams.has(s)||e.owner!==s.event.owner||e.serial!==s.event.serial||!validate(e)||this.memory&&!this.memory.valid(e)||!Number.isFinite(e.time)||e.time<Math.max(this.now,s.event.time)||e.time>=s.end)return false
   s.changes.push(copy(e));s.changes.sort((a,b)=>a.time-b.time);return true
  },end:(time:number)=>{
   if(!this.streams.has(s)||!Number.isFinite(time)||time<this.now||time<s.event.time)return
   s.end=Math.min(s.end,time)
   if(time===this.now)this.advanceTo(time)
  }}
 }
 advanceTo(time:number){
  if(this.stopped||!Number.isFinite(time)||time<this.now)return
  const due=(s:Stream)=>Math.min(s.end,s.start+s.next/30)
  while(this.streams.size){
   const batch=[...this.streams].sort((a,b)=>due(a)-due(b)||compare(a.event.owner,b.event.owner)||a.event.serial-b.event.serial)
   const t=due(batch[0])
   if(t>time)break
   this.now=t
   for(const s of batch){
    if(due(s)!==t)break
    if(t>=s.end){
     for(const id of s.tracks.keys())this.close(s,id,t)
     this.streams.delete(s);continue
    }
    this.audit?.(s.next,t)
    s.next++
    const e=atTime(s,t)
    this.sample(e,t,s)
   }
   this.flush()
  }
  this.now=Math.max(this.now,time)
 }
 get active(){return this.streams.size}
 stop(){
  this.stopped=true;this.population=undefined;this.memory=undefined;this.queue=[];this.listeners.clear();this.streams.clear()
  this.observers.clear();this.scenes.clear();this.readers.clear();this.marks.clear()
 }
}
