import {Bone,Matrix4,Object3D,Quaternion,SkinnedMesh,Vector3 as V} from 'three'

export const sides=['L','R'] as const
export type Side=typeof sides[number]
const parents:Record<string,string>={Root:'',Hips:'Root',Spine:'Hips',Chest:'Spine',Head:'Chest'}
export const sole=[.074,-.200,-.204]
const sockets:Record<string,[string,number,number,number]>={
  seat:['Hips',0,-.098,.03],back:['Chest',0,.02,.14],eyes:['Head',0,.09,-.103],mouth:['Head',0,.04,-.105]
}
for(const s of sides){
  for(const [a,b] of [['Arm','Chest'],['Fore','Arm'],['Hand','Fore'],['Thigh','Hips'],['Shin','Thigh'],['Foot','Shin']])
    parents[a+s]=b+(['Chest','Hips'].includes(b)?'':s)
  const sign=s==='L'?-1:1
  sole.forEach((z,i)=>sockets[['heel','ball','toe'][i]+s]=['Foot'+s,.004*sign,-.094,z])
  sockets['fingertip'+s]=['Hand'+s,-sign*.01028,-.19092,-.02587]
  for(const [name,y] of Object.entries({palm:-.057,knuckle:-.092,grip:-.075}))
    sockets[name+s]=['Hand'+s,-sign*(name==='palm'?.030:.015),y,-.012]
}
function immutable<T>(v:T):T{
  if(v&&typeof v==='object'){for(const child of Object.values(v))immutable(child);Object.freeze(v)}
  return v
}
const names=new Map(Object.keys(parents).flatMap(n=>[[n,n],['joint__'+n.replace(/([LR])$/,'-$1').toLowerCase(),n]] as [string,string][]))
export function inspect(model:Object3D){
  const bones:Record<string,Bone>={},seen=new Set<Object3D>(),todo=[model],skins:SkinnedMesh[]=[]
  while(todo.length){
    const o=todo.pop()!
    if(seen.has(o))throw Error('cycle')
    seen.add(o);todo.push(...o.children)
    if(o instanceof SkinnedMesh)skins.push(o)
    if(!(o instanceof Bone))continue
    const name=names.get(o.name)
    if(!name)continue
    if(bones[name])throw Error('duplicate '+name)
    if(!o.quaternion.lengthSq()||![...o.position,...o.quaternion,...o.scale].every(Number.isFinite))throw Error('invalid rotation '+name)
    bones[name]=o
  }
  const rest:Record<string,number[]>={}
  for(const [n,parent] of Object.entries(parents)){
    const b=bones[n]
    if(!b)throw Error('missing '+n)
    if(parent&&b.parent!==bones[parent])throw Error('parent '+n)
    if(parent&&!b.position.length())throw Error('length '+n)
    const skin=skins.find(m=>m.skeleton.bones.includes(b))
    const inverse=skin?.skeleton.boneInverses[skin.skeleton.bones.indexOf(b)]
    if(!inverse||!Number.isFinite(inverse.determinant())||!inverse.determinant())throw Error('inverse '+n)
    rest[n]=inverse.clone().invert().toArray()
  }
  const lengths:Record<string,number>={}
  for(const [n,p] of Object.entries(parents))if(p){
    const point=(k:string)=>new V().fromArray(rest[k],12)
    lengths[n]=point(n).distanceTo(point(p))
    if(!(lengths[n]>0))throw Error('length '+n)
  }
  return {bones,description:immutable({version:1,parents,rest,lengths,sockets,limits:{knee:2.79,elbow:2.62},morphs:{}})}
}
export function retarget(offset:V,rotation:Quaternion,source:Quaternion,target:Quaternion,a:number,b:number){
  if(!(a>0&&b>0)||![a,b,...offset,...rotation,...source,...target].every(Number.isFinite)||
    !rotation.lengthSq()||!source.lengthSq()||!target.lengthSq())throw Error('invalid track')
  const alignment=target.clone().normalize().multiply(source.clone().normalize().invert())
  return {position:offset.clone().applyQuaternion(alignment).multiplyScalar(b/a),rotation:alignment.multiply(rotation.clone().normalize())}
}
export function movement(speed:number){
  const smooth=(a:number,b:number)=>{const x=Math.max(0,Math.min(1,(speed-a)/(b-a)));return x*x*(3-2*x)}
  const running=smooth(2.3,5.4)
  return {moving:smooth(.04,1.28),running,span:1.62+2.17*running,stance:.575-.257*running}
}
export type Pose=Record<string,Matrix4>
export type Body=ReturnType<typeof inspect>&{
  id:string,generation:number,seed:number,model:Object3D,release:()=>void,
  sequence?:number,root?:Object3D,unlock?:()=>void,controlled?:boolean,restore?:()=>void,dropPhysics?:()=>void,
  cleanup?:()=>void,breath?:number,idleTime?:number,listeners:Set<(e:Marker)=>void>,history:{time:number,pose:Pose,breath:number,reusable?:boolean}[],released:boolean
}
export type Marker={token?:string,cycle?:number,actor:string,generation:number,time:number,sequence:number,side:Side,type:string,landing:boolean,part:string,cause:string,position:number[]}
type Decoded={model:Object3D,release:()=>void}
export class Bindings {
  active=new Map<string,Body>()
  pending=new Map<string,{generation:number,promise:Promise<Body>}>()
  // The owner already holds a decoded clone. Publish synchronously so even
  // owners that pose directly through bones have a handle on their first tick.
  attach(id:string,generation:number,model:Object3D,seed:number){
    const inspected=inspect(model)
    const body:Body={...inspected,id,generation,model,seed,listeners:new Set(),history:[],released:false,release:()=>{}}
    for(const previous of this.active.values())this.releaseBody(previous)
    this.pending.clear()
    this.active.set(id,body)
    return body
  }
  bindBody(id:string,generation:number,model:Object3D|(()=>Promise<Decoded>),seed:number,signal:AbortSignal){
    const pending=this.pending.get(id),current=this.active.get(id)
    if(signal.aborted)return Promise.reject(Error('cancelled'))
    if(pending?.generation===generation)return pending.promise
    if(current?.generation===generation)return Promise.resolve(current)
    if(generation<Math.max(current?.generation??0,pending?.generation??0))return Promise.reject(Error('stale'))
    const cancel=()=>{if(this.pending.get(id)===request)this.pending.delete(id)}
    const promise=Promise.resolve().then(async()=>{
      const result=typeof model==='function'?await model():{model,release:()=>{}}
      try{
        if(signal.aborted||this.pending.get(id)!==request)throw Error('cancelled')
        const body:Body={...inspect(result.model),...result,id,generation,seed,listeners:new Set(),history:[],released:false}
        if(current)this.releaseBody(current)
        this.active.set(id,body)
        return body
      }catch(error){result.release();throw error}
    }).finally(()=>{signal.removeEventListener('abort',cancel);cancel()})
    const request={generation,promise}
    this.pending.set(id,request);signal.addEventListener('abort',cancel,{once:true})
    return promise
  }
  releaseBody(h:Body){
    if(h.released)return
    h.released=true;h.dropPhysics?.();h.root=undefined;h.unlock=undefined;h.cleanup?.();h.cleanup=undefined;h.listeners.clear();h.history.length=0
    if(this.active.get(h.id)===h)this.active.delete(h.id)
    h.release()
  }
}
export const describeBody=(h:Body)=>h.description
export function subscribeBody(h:Body,listener:(event:Marker)=>void){
  if(h.released)throw Error('released')
  h.listeners.add(listener);return ()=>h.listeners.delete(listener)
}
function updatePose(h:Body,time:number,includeRoot:boolean){
  if(h.released||!Number.isFinite(time))throw Error('invalid sample')
  // A physics commit moves the actor and any props outside the skinned model.
  const root=includeRoot?h.root:undefined
  root?.updateWorldMatrix(true,true)
  if(!root||root!==h.model&&root!==h.model.parent)h.model.updateWorldMatrix(true,true)
}
function remember(h:Body,sample:Body['history'][number]){
  const {time}=sample
  const last=h.history.at(-1)
  if(last&&time<last.time)h.history.length=0
  if(last?.time===time)h.history.pop()
  h.history.push(sample);if(h.history.length>2)h.history.shift()
}
export function sampleBody(h:Body,time:number,includeRoot=false){
  return storePose(h,time,includeRoot,false)
}
// Recycle only retired presentation samples. Public and physics snapshots
// may be retained by readers after the two-frame history rolls over.
export function recordBody(h:Body,time:number){
  storePose(h,time,false,true)
}
function storePose(h:Body,time:number,includeRoot:boolean,reusable:boolean){
  updatePose(h,time,includeRoot)
  const last=h.history.at(-1)
  const old=last?.time===time?last:h.history.length===2?h.history[0]:undefined
  const pose:Pose=reusable&&old?.reusable?old.pose:{}
  for(const name in h.bones)(pose[name]??=new Matrix4()).copy(h.bones[name].matrixWorld)
  pose.Actor??=new Matrix4()
  pose.Actor.copy((h.root??h.model).matrixWorld)
  remember(h,{time,pose,breath:h.breath??0,reusable})
  return pose
}
// Most solved samples expire from the two-frame history before a reader
// asks for matrices. Save the values once and build an independent, mutable
// pose on first read, even if a listener keeps the sample past its expiry.
export function recordPhysics(h:Body,time:number,names:readonly string[]){
  updatePose(h,time,true)
  const rows=new Array<number>(names.length*16)
  for(let i=0;i<names.length;i++){
    const node=i?h.bones[names[i]]:h.root??h.model
    const src=node.matrixWorld.elements
    for(let j=0;j<16;j++)rows[i*16+j]=src[j]
  }
  let cached:Pose
  remember(h,{time,
    get pose(){
      if(cached)return cached
      cached={}
      for(let i=1;i<names.length;i++)cached[names[i]]=new Matrix4().fromArray(rows,i*16)
      cached.Actor=new Matrix4().fromArray(rows)
      return cached
    },
    set pose(value:Pose){cached=value},
    breath:h.breath??0
  })
  return rows
}
export function readPose(h:Body,time:number){
  const [a,b=a]=h.history
  if(!a)return
  const u=b===a?0:Math.max(0,Math.min(1,(time-a.time)/(b.time-a.time)))
  const result:Pose={}
  for(const [name,m] of Object.entries(a.pose)){
    const p=new V(),q=new Quaternion(),s=new V(),v=new V(),r=new Quaternion(),w=new V()
    m.decompose(p,q,s);b.pose[name].decompose(v,r,w)
    result[name]=new Matrix4().compose(p.lerp(v,u),q.slerp(r,u).normalize(),s.lerp(w,u))
  }
  return Object.defineProperty(result,'breathingPhase',{value:a.breath+(b.breath-a.breath)*u}) as Pose & {breathingPhase:number}
}
export function readSocket(h:Body,name:string){
  const frame=sockets[name],last=h.history.at(-1)
  if(!frame||!last)return {missing:true}
  const [bone,x,y,z]=frame,first=h.history[0],point=(p:Pose)=>new V(x,y,z).applyMatrix4(p[bone])
  const position=point(last.pose),velocity=position.clone().sub(point(first.pose)).divideScalar(last.time-first.time||1)
  return {position,velocity,rotation:new Quaternion().setFromRotationMatrix(new Matrix4().extractRotation(last.pose[bone]))}
}

// Angles increase from forward to the actor's right. Blend only the two
// adjacent tracks, sampled at one common phase.
export function cardinal(angle:number){
  const f=((angle/(Math.PI/2))%4+4)%4,i=Math.floor(f),k=f-i
  return [0,1,2,3].map(j=>j===i?1-k:j===(i+1)%4?k:0)
}
export class Gait {
  cycles=0
  advance(distance:number,speed:number,phase?:number){
    if(!Number.isFinite(distance)||distance<0||!Number.isFinite(speed)||phase!==undefined&&!Number.isFinite(phase))
      throw Error('invalid displacement')
    const weights=movement(speed)
    this.cycles=phase??this.cycles+distance/weights.span
    const cycle=Math.floor(this.cycles+1e-12)
    return {...weights,phase:Math.max(0,this.cycles-cycle),cycle}
  }
}

type Key={time:number,offset:V,rotation:Quaternion}
type Track={joint:string,bind:Quaternion,length:number,keys:Key[]}
// Compile once at decode. Offsets are relative to the source rest position.
// Root translation belongs to the controller and never moves the mesh here.
export function compileBase(h:Body,tracks:Track[],channels:string[]){
  const seen=new Set<string>()
  const compiled=tracks.map(({joint,bind,length,keys})=>{
    const b=h.bones[joint]
    if(!b||seen.has(joint)||!keys.length)throw Error('invalid channel '+joint)
    seen.add(joint)
    const rest=new Matrix4().fromArray(h.description.rest[joint])
    const parent=parents[joint]
    if(parent)rest.premultiply(new Matrix4().fromArray(h.description.rest[parent]).invert())
    const origin=new V(),basis=new Quaternion()
    rest.decompose(origin,basis,new V())
    const samples=keys.map(({time,offset,rotation},i)=>{
      if(!Number.isFinite(time)||i&&time<=keys[i-1].time)throw Error('invalid time '+joint)
      const value=retarget(offset,rotation,bind,basis,length,parent?h.description.lengths[joint]:length)
      return {time,...value}
    })
    return {b,origin,samples,parent}
  })
  for(const name of channels)if(!seen.has(name))throw Error('missing track '+name)
  return (time:number,previous=time)=>{
    if(h.released||!Number.isFinite(time)||!Number.isFinite(previous))throw Error('invalid sample')
    const proposed=new V()
    if(h.controlled)return proposed
    for(const {b,origin,samples,parent} of compiled){
      const pair=(t:number)=>{
        let i=0
        while(i+1<samples.length&&samples[i+1].time<=t)i++
        const a=samples[i],c=samples[i+1]??a
        const u=a===c?0:Math.max(0,(t-a.time)/(c.time-a.time))
        return {p:a.position.clone().lerp(c.position,u),q:a.rotation.clone().slerp(c.rotation,u).normalize()}
      }
      const {p,q}=pair(time)
      b.quaternion.copy(q);b.position.copy(origin)
      if(parent)b.position.add(p)
      else proposed.copy(p).sub(pair(previous).p)
    }
    return proposed
  }
}
