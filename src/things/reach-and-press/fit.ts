import {Matrix4,Quaternion,SkinnedMesh,Vector3 as V} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {inspect,type Body,type Side} from '../character-animation/rig.ts'
import {resetHands,fitContact,type Target} from '../character-animation/hands.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import type {ActionPoint,PlayNote} from '../../actions.ts'
import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'

export type Part={room:Room,point:ActionPoint,center:V,yaw:number,terminal?:Barrier,
  reset?:()=>void,effect:(note:PlayNote)=>boolean,guard:()=>boolean,width:number,height:number,revision:number}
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
export function frame(part:Part,t:number){
  const u=smoothWeight(Math.min((t-.1)/.2,(.5-t)/.1))
  const p=new V(0,-.10,.12).multiplyScalar(1-u).applyMatrix4(rotation(part.yaw)).add(part.center)
  return rotation(part.yaw).multiply(new Matrix4().makeRotationX(Math.PI/2)).setPosition(p)
}
export function target(part:Part,side:Side,t:number,sweep:Target['sweep']):Target{
  return {frame:frame(part,t),side,socket:'fingertip',level:String(part.room.level),object:part.point.label,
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
export function skin(body:Body,side:Side,part:Part){
  const pad=findPad(body,side)
  if(!pad)return
  const {mesh,index,vertices}=pad
  // updateWorldMatrix alone leaves the attached skin inverse at the last draw.
  mesh.updateMatrixWorld(true)
  const local=rotation(-part.yaw).multiply(new Matrix4().makeTranslation(-part.center.x,-part.center.y,-part.center.z))
  const v=new V(),point=mesh.getVertexPosition(index,v).applyMatrix4(mesh.matrixWorld).clone()
  let clear=true,min=Infinity
  for(const i of vertices){
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).applyMatrix4(local)
    min=Math.min(min,v.z)
    // In pad coordinates the handle projects 42.5 mm, the display 8.5 mm.
    if(v.y<-.2895&&v.z<.097||Math.abs(v.x+.115)<.0155&&v.z<.0425&&v.y<.085||
      Math.abs(v.x-.018)<.0755&&v.y>.034&&v.y<.098&&v.z<.0085||
      v.y<-.078&&Math.abs(v.x-.015)<.062&&v.z<-.0065)clear=false
  }
  const delta=point.clone().applyMatrix4(local)
  const q=body.bones['Hand'+side].getWorldQuaternion(new Quaternion()).normalize()
  const angle=q.angleTo(new Quaternion().setFromRotationMatrix(frame(part,.3)))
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
export function preview(body:Body,part:Part,side:Side,stance:V,sweep:Target['sweep']){
  let copy=copies.get(body)
  if(!copy){
    const model=clone(body.model)
    copy={...body,...inspect(model),model,history:[],listeners:new Set()}
    copies.set(body,copy)
  }
  resetHands(copy)
  const root=body.root??body.model.parent!
  root.updateWorldMatrix(true,true)
  const matrix=rotation(part.yaw).setPosition(stance).scale(root.scale)
    .multiply(root.matrixWorld.clone().invert()).multiply(body.model.matrixWorld)
  matrix.decompose(copy.model.position,copy.model.quaternion,copy.model.scale)
  for(const [n,b] of Object.entries(body.bones)){
    copy.bones[n].position.copy(b.position)
    copy.bones[n].quaternion.copy(b.quaternion)
  }
  copy.model.updateMatrixWorld(true)
  const wrist=copy.bones['Hand'+side],start=wrist.getWorldPosition(new V())
  for(const t of [.1,.3,.5]){
    const result=fitContact(copy,target(part,side,t,sweep))
    if(result.status!=='fit')return
    if(!sweep||!armClear(copy,part,side,sweep))return
    if(t===.3){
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
