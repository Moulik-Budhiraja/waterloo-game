import {Quaternion,Vector3} from 'three'
import type {Person} from './people.ts'
import type {Walker} from './physics.ts'
import {deskRadius,porterDesk,porterGrade,porterPoint,porterYaw} from './porter-plan.ts'

const centre=porterDesk(0,-deskRadius)
const [cx,cz]=porterPoint(centre.x,centre.z)

// A hand can swing beyond the walker's collision circle while braking.
// Rotate the whole arm out from the front, preserving the elbow and wrist.
export function clearPorterDesk(p:Walker,actor:Person){
  if(Math.abs(p.y-porterGrade)>.15||Math.abs(p.x-cx)>6.2||Math.abs(p.z-cz)>6.2)return
  const radius=Math.hypot(p.x-cx,p.z-cz)
  if(radius<deskRadius||radius>deskRadius+1.3)return
  for(const side of ['L','R']){
    const hand=actor.bones['Hand'+side],arm=actor.bones['Arm'+side]
    const palm=hand.localToWorld(new Vector3(0,-.14,-.04))
    const normal=new Vector3(palm.x-cx,0,palm.z-cz)
    const distance=normal.length()
    const angle=Math.atan2(normal.x,normal.z)-porterYaw
    if(angle<0||angle>Math.PI/2)continue
    normal.normalize()
    // Allow for the fingers and the corners of the twelve flat panels.
    const limit=(deskRadius+.302)/Math.cos(Math.PI/48)+.068
    if(distance>=limit)continue
    const shoulder=arm.getWorldPosition(new Vector3())
    const drop=shoulder.y-palm.y
    if(drop<.2)continue
    const axis=new Vector3(-normal.z,0,normal.x)
    axis.applyQuaternion(arm.parent!.getWorldQuaternion(new Quaternion()).invert())
    arm.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis,(limit-distance)/drop))
  }
}
