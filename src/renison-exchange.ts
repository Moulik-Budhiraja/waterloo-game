import {Group,Vector3 as V,Quaternion as Q,type Bone,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Interiors} from './interiors.ts'
import {onApproach} from './room-assets.ts'
import {renison} from './west-renison-plan.ts'
import type {Person} from './people.ts'

export const place=[-17.45,.011,13.43] as const
// Local civil day in December 2026. Estimated staff coverage from posted meals.
export function staffed(day:number,m:number){
 if(!Number.isInteger(day)||day<14||day>20)return false
 return day>=19 ? m>=570&&m<810||m>=1005&&m<1140 :
 m>=450&&m<630||m>=690&&m<840||m>=1005&&m<1170
}
export interface Account { changed?:()=>void; item:'renison-empty'|'renison-token'|'meal'|'none'; dirty:number }
const floor=()=>-.008145
function aim(b:Bone,axis:V,dir:V){
 const local=dir.applyQuaternion(b.parent!.getWorldQuaternion(new Q()).invert())
 b.quaternion.setFromUnitVectors(axis.clone().normalize(),local.normalize())
}
// Solve in station space. Keep elbow low and to the outside.
function reach(p:Person,root:Group,key:string,target:V,side:number){
 const a=p.bones['Arm'+key],f=p.bones['Fore'+key],h=p.bones['Hand'+key]
 const start=root.worldToLocal(a.getWorldPosition(new V()))
 const d=target.clone().sub(start),len=d.length(),axis=d.normalize()
 const u=f.position.length(),v=h.position.length()
 const along=(len*len+u*u-v*v)/(2*len)
 const pole=new V(0,-1,target.z*2)
 const upper=pole.addScaledVector(axis,-axis.dot(pole)).normalize().multiplyScalar(Math.sqrt(Math.max(0,u*u-along*along))).addScaledVector(axis,along)
 const q=root.getWorldQuaternion(new Q())
 aim(a,f.position,upper.clone().applyQuaternion(q))
 aim(f,h.position,target.clone().sub(start).sub(upper).applyQuaternion(q))
 aim(h,new V(0,-1,-.3),new V(-side,0,0).applyQuaternion(q))
}
export class Exchange {
 readonly root=new Group()
 private props?:{box:Object3D,clip:Object3D}
 private stop?:()=>void
 get ready(){return !!this.props}
 private t=-1
 get playing(){return this.t>=0}
 get elapsed(){return this.t}
 private closed=false
 private student:Person
 private server:Person
 private bag:Account
 static nearby(rooms:Interiors,student:Person,server:Person,bag:Account){
  const station=new Exchange(undefined,student,server,bag)
  station.stop=onApproach(rooms,b=>b.id===renison,async()=>{
   const asset=await new GLTFLoader().loadAsync('/assets/exchange.glb')
   if(!station.closed)station.install(asset.scene)
  })
  return station
 }
 constructor(asset:Object3D|undefined,student:Person,server:Person,bag:Account){
  this.student=student;this.server=server;this.bag=bag
  this.root.add(student.group,server.group)
  this.root.position.set(...place)
  if(asset)this.install(asset)
  this.reset()
 }
 private install(asset:Object3D){
  const model=asset.clone(),box=model.getObjectByName('ReturnBox'),clip=model.getObjectByName('Clip')
  if(!box||!clip)throw Error('Missing exchange props')
  box.visible=clip.visible=false
  this.props={box,clip}
  this.root.add(model)
 }
 private reset(){
  this.t=-1
  this.student.group.visible=this.server.group.visible=false
  if(this.props)this.props.box.visible=this.props.clip.visible=false
 }
 start(day:number,minute:number){
  if(this.closed||!this.props||this.t>=0||!staffed(day,minute)||this.bag.item!=='renison-empty')return false
  this.t=0
  this.student.group.visible=this.server.group.visible=this.props.box.visible=this.props.clip.visible=true
  this.tick(0)
  return true
 }
 cancel(){this.reset()}
 unload(){this.closed=true;this.stop?.();this.reset();this.root.removeFromParent();this.root.clear()}
 tick(seconds:number){
  if(this.t<0||!this.props)return
  if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid delta')
  if(this.t<3&&this.bag.item!=='renison-empty'){this.reset();return}
  const prev=this.t,t=this.t+=seconds
  if(t>=3&&prev<3){this.bag.item='renison-token';this.bag.dirty++;this.bag.changed?.()}
  if(t>=4){this.reset();return}
  function step(a:number,b:number){
   const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
   return x*x*(3-2*x)
  }
  const drop=step(0,1),lift=step(1.6,2.5),offer=step(1.4,2.55),take=step(3,4)
  this.props.box.position.set(.108*(lift+drop-1),.94+.17*(1-drop+lift),-.19)
  this.props.clip.position.set(.15*(1-offer-take),1.09+.06*offer-.085*take,.19)
  for(const s of [-1,1]){
   const guest=s<0,p=guest?this.student:this.server
   p.pose({x:s*.60,y:-.008145,z:0,heading:s*Math.PI/2,moving:0,running:0,grounded:true,phase:0,elapsed:0,land:0,vy:0},floor)
   p.bones.Head.rotation.x=-.18-.1*Math.sin(t*2)
   // The posed fingers extend 195 mm from the wrist. Touch the outer lid rim
   // and opposite ends of the loop without covering the opening.
   const box=this.props.box.position.clone().add(new V(s*.3155,.107,-.01))
   const clip=this.props.clip.position.clone().add(new V(s*(guest?.242:.244),.041,.008))
   const grip=guest?1-step(1,1.55):step(.96,1.6)
   const pinch=guest?step(1.85,2.75):1-step(2.86,3)
   reach(p,this.root,guest?'L':'R',new V(s*.39,1.11,-.28).lerp(box,grip),s)
   reach(p,this.root,guest?'R':'L',new V(s*.39,1.11,.28).lerp(clip,pinch),s)
  }
 }
}
