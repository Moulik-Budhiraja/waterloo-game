import {validate} from '../feature-modules/storage.ts'
import {rotation,vec} from '../physics-and-ragdoll/shapes.ts'
import type {PhysicsService,Vec,Rotation,Handle} from '../physics-and-ragdoll/service.ts'

export type Trace={chip?:boolean,kind:'dust'|'glass',offset?:Vec,radius?:number}
export type Water={source:string,mm:number,flow:'rain'|'runoff',connected:boolean,blocked?:boolean}
export type Patch={key:string,id:string,revision:number,kind:Trace['kind'],position:Vec,radius:number,level:number,
 support?:{owner:string,id:string,part:string,local:Vec,normal:Vec},progress:number,high:[string,number][]}
export type Stock={pending?:number,episodes?:string[],id:string,revision:number,piece:string,material:string,position:Vec,orientation:Rotation,
 velocity:Vec,spin:Vec,level:number,sleeping:boolean}
export type SavedPart={key:string,source:string,generation:number,revision:number,receipt:string,stock:Stock[],patches:Patch[]}
export type Claim={id:string,token:string,position:Vec,claimant:string,revision:number}
export type Result={status:string,accepted:string[],skipped:string[],revision:number,mass?:number,material?:string}
export type Saved={cursors?:[string,number][],parts:SavedPart[],claims:Claim[],sequence:number,receipts:[string,string,Result][]}
const count=(i:number)=>Number.isSafeInteger(i)&&i>=0
const valid=(s:string)=>typeof s==='string'&&!!s
const vector=(p:Vec)=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)
export function accepts(value:unknown):value is Saved{
 try{
  validate(value)
  const v=value as Saved,keys=new Set<string>(),ids=new Set<string>(),pieces=new Set<string>()
  if(!count(v.sequence)||![v.parts,v.claims,v.receipts].every(Array.isArray))return false
  if(v.cursors&&(!Array.isArray(v.cursors)||new Set(v.cursors.map(c=>c[0])).size!==v.cursors.length||
   !v.cursors.every(([source,n])=>valid(source)&&count(n)&&n>0&&n<=v.sequence&&v.receipts.some(r=>r[0]===source+'/'+n))))return false
  for(const p of v.parts){
   if(!Array.isArray(p.stock)||!Array.isArray(p.patches)||!valid(p.key)||keys.has(p.key)||!valid(p.source)||!count(p.revision)||!count(p.generation)||typeof p.receipt!=='string')return false
   keys.add(p.key)
   for(const x of [...p.stock,...p.patches]){
    const [key,generation,revision]=JSON.parse(x.id)
    if(key!==p.key||!count(generation)||generation>p.generation||revision!==x.revision||!count(revision)||revision>p.revision||
     ids.has(x.id)||!vector(x.position)||!Number.isInteger(x.level))return false
    ids.add(x.id)
   }
   for(const x of p.stock){
    if(x.pending!==undefined&&(!count(x.pending)||x.sleeping)||x.episodes!==undefined&&(!Array.isArray(x.episodes)||!x.episodes.every(valid)||new Set(x.episodes).size!==x.episodes.length)||JSON.stringify([...JSON.parse(x.id).slice(0,3),x.piece])!==x.id||!valid(x.piece)||!valid(x.material)||!vector(x.velocity)||!vector(x.spin)||typeof x.sleeping!=='boolean'||
     !Array.isArray(x.orientation)||x.orientation.length!==4||!x.orientation.every(Number.isFinite)||Math.abs(Math.hypot(...x.orientation)-1)>1e-6)return false
    pieces.add(x.id)
   }
   for(const x of p.patches){
    const s=x.support
    if(JSON.parse(x.id)[3]!=='trace'||!count(JSON.parse(x.id)[4])||!Number.isFinite(x.radius)||!Number.isFinite(x.progress)||x.key!==p.key||!['dust','glass'].includes(x.kind)||!(x.radius>0)||!(x.progress>=0&&x.progress<(x.kind==='dust'?2:20))||
     !x.high.every(([id,n])=>valid(id)&&Number.isFinite(n)&&n>=0)||new Set(x.high.map(a=>a[0])).size!==x.high.length||
     s&&(!valid(s.owner)||!valid(s.id)||!valid(s.part)||!vector(s.local)||!vector(s.normal)))return false
   }
  }
  return v.claims.every(c=>pieces.delete(c.id)&&valid(c.token)&&valid(c.claimant)&&vector(c.position)&&count(c.revision))&&
   new Set(v.receipts.map(r=>r[0])).size===v.receipts.length&&v.receipts.every(([id,s,r])=>valid(id)&&valid(s)&&
    count(r.revision)&&r.revision<=v.sequence&&r.accepted.every(valid)&&r.skipped.every(valid))
 }catch{return false}
}

export function project(physics:PhysicsService,p:Patch,ignore?:Handle):Handle|undefined{
 const [x,y,z]=p.position
 const hit=physics.ray([x,y+.0001,z],[x,y-1000,z],ignore?{ignore:[ignore]}:undefined).find(h=>h.normal[1]>0)
 if(!hit)return
 const state=physics.read(hit.body),inverse=rotation(state?.orientation).invert()
 p.position=hit.point;p.level=hit.level
 p.support={owner:hit.body.owner,id:hit.body.id,part:hit.part,
  local:vec(hit.point).sub(vec(state?.position??[0,0,0])).applyQuaternion(inverse).toArray(),
  normal:vec(hit.normal).applyQuaternion(inverse).toArray()}
 return hit.body
}
export function wet(p:Patch,w:Water,placing=false){
 if(!p.support||!valid(w.source)||!Number.isFinite(w.mm)||w.mm<0||!['rain','runoff'].includes(w.flow))return false
 let cursor=p.high.find(a=>a[0]===w.source)
 if(!cursor){cursor=[w.source,w.mm];p.high.push(cursor)}
 const delta=Math.max(0,w.mm-cursor[1])
 cursor[1]=Math.max(cursor[1],w.mm)
 if(!placing&&!w.blocked&&(p.kind==='dust'||w.flow==='runoff'&&w.connected===true))
  p.progress=Math.min(p.kind==='dust'?2:20,p.progress+delta)
 return p.progress===(p.kind==='dust'?2:20)
}
export function envelope(t:number){return Math.max(0,Math.min(t/.15,(.25-t)/.10))}
