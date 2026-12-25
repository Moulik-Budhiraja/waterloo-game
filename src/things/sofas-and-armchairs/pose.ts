import * as T from 'three'
import {smooth} from '../furniture-interactions/motion.ts'
import type {Frame} from './index.ts'
import type {controller} from './motion.ts'
import {records} from './generated.ts'
type Actor=ReturnType<ReturnType<typeof controller>['snapshot']>['actors'][number]
// The detached room uses the student's skeleton. Keep the original player's
// clothing and binding untouched, including when the same rig sits twice.
export function settle(root:T.Object3D,frame:Frame,a:Actor,at:(name:string)=>T.Vector3){
 const hip=root.getObjectByName('Hips')!
 const chair=frame==='recliner',lie=a.target==='lie',handle=a.target==='operate'
 const k=lie?smooth(a.t-450,480):a.target==='chaise'?a.weight:0,b=lie?smooth(a.t-930,660):0
 const pos=at(a.original+'-in');pos.y=0
 const w=handle?0:a.weight
 if(!handle){
  const pad=lie?at('rest'):at(a.target+'-pelvis')
  if(lie){
   const lip=records[frame].params[1]/2000+(frame==='futon'?.43:0)
   pad.z=3+lip-.34+(chair?.3*b:(pad.z-3-lip+.34)*k)
  }
  if(a.next)pad.lerp(at(a.next+'-pelvis'),a.shift)
  pad.y=0;pos.lerp(pad,w)
 }
 root.position.copy(pos)
 root.rotation.y=handle?Math.PI/2:Math.PI*w
 const s=root.scale.y,top=(records[frame].params[5]-a.compression+a.lift)/1000
 hip.position.set(0,.948*(1-w)+w*(top/s+.098+.023*b),0)
 hip.rotation.set((chair?50*Math.PI/180:Math.PI/2)*b,chair?0:Math.PI/2*k,0,'YXZ')
 const reach=handle?smooth(a.t,150)*(1-smooth(a.t-150,150)):0
 const crouch=reach*(chair?.18:.48)
 hip.position.y-=crouch/s
 hip.position.z+=.15*reach
 root.getObjectByName('Spine')!.rotation.x=-.24*Math.sin(Math.PI*w)-1.14*reach
 for(const side of ['L','R']){
  const leg=2.28*crouch+w*(1.48-(chair?.87:1.48)*b-(chair?0:.28*k*(1-b)))
  const shin=-4.56*crouch+w*(-1.53+(chair||a.target==='chaise'?1.53*k:.48*k+1.05*b))
  root.getObjectByName('Thigh'+side)!.rotation.x=leg
  root.getObjectByName('Shin'+side)!.rotation.x=shin
  root.getObjectByName('Foot'+side)!.rotation.x=-leg-shin-.65*b
  root.getObjectByName('Arm'+side)!.rotation.x=w*(.29-.24*b)+reach*1.03
  root.getObjectByName('Fore'+side)!.rotation.x=w*(.74-.67*b)
 }
 if(reach){
  // Reach from the shoulder to the stationary latch, keeping segment lengths.
  const arm=root.getObjectByName('ArmR')!,fore=root.getObjectByName('ForeR')!,hand=root.getObjectByName('HandR')!
  const world=(o:T.Object3D)=>o.getWorldPosition(new T.Vector3())
  const goal=world(hand).lerp(at('handle').add(new T.Vector3(.022,.05,0)),reach)
  for(let i=0;i<8;i++)for(const joint of [fore,arm]){
   const from=world(joint),inverse=joint.parent!.getWorldQuaternion(new T.Quaternion()).invert()
   const local=(v:T.Vector3)=>v.sub(from).applyQuaternion(inverse).normalize()
   joint.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(local(world(hand)),local(goal.clone())))
  }
 }
 root.traverse(o=>{if(o.userData.contactPlane)o.visible=w<.5})
}
