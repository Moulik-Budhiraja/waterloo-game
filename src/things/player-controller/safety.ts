import {Walker,type Physics} from '../../physics.ts'
import type {PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import {cast,span,type Posture} from './cast.ts'
import {atFlight} from './sweep.ts'
import {filter,floorAt,roof,steep,stepLimit,walkable,type Floor} from './support.ts'
import {finite} from './requests.ts'

export const region=(x:number,z:number)=>Math.floor(x/256)+'_'+Math.floor(z/256)
export function ready(s:PhysicsService,x:number,z:number,request=false){
  const r=s.regions
  if(!r)return true
  const a=x-.29,b=z-.29,c=x+.29,d=z+.29
  if(!r.ready(a,b,request))return false
  return Math.floor(a/256)===Math.floor(c/256)&&Math.floor(b/256)===Math.floor(d/256)||
    r.ready(c,b,request)&&r.ready(a,d,request)&&r.ready(c,d,request)
}

// Ground faces are already checked by the swept lower hemisphere, including
// the rounded edge witness. Keep the same ramp exemption as the path sweep.
export function obstruction(phys:Physics,s:PhysicsService,at:Vec,shape:Posture,floor?:Floor){
  return cast(s,at,at,filter(false),shape).find(h=>!floor?.flight&&!floor?.approach||!atFlight(phys,h,at[1]))
}
export function inspect(phys:Physics,s:PhysicsService,at:Vec,shape:Posture,grounded:boolean,level?:number){
  const [x,y,z]=at
  const refuse=(reason:string)=>({clear:false,contact:null,support:null,fraction:0,reason})
  if(!finite(at))return refuse('nonfinite')
  if(!ready(s,x,z))return refuse('unloaded')
  const p=Object.assign(new Walker(),{x,y,z})
  const floor=floorAt(phys,s,p)
  const contact=obstruction(phys,s,at,shape,floor)??null
  const reason=contact?'blocked':y+span(shape)>roof(phys,x,y,z)+1e-9?'ceiling':
    !Number.isFinite(floor.y)||y<floor.y-.001?'buried':
    grounded&&(steep(floor)||floor.invalid||Math.abs(floor.y-y)>.001)?'unsupported':
    level!==undefined&&(floor.hit?.level??phys.upper??0)!==level?'level':null
  return {clear:!reason,contact,support:floor,fraction:reason?0:1,reason}
}

// Physics owns the shoe, limb and folded-volume checks. This veto covers
// the grade and every load-bearing interval including the last short one.
export function rise(s:PhysicsService,phys:Physics,from:Vec,to:Vec,normal:Vec,low:boolean){
  if(!finite(from)||!finite(to)||!walkable(normal[1])||!ready(s,to[0],to[2]))return false
  const n=Math.max(1,Math.ceil(Math.hypot(to[0]-from[0],to[2]-from[2])/.125))
  let y=from[1]
  for(let i=1;i<n;i++){
    const x=from[0]+(to[0]-from[0])*i/n,z=from[2]+(to[2]-from[2])*i/n
    const hit=s.ray([x,y+.201,z],[x,y-.201,z],{actors:false,sensors:false})[0]
    if(!hit||!walkable(hit.normal[1])||Math.abs(hit.point[1]-y)>stepLimit)return false
    y=hit.point[1]
  }
  return Math.abs(to[1]-y)<=stepLimit&&roof(phys,to[0],to[1],to[2])>=to[1]+(low?.58:1.74)-1e-9
}

// A shallow initial overlap may be corrected only along the physics
// witness normal. Sweep all other faces and check the complete result.
export function separate(phys:Physics,s:PhysicsService,at:Vec,shape:Posture,grounded:boolean){
  const hit=obstruction(phys,s,at,shape)
  if(!hit)return
  let next:Vec|undefined
  const pose={position:[at[0],at[1]+span(shape)/2,at[2]] as Vec}
  s.overlap(shape,pose,{actors:false,sensors:false,group:'solid',
    test:(b,part)=>part===hit.part&&b.owner===hit.body.owner&&b.id===hit.body.id&&b.generation===hit.body.generation,
    refine:(_,sample)=>{
      const {gap,normal}=sample(0)
      if(gap<0&&gap>=-.02-1e-9)next=[at[0]-gap*normal[0],at[1]-gap*normal[1],at[2]-gap*normal[2]]
      return undefined
    }})
  if(!next||cast(s,at,next,{...filter(false),ignore:[hit.body]},shape).length)return
  if(inspect(phys,s,next,shape,grounded).clear)return next
}
