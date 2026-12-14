import {smooth} from './geo.ts'
import {STEEL,type Batch,type V} from './mesh.ts'
import type {Person} from './people.ts'
import {cueRelease,strokeTime} from './west-lawn-plan.ts'

export const cueGrip=.287
const length=1.579
// The fork slides along the slab as the right arm extends. Both grip and
// head lie on the rigid shaft, with the disc nested in the two tips.
export function cueStroke(t:number){
  const k=smooth(.008,.178,t)*(1-smooth(.831,strokeTime,t))
  const back=smooth(.013,.162,t),push=smooth(.417,.611,t),ease=smooth(.693,1.01,t)
  const height=1.207+.059*back-.212*push+.126*ease
  const z=-.158+.196*back-.578*push+.185*ease
  const head=.028+.365*ease
  const pitch=Math.acos((height-head)/length)
  return {x:cueGrip,y:height,z,k,pitch,disc:length*Math.sin(pitch)-z+.128}
}
export const cueReach=cueStroke(cueRelease).disc
export function shuffleCue(m:Batch){
  const dark=0x313432,silver=0xbdbdb7
  m.post(0,-length,0,length-.164,.014,silver,8,.012,STEEL)
  m.post(0,-.169,0,.245,.018,dark,8,.018,STEEL)
  m.post(0,.071,0,.033,.025,0x5779a2,8,.022,STEEL)
  for(const s of [-1,1]){
    const peg:V=[s*.071,-length-.035,-.033]
    m.tube([0,-length+.017,0],peg,.016,.013,dark,10,STEEL,false)
    m.tube(peg,[s*.0755,-length-.055,-.055],.016,.016,silver,10,STEEL,false)
  }
}

type Reach=(actor:Person,right:boolean,x:number,y:number,z:number,k:number)=>unknown
type Wrist=(actor:Person,right:boolean,pitch:number,yaw:number,k:number)=>unknown
export function shuffleStroke(actor:Person,t:number,reach:Reach,wrist:Wrist){
  const q=cueStroke(t),k=q.k,b=actor.bones
  const lunge=smooth(.276,.612,t)*(1-smooth(.687,1.106,t)),weight=(.211+lunge*.734)*k
  b.Hips.position.y-=.181*weight
  b.Spine.rotation.x-=.384*weight
  b.Chest.rotation.y+=(.197-.365*lunge)*k
  b.Head.rotation.x+=.112*weight
  b.ThighL.rotation.x+=.826*weight
  b.ShinL.rotation.x-=1.072*weight
  b.FootL.rotation.x+=.206*weight
  b.ThighR.rotation.x-=.137*weight
  b.ShinR.rotation.x-=.244*weight
  b.FootR.rotation.x+=.316*weight
  b.ArmL.rotation.z-=.462*weight
  b.ArmL.rotation.x+=.349*weight
  reach(actor,true,q.x,q.y,q.z,k)
  wrist(actor,true,q.pitch+.499,-.168,k)
  return q
}
