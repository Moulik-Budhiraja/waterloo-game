import type {Owner} from './handoff.ts'
import {type Object3D,Matrix4,Quaternion,SkinnedMesh,Vector3 as V} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {inspect,type Body,type Side} from '../character-animation/rig.ts'
import {resetHands,fitContact,type Target} from '../character-animation/hands.ts'
import {reach} from '../character-animation/feet.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import type {ActionPoint,PlayNote} from '../../actions.ts'
import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'

export type Part={
  room?:Room,inferred?:boolean,owner?:string,slot?:Owner,support?:()=>V|undefined,panel?:()=>void,
  travel?:(t:number)=>number,face?:Matrix4,palm?:boolean,follow?:(time:number)=>void,
  card?:{model:Object3D,wrist:Matrix4,attach:(hand:Object3D)=>()=>void},
  point:ActionPoint,center:V,yaw:number,rails?:ReadonlySet<Barrier>,
  reset?:()=>void,effect:(note:PlayNote)=>boolean,guard:()=>boolean,width:number,height:number,revision:number}
// Scoped to the synchronous Life charge callback. Off-site purchases and
// unrelated pickup requests cannot borrow the reach activity.
export const collecting=new WeakMap<ActionPoint,string>()
export const parts=new WeakMap<ActionPoint,Part>()
export const rotation=(yaw:number)=>new Matrix4().makeRotationY(yaw)
export function turn(a:number){
  const t=Math.atan2(Math.sin(a),Math.cos(a))
  return Math.abs(t)===Math.PI?Math.PI:t
}
export function duration(d:number,a:number){return d||a?Math.max(.3,d/1.5,Math.abs(a)/Math.PI):0}
export function valid(position:number,angle:number,gap:number){
  return position<=.005+1e-10&&angle<=.05236+1e-10&&gap>=-.001-1e-10&&gap<=.002+1e-10
}
// The hand passes a point in front of the surface on its way in and out, in
// metres up (or away from a worktop's edge) and out from it. The usual one is
// below a button. Level clears a tray or shelf under the button, or a low
// button that is no higher than the knees. Over a worktop, the other way is to
// lift the hand at the player's side and then carry it past the edge.
type Via=readonly [number,number]
const below:Via=[-.10,.12],level:Via=[0,.16]
export function frame(part:Part,t:number,side:Side='R',via=below){
  if(part.card)return part.card.wrist.clone()
  const u=smoothWeight(Math.min((t-.1)/.2,(.5-t)/.1))
  const face=part.face??rotation(part.yaw).setPosition(part.center)
  const p=new V(0,...via).multiplyScalar(1-u).applyMatrix4(face)
  if(part.travel)p.addScaledVector(new V().setFromMatrixColumn(face,2),-part.travel(t))
  if(part.palm){
    // Measured exposed edge of the student's palm, in HandR bind space.
    // Target the wrist with the inverse offset, then test the posed skin.
    const mirror=side==='R'?1:-1
    return face.clone().multiply(rotation(-mirror*Math.PI/2)).setPosition(p)
      .multiply(new Matrix4().makeTranslation(mirror*.03971824,.12171334,.07542833))
  }
  return face.clone().multiply(new Matrix4().makeRotationX(Math.PI/2)).setPosition(p)
}
export function target(part:Part,side:Side,t:number,sweep:Target['sweep'],via?:Via):Target{
  return {frame:frame(part,t,side,via),side,socket:part.card||part.palm?'wrist':'fingertip',level:String(part.room?.level),object:part.point.label,
    part:'start',revision:part.revision,sweep}
}
// Cache only bind-space indices. Read the posed mesh again after all animation owners.
const pads=new WeakMap<Body,Partial<Record<Side,{mesh:SkinnedMesh,index:number,vertices:number[]}>>>()
function findPad(body:Body,side:Side){
  const cache=pads.get(body)??{}
  pads.set(body,cache)
  if(cache[side])return cache[side]
  const bone=body.bones['Hand'+side]
  let low=Infinity
  body.model.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return
    const j=mesh.skeleton.bones.indexOf(bone)
    if(j<0)return
    const {position,skinIndex}=mesh.geometry.attributes,vertices:number[]=[]
    const bind=mesh.skeleton.boneInverses[j].clone().multiply(mesh.bindMatrix)
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===j){
      vertices.push(i)
      const y=new V().fromBufferAttribute(position,i).applyMatrix4(bind).y
      if(y<low){low=y;cache[side]={mesh,index:i,vertices}}
    }
  })
  return cache[side]
}
export function skin(body:Body,side:Side,part:Part,t=.3){
  if(part.card){
    const card=part.card.model
    card.updateWorldMatrix(true,false)
    const relative=part.face!.clone().invert().multiply(card.matrixWorld)
    const delta=new V(0,0,-.00054).applyMatrix4(relative)
    // The breathing chest scales the arm. Without this its scale reads as a tilt.
    const angle=new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(relative)).angleTo(new Quaternion())
    return {point:card.localToWorld(new V(0,0,-.00054)).toArray(),position:delta.length(),gap:delta.z,angle,min:delta.z,
      clear:true,inside:delta.clone().sub(new V(0,0,.00146)).length()<.003}
  }
  const pad=findPad(body,side)
  if(!pad)return
  const {mesh,index,vertices}=pad
  // updateWorldMatrix alone leaves the attached skin inverse at the last draw.
  mesh.updateMatrixWorld(true)
  const local=part.face?part.face.clone().invert():rotation(-part.yaw).multiply(new Matrix4().makeTranslation(-part.center.x,-part.center.y,-part.center.z))
  const v=new V(),point=mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld).clone()
  let clear=true,min=Infinity
  for(const i of vertices){
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(local)
    v.z+=part.travel?.(t)??0
    // A finite worktop does not extend underneath a hand at rest in the aisle.
    if(part.face&&part.face.elements[9]>.99&&(Math.abs(v.x)>part.width/2||Math.abs(v.y)>part.height/2))continue
    if(part.palm&&v.z<min)point.copy(v).applyMatrix4(part.face!)
    min=Math.min(min,v.z)
    // In pad coordinates the handle projects 42.5 mm, the display 8.5 mm.
    if(!part.face&&(v.y<-.2895&&v.z<.097||Math.abs(v.x+.115)<.0155&&v.z<.0425&&v.y<.085||
      Math.abs(v.x-.018)<.0755&&v.y>.034&&v.y<.098&&v.z<.0085||
      v.y<-.078&&Math.abs(v.x-.015)<.062&&v.z<-.0065))clear=false
  }
  const delta=point.clone().applyMatrix4(local)
  const q=body.bones['Hand'+side].getWorldQuaternion(new Quaternion()).normalize()
  const angle=q.angleTo(new Quaternion().setFromRotationMatrix(frame(part,.3,side)))
  return {point:point.toArray(),position:delta.length(),gap:delta.z,angle,min,clear:clear&&min>=-.00101,
    inside:Math.abs(delta.x)<=part.width/2&&Math.abs(delta.y)<=part.height/2}
}
const copies=new WeakMap<Body,Body>()
export function armClear(body:Body,part:Part,side:Side,sweep:NonNullable<Target['sweep']>,previous?:V){
  const elbow=body.bones['Fore'+side].getWorldPosition(new V())
  const wrist=body.bones['Hand'+side].getWorldPosition(new V())
  const shoulder=body.bones['Arm'+side].getWorldPosition(new V())
  const patch=target(part,side,.3,sweep)
  if(sweep(shoulder,elbow,.055,patch)!==undefined||sweep(elbow,wrist,.055,patch)!==undefined||
    previous&&sweep(previous,elbow,.055,patch)!==undefined)return
  return elbow
}
// Hips is the height to sink them to. Standing feet already lower them a
// little, so a distance would start from the wrong place in the gesture.
export type Bend={hips?:number,pitch:number,via:Via}
export function preview(body:Body,part:Part,side:Side,stance:V,sweep:Target['sweep'],bend:Bend={pitch:0,via:below}){
  let copy=copies.get(body)
  if(!copy){
    const model=clone(body.model)
    copy={...body,...inspect(model),model,history:[],listeners:new Set()}
    copies.set(body,copy)
  }
  const root=body.root??body.model.parent!
  root.updateWorldMatrix(true,true)
  const matrix=rotation(part.yaw).setPosition(stance).scale(root.scale)
    .multiply(root.matrixWorld.clone().invert()).multiply(body.model.matrixWorld)
  matrix.decompose(copy.model.position,copy.model.quaternion,copy.model.scale)
  const over:Via=[-Math.max(.20,Math.hypot(stance.x-part.center.x,stance.z-part.center.z)-.25),.30]
  for(const via of part.card?[below]:part.face&&part.face.elements[9]>.99?[below,over]:[below,level]){
    Object.assign(bend,{hips:undefined,pitch:0,via})
    const length=approach(copy,body,part,side,stance,sweep,bend)
    if(length!==undefined)return length
  }
}
// Breathing moves the shoulder a few millimetres during the gesture. Keep that
// much from a straight arm and from a fully folded one.
function spare(body:Body,side:Side){
  const [a,b,c]=['Arm','Fore','Hand'].map(n=>body.bones[n+side].getWorldPosition(new V()))
  return [-.006,.006].map(slack=>a.distanceTo(c)+slack)
    .every(d=>reach(a.distanceTo(b),b.distanceTo(c),d,body.description.limits.elbow).distance===d)
}
function approach(copy:Body,body:Body,part:Part,side:Side,stance:V,sweep:Target['sweep'],bend:Bend){
  const {via}=bend
  resetHands(copy)
  for(const [n,b] of Object.entries(body.bones)){
    copy.bones[n].position.copy(b.position)
    copy.bones[n].quaternion.copy(b.quaternion)
  }
  const {Hips,Spine}=copy.bones
  // Reject impossible vertical spans before invoking physics for every
  // candidate knee angle. The rig still decides the actual fit.
  if(part.face&&!part.card&&part.center.y-stance.y<1.08){
    const y=Hips.position.y,rest=Spine.quaternion.clone()
    const patch=target(part,side,.1,()=>undefined,via)
    let found=false
    search:for(let i=0;i<=13;i++)for(const pitch of [0,.1,.2,.3]){
      Hips.position.y=y-i*.01
      Spine.quaternion.copy(rest);Spine.rotateX(-pitch)
      copy.model.updateMatrixWorld(true)
      if([patch,target(part,side,.3,()=>undefined)].every(goal=>fitContact(copy,goal).status==='fit'&&spare(copy,side))){
        if(i)bend.hips=Hips.position.y
        bend.pitch=pitch;found=true;break search
      }
    }
    if(!found)return
    resetHands(copy)
    for(const name of ['Arm','Fore','Hand'])copy.bones[name+side].quaternion.copy(body.bones[name+side].quaternion)
  }
  copy.model.updateMatrixWorld(true)
  const wrist=copy.bones['Hand'+side],start=wrist.getWorldPosition(new V())
  for(const t of part.card?[.35]:[.1,.3,.5]){
    const result=fitContact(copy,target(part,side,t,sweep,via))
    if(result.status!=='fit'||!spare(copy,side))return
    if(!sweep||!armClear(copy,part,side,sweep))return
    if(t===.3&&!part.card){
      const hit=skin(copy,side,part)
      if(!hit?.clear||!hit.inside||!valid(hit.position,hit.angle,hit.gap))return
    }
  }
  return start.distanceTo(wrist.getWorldPosition(new V()))
}

// Segment against a closed box expanded by the swept radius, in part space.
export function crossing(a:V,b:V,center:V,half:V,radius:number){
  let lo=0,hi=1
  for(const k of ['x','y','z'] as const){
    const d=b[k]-a[k],p=a[k]-center[k],r=half[k]+radius
    if(!d){if(Math.abs(p)>r)return;continue}
    const l=(-r-p)/d,h=(r-p)/d
    lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h))
    if(lo>hi)return
  }
  return lo
}
