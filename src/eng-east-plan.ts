import {wright,pollock} from './eng-south-plan.ts'
import {two} from './eng-two-plan.ts'
import {three,cim,machineShop} from './eng-three-plan.ts'
import {stcBays} from './stc-plan.ts'
import {scienceSections} from './science-plan.ts'
import {geology} from './eng-sciences-plan.ts'
import {optics,setback} from './eng-physics-plan.ts'
import type {Block} from './data.ts'
import type {Entrance,Layout,Plan} from './layout.ts'
import {clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import {dcWorld,dcYaw} from './davis-plan.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// The drawing stacks use the grid through the Davis Centre. The survey
// strip at the museum is 43 cm east and 18 cm south of the old outline.
export const courtPiers:Pt[]=[[-64.936,112.713],[-64.936,119.759],[-58.17,112.713],[-58.17,119.759]]
export const earthOrigin=dcWorld(.43,.177)
export const earthWorld=(x:number,z:number)=>local(...earthOrigin,dcYaw,x,z)
export const earthLocal=(x:number,z:number)=>local(0,0,-dcYaw,x-earthOrigin[0],z-earthOrigin[1])
export type EastSection={
  ref:string
  origin:Pt
  grade:Ring
  outline:(n:number)=>Ring
  base:number
  roof:number
  stops:number[]
  first:number
  // local x, z, opening width, floor, local change of grade
  doors:number[][]
}

// The covered path from Physics to the service court crosses above
// corridor 1820. The southern wing is carried on piers two levels up.
const north:Ring=[
  [-47.86,54.78],[-47.86,65.49],[-51.83,65.49],[-51.83,108.227],
  [-48.4,108.227],[-48.4,110.77],[-49.92,110.77],[-49.92,120.18],
  [-46.37,120.18],[-46.37,119.29],[-42.5,119.29],[-42.5,114.58],
  [2.883,114.58],[2.883,90.145],[.169,90.145],[.169,59.25],
  [-18.373,59.25],[-18.373,55.7],[-21.977,55.7],[-21.977,57.132],
  [-26.945,57.132],[-26.945,54.78]
]
const first:Ring=[
  ...north.slice(0,3),[-51.83,83.94],[-49.773,83.94],[-49.773,108.227],
  [-59.493,108.227],[-59.493,106.955],[-71.92,106.955],
  [-71.92,110.764],[-49.73,110.764],[-49.73,112.557],[-42.5,112.557],
  ...north.slice(11)
]
const basement:Ring=[
  [-49.775,85.556],[-49.775,103.58],[-43.153,104.77],[-40.115,104.77],
  [-40.115,105.917],[-30.288,105.917],[-30.288,108.982],[-35.064,108.982],
  [-35.064,111.282],[-39.31,111.282],[-39.31,114.58],[-11.2,114.58],
  [-11.2,108.12],[-15.067,108.12],[-15.067,92.773],[-21.21,92.773],
  [-21.21,86.16],[-28.358,86.16],[-28.358,98.044],[-32.759,98.044],
  [-32.759,89.38],[-38.5,86.871],[-44.151,85.593]
]
const upper:Ring=[
  [-51.83,55.77],[-51.83,107.779],[-61.294,107.779],[-61.294,106.977],
  [-71.92,106.977],[-71.92,110.42],[-65.219,110.42],[-65.219,125.372],
  [-42.5,125.372],[-42.5,114.58],...north.slice(12,15),
  [.169,55.77],[-22.39,55.77],[-22.39,54.79],[-29.29,54.79],[-29.29,55.77]
]
// At the fourth floor, offices overlook the glazed museum roof. A
// continuous south corridor reaches the smaller wing above the arcade.
const fourth:Ring=[
  upper[0],[-51.83,80.931],[-24.95,80.931],[-24.95,107.603],[-65.219,107.603],
  ...upper.slice(7)
]
// The open terrace and planted court sit above 2028 and 2031.
export const gallerySoffit:Ring=[
  upper[0],[-51.83,90.315],[-34.614,90.315],[-34.614,107.779],...upper.slice(2)
]
const top:Ring=[
  [-51.73,55.79],[-51.73,76.73],[-48.319,76.73],[-48.319,81.017],
  [-25.364,81.017],[-25.364,114.39],[.513,114.39],[.513,55.79]
]
export const museum:EastSection={
  ref:'EIT',origin:earthOrigin,grade:north,base:1.32,roof:26.755,first:0,
  stops:[-3.006,0,3.935,8.053,12.134,16.182,20.03],
  outline:n=>n===0?basement:n===1?first:n===2?north:n===5?top:n===4?fourth:upper,
  doors:[[-20.05,55.7,1.718,1,.744],[-47.844,120.18,1.799,2],[-48.4,109.4,1.777,2],
    [-50.197,108.227,1.487,2]]
}
export const earthChem:EastSection={...geology,origin:earthOrigin}
export const physics:EastSection={...optics,origin:earthOrigin}
export const engineeringTwo:EastSection={...two,origin:earthOrigin}
export const engineeringThree:EastSection={...three,origin:earthOrigin}
export const manufacturing:EastSection={...cim,origin:earthOrigin}
export const carlPollock:EastSection={...pollock,origin:earthOrigin}
export const douglasWright:EastSection={...wright,origin:earthOrigin}
export const eastSections:EastSection[]=[museum,earthChem,physics,engineeringTwo,engineeringThree,manufacturing,carlPollock,douglasWright,...scienceSections.map(s=>({...s,origin:earthOrigin}))]
export const insetMuseum=(b:Block)=>b.ref==='EIT'&&b.p.length===museum.grade.length+4
export function eastOutline(s:EastSection,n:number,b:Block){
  const p=s.outline(n)
  return insetMuseum(b)&&n>0&&n<=3?setback(p):p
}
export function eastSection(b:Block){
  return b.survey?eastSections.find(q=>q.ref===b.ref&&(q.grade.length===b.p.length||insetMuseum(b))):undefined
}
export function eastLevel(s:EastSection,n:number){
  return s.stops[n-s.first]
}
export function eastFloors(s:EastSection){
  return s.stops.slice(1).map((_,j)=>j+s.first)
}
export function eastEntries(l:Layout,plan:Plan){
  const s=eastSection(l.b)
  if(!s)return false
  l.origin=s.origin;l.yaw=dcYaw
  if(s.ref==='STC')stcBays(l)
  for(const [u,v,w,n,rise=0] of s.doors){
    const p=local(...l.origin,l.yaw,u,v)
    const d:Entrance|undefined=n===1?entry(l,plan,p,w):exteriorOpening(l,plan,p,w,n,s.base+eastLevel(s,n)+rise+.025)
    if(!d)throw Error('Missing '+s.ref+' entrance '+p)
    if(n===1&&rise)d.rise=rise
    if(s===museum&&u< -50&&'label' in d)d.label='ROOF GARDEN'
  }
  l.shellLimits=(e,i)=>{
    // A basement can extend under a plaza or a recess in the ground
    // façade. Its perimeter is built from its own slab, so a ground-floor
    // panel above it must end at the underside of the entrance storey.
    const below=s.first<1&&s.outline(0)!==s.grade&&[.16,.5,.84].some(t=>{
      const [x,z]=local(...e.a,e.yaw,e.length*t,0)
      return inRing(...local(0,0,-l.yaw,x-l.origin[0],z-l.origin[1]),s.outline(0))
    })
    const lower=s.base-(below?.436:12),top=s.base+eastLevel(s,2)
    // The Coutts passage approaches 1501 below the raised west lawn.
    if(s===douglasWright&&i===s.grade.length-1)return [s.base+2.468,top]
    if(s===engineeringThree)return [lower,s.base+eastLevel(s,3)-.34]
    // The stair from E2 descends beneath this section of the wall.
    if(s===engineeringTwo&&i===6)return [s.base+1.067,top]
    if(s===engineeringTwo&&e.door?.height)return [lower,machineShop-.227]
    // The PHY lift landing projects over EIT's lower museum corridor.
    // Stop its three return walls at the underside of the landing.
    if(s===physics&&i>=s.grade.length-4&&i<s.grade.length-1)return [s.base-.436,top]
    if(s===museum){
      if(i===4||i===3)return [top-.324,s.base+eastLevel(s,3)]
      if(i>=5&&i<=10)return [lower,s.base+eastLevel(s,3)]
    }
    if(s===earthChem&&i>=11&&i<=13)return [top-.325,s.base+eastLevel(s,3)]
    return [lower,top]
  }
  return true
}
// Four steps at the Domtar foyer and the parallel accessible ramp lead
// down from the north entrance into the exhibition hall.
export function domtarFloor(x:number,z:number){
  if(x< -27.616||x> -18.283||z>69.58)return 0
  if(x< -25.698-(z-59.673)*.076)return .744*clamp((68.424-z)/8.672,0,1)
  return .744*clamp((66.63-z)/1.229,0,1)
}
