import {Quaternion,Vector3 as V,type Bone} from 'three'
import {smooth} from '../../geo.ts'
import {reach} from '../../gestures.ts'
import type {Person} from '../../people.ts'
import type {Car} from '../../stalls.ts'
import type {Fitting} from './fittings.ts'

// Sample the same track backwards on descent. Each tread has 120 ms
// for the leading boot and 120 ms for the weight shift onto that boot.
export function climb(actor:Person,c:Car,f:Fitting,sign:number,time:number){
  const end=.24*f.treads.length
  if(!end||time<=0||time>=end+.32)return
  const i=Math.min(Math.floor(time/.24),f.treads.length-1),phase=time-i*.24
  const weight=smooth(0,.12,time)*smooth(end+.32,end,time)
  const up=smooth(.12,.24,phase),height=(f.treads[i-1]??0)+.35*up
  const local=(x:number,y:number,z:number)=>new V(x*sign,y,z).applyMatrix4(c.matrix)
  const at=local(1.36-.18*(i+up),height-.075,-.04)
  actor.group.position.lerp(at,weight)
  const side=sign<0?'L':'R',bones=actor.bones
  const hip=bones['Thigh'+side],knee=bones['Shin'+side],ankle=bones['Foot'+side]
  const point=(n:number)=>local(1.22-.18*n,f.treads[n]+.094,-.22)
  const foot=point(i)
  if(i&&phase<.12)foot.lerp(point(i-1),smooth(.12,0,phase))
  const plant=foot.clone().addScaledVector(new V(0,1,0).transformDirection(c.matrix),-.094)
  const start=hip.getWorldPosition(new V()),axis=foot.sub(start)
  const a=knee.position.length()*actor.group.scale.y,b=ankle.position.length()*actor.group.scale.y
  const d=Math.min(a+b-.001,Math.max(Math.abs(a-b)+.001,axis.length()))
  axis.normalize()
  const pole=new V(-sign,0,-.45).transformDirection(c.matrix).projectOnPlane(axis).normalize()
  const x=(a*a+d*d-b*b)/(2*d)
  const leg=axis.clone().multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-x*x)))
  const aim=(bone:Bone,child:Bone,v:V)=>{
    const inv=bone.parent!.getWorldQuaternion(new Quaternion()).invert()
    bone.quaternion.slerp(new Quaternion().setFromUnitVectors(child.position.clone().normalize(),v.normalize().applyQuaternion(inv)),weight)
  }
  aim(hip,knee,leg.clone())
  aim(knee,ankle,axis.multiplyScalar(d).sub(leg))
  ankle.quaternion.slerp(knee.getWorldQuaternion(new Quaternion()).invert().multiply(actor.group.quaternion),weight)
  // Resolve the residual in the drawn shoe frame, including the model's
  // scale and the vehicle's roll, before fitting the opposite hand.
  const sole=ankle.localToWorld(new V(0,-.094,0))
  actor.group.position.addScaledVector(plant.sub(sole).clampLength(0,.015),weight)
  const rail=actor.group.worldToLocal(local(.98,1.28+.18*f.treads.length,.10))
  reach(actor,sign<0,rail.x,rail.y,rail.z,weight)
}
