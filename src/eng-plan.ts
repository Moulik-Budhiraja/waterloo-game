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
// The E5 roof garden is open to the west between floors 4 and 6.
// The glass sill sits above the bottom edge of the slab.
export const railFront={
  a:-5.618,b:3.816,rear:59.249,face:64.205,post:.906,postZ:63.593,
  rail:8.49,cap:15.91,panel:5.923,
  bands:[3.103,5.305,7.402,9.611,11.681,13.908,15.967,18.213,20.289,22.44]
} as const
export const e6Gate:Pt=[1.23,-6.46]
export const e5Gate:Pt=[34.355,61.91]
// Cross-sections along the 2018 roof returns put the centres of the
// two straight spans 1.17 m apart, joined by a single shallow diagonal.
export const engineeringBridge:Ring=[
  engWorld(2.405,-39.172),engWorld(2.405,-29.632),engWorld(1.244,-16.828),engWorld(...e6Gate)
]

const E7:Ring=[
  [-38.82,24.654],[-38.82,27.247],[-38.82,30.44],[-38.82,32.56],
  [-38.82,engSeam],[27.67,engSeam],[27.67,30.566],[27.67,22.368],
  [36.613,22.368],[45.948,22.368],[45.948,-7.465],[3.991,-7.465],[3.991,-2.961],
  [-2.811,-2.961],[-5.771,-2.961],[-5.771,-7.465],[-35.236,-7.465],[-46.08,-7.465],[-46.08,22.368],[-38.82,22.368]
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
      [45.948,22.368],[45.948,-7.465],[3.991,-7.465],...recess,[-5.771,-7.465],[-46.08,-7.465],[-46.08,22.368]]
  }
  if(n===2)return E5
  if(n===1)return E5.slice(0,6)
  const {a,b,rear,face}=railFront
  const garden:Ring=n===4||n===5?[[a,face],[a,rear],[b,rear],[b,face]]:[]
  return [E5[0],E5[1],[-52.438,engSeam],E5[5],...garden]
}

// Paired sets each have their own opening. Adjacent sets share a canopy.
export const engDoors=(seven:boolean):[number,number,number][]=>seven?[
  [1,28.455,2.02],[0,26.035,2.02],[6,24.105,2.02],[5,32.675,2.02],
  [12,-.855,2.02],[13,-3.795,2.02],
  [15,-34.02,2.041],[16,-36.34,1.245],
  [8,42.88,1.926],[7,34.11,1.199],[9,-4.1,1.005],
  [19,23.14,1.209],[3,33.94,1.205]
]:[[8,-.71,1.827],[7,-3.51,1.827],[9,2.78,1.827]]
export function entrancePoint(seven:boolean,index:number,at:number):Pt{
  const ring=seven?E7:E5
  const p=ring[index],q=ring[(index+1)%ring.length]
  return p[0]===q[0]?[p[0],at]:[at,p[1]]
}
export const engineeringMapped=(l:Layout)=>l.b.ref==='PSE'?l.edges.length===E7.length:l.b.ref==='E5'&&l.edges.length===E5.length
export function planEngineering(l:Layout,plan:Plan){
  if(!engineeringMapped(l))return false
  const seven=l.b.ref==='PSE'
  if(seven){l.origin=engAxis;l.yaw=courtYaw}
  // At grade the south entry is recessed. The level below it follows
  // the uninterrupted outer line and has its own perimeter.
  else l.shellLimits=(_,i)=>[l.b.base-(i>=6&&i<=10?.344:15),l.b.base+4.43]
  l.edges[seven?4:1].party=true
  const ring=seven?E7:E5
  for(const [i,at,w] of engDoors(seven)){
    const e=l.edges[i],p=entrancePoint(seven,i,at)
    const t=Math.hypot(p[0]-ring[i][0],p[1]-ring[i][1])
    const [x,z]=local(...e.a,e.yaw,t,0)
    const d={x,z,w,yaw:e.yaw,edge:i,t,official:true}
    e.door=d;l.doors.push(d);plan.entries.add(d,x,z,7)
  }
  return true
}
