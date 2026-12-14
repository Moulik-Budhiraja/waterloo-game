import {clamp,local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// The four square roof plant rooms register the six floor sheets to
// the city grid. The two light wells were held back as checks.
export const mcOrigin:Pt=[-151.60694645,-229.60639923],mcYaw=.464153792
export const mathWorld=(u:number,v:number)=>local(...mcOrigin,mcYaw,u,v)
export const mathLocal=(x:number,z:number)=>local(0,0,-mcYaw,x-mcOrigin[0],z-mcOrigin[1])
export const mcGrade=.057,mcHeights=[-3.925,0,3.891,7.791,11.706,15.868,19.509,23.356]
export const mcLevel=(n:number)=>mcGrade+.025+mcHeights[n]
export const mcWell:Pt=[-.032,-24.303],mcCourt:Pt=[-.038,5.393]
export const mcSpan=17.73
export const mcLifts:[number,number,number,string][]=[
  [-32.135,16.305,Math.PI/2,'South A'],[-32.135,19.214,Math.PI/2,'South B'],
  [33.282,-32.476,-Math.PI/2,'North A'],[33.282,-29.409,-Math.PI/2,'North B']
]
const east:Ring=[[30.445,21.123],[30.445,17.267]]
const north:Ring=[[36.101,-27.731],[36.101,-34.122],[34.768,-34.122],[34.768,-34.775],
  [37.248,-34.775],[37.248,-38.448],[31.925,-38.448],[31.925,-38.384]]
const west:Ring=[[-29.485,-38.384],[-29.485,-33.477],[-27.197,-33.477],[-27.197,-32.551],[-30.639,-32.551],[-30.639,-29.032]]
const lift:Ring=[[-34.997,14.617],[-34.997,20.814],[-31.96,20.814],[-31.96,21.65],
  [-36.662,21.65],[-36.662,25.191],[-30.728,25.191],[-30.728,25.298]]
export const mcLower:Ring=[
  [-13.52,35.107],[-13.52,41.212],[19.231,41.212],[19.231,25.417],[21.459,25.417],[21.459,26.942],
  [29.147,26.942],[29.147,21.123],...east,[24.134,17.267],[24.134,-27.731],...north,
  [23.842,-38.384],[23.842,-43.421],[-23.797,-43.421],[-23.797,-38.384],...west,
  [-24.229,-29.032],[-24.229,14.617],...lift,[-19.34,25.298],[-19.34,35.107]]
export const mcMiddle:Ring=[
  [-20.448,25.298],[-20.448,41.954],[20.528,41.954],[20.528,25.417],...mcLower.slice(4,-2)]
// The enclosed link turns alongside the stair. Its last bay belongs to
// the third floor only. The double doors into the hall are behind it.
export const mcThird:Ring=[[-20.448,28.616],...mcMiddle.slice(1),[-28.502,25.298],[-28.502,28.616]]
export const mcUpper:Ring=[
  [-24.398,42.327],[24.238,42.327],[24.238,26.942],[29.147,26.942],[29.147,21.123],...east,
  [30.058,17.267],[30.058,-27.731],...north,[26.685,-38.384],[26.685,-45.123],[-26.859,-45.123],[-26.859,-38.384],
  ...west,[-30.241,-29.032],[-30.241,14.617],...lift,[-24.398,25.298]]
export const mathStairs={x:-19.34,z:32.086,base:2.085,span:9.059,top:6.886,run:4.189,steps:12}
export const mathEnd=mathStairs.x-mathStairs.top-mathStairs.run
export const mathSouth:Pt=[-15.581,35.107]
export const mathEast:Pt=[23.445,26.942]
export const mathBridge={SLC:[-23.797,-39.979],QNC:[-27.072,28.616]} as const
// Door centre, outward normal, landing depth, clear stair width, run,
// street level, floor and number of risers. Both front doors descend.
export interface Approach {x:number;z:number;a:number;top:number;span:number;run:number;base:number;n:number;steps:number;w:number;offset?:number}
export const mathApproach:Approach[]=[
  {...mathStairs,a:-Math.PI*.5,n:2,w:3.746,offset:-1.936},
  {x:-23.797,z:-39.979,a:-Math.PI*.5,top:1.998,span:2.697,run:4.185,base:1.993,n:2,steps:12,w:1.882},
  {x:30.476,z:-38.384,a:Math.PI,top:1.482,span:2.912,run:3.628,base:2.184,n:2,steps:11,w:1.821},
  {x:mathSouth[0],z:mathSouth[1],a:0,top:7.146,span:3.617,run:3.219,base:1.909,n:1,steps:11,w:3.528},
  {x:mathEast[0],z:mathEast[1],a:0,top:1.137,span:3.18,run:2.306,base:1.433,n:1,steps:8,w:1.876}
]
export function mathEntries(l:Layout,plan:Plan){
  for(const s of mathApproach){
    const p=mathWorld(s.x,s.z)
    if(s.n===1)entry(l,plan,p,s.w)
    else exteriorOpening(l,plan,p,s.w,2,mcLevel(2))
  }
}
export function stairLocal(s:Approach,u:number,v:number){return local(s.x,s.z,s.a,u+(s.offset??0),v)}
export function stepHeight(x:number,z:number){
  if(x<-210||x>-88||z< -295||z> -164)return
  const [u,v]=mathLocal(x,z)
  for(const s of mathApproach){
    const [p,q]=local(0,0,-s.a,u-s.x,v-s.z)
    if(q<-.061||q>s.top+s.run+1.118||Math.abs(p-(s.offset??0))>s.span/2+.044)continue
    return mcLevel(s.n)+clamp((q-s.top)/s.run,0,1)*(s.base-mcLevel(s.n))
  }
  if(u>=-31.03&&u< -16.687&&v>=35.238&&v<40.541)
    return mcLevel(1)+clamp((-u-17.39)/13.637,0,1)*(1.998-mcLevel(1))
}
export function mathLanding(x:number,z:number){
  if(x<-210||x>-88||z< -295||z> -164)return false
  const [u,v]=mathLocal(x,z)
  return mathApproach.some(s=>s.n===2&&Math.hypot(u-s.x,v-s.z)<s.w*.5+.227)
}
