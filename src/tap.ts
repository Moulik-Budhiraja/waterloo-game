import {Bone,Object3D,Quaternion,Vector3 as V} from 'three'
import type {Person} from './people.ts'

export type Validator={x:number,y:number,z:number,yaw:number,light:Object3D}
const axis=new V(0,1,0)
function smooth(x:number){
  x=Math.max(0,Math.min(1,x))
  return x*x*(3-2*x)
}
function aim(b:Bone,end:Bone,target:V){
  const local=b.parent!.worldToLocal(target.clone()).sub(b.position).normalize()
  b.quaternion.setFromUnitVectors(end.position.clone().normalize(),local)
}
// Apply the reach after the student's ordinary pose. The hand and reader
// share a contact plane, regardless of which platform end faces the rider.
export function reachReader(p:Person,r:Validator,card:Object3D,start:number,
    floor:(x:number,z:number)=>number,contact:()=>void){
  const b=p.bones,g=p.group
  const yaw=new Quaternion().setFromAxisAngle(axis,r.yaw)
  const world=(x:number,y:number,z:number)=>new V(x,y,z).applyQuaternion(yaw).add(new V(r.x,r.y,r.z))
  const root=world(-.13,0,.75)
  root.y=floor(root.x,root.z)
  if(g.position.distanceTo(root)>.01||!g.scale.equals(new V(1,1,1))||
     Math.abs(root.y-r.y)>.06)return
  const toe=world(-.13,0,.56)
  const pitch=Math.atan2(floor(toe.x,toe.z)-root.y,.19)
  const face=yaw.clone().multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),-Math.atan2(.6,.8)))
  const grip=new Quaternion().setFromUnitVectors(new V(1,0,0),new V(0,0,1))
    .multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2))
  const palm=face.clone().multiply(grip)
  const target=world(0,1.27+.6*.020,.166+.8*.020)
  const offset=new V(-.0243,-.202,0)
  const wrist=target.clone().sub(offset.clone().applyQuaternion(palm))
  const A=b.ArmR,F=b.ForeR,H=b.HandR
  const shoulder=new V(),line=new V(),pole=new V(),elbow=new V()
  const l=F.position.length(),m=H.position.length()
  if(card.parent)return
  H.add(card);card.position.copy(offset);card.quaternion.copy(grip).invert()
  card.visible=false
  let fired=false
  return {release(){
    card.removeFromParent()
    card.visible=r.light.visible=false
  },update(now:number){
    const t=now-start
    if(!(t>=0&&t<3)||g.position.distanceTo(root)>.01)return false
    const w=smooth(t/.7)*(1-smooth((t-2.43)/.57))
    const retract=1-smooth((t-.7)/.52)+smooth((t-2.2)/.23)
    const goal=new V(0,.03,.17).applyQuaternion(yaw).multiplyScalar(retract).add(wrist)
    b.Hips.position.y-=.008
    b.FootL.rotation.x+=pitch
    b.FootR.rotation.x+=pitch
    b.Head.rotation.x-=.32*w
    card.visible=t>.05&&t<2.95
    A.getWorldPosition(shoulder)
    line.copy(goal).sub(shoulder)
    const d=line.length(),along=(l*l-m*m+d*d)/(2*d)
    line.normalize()
    pole.set(.45,-1,0).applyQuaternion(yaw)
    pole.addScaledVector(line,-pole.dot(line)).normalize()
    elbow.copy(shoulder).addScaledVector(line,along).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-along*along)))
    const qa=A.quaternion.clone(),qf=F.quaternion.clone(),qh=H.quaternion.clone()
    aim(A,F,elbow);aim(F,H,goal)
    H.quaternion.copy(F.getWorldQuaternion(new Quaternion()).invert().multiply(palm))
    A.quaternion.slerp(qa,1-w)
    F.quaternion.slerp(qf,1-w)
    H.quaternion.slerp(qh,1-w)
    if(!fired&&t>=1.5&&t<=2.2&&card.getWorldPosition(line).distanceTo(target)<.003){
      fired=true
      contact()
    }
    return true
  }}
}
