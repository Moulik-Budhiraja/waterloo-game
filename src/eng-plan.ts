import {local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'

// Keep the public court, rail crossing and ramps in their survey frame.
// The shared CAD datum is registered from the stair cores and outside grid.
export const engAxis:Pt=[210.35186625917586,-331.57898294625585]
const courtYaw=-1.0832295121258009
// Laser strips along both end elevations and the two bridge centre lines
// give the rotation independently of the rail crossing to the west.
export const engYaw=courtYaw+.0088
export const engOrigin=local(...engAxis,courtYaw,-.318,1.506)
export function engWorld(x:number,z:number){return local(...engOrigin,engYaw,x,z)}
export function engLocal(x:number,z:number){return local(0,0,-engYaw,x-engOrigin[0],z-engOrigin[1])}
export const engSeam=34.775
export const e6Gate:Pt=[1.23,-6.46]
export const e5Gate:Pt=[34.355,61.91]
// Cross-sections along the 2018 roof returns put the centres of the
// two straight spans 1.17 m apart, joined by a single shallow diagonal.
export const engineeringBridge:Ring=[
  engWorld(2.405,-39.172),engWorld(2.405,-29.632),engWorld(1.244,-16.828),engWorld(...e6Gate)
]

const E7:Ring=[
  [-38.82,22.368],[-38.82,27.247],[-38.82,30.44],[-38.82,32.56],
  [-38.82,engSeam],[27.67,engSeam],[27.67,30.566],[27.67,22.368],
  [45.948,22.368],[45.948,-7.465],[3.991,-7.465],[3.991,-2.961],
  [-2.811,-2.961],[-5.771,-2.961],[-5.771,-7.465],[-46.08,-7.465],[-46.08,22.368]
]
const E5:Ring=[
  [34.355,64.205],[34.355,engSeam],[-68.069,engSeam],[-68.069,52.043],
  [-52.438,52.043],[-52.438,64.205],[-5.977,64.205],[-5.977,61.887],
  [-2.103,61.887],[1.104,61.887],[4.193,61.887],[4.193,64.205]
]
export function engOutline(seven:boolean,n:number):Ring{
  if(seven){
    if(n===1)return E7
    const west=n<7?-43.01:-42.94,east=n<7?30.46:30.41
    const gate:Ring=n===3?[[2.921,-4.193],[2.921,e6Gate[1]],[-.174,e6Gate[1]],[-.174,-4.193]]:[]
    // The study areas numbered 6301 and 7301 extend above the recess
    // over the east entry and the Engineering 6 connection.
    const recess:Ring=n>=6?[]:[[3.991,-4.193],...gate,[-5.771,-4.193]]
    return [[west,22.368],[west,engSeam],[east,engSeam],[east,22.368],
      E7[8],E7[9],E7[10],...recess,E7[14],E7[15],E7[16]]
  }
  if(n===2)return E5
  if(n===1)return E5.slice(0,6)
  const garden:Ring=n>3?[[-5.341,64.205],[-5.341,59.249],[3.662,59.249],[3.662,64.205]]:[]
  return [E5[0],E5[1],[-52.438,engSeam],E5[5],...garden]
}

// Paired sets each have their own opening. Adjacent sets share a canopy.
export const engDoors=(seven:boolean):[number,number,number][]=>seven?[
  [1,28.455,2.02],[0,26.035,2.02],[6,24.105,2.02],[5,32.675,2.02],
  [11,-.855,2.02],[12,-3.795,2.02]
]:[[8,-.71,1.827],[7,-3.51,1.827],[9,2.78,1.827]]
export const engineeringMapped=(l:Layout)=>l.b.ref==='PSE'?l.edges.length===E7.length:l.b.ref==='E5'&&l.edges.length===E5.length
export function planEngineering(l:Layout,plan:Plan){
  if(!engineeringMapped(l))return false
  const seven=l.b.ref==='PSE'
  if(seven){l.origin=engAxis;l.yaw=courtYaw}
  l.edges[seven?4:1].party=true
  const ring=seven?E7:E5
  for(const [i,at,w] of engDoors(seven)){
    const e=l.edges[i],vertical=seven&&i<7,t=Math.abs(at-ring[i][vertical?1:0])
    const [x,z]=local(...e.a,e.yaw,t,0)
    const d={x,z,w,yaw:e.yaw,edge:i,t,official:true}
    e.door=d;l.doors.push(d);plan.entries.add(d,x,z,7)
  }
  return true
}
