import {Box3,Matrix4 as M,Quaternion as Q,SkinnedMesh,Vector3 as V} from 'three'
import {describeBody,type Body as Binding,type Pose} from '../character-animation/rig.ts'
import type {Frame} from '../character-animation/transfer.ts'
import {at,pair} from './collision.ts'
import {Body,angular} from './body.ts'
import {axes,delta,type Shape} from './shapes.ts'
import {anatomicalJoint} from './articulation.ts'

export const shares:Record<string,number>={Hips:16,Spine:32,Head:8}
for(const side of ['L','R'])for(const [name,m] of Object.entries({Arm:3,Fore:2,Hand:1,Thigh:10,Shin:4,Foot:2}))
  shares[name+side]=m
export const names=Object.keys(shares)
export const point=(m:M)=>new V().setFromMatrixPosition(m)
export const rotationOf=(m:M)=>new Q().setFromRotationMatrix(new M().extractRotation(m)).normalize()
export const pitch=(x:number)=>new Q().setFromAxisAngle(axes[0],x)
export const yaw=(y:number)=>new Q().setFromAxisAngle(axes[1],y)
export const roll=(z:number)=>new Q().setFromAxisAngle(axes[2],z)
export type Local={p:V,q:Q,s:V}
export type Skeleton=Record<string,Local>
export function localPose(h:Binding,world:Pose){
  const local:Skeleton={}
  for(const n of Object.keys(world)){
    const parent=world[h.description.parents[n]||'Actor']
    const m=n==='Actor'?world.Actor:parent.clone().invert().multiply(world[n])
    const p=new V(),q=new Q(),s=new V()
    m.decompose(p,q,s)
    local[n]={p,q:q.normalize(),s}
  }
  return local
}
export function worldPose(h:Binding,local:Skeleton,world:Pose={}){
  const actor=world.Actor??=new M(),parents=h.description.parents
  actor.compose(local.Actor.p,local.Actor.q,local.Actor.s)
  for(const n in parents){
    const {p,q,s}=local[n],m=world[n]??=new M()
    m.compose(p,q,s).premultiply(world[parents[n]||'Actor'])
  }
  return world
}
export function frame(h:Binding,world:Pose,time:number):Frame{
  return {actor:h.id,generation:h.generation,time,
    world:Object.fromEntries(Object.entries(world).map(([n,m])=>[n,m.toArray()]))}
}
// Cache the immutable skin measurement across clones. The live pose, body
// width and breathing scale remain per actor. Ignore props on other skins.
const measured=new WeakMap<object,Record<string,Box3>>()
function bounds(h:Binding){
  const skins:SkinnedMesh[]=[]
  h.model.traverse(m=>{if(m instanceof SkinnedMesh&&m.skeleton.bones.includes(h.bones.Hips))skins.push(m)})
  const key=skins[0].geometry,prior=measured.get(key)
  if(prior)return prior
  const boxes=Object.fromEntries(names.map(n=>[n,new Box3()]))
  const bones=new Map(Object.entries(h.bones).map(([n,b])=>[b,n]))
  const rest=describeBody(h).rest
  const inverse=Object.fromEntries(names.map(n=>[n,new M().fromArray(rest[n]).invert()]))
  const vertex=new V()
  for(const skin of skins){
    const {position,skinIndex,skinWeight}=skin.geometry.attributes
    const ids=skin.skeleton.bones.map(b=>bones.get(b)??'')
    for(let v=0;v<position.count;v++){
      let name='',weight=0
      for(let i=0;i<skinWeight.itemSize;i++){
        const w=skinWeight.getComponent(v,i),n=ids[skinIndex.getComponent(v,i)]
        if(w>weight||w===weight&&n<name){name=n;weight=w}
      }
      if(name==='Chest')name='Spine'
      if(boxes[name])boxes[name].expandByPoint(vertex.fromBufferAttribute(position,v)
        .applyMatrix4(skin.bindMatrix).applyMatrix4(inverse[name]))
    }
  }
  if(Object.values(boxes).some(b=>b.isEmpty()))throw Error('Missing weighted skin segment')
  measured.set(key,boxes)
  return boxes
}
function fitted(h:Binding,pose:Pose,n:string){
  const box=bounds(h)[n],scale=new V().setFromMatrixScale(pose[n])
  const half=box.getSize(new V()).multiplyScalar(.5).multiply(scale).addScalar(-.005).max(new V(.01,.01,.01))
  let offset=box.getCenter(new V()).multiply(scale),shape:Shape
  const end=({Arm:'Fore',Fore:'Hand',Thigh:'Shin',Shin:'Foot'} as Record<string,string>)[n.slice(0,-1)]
  let align=new Q()
  if(end){
    const direction=delta(point(pose[end+n.slice(-1)]),point(pose[n]))
    const length=direction.length()/2,radius=Math.min(length,Math.min(half.x,half.z))
    offset=direction.applyQuaternion(rotationOf(pose[n]).invert()).multiplyScalar(.5)
    align.setFromUnitVectors(axes[1],offset.clone().normalize())
    shape=radius===length?{kind:'sphere',radius}:{kind:'capsule',halfLength:length-radius,radius}
  }else if(n==='Head')shape={kind:'sphere',radius:Math.max(...half)}
  else shape={kind:'box',half:half.toArray()}
  return {offset,shape,align}
}
function placed(pose:Pose,name:string,offset:V){
  const q=rotationOf(pose[name])
  return {p:offset.clone().applyQuaternion(q).add(point(pose[name])),q}
}
let serial=0
// These intermediate transforms are consumed synchronously. Only the
// caller's pose and its own matrices ever reach the animation handoff.
const modelOffset=new V(),hipShift=new V(),localHip=new V(),chest=new Q()
const actorFrame=new M(),rootFrame=new M(),shift=new V(),anchor=new V()
export class Anatomy {
  h:Binding
  id:string
  mass:number
  parts:Record<string,Body>={}
  offsets:Record<string,V>={}
  list:Body[]=[]
  joints:ReturnType<typeof anatomicalJoint>[]=[]
  local!:Skeleton
  constructor(h:Binding,id:string,pose:Pose,mass=75){
    this.id=id;this.h=h;this.mass=mass
    const generation=++serial
    for(const n of names){
      const {shape,align,offset}=fitted(h,pose,n)
      const {p,q}=placed(pose,n,offset)
      const b=new Body({owner:'rig/'+n,id,mode:'driven',group:'actor',material:'flesh',mass:mass*shares[n]/100,
        // A broad shoe sole resists pivoting on support. At 10 cm this
        // amounts to 1.2 m/s² at the rim, below dry contact friction.
        resistance:n.startsWith('Foot')?12:3,
        parts:[{id:n,shape,orientation:align.toArray()}],position:p.toArray(),orientation:q.toArray()},generation)
      b.rig=this
      this.offsets[n]=offset
      this.parts[n]=b
      this.list.push(b)
    }
    this.follow(pose)
    // A jacket/backpack box can overlap the top of the trousers or the
    // sleeves in neutral. Keep that measured allowance, still resist any
    // further closing. Only anatomical neighbours skip collision entirely.
    for(const [i,a] of this.list.entries())for(const b of this.list.slice(i+1)){
      if(!a.swept(a.lobes[0],0).intersectsBox(b.swept(b.lobes[0],0)))continue
      const gap=at(pair(a,b,a.lobes[0],b.lobes[0])).gap
      if(gap<0){
        ;(a.overlap??=new Map()).set(b,-gap)
        ;(b.overlap??=new Map()).set(a,-gap)
      }
    }
  }
  // Read the final animated skin, including all owner writes after gait.
  follow(pose:Pose,previous?:Pose,seconds=0){
    for(const n of names){
      const body=this.parts[n],offset=this.offsets[n],{p,q}=placed(pose,n,offset)
      body.p.copy(p);body.q.copy(q)
      if(previous&&seconds>0){
        const old=placed(previous,n,offset)
        body.v.subVectors(p,old.p).divideScalar(seconds)
        body.w.copy(angular(old.q,q,seconds))
      }else{body.v.setScalar(0);body.w.setScalar(0)}
      body.seed()
    }
  }
  release(pose:Pose,velocity:Record<string,{linear:readonly number[],angular:readonly number[]}>){
    this.follow(pose)
    this.local=localPose(this.h,pose)
    this.joints=[]
    for(const n of names){
      const b=this.parts[n],v=velocity[n]
      b.mode='awake';b.accepts=undefined;b.drive=undefined;b.support=undefined
      b.inertia();b.setSpin(new V().fromArray(v.angular))
      b.v.fromArray(v.linear).add(b.w.clone().cross(delta(b.p,point(pose[n]))))
      b.acceleration.set(0,-9.81,0)
      if(n!=='Hips'){
        const parent=this.h.description.parents[n]
        this.joints.push(anatomicalJoint(this.parts[parent==='Chest'?'Spine':parent],b,n,point(pose[n]),this.h.description.limits))
      }
    }
  }
  root(name:string,out=new V()){
    const b=this.parts[name]
    return out.copy(b.p).sub(modelOffset.copy(this.offsets[name]).applyQuaternion(b.q))
  }
  // Apply rotations down the hierarchy instead of stretching bones to
  // absorb a solver residual. Preserve the two separate trunk transforms.
  solved(out?:Pose){
    const {parts,local,h}=this
    const hip=this.root('Hips',hipShift)
    const parent=actorFrame.compose(local.Actor.p,local.Actor.q,local.Actor.s)
      .multiply(rootFrame.compose(local.Root.p,local.Root.q,local.Root.s))
    local.Actor.p.add(hip.sub(localHip.copy(local.Hips.p).applyMatrix4(parent)))
    local.Hips.q.copy(local.Actor.q).multiply(local.Root.q).invert().multiply(parts.Hips.q)
    for(let i=1;i<names.length;i++){
      const n=names[i]
      const parent=h.description.parents[n]
      const q=parent==='Chest'?chest.copy(parts.Spine.q).multiply(local.Chest.q):parts[parent].q
      local[n].q.copy(q).invert().multiply(parts[n].q).normalize()
    }
    return worldPose(h,local,out)
  }
  get drift(){
    let error=0
    for(const j of this.joints)error=Math.max(error,j.error())
    return error
  }
  // Eliminate the residual of a long chain without moving its mass centre.
  align(){
    shift.setScalar(0)
    for(const j of this.joints){
      const d=j.offset(anchor)
      shift.addScaledVector(d,j.b.mass/this.mass)
      j.b.p.sub(d)
    }
    for(const b of this.list)b.p.add(shift)
  }
}

