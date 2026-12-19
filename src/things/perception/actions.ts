import {local} from '../../geo.ts'
import type {Car} from '../../stalls.ts'
import type {Resident} from '../../crowd.ts'
import type {Connections} from '../../connections.ts'
import {sample} from '../../paths.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Perception,Point,Pose,Vec,Sample} from './index.ts'

const world='waterloo',base={world,revision:0,actor:'player'}
const point=(p:Vec,role:string,h=1.38):Point=>({x:p.x,y:p.y+h,z:p.z,role})
const identified=(f:ReturnType<Perception['probe']>)=>!!f.visible?.points.some(p=>p.role==='face')
type Action='strike'|'projectile'|'driver'|'entry'|'crash'|'bag'|'purchase'|'swing'
type Target=Vec&{id?:number}
export function observer(r:Residents,id:string,pose:Pose){
 const person=r.get(id)
 if(!person||person.death!==undefined||r.current(id)?.absent)return
 const conditions=person.conditions.filter(c=>c.end===null||c.end>r.minute()).map(c=>c.key)
 return {...pose,unconscious:pose.unconscious||conditions.includes('unconscious'),
  blind:conditions.includes('blind'),deaf:conditions.includes('deaf'),sleep:conditions.includes('sleep')||conditions.includes('sleeping')}
}
export class Actions{
 private service:Perception
 private residents:Residents
 private city:Connections
 constructor(service:Perception,residents:Residents,city:Connections){
  this.service=service;this.residents=residents;this.city=city
 }
 private pose(r:Resident):Pose{
  const mode=this.city.crowd.encounters.active.get(r.id)?.mode
  return {world,x:r.x,y:r.y,z:r.z,yaw:r.a,stance:r.seat?'seated':undefined,unconscious:mode==='down'}
 }
 private face(p:Vec,a:number):Point{
  return {...point(p,'face',1.58),detail:'face',normal:{x:-Math.sin(a),y:0,z:-Math.cos(a)}}
 }
 sees(w:Resident,r:Vec){
  return !!this.service.probe(this.pose(w),{...base,points:[point(r,'injury',.25)]}).visible
 }
 following(w:Resident){
  const p=this.city.p
  const f=this.service.probe(this.pose(w),{...base,points:[point(p,'torso'),this.face(p,p.heading)],
   sound:{x:p.x,y:p.y+.1,z:p.z,kind:p.running>.5?'run':'walk'}})
  return {noticed:!!(f.visible||f.heard),known:identified(f)}
 }
 private audience(){
  const {crowd,p}=this.city,r=this.residents
  const poses=new Map<string,Pose>(),numbers=new Map<string,number>()
  function add(n:number,o:Pose){
   const id=r.resolve('city',n)
   if(!id)return
   const pose=observer(r,id,o)
   if(pose){poses.set(id,pose);numbers.set(id,n)}
  }
  for(const path of crowd.walks.grid.at(p.x,p.z)??[]){
   if(crowd.encounters.active.has(path.tag))continue
   const m={...path};sample(m,p.elapsed)
   if(Math.hypot(p.x-m.x,p.z-m.z)<=66)add(m.tag,{world,x:m.x,y:crowd.phys.plan.floor(m.x,m.z),z:m.z,yaw:m.a})
  }
  for(const w of crowd.selected)add(w.id,this.pose(w))
  return {poses,numbers}
 }
 entry(car:Car){
  const p=this.city.p
  const [side]=local(0,0,-car.a,p.x-car.x,p.z-car.z)
  const [x,z]=local(car.x,car.z,car.a,side<0?-1.18:1.18,0)
  return this.prepare('entry',{x,y:car.y,z})
 }
 prepare(kind:Action,target?:Target,contact?:Vec,exclude=target?.id){
  const {p}=this.city,{poses,numbers}=this.audience()
  const torso=point(p,'torso'),other=target&&point(target,'other')
  const face=this.face(p,p.heading)
  const victim=exclude===undefined?undefined:this.residents.resolve('city',exclude)
  const sample:Sample={...base,action:kind,points:[torso,face],required:['torso'],participants:victim?[victim]:[]}
  if(kind==='bag'||kind==='purchase'){
   sample.action='transfer'
   const hand={...point(p,'hand',1),x:p.x-.38*Math.sin(p.heading),z:p.z-.38*Math.cos(p.heading),detail:'action' as const}
   if(target)Object.assign(hand,point(target,'hand',.76))
   sample.points.push(hand,target?{...point(target,'object',.38),detail:'action'}:{...hand,role:'object'})
   if(kind==='bag')sample.sound={...hand,kind:'fabric'}
  }else if(kind==='entry'){
   sample.required=['torso','door'];torso.detail='action'
   sample.points.push({...point(target??p,'door',1),detail:'action'})
   sample.sound={...sample.points.at(-1)!,kind:'latch'}
  }else if(kind!=='swing'&&other){
   const hit=contact?point(contact,'contact',0):{...other,role:'contact'}
   sample.required=['torso','contact','other']
   sample.points.push(other,hit)
   sample.sound={...hit,kind:kind==='crash'?'vehicleImpact':'impact',subtype:'thump'}
  }
  const pending=this.service.prepare(sample,poses,p.elapsed)
  return ()=>{
   const witnesses:number[]=[]
   if(pending.commit())for(const [id,f] of pending.facts){
    const n=numbers.get(id)
    if(n!==undefined&&n!==exclude&&id!==victim&&f.visible?.action&&identified(f))witnesses.push(n)
   }
   return witnesses
  }
 }
}
export function stationActions(service:Perception,ids:Map<string,string>,floor:(x:number,z:number)=>number){
 type Position={x:number,z:number,y?:number}
 const body=(p:Position,role:string)=>point({x:p.x,y:p.y??floor(p.x,p.z),z:p.z},role)
 return {
  shove(p:Vec&{elapsed?:number},owner:Position&{id:string}){
   const contact=body(p,'contact')
   const pending=service.prepare({...base,action:'shove',participants:[ids.get(owner.id)!],place:'University of Waterloo Station',
    points:[contact,body(p,'torso'),body(owner,'other')],sound:{...contact,kind:'impact',subtype:'thump'}},undefined,p.elapsed)
   pending.commit()
   return (key:string)=>{
    const facts=pending.facts.get(ids.get(key)!)
    return facts?.visible?.action?'contact':facts?.heard?'heard':undefined
   }
  },
  sees(key:string,p:Position){
   return !!service.probe(ids.get(key)!,{...base,points:[body(p,'torso')]}).visible
  }
 }
}
