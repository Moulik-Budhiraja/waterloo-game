import {along,clamp,distSq,local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'

// Village 1 uses a structural grid that is close to those at the adjacent
// houses. Use this frame for the paved concourse, stairs and the roof court.
export const village=141712445
// The three grouped outlines are separated at the elevated walks. Their
// first houses retain the parent IDs so existing map references still work.
export const villageHouses=new Set([
  182922421,182922418,182922417,182922411,141712440,182922401,
  182922415,141718251,182922400,182922407,141718267,182922404,
  141712447,293225024,293225025,293225026,141712436,293225028,350394202,141711588,
  293219222,141712434,141712451,293219226,293219227,293219228
])
export const villageLinks=new Set([
  182922402,182922403,182922405,182922406,182922408,182922409,182922416,182922419,182922420,
  294030019,294030020,294030021,294269724,294269725,350394203,
  2146361000,2146361001,2146361002,2146361003,2146361004,2146361005,2146361006,2146361007,2146361008
])
export const vOrigin:Pt=[-647.35,-174.22],vYaw=.47526885
export const vWorld=(u:number,v:number)=>local(...vOrigin,vYaw,u,v)
export const vLocal=(x:number,z:number)=>local(0,0,-vYaw,x-vOrigin[0],z-vOrigin[1])
export const vOutline:Ring=[
  [-40.276,-4.953],[-40.276,13.983],[-38.458,13.983],[-38.458,25.046],
  [4.028,25.046],[4.028,32.143],[27.19,32.143],[27.19,-1.351],
  [38.99,-1.351],[38.99,-31.866],[-11.938,-31.866],[-11.938,-4.953]
]
export const vTier=4.742,vBase=9.87
export const vEast:Ring=[[11.844,-3.845],[11.844,30.117],[26.451,30.117],[26.451,-3.845]]
export const vNorth:Ring=[[-3.965,-30.361],[-3.965,-16.288],[8.132,-16.288],[8.132,-.813],
  [11.844,-.813],[11.844,-3.845],[23.995,-3.845],[23.995,-16.288],[30.688,-16.288],[30.688,-30.361]]
export const vCourt={x:-19.484,z:-17.854,width:16.59,length:26.92,hoop:10.383}
export const vDoors:[number,number,number][]=[
  [38.99,-14.016,2.637],[-40.276,.785,2.802],[-1.859,25.046,2.023],[-7.936,-31.866,2.128]
]
const villageFloors=[0,1,2]
export function westLevels(id:number):number[]|undefined{
  if(id===village)return villageFloors
}
export function westHeight(id:number,level:number):number|undefined{
  if(id===village)return [-3.276,0,vTier,9.697][level]
}
export function westPlace(id:number){
  return id===village||villageHouses.has(id)||villageLinks.has(id)
}

// Entry points are surveyed in the building frame. Project onto the actual
// boundary so minor redigitization won't move the entrances to another wing.
function entry(l:Layout,plan:Plan,p:Pt,width:number){
  let best=.91**2,index=-1
  for(const [i,e] of l.edges.entries()){
    const d=distSq(...p,e.a,e.b)
    if(d>best||e.length<width+.305||e.door)continue
    best=d;index=i
  }
  if(index<0)return false
  const e=l.edges[index]
  const t=clamp(along(...p,e.a,e.b)*e.length,width/2+.15,e.length-width/2-.15)
  const [x,z]=local(...e.a,e.yaw,t,0)
  const door={x,z,t,w:width,edge:index,yaw:e.yaw,official:!!l.b.entries?.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.6)}
  l.doors.push(door);e.door=door
  plan.entries.add(door,x,z,7)
  return true
}
export function planWest(l:Layout,plan:Plan){
  if(l.b.id===village){
    l.origin=vOrigin;l.yaw=vYaw
    for(const [x,z,w] of vDoors)entry(l,plan,vWorld(x,z),w)
    return l.doors.length>0
  }
  return false
}
