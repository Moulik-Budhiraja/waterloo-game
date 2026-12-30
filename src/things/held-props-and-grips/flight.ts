import {Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import {key,type Inventory,type Place,type Request} from '../inventory-and-ownership/index.ts'
import {bounds,frame,point,rigid,rotation,type Point,type Profile} from './profiles.ts'

export type Anchor=Extract<Place,{xyz:Point}>
export type Space={city:string,room:string,level:number}
export type Impact=Space&{time:number,minute:number,velocity?:V,worn?:{unit:string,pose:M},lifting?:{unit:string,pose:M,variant?:string}}
export type Flight={
  actor:string,unit:string,revision:number,profileRevision:number,variant:string,episode:string,
  generation:number,token:string,sequence:number,space:Space,anchor:string,
  start:number[],pose:number[],target?:number[],elapsed:number,velocity:Point,spin:Point,
  pending?:boolean,bag?:number
}
export type Terrain={
  retryBag?:(id:number,unit:string,source:Anchor)=>boolean
  height:(x:number,z:number,space:Space)=>number|undefined,
  blocked:(lo:V,hi:V,space:Space)=>boolean
}
export function validFlight(f:Flight){
  const array=(a:number[],n:number)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
  const matrix=(a:number[])=>array(a,16)&&rigid(new M().fromArray(a))
  return !!f&&!!f.space&&[f.actor,f.unit,f.variant,f.episode,f.token,f.anchor,f.space.city,f.space.room]
    .every(s=>typeof s==='string'&&s.length>0)&&
    [f.revision,f.generation,f.sequence,f.profileRevision].every(n=>Number.isSafeInteger(n)&&n>=0)&&
    Number.isSafeInteger(f.space.level)&&f.profileRevision>0&&array(f.velocity,3)&&array(f.spin,3)&&
    matrix(f.start)&&matrix(f.pose)&&(f.target===undefined||matrix(f.target))&&
    Number.isFinite(f.elapsed)&&f.elapsed>=0&&f.elapsed<=.34&&
    (f.pending===undefined||typeof f.pending==='boolean')&&(f.bag===undefined||Number.isSafeInteger(f.bag))
}
export function placement(f:Flight):Anchor{
  const m=new M().fromArray(f.pose),v=point(m)
  // Encounters stores the pavement point, Satchels adds its mesh clearance.
  if(f.bag!==undefined)v.y-=.009
  return {...f.space,anchor:f.anchor,xyz:v.toArray(),q:rotation(m).toArray()}
}
export function matches(f:Flight,inventory:Inventory){
  const u=inventory.get(f.unit)
  return u?.revision===f.revision&&(f.pending?
    'actor' in u.place&&u.place.actor===f.actor:
    'xyz' in u.place&&u.place.anchor===f.anchor)
}
export function commit(inventory:Inventory,rows:Flight[],minute:number,settle=false){
  if(!rows.length)return
  const first=rows[0],producer='held-props-and-grips'
  const request:Request={actor:settle?inventory.get(first.unit)!.owner:first.actor,producer,minute,
    serial:inventory.serial(producer),expected:Object.fromEntries(rows.map(f=>[f.unit,f.revision])),
    changes:rows.map(f=>({id:f.unit,kind:settle?'settle':'drop',holder:settle?null:f.actor,
      place:placement(f),cause:key(settle?'settled':'hit',f.actor,f.episode)}))}
  const plan=inventory.preview(request)
  if(plan.status!=='valid')return
  const result=inventory.commit({...request,expected:plan.expected})
  if(result.status!=='committed')return
  for(const f of rows){
    f.sequence=result.sequence
    f.revision=result.revisions[f.unit]
    delete f.pending
  }
  return result
}

// Stable face for thin loads. The remaining provider solids have a flat base.
function resting(profile:Profile,from:M){
  const q=rotation(from)
  if(!['phone','cup','shovel','pack','pages','umbrella'].includes(profile.mode))return q
  const forward=new V(0,0,1).applyQuaternion(q)
  const yaw=Math.atan2(forward.x,forward.z)
  const a=new Q().setFromAxisAngle(new V(0,1,0),yaw)
  if(profile.mode==='phone'&&forward.y>.99999)return q
  if(profile.mode==='phone'||profile.mode==='umbrella')a.multiply(new Q().setFromAxisAngle(new V(1,0,0),-Math.PI/2))
  return a
}
// The downward-only fallback never sweeps outside the active room. Use the
// highest verified point underneath the swept solid, including its corners.
export function descend(f:Flight,profile:Profile,terrain:Terrain,dt:number){
  const start=new M().fromArray(f.start),before=new M().fromArray(f.pose)
  const target=frame(point(start),resting(profile,start))
  const box=bounds(profile,target)
  let base=-Infinity
  for(const x of [box.min.x,point(start).x,box.max.x])for(const z of [box.min.z,point(start).z,box.max.z]){
    const y=terrain.height(x,z,f.space)
    if(y===undefined||!Number.isFinite(y))return false
    base=Math.max(base,y)
  }
  const drop=box.min.y-base-(f.bag===undefined?0:.009)
  if(drop<-.002)return false
  target.elements[13]-=Math.max(0,drop)
  const elapsed=Math.min(.34,f.elapsed+dt),u=elapsed/.34
  const turn=rotation(start).angleTo(rotation(target))
  const next=frame(point(start).lerp(point(target),u*u),rotation(start).slerp(rotation(target),u))
  // Bound the whole arc, even for a single large simulation step.
  const steps=Math.max(1,Math.ceil(point(before).distanceTo(point(next))/.025),Math.ceil(turn*(elapsed-f.elapsed)/.034))
  let previous=before
  for(let i=1;i<=steps;i++){
    const m=frame(point(before).lerp(point(next),i/steps),rotation(before).slerp(rotation(next),i/steps))
    const hull=bounds(profile,m).union(bounds(profile,previous))
    if(hull.min.y<base-.002||terrain.blocked(hull.min,hull.max,f.space)){
      f.start=f.pose=previous.toArray()
      f.elapsed=0
      delete f.target
      return false
    }
    previous=m
  }
  f.elapsed=elapsed;f.target=target.toArray();f.pose=next.toArray()
  return elapsed>=.34||turn<1e-6&&drop<=.00001
}
