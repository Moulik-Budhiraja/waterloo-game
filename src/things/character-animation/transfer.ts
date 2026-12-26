import {Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import {attachments,revoke,smoothWeight} from './layers.ts'
import {sampleBody,type Body,type Pose} from './rig.ts'

export type Token={id:string}
export type Frame={actor:string,generation:number,time:number,world:Record<string,readonly number[]>}
export type Candidate={
  time:number,side:'up'|'down',support:string,floor:boolean,clearance:boolean,
  // A marked physics track already fits and eases its planted contacts.
  // Applying a second envelope would slide them and miss the lift marker.
  track:Frame,duration?:number,marked?:boolean,sample?:(elapsed:number,side:'up'|'down')=>Frame,
  retry?:()=>void,commit:(root:M)=>void
}
type Local={p:V,q:Q,s:V}
type Locals=Record<string,Local>
type Transfer={body:Body,token:Token,frame:Frame,locals:Locals,stage?:Stage,committed?:Record<string,number[]>,
  recovery?:{candidate:Candidate,start:Locals,end:Locals,duration:number}}
const pending=new WeakMap<Body,Transfer>(),active=new WeakMap<Body,Transfer>()
const requests=new WeakMap<Token,Transfer>(),used=new WeakSet<Token>()
function forget(a?:Transfer){
  if(a)requests.delete(a.token)
}
const position=(m:M)=>new V().setFromMatrixPosition(m)
const rotation=(m:M)=>new Q().setFromRotationMatrix(new M().extractRotation(m)).normalize()
function valid(m:M){
  const a=m.elements
  if(a[3]!==0||a[7]!==0||a[11]!==0)return false
  for(let i=0;i<16;i++)if(!Number.isFinite(a[i]))return false
  return Math.abs(a[15]-1)<1e-8&&m.determinant()>0
}
const entries=<T>(names:string[],fn:(name:string)=>T):Record<string,T>=>Object.fromEntries(names.map(n=>[n,fn(n)]))
function freezeFrame(h:Body,time:number,pose:Pose):Frame{
  return Object.freeze({actor:h.id,generation:h.generation,time,
    world:Object.freeze(entries(Object.keys(pose),n=>Object.freeze(pose[n].toArray())))})
}
type Stage={names:string[],world:Pose,m:M,check:M,armature:M,locals:Locals}
function staging(h:Body):Stage{
  return {names:['Actor',...Object.keys(h.bones)],world:{},m:new M(),check:new M(),armature:new M(),locals:{}}
}
function localize(h:Body,f:Frame,stage?:Stage){
  if(!f||f.actor!==h.id||f.generation!==h.generation||!Number.isFinite(f.time)||!f.world)return
  const {names,world,m,check,armature,locals}=stage??staging(h)
  for(let i=0;i<names.length;i++){
    const n=names[i],row=f.world[n],entry=world[n]??=new M()
    if(row?.length!==16)return
    // V8 boxes the numbers if the solver loop also reads the frozen
    // takeover arrays. Keep those copies separate and validate both.
    if(stage){
      for(let j=0;j<16;j++)entry.elements[j]=row[j]
    }else entry.fromArray(row)
    if(!valid(entry))return
  }
  const root=h.root??h.model,adapter=h.bones.Root.parent!
  // On a new physics sample the whole subtree will be updated after the
  // write. Only its ancestor chain contributes to the export transform.
  const partial=stage&&(root===h.model||root===h.model.parent)
  if(partial)adapter.updateWorldMatrix(true,false)
  else root.updateWorldMatrix(true,true)
  // Keep the armature's fixed export transform, including any model adapter.
  armature.copy(root.matrixWorld).invert().multiply(adapter.matrixWorld)
  for(let i=0;i<names.length;i++){
    const n=names[i]
    if(n==='Actor')root.parent?m.copy(root.parent.matrixWorld):m.identity()
    else if(n==='Root')m.copy(world.Actor).multiply(armature)
    else m.copy(world[h.description.parents[n]])
    m.invert().multiply(world[n])
    const {p,q,s}=locals[n]??={p:new V(),q:new Q(),s:new V()}
    m.decompose(p,q,s);q.normalize()
    if(!representable(m,check,p,q,s)){
      if(partial)root.updateWorldMatrix(true,true)
      return
    }
  }
  return locals
}
function representable(m:M,check:M,p:V,q:Q,s:V){
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.z)||
    !Number.isFinite(q.x)||!Number.isFinite(q.y)||!Number.isFinite(q.z)||!Number.isFinite(q.w)||
    !Number.isFinite(s.x)||!Number.isFinite(s.y)||!Number.isFinite(s.z)||Math.min(s.x,s.y,s.z)<=0)return false
  check.compose(p,q,s)
  for(let i=0;i<16;i++)if(Math.abs(check.elements[i]-m.elements[i])>1e-5)return false
  return true
}
function apply(h:Body,locals:Locals){
  for(const n in locals){
    const {p,q,s}=locals[n]
    const node=n==='Actor'?h.root??h.model:h.bones[n]
    node.position.copy(p);node.quaternion.copy(q);node.scale.copy(s)
    // Walker updates only Euler Y. Three can represent an upright turn
    // beyond 90 degrees with X and Z both at pi instead.
    if(n==='Actor'&&Math.abs(q.x)+Math.abs(q.z)<1e-12)
      node.rotation.set(0,Math.atan2(2*q.w*q.y,1-2*q.y*q.y),0)
  }
}
function write(h:Body,locals:Locals){
  apply(h,locals)
  const root=h.root??h.model
  root.updateWorldMatrix(true,true)
}
function publish(a:Transfer,type:string,time:number,cause=''){
  const h=a.body
  h.sequence=(h.sequence??0)+1
  for(const fn of h.listeners)fn({actor:h.id,generation:h.generation,token:a.token.id,type,time,sequence:h.sequence,
    cycle:0,cause,part:'',position:a.frame.world.Actor.slice(12,15),side:'R',landing:false})
}
function invalid(a:Transfer){
  publish(a,'failed',a.frame.time,'resync')
  return false
}
function clear(h:Body){
  forget(pending.get(h));forget(active.get(h))
  pending.delete(h);active.delete(h)
  h.controlled=false;h.restore=h.dropPhysics=undefined
}
export function requestPhysics(h:Body,token:Token,time:number,controller=new V(),support=new V(),discontinuous=false){
  const last=h.history.at(-1),old=active.get(h)
  if(!token?.id||used.has(token)||h.released||pending.has(h)||old&&!old.recovery||
    !last||last.time!==time||![time,...controller,...support].every(Number.isFinite))return
  const frame=freezeFrame(h,time,last.pose),locals=localize(h,frame)
  if(!locals)return
  const prev=h.history[0],dt=time-prev.time
  const velocity=entries(Object.keys(last.pose),n=>{
    const m=last.pose[n],before=prev.pose[n]
    if(discontinuous||!before||dt<=0)return Object.freeze({linear:Object.freeze(controller.toArray()),angular:Object.freeze([0,0,0])})
    // The controller and measured positions are already in world space.
    const linear=position(m).sub(position(before)).divideScalar(dt)
    const delta=rotation(m).multiply(rotation(before).invert()).normalize()
    const axis=new V(delta.x,delta.y,delta.z)
    if(delta.w<0)axis.negate()
    const length=axis.length()
    if(length)axis.multiplyScalar(2*Math.atan2(length,Math.abs(delta.w))/(dt*length))
    return Object.freeze({linear:Object.freeze(linear.toArray()),angular:Object.freeze(axis.toArray())})
  })
  if(Object.values(velocity).some(v=>![...v.linear,...v.angular].every(Number.isFinite)))return
  const a={body:h,token,frame,locals}
  used.add(token);h.controlled=true;h.restore=()=>write(h,a.locals)
  pending.set(h,a);requests.set(token,a);h.dropPhysics=()=>clear(h)
  return Object.freeze({...frame,velocity:Object.freeze(velocity),bind:h.description.rest,
    attachments:Object.freeze(attachments(h)),support:Object.freeze(support.toArray())})
}
export function acceptPhysics(token:Token,frame:Frame|null){
  const a=requests.get(token)
  if(!a||pending.get(a.body)!==a)return false
  const h=a.body
  pending.delete(h);forget(a)
  const previous=active.get(h)
  if(previous)h.restore=()=>write(h,previous.locals)
  else clear(h)
  if(!frame||frame.time!==a.frame.time)return false
  const locals=localize(h,frame)
  if(!locals)return invalid(a)
  for(const [n,data] of Object.entries(a.frame.world)){
    const x=new M().fromArray(data),y=new M().fromArray(frame.world[n])
    if(position(x).distanceTo(position(y))>.001||rotation(x).angleTo(rotation(y))>.005)return invalid(a)
  }
  forget(previous);requests.set(token,a);active.set(h,a);h.controlled=true;h.dropPhysics=()=>clear(h)
  h.restore=()=>write(h,a.locals)
  h.unlock?.();write(h,a.locals);revoke(h,frame.time)
  publish(a,'takeover',frame.time)
  return true
}
function commit(a:Transfer,locals:Locals,time:number,stage?:Stage){
  // Preserve the start of a recovery even when the next sample is invalid.
  if(stage)stage.locals=a.locals===a.recovery?.start?{}:a.locals
  a.locals=locals
  apply(a.body,locals)
  const pose=sampleBody(a.body,time,true)
  // Keep the duplicate-frame check independent of mutable history and of
  // the immutable takeover frame held by the caller.
  const world=a.committed??={}
  for(const n in pose){
    const dst=world[n]??=[],src=pose[n].elements
    for(let i=0;i<16;i++)dst[i]=src[i]
  }
  a.frame={actor:a.body.id,generation:a.body.generation,time,world}
}
export function supplyPhysics(token:Token,frame:Frame){
  const a=requests.get(token)
  if(!a||active.get(a.body)!==a||a.recovery||frame?.time<a.frame.time)return false
  const same=frame?.time===a.frame.time
  // Validate into the spare pose. A bad joint must leave restore() intact.
  const stage=a.stage??=staging(a.body)
  const locals=localize(a.body,frame,same?undefined:stage)
  if(!locals)return invalid(a)
  if(same)return Object.keys(a.frame.world).every(n=>a.frame.world[n].every((v,i)=>v===frame.world[n][i]))
  commit(a,locals,frame.time,stage)
  return true
}
export function returnBody(token:Token,c:Candidate){
  const a=requests.get(token)
  if(!a||active.get(a.body)!==a||a.recovery||!c||!Number.isFinite(c.time)||c.time<a.frame.time||
    !['up','down'].includes(c.side)||!c.support||typeof c.commit!=='function')return false
  if(c.floor!==true||c.clearance!==true){c.retry?.();return false}
  const end=localize(a.body,c.track),duration=c.duration??.3
  if(!end||!(duration>0)||!Number.isFinite(duration)||c.track.time!==c.time)return invalid(a)
  a.recovery={candidate:{...c},start:a.locals,end,duration}
  return true
}
export function recover(token:Token,time:number){
  const a=requests.get(token),r=a?.recovery
  if(!a||!r||pending.has(a.body)||active.get(a.body)!==a||!Number.isFinite(time)||time<a.frame.time||time<r.candidate.time)return
  const {candidate:c,start,duration}=r,elapsed=Math.min(duration,time-c.time)
  const w=smoothWeight(elapsed/duration)
  const track=c.sample?.(elapsed,c.side)
  const stage=c.marked&&c.sample?(a.stage??=staging(a.body)):undefined
  const end=c.sample?track?.time===time&&localize(a.body,track,stage):r.end
  if(!end){invalid(a);return}
  // Ease the world root (heading and translation) and pelvis offsets
  // together. Interpolating descendants in world space shortens limbs.
  const locals=stage?end:entries(Object.keys(start),n=>{
    const x=start[n],y=end[n]
    return {p:x.p.clone().lerp(y.p,w),q:x.q.clone().slerp(y.q,w),s:x.s.clone().lerp(y.s,w)}
  })
  commit(a,locals,time,stage)
  if(w===1){
    const h=a.body
    clear(h);h.history.splice(0,h.history.length-1)
    c.commit(new M().fromArray(a.frame.world.Actor))
    publish(a,'returned',time)
  }
  return w
}
export function shutdownPhysics(token:Token,respawn:()=>void){
  const a=requests.get(token)
  if(!a)return false
  if(pending.get(a.body)===a){acceptPhysics(token,null);return true}
  if(active.get(a.body)!==a)return false
  const r=a.recovery
  if(r&&recover(token,r.candidate.time+r.duration)===1)return true
  clear(a.body);a.body.history.length=0;respawn()
  return true
}
