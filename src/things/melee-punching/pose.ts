import {Vector3,Matrix4,Raycaster} from 'three'
import {reach} from '../../gestures.ts'
import type {Person} from '../../people.ts'
import type {View} from '../interaction-arbitration/index.ts'
import {skin} from './skin.ts'
import type {Resident} from '../../crowd.ts'

export const ease=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
export function aim(v:View,people:Resident[],surface?:(a:Vector3,b:Vector3)=>Vector3|undefined){
  const origin=new Vector3().copy(v.lens),dir=new Vector3().copy(v.ray)
  if(v.touch)dir.set(v.touch.x,v.touch.y,.5).applyMatrix4(new Matrix4().fromArray(v.matrix).invert()).sub(origin).normalize()
  const yaw=Math.hypot(dir.x,dir.z)<1e-6?v.yaw:Math.atan2(-dir.x,-dir.z)
  const feet=new Vector3().copy(v.feet),forward=new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))
  const start=feet.clone().sub(origin).dot(forward)/Math.max(.001,dir.dot(forward))
  const ray=new Raycaster(origin,dir,Math.max(0,start),start+8)
  const meshes=people.flatMap(r=>{
    if(!r.actor?.person.group.visible||Math.hypot(r.x-feet.x,r.z-feet.z)>9)return []
    const m=skin(r.actor.person)
    if(!m)return []
    r.actor.person.group.updateMatrixWorld(true);m.computeBoundingSphere()
    return [m]
  })
  const hit=ray.intersectObjects(meshes,false)[0]
  const wall=surface?.(ray.ray.at(ray.near,new Vector3()),ray.ray.at(ray.far,new Vector3()))
  const point=wall&&(!hit||wall.distanceTo(origin)<hit.distance)?wall:hit?.point
  const line=point?point.clone().sub(feet).sub(new Vector3(0,1.42,0)):dir
  const horizontal=Math.max(.001,Math.hypot(line.x,line.z))
  line.y=Math.min(horizontal,Math.max(-horizontal,line.y))
  return {yaw,line:line.normalize()}
}

export function pose(actor:Person,layer:import('../character-animation/layers.ts').Layer){
  const b=actor.bones
  const rest=['Spine','Chest','ArmR','ArmL','ForeR','ForeL','HandR','HandL'].map(k=>[b[k],b[k].quaternion.clone()] as const)
  return (right:boolean,hook:boolean,line:Vector3,t:number,weight:number,bag:boolean,wind=0,raised=0,running=false)=>{
    for(const [bone,q] of rest)bone.quaternion.copy(q)
    const s=right?1:-1,k=ease(t/100),lift=Math.max(raised,ease(t/50))*weight,load=wind*(1-k)
    if(!bag)b.Spine.rotation.x-=.36*k*weight
    if(!bag)b.Chest.rotation.y+=(s*(hook?1.08:right?.94:1.24)*k-load*Math.PI/180)*weight
    const target=line.clone().applyAxisAngle(new Vector3(0,1,0),-actor.group.rotation.y).multiplyScalar(.77)
    target.y+=1.42
    // Drive the running fist out from the leading shoulder before
    // crossing to the centre line. The hook takes the wider path.
    const arc=hook?.24*(1-Math.abs(2*k-1)):running?.14*4*k*(1-k):0
    if(!bag)reach(actor,!right,-.19*s,1.35,-.33,Math.max(raised,ease(t/145))*weight,.55,.49,layer)
    reach(actor,right,.21*s*(1-k)+target.x*k+arc,1.31+(target.y-1.31)*k,-.3+(target.z+.3)*k+load*.011,lift,.55,.49,layer)
  }
}
