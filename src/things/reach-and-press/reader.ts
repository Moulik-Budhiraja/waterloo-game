import {Matrix4,Quaternion,Vector3 as V,type Object3D} from 'three'
import type {ActionPoint} from '../../actions.ts'
import type {Context} from '../feature-modules/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import type {Part} from './fit.ts'

// Same HandR mounting as tap.ts. The front skin of watcard.glb is 0.54 mm
// below its centre. The raised central disc ends 18 mm above the datum.
const grip=new Quaternion().setFromUnitVectors(new V(1,0,0),new V(0,0,1))
  .multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2))
const mount=new Matrix4().makeRotationFromQuaternion(grip.clone().invert()).setPosition(-.0243,-.202,0)
export function reader(ctx:Context,point:ActionPoint):Part|undefined{
  const r=point.validator!,life=ctx.city.life,card=life.watcard
  if(!card)return
  const yaw=r.yaw,base=new Matrix4().makeRotationY(yaw).setPosition(r.x,r.y,r.z)
  const center=new V(0,1.2808,.1804).applyMatrix4(base)
  const face=base.multiply(new Matrix4().makeRotationX(-Math.atan2(.6,.8))).setPosition(center)
  const wrist=face.clone().multiply(new Matrix4().makeTranslation(0,0,.00054)).multiply(mount.clone().invert())
  return {point,center,yaw,width:.032,height:.022,revision:1,face,
    card:{model:card,wrist,attach(hand:Object3D){
      const visible=card.visible,original=card.matrix.clone()
      hand.add(card)
      mount.decompose(card.position,card.quaternion,card.scale)
      card.visible=true
      return ()=>{
        r.light.visible=false
        if(card.parent!==hand)return
        card.removeFromParent()
        original.decompose(card.position,card.quaternion,card.scale)
        card.visible=visible
      }
    }},
    guard:()=>life.watcard===card&&(!card.parent||card.parent===ctx.avatar.bones.HandR)&&!ctx.physics.riding&&!life.product,
    effect(note){
      const fresh=life.validatedAt===undefined
      if(fresh)life.validatedAt=ctx.player.elapsed
      r.light.visible=fresh
      note(fresh?790:320,.056,.135,0)
      life.fareMessage?.(fresh?fixed('life.status.accepted'):fixed('life.status.validated'))
      return true
    }}
}
