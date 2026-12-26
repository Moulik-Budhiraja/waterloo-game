import {Quaternion as Q} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {inspect,sampleBody,type Body,type Side} from './rig.ts'
import {fitContact,resetHands,type Target} from './hands.ts'

export function stableSeed(role:string,id:string|number){
  let seed=2166136261
  for(const byte of new TextEncoder().encode(role+'/'+id))seed=Math.imul(seed^byte,16777619)
  return seed>>>0
}
export function variation(seed:number){
  const byte=(i:number)=>((seed>>>i)&255)/255
  return {gain:.88+.24*byte(0),rate:2.4+.5*byte(8),lean:-.035+.07*byte(16),phase:6.25*byte(24)}
}
export const smoothWeight=(t:number)=>{
  const u=Math.min(1,Math.max(0,t))
  return u*u*(3-2*u)
}
type Mask=Record<string,number>
const mask=(...names:string[]):Mask=>Object.fromEntries(names.map(n=>[n,1]))
const arm=(s:Side)=>mask('Arm'+s,'Fore'+s,'Hand'+s)
const legs=mask('ThighL','ShinL','FootL','ThighR','ShinR','FootR')
const upper={...mask('Spine','Chest','Head'),...arm('L'),...arm('R')}
export const masks={L:arm('L'),R:arm('R'),legs,upper,head:mask('Head'),full:{...mask('Root','Hips'),...legs,...upper}}
const priority=['physical','recovery','paired','held','gesture','gaze','personal'] as const
type Rotations=Record<string,Q>
export type Request={
  token:string,start:number,rate:number,loop?:boolean,kind:typeof priority[number],mask:Mask,
  clip:{duration:number,markers?:{name:string,time:number}[],sample?:(t:number)=>Rotations},
  // Clip phase may be staggered across actors, but the pose history must
  // use the same timestamp as the owner's final world sample.
  poseTime?:()=>number,envelope?:(t:number)=>number,targets?:Target[]
}
type Contact=ReturnType<typeof fitContact>
export type Layer=Request & {
  body:Body,cursor:number,weight:number,results:Contact[],ended:boolean,partner?:Layer,
  confirmed?:boolean,sampled?:number,displayed:Rotations
}
type Fade={start:number,pose:Rotations,weight:number}
type State={active:Set<Layer>,fades:Fade[]}
const states=new WeakMap<Body,State>()
function state(h:Body){
  let s=states.get(h)
  if(!s){
    s={active:new Set(),fades:[]}
    states.set(h,s)
    h.cleanup=()=>resetLayers(h)
  }
  return s
}
export function resetLayers(h:Body){
  const s=states.get(h)
  if(s)for(const l of s.active)stopLayer(l,'release')
  states.delete(h);resetHands(h)
}
function emit(l:Layer,type:string,time:number,cause='',cycle=0){
  const h=l.body,sequence=h.sequence=(h.sequence??0)+1
  for(const fn of h.listeners)fn({actor:h.id,generation:h.generation,time,type,sequence,cause,cycle,token:l.token,
    side:l.targets?.[0]?.side??'R',position:l.results[0]?.actual?.elements.slice(12,15)??[],part:l.targets?.[0]?.part??'',landing:false})
}
function compare(a:Request,b:Request){
  return priority.indexOf(a.kind)-priority.indexOf(b.kind)||a.start-b.start||(a.token<b.token?-1:a.token>b.token?1:0)
}
export function attachments(h:Body){
  return [...new Set([...states.get(h)?.active??[]].flatMap(l=>l.confirmed?l.targets?.map(t=>t.object)??[]:[]))]
}
export function revoke(h:Body,time:number){
  const s=states.get(h)
  if(s)for(const l of s.active)stopLayer(l,'physical',time)
  resetLayers(h)
}
function canPlay(h:Body,r:Request){
  if(h.controlled)return 'occupied'
  const {clip,rate,start,mask}=r
  if(h.released||!r.token||!priority.includes(r.kind)||!(rate>0&&clip.duration>0)||![start,rate,clip.duration].every(Number.isFinite))return 'invalid clip'
  let previous=0
  for(const m of clip.markers??[]){
    if(!(m.time>=previous&&m.time<=clip.duration))return 'invalid marker'
    previous=m.time
  }
  if(!Object.keys(mask).length||Object.entries(mask).some(([n,w])=>!Object.hasOwn(h.bones,n)||!(w>=0&&w<=1)))return 'invalid mask'
  if(!validTargets(mask,r.targets??[]))return 'invalid targets'
  for(const l of state(h).active){
    if(l.token===r.token)return 'duplicate'
    if(compare(l,r)<=0&&Object.keys(mask).some(n=>mask[n]&&l.mask[n]))return 'occupied'
  }
}
function validTargets(mask:Mask,targets:Target[]){
  return new Set(targets.map(t=>t.side)).size===targets.length&&targets.every(t=>
    Object.keys(arm(t.side)).every(n=>mask[n]>0)&&t.frame.elements.every(Number.isFinite))
}
export function playLayer(h:Body,r:Request){
  const refusal=canPlay(h,r)
  if(refusal)return {accepted:false as const,refusal}
  const s=state(h)
  for(const old of s.active)if(Object.keys(r.mask).some(n=>r.mask[n]&&old.mask[n])){
    if(old.partner||old.targets?.length||r.kind==='physical')stopLayer(old,r.kind,r.start)
  }
  if(r.kind==='physical')s.fades.length=0
  const layer:Layer={...r,mask:{...r.mask},body:h,weight:0,cursor:0,results:[],ended:false,displayed:{}}
  s.active.add(layer)
  emit(layer,'started',r.start)
  for(const m of r.clip.markers??[])if(!m.time)emit(layer,'marker',r.start,m.name)
  return {accepted:true as const,layer}
}
export function setTargets(l:Layer,frames:Target[]){
  if(l.ended||!validTargets(l.mask,frames))return false
  if(l.targets?.some(t=>!frames.some(f=>f.side===t.side))){
    stopLayer(l,'missing');return false
  }
  if(frames.some(t=>l.targets?.some(o=>t.side===o.side&&t.object===o.object&&o.revision!==t.revision))){
    stopLayer(l,'stale');return false
  }
  l.targets=frames.slice()
  return true
}
export function stopLayer(l:Layer,cause:string,time=l.sampled??l.start){
  if(l.ended)return false
  const group=l.partner?[l,l.partner]:[l]
  for(const a of group){
    const s=state(a.body)
    a.ended=true;s.active.delete(a)
    if(!['physical','release','finished'].includes(cause))s.fades.push({start:time,pose:a.displayed,weight:1})
  }
  for(const a of group){
    if(a.confirmed)emit(a,'lost',time,cause)
    emit(a,cause==='finished'?'finished':'cancelled',time,cause)
  }
  return true
}
export function pairBodies(first:Body,second:Body,agreement:[Request,Request]){
  const [a,b]=agreement
  if(first===second||a.start!==b.start||[a,b].some(r=>r.kind!=='paired'||!r.targets?.length)||
    canPlay(first,a)||canPlay(second,b))return
  const one=playLayer(first,a).layer!,two=playLayer(second,b).layer!
  one.partner=two;two.partner=one
  return [one,two] as const
}
function markers(l:Layer,age:number){
  const d=l.clip.duration
  if(age<=l.cursor)return
  const end=l.loop?Math.floor(age/d):0
  for(let cycle=Math.floor(l.cursor/d);cycle<=end;cycle++)for(const m of l.clip.markers??[]){
    const at=cycle*d+m.time
    if(!l.ended&&at>l.cursor&&at<=age+1e-12)emit(l,'marker',l.start+at/l.rate,m.name,cycle)
  }
  l.cursor=age+1e-12
}
export function returnWeight(h:Body){
  return states.get(h)?.fades.at(-1)?.weight??0
}
export function owns(h:Body|undefined,joint:string){
  if(h?.controlled)return true
  if(h)for(const l of states.get(h)?.active??[])if(l.mask[joint])return true
  return false
}
/** Whether a layer is holding this hand at a place in the world. */
export function contacted(h:Body|undefined,side:Side){
  if(h)for(const l of states.get(h)?.active??[])if(l.mask['Arm'+side]&&l.targets?.some(t=>t.side===side))return true
  return false
}
export function applyLayers(h:Body,time:number){
  const s=states.get(h)
  if(!s||h.controlled||!s.active.size&&!s.fades.length)return
  const taken=new Set<string>()
  for(const l of [...s.active].sort(compare)){
    if(l.ended||time<l.start)continue
    const age=(time-l.start)*l.rate,d=l.clip.duration,t=l.loop?age%d:Math.min(age,d)
    const rotations=l.clip.sample?.(t)??{}
    const envelope=l.envelope?.(t)??1
    if(!Number.isFinite(envelope)||Object.entries(rotations).some(([name,q])=>
      !Object.hasOwn(h.bones,name)||!q.lengthSq()||!Number.isFinite(q.lengthSq()))){
      stopLayer(l,'invalid sample',time);continue
    }
    l.weight=Math.max(0,Math.min(1,envelope))
    const joints=Object.keys(l.mask).filter(n=>l.mask[n]&&!taken.has(n))
    for(const n of joints){
      taken.add(n)
      if(rotations[n])h.bones[n].quaternion.slerp(rotations[n].clone().normalize(),l.mask[n]*l.weight)
    }
    l.displayed=Object.fromEntries(joints.map(n=>[n,h.bones[n].quaternion.clone()]))
  }
  s.fades=s.fades.filter(f=>{
    f.weight=1-smoothWeight((time-f.start)/.1)
    if(f.weight<1e-12)return false
    for(const [n,q] of Object.entries(f.pose))if(!taken.has(n))h.bones[n].quaternion.slerp(q,f.weight)
    return true
  })
}
export function fitLayers(h:Body,time:number){
  const s=states.get(h)
  if(!s||h.controlled)return
  for(const l of s.active){
    if(time<l.start)continue
    l.sampled=time
    l.results=(l.targets??[]).filter(r=>l.displayed['Hand'+r.side]).map(r=>fitContact(h,r,l.weight,l.mask))
    for(const n of Object.keys(l.displayed))l.displayed[n].copy(h.bones[n].quaternion)
    if(l.results.length){
      const invalid=l.results.find(r=>!['fit','approaching'].includes(r.status))
      if(invalid){stopLayer(l,invalid.status,time);continue}
      const group=l.partner?[l.partner,l]:[l]
      if(!l.confirmed&&group.every(a=>a.sampled===time&&a.weight===1&&a.results.length&&a.results.every(r=>r.status==='fit'))){
        for(const a of group){a.confirmed=true;sampleBody(a.body,a.poseTime?.()??time)}
        emit(l,'fitted',time)
      }
    }
    markers(l,(time-l.start)*l.rate)
    if(!l.loop&&time+1e-12>=l.start+l.clip.duration/l.rate)stopLayer(l,'finished',time)
  }
}
export function previewPose(body:Body,request:Request,time:number,seed:number){
  const model=clone(body.model)
  const h:Body={...body,...inspect(model),seed,model,history:[],listeners:new Set(),cleanup:undefined,release:()=>{}}
  const result=playLayer(h,request)
  if(!result.accepted)throw Error(result.refusal)
  applyLayers(h,time);fitLayers(h,time)
  return sampleBody(h,time)
}
