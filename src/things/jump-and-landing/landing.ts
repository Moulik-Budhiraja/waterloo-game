import {Quaternion,Vector3} from 'three'
import {type Physics,Walker} from '../../physics.ts'
import {smooth,wrap} from '../../geo.ts'
import type {Vec,Pose,Shape,Filter} from '../physics-and-ragdoll/service.ts'
import type {Touchdown} from '../player-controller/controller.ts'
import {filter,floorAt,alongPlane,pitch,roof} from '../player-controller/support.ts'
import {capsule,cast,solid,span} from '../player-controller/cast.ts'
import {ready} from '../player-controller/safety.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Contact} from '../damage-model/body.ts'

export type Outcome='soft'|'crouch'|'roll'|'hard'|'injury'|'down'
export type Leg='leftLeg'|'rightLeg'
// A level two-foot reception loads both at once. On a bank, compare
// the support heights under the two stance centres along body right.
export function loadedLeg(q:Pick<Touchdown,'normal'|'heading'>):Leg{
  const [x,,z]=q.normal
  return x*Math.cos(q.heading)-z*Math.sin(q.heading)<0?'rightLeg':'leftLeg'
}
export const duration={soft:.2,crouch:.4,hard:.8,roll:1,injury:.43}
export const weight={soft:.25,crouch:.5,hard:.85,roll:.5,injury:1,down:1}
export const producer='jump-and-landing'
export const rollSpeed=1.8
export type Response={
  outcome:Exclude<Outcome,'down'>,leg?:Leg,start:number,heading:number,direction:number,turn:number,
  interrupted?:number,exhaled?:boolean,shoulder?:boolean
}

export function grade(drop:number,closing:number,age:number,descending:boolean,clear:()=>boolean):Outcome|undefined{
  if(!Number.isFinite(drop)||!Number.isFinite(closing))return
  if(drop>=9)return closing<7?'crouch':drop<12?'injury':'down'
  if(drop<.75)return 'soft'
  if(descending&&age>=0&&age<.15-1e-12&&closing>=4&&clear())return 'roll'
  return drop>=3&&closing>=7?'hard':'crouch'
}

export function direction(velocity:Vec,support:Vec,heading:number){
  const x=velocity[0]-support[0],z=velocity[2]-support[2]
  return Math.hypot(x,z)<.5?heading:Math.atan2(-x,-z)
}
export function turn(from:number,to:number){
  const delta=wrap(to-from)
  return Math.abs(delta)===Math.PI?Math.PI:delta
}
export function align(r:Response,t:number){
  return r.heading+smooth(0,.2,t)*r.turn
}
export const stable=(ny:number,jump:number)=>ny>=Math.cos(Math.PI/18)-1e-12&&Math.abs(jump)<=.02+1e-9

// A second, wider sweep surrounds both elbows, boots and the pack through
// the tuck. Keep the standing capsule throughout so there is room to rise.
// Re-project each chord onto the current floor, never across a missing page.
// The full skin reaches 0.558 m laterally during the hand plant. The
// extra height covers the crown while bending into and out of the roll.
const tuck:Shape={kind:'box',half:[.58,.92,.70]}
export function corridor(phys:Physics,player:Walker,at:Vec,yaw:number,length:number){
  const service=phys.bodies
  if(!service||phys.riding||player.swimming||player.pace<rollSpeed)return false
  const p=Object.assign(new Walker(),player,{x:at[0],y:at[1],z:at[2]})
  let floor=floorAt(phys,service,p)
  if(floor.invalid||!stable(floor.normal[1],floor.y-p.y))return false
  const level=floor.hit?.level??phys.upper??0
  const dir={x:-Math.sin(yaw),z:-Math.cos(yaw)}
  const count=Math.max(1,Math.ceil(length/.1))
  const mask={...solid,...filter(false)}
  const envelope:Filter={...mask,actors:true,test:(body,part)=>
    !(body.id==='player'&&body.owner.startsWith('rig/'))&&mask.test!(body,part)}
  const facing=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),yaw)
  for(let i=0;i<count;i++){
    const tangent=alongPlane(floor.normal,dir)
    const step=length/count,dx=tangent.x*step,dz=tangent.z*step
    const x=p.x+dx,z=p.z+dz
    if(!ready(service,x,z)||phys.swimmable(x,z))return false
    const next=floorAt(phys,service,p,x,z)
    const rise=next.sole-floor.sole-pitch(floor.normal,{x:dx,z:dz})
    if(next.invalid||!stable(next.normal[1],rise)||(next.hit?.level??phys.upper??0)!==level||
        roof(phys,x,next.y,z)-next.y<span(capsule))return false
    const a:Vec=[p.x,p.y,p.z],b:Vec=[x,next.y,z]
    if(floor.terrain&&next.terrain){
      const faces=phys.plan.terrain.surfaces!.sweepGround([p.x,p.z],[x,z])
      for(let j=1;j<faces.length;j++){
        const a=faces[j-1],b=faces[j]
        const gap=b.y-a.y+(a.normal.x*(b.x-a.x)+a.normal.z*(b.z-a.z))/a.normal.y
        if(!stable(b.normal.y,gap))return false
      }
    }
    if(cast(service,a,b,mask).some(h=>h.normal[1]<.92||h.point[1]>Math.max(next.y,p.y)+.02+1e-9))return false
    const normal=new Vector3(...floor.normal)
    const orientation=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),normal)
      .multiply(facing).toArray()
    const pose=(v:Vec):Pose=>({position:new Vector3(...v).addScaledVector(normal,.943).toArray(),orientation})
    if(service.sweep(tuck,pose(a),pose(b),envelope).some(h=>h.normal[1]<.98||
        h.point[1]>floor.sole+pitch(floor.normal,{x:h.point[0]-p.x,z:h.point[2]-p.z})+.02+1e-9))return false
    p.x=x;p.y=next.y;p.z=z;floor=next
  }
  return true
}

// Only the registered damage owner advances the cursor, including zero
// results. Replay the identical contact only through its saved receipt.
export function receipt(model:DamageModel,q:Touchdown,drop:number,speed:number){
  const serial=model.next(producer),incident=producer+'/'+serial+'/'+q.contact
  const op:Contact={producer,serial,incident,event:incident,actor:'environment',target:q.actor,
    revision:model.readBody()!.revision,time:model.now,zone:loadedLeg(q),cause:'landing',
    point:q.surface?.point??q.feet,normal:q.normal,landing:{drop,speed}}
  for(let i=0;i<2;i++){
    const preview=model.preview([op])
    let result=preview
    if(preview.status==='accepted'){
      try{result=model.applyBatch([op])}
      catch(error){
        // A lost acknowledgement after commit can only read the saved
        // receipt. Never resubmit the hit or spend a second serial.
        if(model.next(producer)!==serial+1)throw error
        result=model.preview([op])
      }
    }
    if(result.status==='accepted')return result
    if(result.reason!=='revision')break
    op.revision=model.readBody()!.revision
  }
  console.error('Unresolved landing receipt',incident)
}
