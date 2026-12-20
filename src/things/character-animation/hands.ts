import {Matrix4,Quaternion as Q,Vector3 as V} from 'three'
import type {Body,Side} from './rig.ts'
import {reach} from './feet.ts'

export type Target={
  side:Side,socket:'palm'|'grip'|'knuckle'|'wrist'|'fingertip',level:string,object:string,part:string,revision:number,
  frame:Matrix4,current?:()=>Matrix4,local?:Matrix4,allowed?:boolean,pole?:V,
  sweep?:(from:V,to:V,radius:number,patch:Target)=>number|undefined
}
export const withinFit=(position:number,angle:number)=>position<=.005&&angle<=.05236
type Bend={axis:V,pole:V,point:V}
const bends=new WeakMap<Body,Partial<Record<Side,Bend>>>()
export function resetHands(h:Body){bends.delete(h)}
const axes=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
export function fitContact(h:Body,r:Target,weight=1,mask?:Record<string,number>){
  const {side,socket,level,object,part,revision}=r
  const target=(r.current?.()??r.frame).clone().multiply(r.local??new Matrix4())
  const result:{actual?:Matrix4,position?:number,angle?:number}&Pick<Target,'side'|'socket'|'level'|'object'|'part'|'revision'>&{target:Matrix4}=
    {side,socket,level,object,part,revision,target}
  if(h.released||h.controlled)return {...result,status:'stale'}
  if(!r.sweep||!target.elements.every(Number.isFinite)||!(target.determinant()>0))return {...result,status:'missing'}
  const b=h.bones,a=b['Arm'+side],f=b['Fore'+side],w=b['Hand'+side],parent=a.parent!
  const offset=new V()
  if(socket!=='wrist'){
    const [,x,y,z]=h.description.sockets[socket+side]
    offset.set(x,y,z)
  }
  const state=bends.get(h)??{}
  bends.set(h,state)
  const last=state[side]
  const start=a.getWorldPosition(new V()),goal=new V().setFromMatrixPosition(target)
  const q=new Q().setFromRotationMatrix(new Matrix4().extractRotation(target)).normalize()
  const from=last?.point??w.localToWorld(offset.clone())
  // Sweep both the travelling hand and the approach from the shoulder.
  const travel=r.sweep(from,goal,.055,r),line=r.sweep(start,goal,.055,r)
  const blocked=r.allowed===false||travel!==undefined||line!==undefined
  if(r.allowed===false)goal.copy(from)
  else if(travel!==undefined||line!==undefined){
    const origin=(travel??Infinity)<=(line??Infinity)?from:start
    const fraction=Math.min(travel??1,line??1)
    goal.lerp(origin,1-Math.max(0,Math.min(1,Number.isFinite(fraction)?fraction:0)))
  }
  // Work in chest space so nonuniform body width and breathing do not
  // change the two link lengths or push a fitted palm off its socket.
  const inverse=parent.matrixWorld.clone().invert()
  // getWorldPosition already updated the shoulder and its ancestors. Read
  // the same world matrices without walking the whole rig a second time.
  const localQ=new Q(),scale=new V(),positionScratch=new V()
  parent.matrixWorld.decompose(positionScratch,localQ,scale)
  localQ.normalize().invert().multiply(q)
  const axis=goal.clone().applyMatrix4(inverse).sub(offset.clone().applyQuaternion(localQ)).sub(a.position)
  const distance=axis.length(),u=f.position.length(),v=w.position.length()
  const {distance:d}=reach(u,v,distance,h.description.limits.elbow)
  if(!distance)axis.copy(last?.axis??f.position)
  axis.normalize()
  const outward=new V(side==='L'?-1:1,0,0)
  const pole=(r.pole?.clone()??new V(outward.x*.56,-1,.35)).projectOnPlane(axis)
  if(pole.lengthSq()<1e-12){
    if(last)pole.copy(last.pole).projectOnPlane(axis)
    if(pole.lengthSq()<1e-12)pole.copy(outward).projectOnPlane(axis)
    if(pole.lengthSq()<1e-12){
      const least=axes.reduce((a,b)=>Math.abs(a.dot(axis))<=Math.abs(b.dot(axis))?a:b)
      pole.copy(least).projectOnPlane(axis)
    }
  }
  pole.normalize()
  const along=(u*u+d*d-v*v)/(2*d)
  const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-along*along)))
  const upper=new Q().setFromUnitVectors(f.position.clone().normalize(),elbow.clone().normalize())
  const lower=new Q().setFromUnitVectors(w.position.clone().normalize(),axis.clone().multiplyScalar(d).sub(elbow).normalize())
  const wrist=lower.clone().invert().multiply(localQ)
  const blend=(joint:string)=>weight*(mask?.[joint+side]??1)
  a.quaternion.slerp(upper,blend('Arm'))
  f.quaternion.slerp(upper.clone().invert().multiply(lower),blend('Fore'))
  w.quaternion.slerp(wrist,blend('Hand'))
  const point=w.localToWorld(offset),rotation=new Q()
  w.matrixWorld.decompose(positionScratch,rotation,scale)
  rotation.normalize()
  state[side]={axis,pole,point}
  const actual=new Matrix4().makeRotationFromQuaternion(rotation).setPosition(point)
  const position=point.distanceTo(new V().setFromMatrixPosition(target)),angle=q.angleTo(rotation)
  const status=blocked?'blocked':Math.abs(distance-d)>1e-10?'unreachable':
    withinFit(position,angle)?'fit':Math.min(blend('Arm'),blend('Fore'),blend('Hand'))<1?'approaching':'unreachable'
  return {...result,actual,position,angle,status}
}
