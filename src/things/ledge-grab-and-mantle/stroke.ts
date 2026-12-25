import {lerp,smooth,wrap} from '../../geo.ts'
import {reach,wrist} from '../../gestures.ts'
import type {Person} from '../../people.ts'
import type {Walker} from '../../physics.ts'
import type {Contact} from '../traversal-markup/service.ts'

export type Stroke={ledge?:Walker["support"],face:Contact,gap:number,yaw:number,from:number,
  request?:import('../player-controller/step.ts').AirMove,
  validate?:(p:Walker,elapsed:number)=>string|undefined}

export function releaseStroke(p:Walker,elapsed:number){
  const q=p.mantle?.stroke?.request
  if(!q)return
  p.mantle=undefined
  p.lastJump=p.lastGround=p.catchUntil=-1
  p.grounded=false
  if(elapsed<.1-1e-9){
    p.launchY=q.airOrigin
    ;[p.vx,p.vy,p.vz]=q.velocity
    p.vy-=15.8*elapsed
  }else{
    p.launchY=p.y
    p.vx=p.vy=p.vz=0
  }
}

// Called on a disposable Walker, including the interval that accepted the grip.
export function advanceStroke(p:Walker,end:number){
  const m=p.mantle!,{gap,from,yaw,face}=m.stroke!,t=end-m.start
  const [nx,,nz]=face.outward,approach=smooth(0,.1,t),cross=smooth(.31,.47,t)
  const outside=lerp(gap,Math.min(.36,gap),approach)
  p.heading=from+wrap(yaw-from)*approach
  p.x=lerp(m.x+nx*(outside-gap),m.tx,cross)
  p.z=lerp(m.z+nz*(outside-gap),m.tz,cross)
  const plant=Math.max(m.y,m.ty-1.75),pull=Math.max(m.y,m.ty-.9)
  p.y=t<.1?lerp(m.y,plant,approach):t<.2?lerp(plant,pull,smooth(.1,.2,t)):
    t<.47?lerp(pull,m.ty+.085,smooth(.2,.31,t)):lerp(m.ty+.085,m.ty,smooth(.47,.52,t))
  p.running=0
  if(t<.52)return false
  p.support=m.stroke?.ledge;p.mantle=undefined;p.grounded=true;p.launchY=m.ty;p.lastGround=m.start+.52
  return true
}

export function poseStroke(actor:Person,p:Walker,s:Stroke){
  const t=p.elapsed-p.mantle!.start,b=actor.bones
  const load=smooth(0,.1,t)*(1-smooth(.2,.26,t)),k=smooth(0,.1,t)*(1-smooth(.31,.52,t))
  const rise=(s.face.hands?.[0][1]??s.face.point[1])-p.y,high=smooth(1.1,1.75,rise)
  // At a low lip crouch into the catch. Keep this term tied to
  // the original rise so that clearing a high wall never adds a squat.
  const low=(1-smooth(.15,.9,p.mantle!.ty-p.mantle!.y))*smooth(0,.1,t)*(1-smooth(.2,.31,t))
  const tuck=smooth(.21,.32,t)*(1-smooth(.34,.52,t))
  b.Hips.position.set(0,.945-.44*low-(.21-.225*high)*k+.075*smooth(.31,.4,t),.12*k)
  b.Hips.rotation.set(-.16*k-.26*low,0,0)
  b.Spine.rotation.set(-(.22-.19*high)*k-.22*tuck-.36*low,0,0)
  b.Chest.rotation.set(0,0,0);b.Head.rotation.set(.28*k,0,0)
  b.ThighR.rotation.set(.74*k+.6*low+1.07*tuck,0,0);b.ShinR.rotation.set(-1.38*k-1.03*low-.32*tuck,0,0)
  b.ThighL.rotation.set(.32*k+.82*low,0,0);b.ShinL.rotation.set(-.85*k-1.55*low,0,0)
  b.FootL.rotation.set(0,0,0);b.FootR.rotation.set(0,0,0)
  // The lowest palm vertex in student.glb is 2 mm lateral, 40 mm
  // below and 84 mm forward of the wrist with the hand turned down.
  const gap=(p.x-s.face.point[0])*s.face.outward[0]+(p.z-s.face.point[2])*s.face.outward[2]-(s.ledge?.coping?.0545:0)
  const arc=1-load,weight=smooth(0,.035,t)*(1-smooth(.235,.26,t))
  for(const sign of [-1,1]){
    reach(actor,sign>0,sign*.198,rise+.04+.2*arc,.064-gap+.34*arc+.2*high*(1-smooth(.075,.1,t)),weight,.28,.54)
    wrist(actor,sign>0,Math.PI/2,0,weight)
  }
}
