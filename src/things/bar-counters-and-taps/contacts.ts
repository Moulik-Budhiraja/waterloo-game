import {Quaternion,Vector3} from 'three'
import type {Person} from '../../people.ts'
import type {Life} from '../../life.ts'
import type {Room} from '../../room.ts'
import {chain} from '../sitting-leaning-lying-poses/solve.ts'
import {planRest,createRest,type Support} from '../sitting-leaning-lying-poses/index.ts'
import {hasRun} from './room.ts'
import {stoolKeys} from './index.ts'

// Life retains the seat and return route. Fit only the lower body after Life's
// generic seated pose so a carried item can keep both hands.
export function rung(person:Person,life:Life,r?:Room){
  const q=life.seat?.point
  if(!q||!r||!hasRun(r)||!person.body||person.body.controlled||!r.group.getObjectByName('bar-counters-and-taps'))return
  const [u,v]=r.toRoom([q.x,q.z])
  if(Math.abs(u-2.991)>.001||!stoolKeys.some(k=>Math.abs(v+3.837-.836*k)<.001))return
  const root=person.group,b=person.bones,scale=root.scale.y
  if(Math.hypot(root.position.x-q.x,root.position.z-q.z)>.005)return
  b.Hips.position.y=(r.y+.706-root.position.y)/scale+.098
  const errors=[]
  for(const [side,sign] of [['L',-1],['R',1]] as const){
    const foot=b['Foot'+side],shin=b['Shin'+side]
    const mark=root.localToWorld(new Vector3(sign*.09/scale,0,-.156/scale))
    mark.y=r.y+.246
    const offset=new Vector3(sign*.004,-.094,0)
    const basis=root.getWorldQuaternion(new Quaternion())
    chain(b['Thigh'+side],shin,foot,mark.clone().sub(offset.clone().multiplyScalar(scale).applyQuaternion(basis)),new Vector3(.035*sign,.25,-1))
    foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(basis))
    errors.push(foot.localToWorld(offset).distanceTo(mark))
  }
  return errors
}

export function lean(person:Person,support:Support,rail:boolean,busy:number){
  const body=person.body
  if(!body||busy)return
  const rest=createRest(),token=support.key
  const plan=planRest(person,support,{actor:body.id,generation:body.generation,token,seed:0,busy,profile:rail?16:17,variant:rail?0:1})
  if(!plan.ok||!rest.startRest(plan,support.valid,0))return
  return {sample:(ms:number)=>rest.sampleRest(token,ms),move:(ms:number)=>rest.endRest(token,'move',ms),
    subscribe:rest.subscribeRest,release:rest.dispose}
}
