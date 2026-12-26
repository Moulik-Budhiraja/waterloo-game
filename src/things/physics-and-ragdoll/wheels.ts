import {Quaternion,Vector3 as V} from 'three'
import {lengths,roofs,widths} from '../../road-contact.ts'
import type {Build} from '../../stalls.ts'
import {Body,dt,type Definition,type Handle,type Support} from './body.ts'
import {k} from './impulses.ts'
import {check,clamp,vec,type Vec} from './shapes.ts'
import type {Tread} from './ground.ts'

export const masses=[1480,1980,1150,1380]
// A family index, or the frame of a vehicle somebody built.
export type Frame=number|Pick<Build,'half'|'len'|'top'|'axle'|'track'|'radius'>
export const centre=(f:Frame)=>((typeof f==='number'?roofs[f]:f.top)+.16)/2
export const radius=.34
const axle=1.36,droop=.2
export function chassis(id:string,family:Frame,position:Vec,angle:number,mass=typeof family==='number'?masses[family]:0):Definition{
  const [width,length]=typeof family==='number'?[widths[family],lengths[family]]:[family.half,family.len]
  const half:Vec=[width,centre(family)-.16,length]
  return {owner:'cars',id,group:'car',material:'road',mass,position,
    orientation:new Quaternion().setFromAxisAngle(new V(0,1,0),angle).toArray(),
    parts:[{id:'chassis',shape:{kind:'box',half}}]}
}

export type Contact={point:V,normal:V,compression:number,support?:Body,world?:string,part:string}
export type Wheel=Contact&{load:number,slip:V,index:number,revision?:number
  // Force the built-in tyre was asked for, as a share of what it can pass on,
  // and whether that was to push the car along rather than to hold it.
  asked?:number,driving?:boolean}
export type Request={acceleration:number,yaw:number,grip:number}
// A handling owner can supply the complete FL, FR, RL, RR sample for
// one step. Null means airborne. A partial or stale set never mixes with
// the built-in suspension.
export type WheelInput={body:Handle,part:string,point:Vec,normal:Vec,compression:number,force:Vec}|null
export type Supplied=Wheel&{force:V}
export function wheelSet(samples:readonly WheelInput[],lookup:(h:Handle)=>Body|undefined){
  check(samples.length===4,'expected four wheel samples')
  const result:Supplied[]=[]
  for(let index=0;index<4;index++){
    const input=samples[index]
    if(input===null)continue
    const {body,part,compression}=input,normal=vec(input.normal),point=vec(input.point),force=vec(input.force)
    const load=force.dot(normal)
    check(part&&body.id&&input.point&&input.force&&Math.abs(normal.lengthSq()-1)<1e-5&&load>=0&&
      compression>=0&&compression<=.4,'invalid wheel sample')
    const support=lookup(body)
    check(body.owner==='world'||support&&support.handle===body&&support.lobes.some(l=>l.id===part),'stale wheel support')
    result.push({index,part,compression,point,normal,force,load,support,revision:support?.revision,
      world:support?undefined:body.id,slip:new V()})
  }
  return result
}

export type Sweep=(centre:V)=>Contact|undefined
export type Apply=(body:Body,force:V,point:V)=>void
export function spring(mass:number,compression:number,speed:number){
  const weight=mass*9.81/4,rate=weight/droop
  return clamp(rate*clamp(compression,0,2*droop)+1.4*Math.sqrt(rate*mass/4)*speed,0,4*weight)
}

// The built-in road query consumes the hub immediately. Contacts, slip
// and forces each keep their own vectors for the solver and tread owners.
export class TyreScratch{
  hub=new V()
  right=new V()
  forward=new V()
  along=new V()
  motion=new V()
}

// Order matches the four instance attributes, from front left to rear right.
// Sweep from full bump to full droop. Only supported wheels can drive or steer.
export function suspension(b:Body,family:Frame,sweep:Sweep,scratch?:TyreScratch){
  const wheels:Wheel[]=[]
  const f=typeof family==='number'?{track:widths[family]-.16,axle,radius}:family
  if((scratch?.hub??new V()).set(0,1,0).applyQuaternion(b.q).y<=0)return wheels
  for(let index=0;index<4;index++){
    const hub=(scratch?.hub??new V()).set((index%2?1:-1)*f.track,f.radius-centre(family),index<2?-f.axle:f.axle)
      .sub(b.center).applyQuaternion(b.q).add(b.p)
    const hit=sweep(hub)
    if(!hit||hit.compression<0||hit.normal.y<=0)continue
    const {point,normal,support}=hit
    const slip=b.pointVelocity(point)
    if(support)slip.sub(support.pointVelocity(point,scratch?.motion))
    const load=spring(b.mass,hit.compression,-slip.dot(normal))
    const compression=Math.min(2*droop,hit.compression)
    if(scratch&&hit.world&&!support){
      wheels.push({point,normal,part:hit.part,world:hit.world,compression,load,slip,index,revision:undefined})
    }else wheels.push({...hit,compression,load,slip,index,revision:support?.revision})
  }
  return wheels
}

// Keep suspension contacts out of the rigid-contact warm start. Reading
// support still returns the actual platform and its velocity at the wheel.
export function wheelSupport(w:Wheel):Support{
  const {support:b,part,normal,point}=w
  return {body:b?.handle??{owner:'world',id:w.world!,generation:0},part,normal:normal.toArray(),
    point:point.toArray(),velocity:b?b.pointVelocity(point).toArray():[0,0,0],
    transform:b?b.pose():{position:point.toArray(),orientation:[0,0,0,1]}}
}

// Force couples at the two axles track the requested yaw rate. Opposing
// lateral forces use the same friction budget as braking and acceleration.
export function tyreForces(b:Body,wheels:Wheel[],request:Request,apply:Apply,treads?:readonly Tread[],scratch=new TyreScratch()){
  const count=wheels.length
  if(!count)return
  const right=scratch.right.set(1,0,0).applyQuaternion(b.q)
  const forward=scratch.forward.set(0,0,-1).applyQuaternion(b.q)
  const yaw=clamp((request.yaw-b.w.y)/dt,-12,12)*b.mass*b.tensor.elements[4]/axle
  const lateral=b.v.dot(right),speed=b.v.dot(forward),along=scratch.along
  const drive=b.mass*request.acceleration
  // Anything beyond what would stop the car in this step pushes it along.
  const driving=request.acceleration*speed>0||Math.abs(request.acceleration)>Math.abs(speed)/dt+1e-6
  for(const w of wheels){
    const {support,point,normal,load}=w
    if(w.compression>=.4){
      const inward=-w.slip.dot(normal)
      if(inward>0){
        const j=normal.clone().multiplyScalar(inward/(k(b,point,normal)+(support?k(support,point,normal):0)))
        b.apply(j,point)
        if(support?.im)support.apply(j.negate(),point)
      }
    }
    const side=lateral-(support?.pointVelocity(point,scratch.motion).dot(right)??0)
    const corner=-b.mass*(side/dt+speed*request.yaw)
    const turn=w.index<2?-yaw:yaw
    const tyre=forward.clone().multiplyScalar(drive/count)
      .addScaledVector(right,(corner+turn)/count)
    // Static traction also balances gravity along a grade, within the
    // same friction circle. Otherwise a braked car creeps every step.
    tyre.y+=load*normal.y
    tyre.projectOnPlane(normal)
    const tread=treads?.[w.index],limit=load*request.grip*(tread?.grip??1)
    const asked=tyre.length()
    // The couple that turns the car asks for its yaw rate within one step, far
    // more than any driver does, so it does not count as asking.
    w.asked=limit?along.copy(right).projectOnPlane(normal).multiplyScalar(-turn/count).add(tyre).length()/limit:0
    w.driving=driving
    // A sliding tyre has already spent its friction on the slide.
    if(tread?.drag&&asked<limit){
      const rolling=speed-(support?.pointVelocity(point,scratch.motion).dot(forward)??0)
      tyre.addScaledVector(along.copy(forward).projectOnPlane(normal),-tread.drag*load*clamp(rolling/.5,-1,1))
    }
    tyre.clampLength(0,limit)
    const force=tyre.addScaledVector(normal,load)
    apply(b,force,point)
    if(support?.im)apply(support,force.clone().negate(),point)
  }
}
