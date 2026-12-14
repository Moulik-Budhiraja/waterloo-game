import {scienceSection} from './science-plan.ts'
import {local} from './geo.ts'
import type {Plan} from './layout.ts'
import {joinFloors} from './joints.ts'
import {nhDoor,nhLandingY} from './needles-plan.ts'

export function joinScience(plan:Plan){
  const where=(name:string)=>plan.layouts.find(l=>l.b.ref===name&&scienceSection(l.b))
  const a=where('B1'),b=where('B2'),t=where('STC')
  const hall=where('NH')
  if(t&&hall)joinFloors(t,3,hall,3,local(...t.origin,t.yaw,...nhDoor),t.yaw,2.111,nhLandingY+.025)
  if(a&&b)for(const n of [1,2,3])for(const z of n===3?[109.123]:[89.639,109.123])
    joinFloors(b,n,a,n,local(...b.origin,b.yaw,-147.413,z),b.yaw+Math.PI*.5,n===1?2.178:1.702)
  if(t&&b)for(const n of [1,2,3])
    joinFloors(b,n,t,n,local(...b.origin,b.yaw,-156.36,110.753),b.yaw,1.91)
  if(t&&a)joinFloors(t,1,a,1,local(...a.origin,a.yaw,-141.013,156.84),a.yaw+Math.PI*.5,1.744)
}
