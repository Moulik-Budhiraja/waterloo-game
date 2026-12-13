import {clamp,local,type Pt,type Ring} from './geo.ts'
import {entry} from './west-openings.ts'
import type {Block} from './data.ts'
import type {Layout,Plan} from './layout.ts'

// The glass gallery approaching the centre from South Hall is nearly
// north-south. The centre itself is on the grid of the original quads.
export const revCentre=43250590,revOrigin:Pt=[-992,-34],revYaw=.716
export const revBase=2.859,revRise=3.546
export const revWorld=(u:number,v:number)=>local(...revOrigin,revYaw,u,v)
export const revLocal=(x:number,z:number)=>local(0,0,-revYaw,x-revOrigin[0],z-revOrigin[1])
export const revPublic=(b:Block)=>b.id===revCentre&&b.publicLevels===2

// Plate boundaries read from the 2018 winter scan and registered to
// the 2026 orthophoto. All elevations are above the world datum.
const west:Ring=[
  [-13.557,3.245],[-13.557,11.831],[-10.326,11.831],[-10.326,19.545],
  [-7.281,19.545],[-7.281,26.477],[-4.223,26.477],[-4.223,34]
]
const east:Ring=[
  [16.55,35.466],[17.259,36.13],[20.212,36.022],[22.264,34.015],
  [22.264,30.492],[20.171,28.525],[17.896,28.525],[17.896,23.294],
  [30.388,23.294],[30.388,10.926],[17.896,10.926]
]
const vestibule:Ring=[[8.046,34],[10.403,35.812],[11.343,37.618],[14.646,37.618]]
export const revUpper:Ring=[
  ...east,[8.828,10.926],[8.828,3.245],...west,[14.712,34]
]
export const revOutline:Ring=[
  ...vestibule,...east,[17.896,-12.138],[11.496,-12.138],[11.496,-28.646],
  [-25.344,-28.646],[-25.344,-11.957],[-18.735,-11.957],[-18.735,-4.824],
  [-15.954,-4.824],[-15.954,3.245],...west
]
export const revRoof={
  kitchen:{y:7.235,p:[[8.828,3.245],[8.828,-12.138],[-18.735,-12.138],...revOutline.slice(21,24)] as Ring},
  hall:{y:11.855,p:[[8.828,34],[8.828,3.245],...west] as Ring},
  office:{y:10.249,p:[...east,[8.828,10.926],[8.828,34],[14.712,34]] as Ring},
  lantern:{y:14.277,p:[[8.828,26.823],[17.896,26.823],[17.896,18.025],[8.828,18.025]] as Ring},
  chiller:{y:12.71,p:[[9.502,23.459],[15.616,23.459],[15.616,21.299],[9.502,21.299]] as Ring},
  service:{y:6.462},porch:{y:5.625}
}
// Recess the floor cut into the brick lining. At the desk the north
// wall of the lantern coincides with an outer face of the floor. A cut
// touching that edge can turn the ceiling into a diagonal across the void.
export const revLanternCut:Ring=[[8.942,26.715],[17.783,26.715],[17.783,18.135],[8.942,18.135]]
export const revEntries:[number,number,number][]=[
  [21.238,35.018,1.955],[12.993,37.618,1.842],[9.224,34.906,2.105],[17.896,-6.494,2.174]
]
export function planRev(l:Layout,plan:Plan){
  if(!revPublic(l.b))return false
  l.origin=revOrigin;l.yaw=revYaw
  for(const [u,v,w] of revEntries)entry(l,plan,revWorld(u,v),w)
  return true
}

// Over Laurel Creek the 68 m covered walk has exits on both sides
// immediately south of the span, plus one at the far residence landing.
const start=revWorld(9.2245,34.906),angle=revYaw-Math.atan2(1.812,2.357)
export const revWalk={
  x:start[0],z:start[1],a:angle,half:Math.hypot(2.357,1.812)*.5,
  side:42.251,south:65.347,end:68.163
}
export const revDeck=(u:number,v:number)=>local(...start,angle,u,v)
export const revStation=(x:number,z:number)=>local(0,0,-angle,x-start[0],z-start[1])
export const revHeight=(v:number)=>revBase+.024-.164*clamp(v/7,0,1)-.168*clamp((v-45)/20,0,1)
export function revFloor(x:number,z:number){
  if(x< -965||x> -954||z< -15||z>55)return
  const [u,v]=revStation(x,z)
  if(v< -.029||v>revWalk.end)return
  if(Math.abs(u)<=revWalk.half+.069)return revHeight(v)
}
