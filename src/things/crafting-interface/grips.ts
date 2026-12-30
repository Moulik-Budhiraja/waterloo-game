import {Matrix4,type Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {fitContact} from '../character-animation/hands.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import type {Socket} from './tracks.ts'

// Restore only bones still carrying our pose. A more recent animation frame
// or another activity already owns any bone that has since changed.
export function fitGrips(ctx:Context,station:string,socket:Socket){
  let undo:(()=>void)|undefined
  return {
    apply(right:Vector3,left:Vector3){
      undo?.();undo=undefined
      const body=ctx.avatar.body
      if(!body||body.released||body.controlled||!socket.clear())return
      const joints=['Spine','ArmL','ArmR','ForeL','ForeR','HandL','HandR'].map(name=>body.bones[name])
      const original=joints.map(b=>b.quaternion.clone())
      body.bones.Spine.rotation.x=-.54
      ctx.avatar.group.updateMatrixWorld(true)
      for(const side of ['L','R'] as const){
        const target=side==='R'?right:left
        fitContact(body,{side,socket:side==='R'?'grip':'palm',level:'1',object:station,
          part:side==='R'?'implement':'support',revision:1,frame:new Matrix4().extractRotation(socket.frame).setPosition(target),
          sweep:(from,to)=>clear(ctx.physics,from,to)||socket.allowsGrip?.(from,to)?undefined:0})
      }
      ctx.avatar.group.updateMatrixWorld(true)
      const applied=joints.map(b=>b.quaternion.clone())
      undo=()=>{
        if(body.controlled||body.released)return
        joints.forEach((b,i)=>{if(b.quaternion.equals(applied[i]))b.quaternion.copy(original[i])})
        ctx.avatar.group.updateMatrixWorld(true)
      }
    },
    release(){undo?.();undo=undefined}
  }
}
