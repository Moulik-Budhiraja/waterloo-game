import {along,clamp,distSq,inRing,local,type Pt,type Ring} from './geo.ts'
import {courtGrade} from './health-route.ts'
import {linkBuildings} from './links.ts'
import type {Layout,Plan} from './layout.ts'

// Building 032, at the northwest corner of the Expansion's structural grid.
// The south and north Hallman wings rotate 1.5 degrees, and the original
// Matthews offices another 45 degrees relative to that grid.
export const healthOrigin:Pt=[-373.367,-404.976]
export const healthYaw=.4657
export const healthWorld=(u:number,v:number)=>local(...healthOrigin,healthYaw,u,v)
export const healthLocal=(x:number,z:number)=>local(0,0,-healthYaw,x-healthOrigin[0],z-healthOrigin[1])
export const healthPlace=(ref?:string)=>ref==='HLTH'||ref==='BMH'||ref==='LHI'
export const healthGrade=7.947
export const foyer=.612,vestibule=1.278,walkway=-1.066
export const hallmanYaw=Math.PI/120,officeYaw=hallmanYaw-Math.PI/4
export const hallman=(x:number,z:number)=>local(0,0,hallmanYaw,x,z)
export const office=(x:number,z:number)=>local(0,0,officeYaw,x,z)
export const expHeights=[-4.38,0,5.106,9.123,13.632,18.746]
export const hallHeights=[-3.61,0,3.693,7.408,11.301]
export const healthHeight=(ref:string|undefined,floor:number)=>
  (ref==='HLTH'?expHeights:ref==='LHI'?[0,0,4.285]:hallHeights)[floor]

// Aligned contact faces are shared by both buildings. The atrium and
// Hallman North enclose a landscaped open-air court between the two links.
export const courtJoin:Pt=[46.939,45.315]
export const courtStart:Pt=[44.37,47.95]
export const expOutline:Ring=[
  [0,0],[0,39.04],[20.81,39.04],[20.81,53.31],[20.81,57.99],[23.65,57.99],
  [32.24,57.79],[32.24,58.24],[38.89,58.24],[38.89,53.95],[41.17,53.9],
  [44.21,50.82],[45.69,50.82],[45.69,49.16],courtStart,courtJoin,
  [39.65,38.053],[39.65,11.32],[43.43,11.32],[43.43,9.018],[39.65,9.018],
  [39.65,-1.26],[35.67,-1.26],[32.01,-1.26],[32.01,0]
]
export const expGallery:Ring=[
  [0,0],[0,39.04],[20.81,39.04],[20.81,53.69],[41.17,53.69],[44.37,50.82],
  courtStart,courtJoin,[39.65,38.053],[39.65,-1.26],[32.01,-1.26],[32.01,0]
]
export const expLabs:Ring=[[0,0],[0,39.04],[32.727,39.04],[32.727,0]]
const north:Ring=[
  [43.43,9.018],[43.43,11.32],[42.01,11.32],[41.05,18.02],[46.04,18.31],
  [46.01,16.58],[51.57,16.43],[51.6,17.606],[63.84,17.294],[63.84,16.13],
  [75.84,15.81],[75.97,19.21],[80.12,19.118],[80.12,18.076],[84.036,17.92],[87.41,21.076]
]
const east:Ring=[
  [95.704,54.53],[96.27,55.08],[98.965,52.207],[110.72,63.527],[127.78,46.138],
  [125.8,44.164],[129.96,43.755],[129.53,26.315],[124.803,26.397],[127.085,23.727],
  [109.136,6.07],[97.088,18.50],[94.942,16.46],[92.096,18.445],[87.32,14.02],
  [87.22,12.175],[89.09,12.13],[88.96,6.5],[87.104,6.562],[86.825,-3.39],
  [81.18,-4.173],[79.20,-4.133],[79.20,-2.697],[75.238,-2.575],[75.31,1.18],
  [46.75,1.966],[46.686,.286],[43.813,.302],[43.094,4.99],[43.305,4.99]
]
const middle:Ring=[[73.857,35.73],[70.717,32.75],[61.462,32.993],[48.093,46.461],courtJoin,courtStart]
// Both floors follow the same recessed curtain wall. The two tapered
// panels land on the deep stone jambs in front of Stair H and 1401.
const greenFront:Ring=[
  hallman(83.577,65.627),hallman(83.597,57.225),hallman(84.814,57.223),
  hallman(87.096,56.049),hallman(89.165,56.003),hallman(91.468,57.181),
  hallman(92.752,57.181),hallman(93.775,58.208)
]
export const hallOutline:Ring=[...north,...middle,
  [45.69,49.16],[45.69,50.82],[44.21,50.82],[41.17,53.9],[38.89,53.95],[38.89,60.997],
  [36.12,61.126],[36.768,86.452],[54.61,85.964],[54.51,82.643],[51.488,82.723],
  [51.394,80.89],[57.793,80.709],[57.71,76.1],[65.98,75.853],[65.861,70.07],
  [87.917,69.455],[87.864,65.743],hallman(84.213,68.02),hallman(84.198,65.476),
  ...greenFront,hallman(94.377,58.235),...east.slice(2)]
const upperEast:Ring=[
  [95.48,55.68],[98.93,52.09],[110.76,65.01],[127.78,47.216],[125.417,44.814],
  ...east.slice(6,-1)
]
const upperNorth:Ring=[
  [43.29,6.73],[43.43,11.32],[42.01,11.32],[41.05,18.02],[46.04,18.31],
  [46.01,16.58],[51.57,16.43],[51.6,17.606],[69.8,17.106],[69.77,16.027],
  ...north.slice(10)
]
export const hallSecond:Ring=[...upperNorth.slice(0,8),[75.84,16.925],...north.slice(11),
  [89.01,22.47],[75.21,36.65],[70.55,32.34],[68.89,32.38],[66.19,29.74],
  [66.14,27.95],[48.093,46.461],courtJoin,courtStart,[44.37,50.82],
  [41.17,53.9],[42.65,54.991],[48.42,54.818],[48.66,64.22],
  ...greenFront,...upperEast.slice(1)]
export const hallThird:Ring=[...upperNorth,[102.419,35.756],[90.81,47.46],[95.11,51.4],
  [94.37,52.25],...greenFront.slice(-2),...upperEast.slice(1)]
export const southOutline:Ring=[
  [20.81,57.99],[20.81,56.955],[9.698,57.24],[9.667,55.82],[-3.75,56.16],[-3.706,57.63],
  [-9.928,57.79],[-9.97,56.411],[-16.747,56.597],[-16.59,61.535],[-14.79,61.48],
  [-14.516,71.664],[17.05,70.84],[17.539,89.096],[26.859,88.848],[26.99,93.987],
  [29.40,93.924],[29.456,95.515],[31.794,95.465],[33.497,97.18],[32.326,58.655],
  [23.65,58.888],[23.65,57.99]
]
export const healthOutline=(ref:string|undefined,level=1)=>ref==='HLTH'?
  (level===1?expOutline:level===2?expGallery:expLabs):
  ref==='BMH'?(level===1?hallOutline:level===2?hallSecond:hallThird):southOutline
type Gate=[number,number,number,number?]
// The paired glazed doors at 1818 have separate jambs. The opposite exit
// leads to the walk under 1653, which sits below the public Hallman floor.
export function healthEntrances(ref?:string):Gate[]{
  if(ref==='HLTH')return [[36.845,-1.26,1.95,vestibule],[34.484,-1.26,1.956,vestibule],
    [20.81,54.663,1.801],[34.25,58.24,1.842,walkway],[39.65,30.895,1.906,foyer]]
  if(ref==='BMH')return [[90.24,16.68,1.886],[85.724,19.44,1.814],[89.567,53.7,1.899],[47.562,45.934,.97]]
  return [[16.96,57.075,1.112]]
}
const nearest=(l:Layout,x:number,z:number)=>l.edges.reduce((a,b)=>distSq(x,z,a.a,a.b)<distSq(x,z,b.a,b.b)?a:b)
export function planHealth(l:Layout,plan:Plan){
  // Work from the common survey datum even when only one wing is active.
  l.yaw=healthYaw
  l.size[0]=Math.max(l.size[0],...l.b.p.map(([x,z])=>Math.hypot(x-healthOrigin[0],z-healthOrigin[1])))
  for(const [u,v,width,rise=0] of healthEntrances(l.b.ref)){
    const p=healthWorld(u,v),e=nearest(l,...p)
    if(e.door)continue
    const w=Math.min(e.length-.13,width)
    const t=clamp(along(...p,e.a,e.b)*e.length,w/2+.053,e.length-w/2-.053)
    const [x,z]=local(...e.a,e.yaw,t,0)
    const height=l.b.ref==='BMH'?(v>52?2.438:v>40?2.049:2.25):
      l.b.ref==='HLTH'&&u>39?2.263:undefined
    const entry={x,z,yaw:e.yaw,w,t,edge:l.edges.indexOf(e),official:true,rise,height}
    e.door=entry;l.doors.push(entry);plan.entries.add(entry,x,z,7)
  }
}
export function joinHealth(plan:Plan){
  const find=(name:string)=>plan.layouts.find(l=>l.b.ref===name)
  const exp=find('HLTH'),hall=find('BMH'),south=find('LHI')
  if(!exp||!hall||!south||exp.b.levels!==4)return
  function seam(a:Layout,b:Layout,x:number,z:number,w:number){
    for(const l of [a,b]){
      const p=healthWorld(x,z),e=nearest(l,...p)
      const t=along(...p,e.a,e.b)*e.length
      e.common=[Math.max(0,t-w/2),Math.min(e.length,t+w/2)]
    }
  }
  seam(hall,exp,43.43,10.51,1.196)
  seam(hall,exp,45.522,46.757,2.243)
  seam(south,exp,22.32,57.99,1.814)
  exp.adjoins=hall;hall.adjoins=exp
  south.adjoins=exp;south.sharedFloor=1
  linkBuildings(plan,'Hallman Walkway','LHI',1,'BMH',1,2.136)
}
export function healthFloor(l:Layout,x:number,z:number){
  if(l.b.ref==='LHI')return l.b.base
  const [u,v]=healthLocal(x,z)
  if(l.b.ref==='BMH'){
    if(u>42.43&&u<45.74&&v>8.44&&v<13.15)return l.b.base+foyer*clamp((v-8.44)/1.17,0,1)
    return l.b.base
  }
  return l.b.base+expFloor(u,v)
}
// Room 1691 bends around the lift and stairs on BMH-01. The entire
// servery is on the cafe floor, including the return behind Rolltation.
export const prepEdge:Ring=[[26.297,39.04],[26.297,36.036],[30.289,36.036],[30.289,32.627],[32.373,32.627],[32.373,39.04]]
export const raisedWing=(u:number,v:number)=>v<39.04&&(u<26.297||v<32.627||!inRing(u,v,prepEdge))
// Three in-building changes of grade from Ring Road to the Hallman walk.
// Students can take the parallel ramps on either side of the foyer.
export function expFloor(u:number,v:number){
  const run=(x:number,a:number,b:number)=>clamp((x-a)/(b-a),0,1)
  if(v<14.37&&u>32){
    if(u>=39.65)return foyer+.333*(1-run(u,39.65,43.43))
    return vestibule+(foyer-vestibule)*(u<37.21?run(v,6.015,7.18):
      .5*(run(v,6.015,9.64)+run(v,11.405,14.37)))
  }
  if(v<42.04){
    if(u<32.55)return raisedWing(u,v)?foyer:0
    if(u<34.13)return foyer*(1-run(v,32.94,42.04))
    return foyer*(1-run(v,36.424,37.36))
  }
  if(u<23.73)return 0
  if(u>=32.55)return walkway*run(v,54.64,56.425)
  if(v<55.55)return 0
  return walkway*.5*(v<56.83?1-run(u,25,30.78):1+run(u,25,32.55))
}

// Same surface under the player, pedestrians, and the visible rail.
export function healthCourt(x:number,z:number,grade:number){
  if(x< -330||x> -295||z< -419||z> -389)return grade
  return healthGrade+courtGrade(...healthLocal(x,z),grade-healthGrade)
}
