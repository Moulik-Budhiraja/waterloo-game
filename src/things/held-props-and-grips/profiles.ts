import {Box3,Matrix4 as M,Quaternion as Q,SkinnedMesh,Vector3 as V} from 'three'
import {describeBody,type Body,type Side} from '../character-animation/rig.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {reach} from '../character-animation/feet.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Point=[number,number,number]
export type Solid={part:string,centre:Point,size:Point,cylinder?:boolean}
export type Patch={
  part:string,point:Point,normal:Point,tangent:Point,rotation:[number,number,number,number],
  shape:'pinch'|'cup'|'hook'|'flat'|'bar'|'strap',pad:Point,inferred:boolean
}
const modes=['phone','cup','bag','umbrella','pack','leash','stroller','tray','book','pages','shovel','hockey'] as const
export type Profile={
  kind:string,variant:string,mode:typeof modes[number],minimum:0|1|2,
  attachment:'hand'|'back'|'shoulder'|'control',release:'free'|'control'|'tether',
  pair?:{centre:Point,patches:Record<Side,Patch>},clearance?:number,
  centre:Point,parts:Solid[],patches:Record<Side,Patch>
}
export const sign=(side:Side)=>side==='R'?1:-1
export const point=(m:M)=>new V().setFromMatrixPosition(m)
export const rotation=(m:M)=>new Q().setFromRotationMatrix(new M().extractRotation(m)).normalize()
const up=new V(0,1,0)
export const frame=(p:V,q:Q)=>new M().makeRotationFromQuaternion(q).setPosition(p)
export function rigid(m:M){
  const a=m.elements
  return a.every(Number.isFinite)&&Math.abs(m.determinant()-1)<1e-6&&
    [0,4,8].every(i=>Math.abs(Math.hypot(a[i],a[i+1],a[i+2])-1)<1e-7&&a[i+3]===0)&&a[15]===1
}
export function blend(a:M,b:M,t:number){
  const w=smoothWeight(t)
  return frame(point(a).lerp(point(b),w),rotation(a).slerp(rotation(b),w))
}
export function validate(p:Profile){
  const finite=(v:number[],n=3)=>v.length===n&&v.every(Number.isFinite)
  const unit=(v:number[],n=3)=>finite(v,n)&&Math.abs(Math.hypot(...v)-1)<1e-7
  const names=new Set(p.parts.map(o=>o.part))
  if(!p.kind||!p.variant||!modes.includes(p.mode)||![0,1,2].includes(p.minimum)||
    !['hand','back','shoulder','control'].includes(p.attachment)||!['free','control','tether'].includes(p.release)||
    (p.attachment==='control')!==(p.release!=='free')||(p.minimum===0)!==['back','shoulder'].includes(p.attachment)||
    p.clearance!==undefined&&!(p.clearance>0&&Number.isFinite(p.clearance))||
    !finite(p.centre)||names.size!==p.parts.length||
    p.parts.some(o=>!o.part||!finite(o.centre)||!finite(o.size)||o.size.some(n=>n<=0)||o.cylinder&&o.size[0]!==o.size[2]))
    throw Error('Invalid grip profile')
  if(p.pair&&!finite(p.pair.centre))throw Error('Invalid pair')
  for(const patches of [p.patches,...p.pair?[p.pair.patches]:[]]){
    if((p.minimum===2||patches!==p.patches)&&new V(...patches.L.point).distanceTo(new V(...patches.R.point))<1e-6)
      throw Error('Coincident patches')
    for(const a of [patches.L,patches.R]){
    if(!a||!names.has(a.part)||!finite(a.point)||!finite(a.pad)||!unit(a.normal)||!unit(a.tangent)||
       !unit(a.rotation,4)||Math.abs(new V(...a.normal).dot(new V(...a.tangent)))>1e-7||
       !['pinch','cup','hook','flat','bar','strap'].includes(a.shape))throw Error('Invalid grip patch')
    }
  }
}
export const both=(make:(s:number)=>Patch)=>({L:make(-1),R:make(1)})
export const base={variant:'default',minimum:1,attachment:'hand',release:'free'} as const
// Mobile's screen is +Y in the exported file. Its adapter rotates that to +Z
// and centres the full 12.5 mm chassis. Inventory keeps its packed dimensions.
export const defaults=freeze<Profile[]>([
  {...base,kind:'phone',mode:'phone',centre:[.16,-.10,.34],
    parts:[{part:'case',centre:[0,0,0],size:[.075,.151,.0125]}],
    patches:both(s=>({part:'case',shape:'pinch',inferred:true,point:[s*.0375,-.044,-.00625],
      normal:[s,0,0],tangent:[0,1,0],pad:[-s*.036,-.089,-.012],
      rotation:new Q().setFromAxisAngle(up,s*1.12).multiply(new Q().setFromAxisAngle(new V(1,0,0),Math.PI/2)).toArray()}))},
  {...base,kind:'coffee',mode:'cup',centre:[.22,-.32,.29],
    parts:[{part:'wall',centre:[0,0,0],size:[.09,.14,.09],cylinder:true}],
    patches:both(s=>({part:'wall',shape:'cup',inferred:true,point:[s*.045,0,0],
      normal:[s,0,0],tangent:[0,1,0],pad:[-s*.035,-.084,-.012],rotation:[Math.SQRT1_2,0,0,Math.SQRT1_2]}))},
  {...base,kind:'satchel',mode:'bag',centre:[.34,-.50,.08],
    parts:[{part:'canvas',centre:[0,.154,0],size:[.395,.308,.211]},
      ...[1,-1].map((s):Solid=>({part:s===1?'grip':'outer',centre:[0,.335,s*.093],size:[.231,.023,.018]}))],
    patches:both(s=>({part:'grip',shape:'hook',inferred:true,point:[0,.3465,.093],normal:[0,1,0],tangent:[1,0,0],
      pad:[-s*.036,-.084,-.012],rotation:new Q().setFromAxisAngle(up,s*Math.PI/2)
        .multiply(new Q().setFromRotationMatrix(new M().makeBasis(new V(0,s,0),new V(s,0,0),new V(0,0,-1)))).toArray()}))}
])
export function socket(body:Body,name:string){
  const [bone,x,y,z]=describeBody(body).sockets[name]
  return body.bones[bone].localToWorld(new V(x,y,z))
}
export function patchFrame(h:Body,side:Side,a:Patch){
  const [,x,y,z]=describeBody(h).sockets['palm'+side],q=new Q(...a.rotation)
  const off=new V(x,y,z).sub(new V(...a.pad)).applyQuaternion(q)
  return frame(new V(...a.point).add(off),q)
}
export function basis(h:Body){
  const root=h.root??h.model
  const forward=root.getWorldDirection(new V()).negate().setY(0).normalize()
  const right=forward.clone().cross(up)
  const shoulders=h.bones.ArmR.getWorldPosition(new V()).lerp(h.bones.ArmL.getWorldPosition(new V()),.5)
  return {right,forward,shoulders}
}
// The student crown is 0.29 m above the head joint. Allow a provider's
// higher hat point by specifying the corresponding world-space height.
export const hatHeight=(h:Body)=>h.bones.Head.localToWorld(new V(0,.3,0)).y
export function transport(h:Body,p:Profile,side:Side,index=0){
  const {right,forward,shoulders}=basis(h),s=sign(side),[x,y,z]=p.centre
  const target=shoulders.addScaledVector(right,s*x).addScaledVector(up,y).addScaledVector(forward,z)
  if(index){
    const out=right.clone().multiplyScalar(s)
    target.addScaledVector([up,forward.clone().negate(),out,forward,up.clone().negate(),out.clone().negate()][(index-1)%6],index>6?.05:.025)
  }
  const back=p.mode==='phone'||p.mode==='pages'?socket(h,'eyes').sub(target).normalize():forward.negate()
  const lateral=up.clone().cross(back).normalize()
  const q=new Q().setFromRotationMatrix(new M().makeBasis(lateral,back.clone().cross(lateral),back))
  if(p.mode==='shovel')q.multiply(new Q().setFromAxisAngle(new V(0,0,1),s*.20))
  if(p.mode==='pages')q.multiply(new Q().setFromAxisAngle(new V(1,0,0),Math.PI/2))
  if(p.mode==='bag'&&p.minimum===2)q.multiply(new Q().setFromAxisAngle(up,Math.PI/2))
  if((p.mode==='bag'||p.mode==='hockey')&&p.minimum===1&&p.attachment==='hand')q.multiply(new Q().setFromAxisAngle(up,-s*Math.PI/2))
  const pivot=new V(...p.patches[side].point)
  if(p.minimum===2)pivot.lerp(new V(...p.patches[side==='R'?'L':'R'].point),.5)
  if(p.clearance)target.y=Math.max(target.y,hatHeight(h)+.051-p.clearance+pivot.y)
  return frame(target.sub(pivot.applyQuaternion(q)),q)
}
// Same chest-local triangle and palm correction as fitContact. A plan must
// not rotate the live rig, steal a masked layer, or change its pole history.
export function reachable(h:Body,side:Side,m:M){
  const a=h.bones['Arm'+side],f=h.bones['Fore'+side],w=h.bones['Hand'+side],parent=a.parent!
  const [,x,y,z]=describeBody(h).sockets['palm'+side]
  const q=parent.getWorldQuaternion(new Q()).normalize().invert().multiply(rotation(m))
  const d=parent.worldToLocal(point(m)).sub(new V(x,y,z).applyQuaternion(q)).distanceTo(a.position)
  return Math.abs(d-reach(f.position.length(),w.position.length(),d,h.description.limits.elbow).distance)<1e-10
}

export function bounds(p:Profile,m:M){
  const box=new Box3()
  for(const o of p.parts)box.union(new Box3().setFromCenterAndSize(new V(...o.centre),new V(...o.size)).applyMatrix4(m))
  return box
}
type Skin={mesh:SkinnedMesh,indices:number[],cuff:number[]}
const hands=new WeakMap<Body,Partial<Record<Side,Skin[]>>>()
function skin(h:Body,side:Side){
  const cache=hands.get(h)??{}
  hands.set(h,cache)
  if(cache[side])return cache[side]
  const rows:Skin[]=[]
  h.model.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return
    const key=mesh.skeleton.bones.indexOf(h.bones['Hand'+side]),a=mesh.geometry.attributes.skinIndex
    const fore=mesh.skeleton.bones.indexOf(h.bones['Fore'+side]),indices:number[]=[],cuff:number[]=[]
    for(let i=0;i<a.count;i++){
      if(a.getX(i)===key)indices.push(i)
      if(a.getX(i)===fore)cuff.push(i)
    }
    if(indices.length||cuff.length)rows.push({mesh,indices,cuff})
  })
  return cache[side]=rows
}
// Evaluate posed skin separately from the solver's virtual palm residual.
// Include the named patch too so an exact socket cannot hide a deep pass.
export function separation(h:Body,side:Side,p:Profile,m:M){
  const inverse=m.clone().invert(),v=new V()
  let gap=Infinity
  for(const {mesh,indices,cuff} of skin(h,side)){
    const local=inverse.clone().multiply(mesh.matrixWorld)
    const vertices=p.patches[side].shape==='flat'?indices.concat(cuff):indices
    for(const i of vertices){
      mesh.getVertexPosition(i,v).applyMatrix4(local)
      for(const o of p.parts){
        const x=Math.abs(v.x-o.centre[0]),y=Math.abs(v.y-o.centre[1]),z=Math.abs(v.z-o.centre[2])
        const d=o.cylinder?Math.hypot(x,z)-o.size[0]/2:Math.max(x-o.size[0]/2,z-o.size[2]/2)
        gap=Math.min(gap,Math.max(d,y-o.size[1]/2))
      }
    }
  }
  return gap
}
