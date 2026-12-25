import {Vector3, type Quaternion} from 'three'
import type {Chase} from '../../camera.ts'

export function headingDelta(turn:Quaternion,heading:number){
  const forward=new Vector3(Math.sin(heading),0,Math.cos(heading)).applyQuaternion(turn)
  if(Math.hypot(forward.x,forward.z)<1e-12)return 0
  const delta=Math.atan2(forward.x,forward.z)-heading
  return Math.atan2(Math.sin(delta),Math.cos(delta))
}

export function follow(chase:Chase,delta:number){
  if(!delta||chase.views.active)return
  chase.yaw+=delta
  if(chase.follow)chase.follow.look.yaw.command+=delta
}
