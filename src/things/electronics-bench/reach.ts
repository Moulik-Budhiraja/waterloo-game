import {Matrix4,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Barrier} from '../../physics.ts'
import {fitContact} from '../character-animation/hands.ts'

// Lean from planted ankles. Rotating only the wrist leaves the fingers behind
// the front lip when the probe is on the opposite side of the mat.
export function reach(ctx:Context,id:string,yaw:number,terminal?:Barrier){
  let undo:(()=>void)|undefined
  function restore(){undo?.();undo=undefined}
  function apply(side:'L'|'R',goal:Vector3,weight:number,support?:Vector3){
    restore()
    const {avatar}=ctx,body=avatar.body
    if(!body||body.controlled||body.released)return
    const b=body.bones
    const names=['Hips','Spine','Head','Chest','ThighL','ShinL','FootL','ThighR','ShinR','FootR',
      ...[side,...support?['L']:[]].flatMap(s=>['Arm'+s,'Fore'+s,'Hand'+s])]
    const joints=names.map(n=>b[n]),before=joints.map(j=>j.quaternion.clone()),hips=b.Hips.position.clone()
    const forward=(support?.17:.245)*weight
    // Plant the feet and lean left of the working shoulder. The right
    // wrist approaches across the handle instead of along its hot shaft.
    if(support){
      b.Hips.position.x-=.105*weight
      b.Spine.rotation.z+=(.19-b.Spine.rotation.z)*weight
    }
    b.Hips.position.z-=forward
    b.Hips.position.y-=.055*weight
    b.Spine.rotation.x+=(-1.23-b.Spine.rotation.x)*weight
    b.Head.rotation.x+=.48*weight
    if(!support&&side==='R')b.Chest.rotation.y+=.38*weight
    avatar.group.updateMatrixWorld(true)
    avatar.feet.refit(avatar)
    function hand(side:'L'|'R',point:Vector3,grip:boolean){
      const frame=new Matrix4().makeRotationY(yaw).multiply(new Matrix4().makeRotationX(grip?1.12:1.54)).setPosition(point)
      if(grip&&support)frame.multiply(new Matrix4().makeRotationZ(-.83))
      return fitContact(body!,{side,socket:grip?'grip':'palm',level:'1',part:grip?support?'head':'probe':'bed',object:id,revision:1,
        frame,sweep:(a,b)=>clear(ctx.physics,a,b,terminal)?undefined:0},weight)
    }
    const result=hand(side,goal,true)
    if(support)hand('L',support,false)
    avatar.group.updateMatrixWorld(true)
    const after=joints.map(j=>j.quaternion.clone()),applied=b.Hips.position.clone()
    undo=()=>{
      if(body.released||body.controlled)return
      if(b.Hips.position.equals(applied))b.Hips.position.copy(hips)
      joints.forEach((j,i)=>{if(j.quaternion.equals(after[i]))j.quaternion.copy(before[i])})
      avatar.group.updateMatrixWorld(true)
    }
    return result
  }
  return {apply,restore}
}
