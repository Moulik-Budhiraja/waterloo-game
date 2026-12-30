import {head,type Sockets} from '../night-light-rendering/vehicles.ts'
import type {Car} from '../../stalls.ts'
import {Vector3,Vector4,type Matrix4,type InstancedBufferAttribute} from 'three'
import type {condition} from './condition.ts'

// Matrix identity follows the same car through Driving.moving and Cabins.
// xy: -1 failed lens, 0 automatic, 1 manual low. z: removed side panes.
// w: bumper distance when the front trim has been detached.
const masks=new WeakMap<Matrix4,Vector4>()
export const intact=new Vector4(0,0,0,0)
export const mask=(matrix:Matrix4)=>masks.get(matrix)??intact
export function project(matrix:Matrix4,c:ReturnType<typeof condition>|undefined,length:number){
  if(!c){masks.delete(matrix);return}
  const state=c.read()
  const lamp=(side:string,i:number)=>!c.part('lamp-low-'+side)?.cp?-1:state.lamps[i]?1:0
  const panes=Number(!c.part('glass-front-left')?.blocking)+2*Number(!c.part('glass-front-right')?.blocking)
  const v=new Vector4(lamp('left',0),lamp('right',1),panes,state.free.length?length:0)
  if(v.equals(intact))masks.delete(matrix)
  else masks.set(matrix,v)
}
export function writeMask(a:InstancedBufferAttribute,i:number,matrix:Matrix4){
  const v=mask(matrix)
  a.setXYZW(i,v.x,v.y,v.z,v.w)
  a.needsUpdate=true
}
// Match the existing door seam, stopping inside the opaque B pillar.
export const paneCut=`
  float removed=panelPos.x<0.?mod(conditionMask.z,2.):floor(conditionMask.z/2.);
  if(removed>.5&&abs(panelPos.x)>.53&&panelPos.z<.15&&panelPos.z>-.92+.53*smoothstep(.99,1.69,panelPos.y))discard;
`
export const bumperCut=`
  if(conditionMask.w>0.&&panelPos.z<.001-conditionMask.w&&panelPos.y<.431&&abs(panelPos.x)<.78&&typeID!=1.)discard;
`

// Use the existing night field for both the projected beam and its lens.
// Driver and ambient rows keep Motors' phase, weather and brake evaluation.
export function parkedLights(sockets:Sockets,car:Car){
  const state=mask(car.matrix)
  for(const side of [-1,1])if((side<0?state.x:state.y)>0){
    const position=new Vector3(side*.624,car.body?.88:.73,-car.parking!.len-.02).applyMatrix4(car.matrix)
    const axis=new Vector3(0,-.087,-.996).transformDirection(car.matrix)
    sockets.rows.push(head('parked/'+car.parking!.key+'/'+side,position,axis,false,1))
  }
}
export function filterLights(sockets:Sockets,first:number,matrix:Matrix4){
  const state=mask(matrix)
  if(state===intact)return
  for(let i=sockets.rows.length-1;i>=first;i--){
    const f=sockets.rows[i]
    if(!f.id.endsWith('/head'))continue
    const output=f.id.endsWith('/-1/head')?state.x:state.y
    if(output<0)sockets.rows.splice(i,1)
    else if(output>0)f.dimmer=1
  }
}
