import {local,type Pt,type Ring} from './geo.ts'
import type {Block} from './data.ts'
import type {Entrance,Layout,Plan} from './layout.ts'
import {entry} from './west-openings.ts'

// East Campus 3. The architectural grid is rotated a quarter turn from
// Phillip Street. The two 1:192 floor sheets share a column grid. In
// both, the short link to the entrance stair points towards Columbia.
export const ecThreeOrigin:Pt=[-11.53763,-619.7885],ecThreeYaw=2.025154
export const ecThreeBase=7.218,ecThreeRise=4.231
export const ecThreePoint=(x:number,z:number)=>local(...ecThreeOrigin,ecThreeYaw,x,z)
export const ecThreeLocal=(x:number,z:number)=>local(0,0,-ecThreeYaw,x-ecThreeOrigin[0],z-ecThreeOrigin[1])
export const ecThree=(b:Block)=>b.ref==='EC3'&&b.publicLevels===2

// The south door enters beneath an intermediate stair landing. The
// glazing and the double doors in the entrance bay stand proud of
// the main parapet and have their own lower cap.
export const ecThreeOutline:Ring=[
  [-25.878,-4.589],[-25.878,16.754],[-25.978,16.876],[-25.978,19.92],
  [-19.354,19.92],[-18.165,18.731],[16.967,18.731],[17.996,19.76],
  [19.174,18.582],[20.594,20],[22.807,20],[24.438,18.369],
  [25.351,19.282],[26.663,17.97],[25.542,16.849],[26.915,15.476],
  [26.915,13.767],[25.38,12.232],[26.627,10.985],[25.61,9.968],
  [25.61,-13.984],[27.021,-15.395],[27.021,-21.084],[25.825,-21.084],
  [24.474,-19.733],[4.672,-19.733],[3.369,-21.036],[-3.148,-21.036],
  [-3.148,-17.988],[-2.928,-17.768],[-2.928,-5.171],[-3.51,-4.589]
]
export const ecThreeRoof:Ring=[...ecThreeOutline.slice(0,8),...ecThreeOutline.slice(18)]
// The doors are almost a metre and a half forward of the lobby
// glazing. The upper sheet closes on the inner projection.
export const ecThreeUpper:Ring=[...ecThreeOutline.slice(0,9),...ecThreeOutline.slice(11)]
export const ecThreeDoors=[
  {x:21.701,z:20,w:1.811,h:2.158},
  {x:-25.978,z:18.476,w:.988,h:2.113}
]
export function ecThreeEntries(l:Layout,plan:Plan){
  if(!ecThree(l.b))return false
  l.yaw=ecThreeYaw;l.origin=ecThreeOrigin
  for(const d of ecThreeDoors){
    const open:Entrance|undefined=entry(l,plan,ecThreePoint(d.x,d.z),d.w)
    if(!open)throw Error('EC3 doorway is outside the measured entrance')
    open.height=d.h
  }
  return true
}
