import {clamp,smooth} from './geo.ts'
import type {Person} from './people.ts'

// Player-space distances measured from the centre of the stance. The
// pivot is the left bridge hand. Tip, butt and gripping wrist travel along
// precisely the same line on the draw and follow-through.
export const strike=.475
export const stance=1.655
export const whiteZ=-.611
export const tipY=.773+.028575
export const shoulder=.194
const slope=.113
export function tipStroke(t:number){
  const swing=(a:number)=>(-.156*smooth(.213,.395,a)+.296*smooth(.378,.575,a)-.111*smooth(.684,.889,a))
  return swing(t)-swing(strike)
}
type Reach=(actor:Person,right:boolean,x:number,y:number,z:number,k:number)=>unknown
export function poolStroke(actor:Person,t:number,reach:Reach,wrist:(actor:Person,right:boolean,pitch:number,yaw:number,k:number)=>void){
  const k=smooth(.019,.249,t)*(1-smooth(.803,1.137,t))
  const b=actor.bones
  b.Hips.position.y-=.086*k
  b.ThighL.rotation.x+=.424*k
  b.ThighR.rotation.x+=.219*k
  b.ShinL.rotation.x-=.568*k
  b.ShinR.rotation.x-=.514*k
  b.FootL.rotation.x+=.182*k
  b.FootR.rotation.x+=.338*k
  b.Spine.rotation.x-=.613*k
  b.Chest.rotation.x-=.362*k
  b.Chest.rotation.y+=.617*k
  b.Head.rotation.x+=.449*k
  b.Head.rotation.y-=.543*k
  const grip=1.007,bridge=.482+tipStroke(t)
  reach(actor,true,shoulder,tipY+.052+grip*slope,grip-(stance+whiteZ-.028575)-tipStroke(t),k)
  wrist(actor,true,.273,-.367,k)
  reach(actor,false,shoulder-.087,tipY+.026+bridge*slope,bridge-(stance+whiteZ-.028575)-tipStroke(t),k)
  wrist(actor,false,1.396,-.813,k)
}

export function cueAngle(playerYaw:number,camYaw:number,exercise=false){
  const delta=Math.atan2(Math.sin(camYaw-playerYaw),Math.cos(camYaw-playerYaw))
  const offset=Math.sign(delta)*Math.max(0,Math.abs(delta)-.135)
  return clamp(offset*.049,exercise?-.081:-.043,exercise?.081:.043)
}
