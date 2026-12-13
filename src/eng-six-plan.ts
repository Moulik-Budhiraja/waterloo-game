import {local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {engWorld,engYaw} from './eng-plan.ts'

// Fourteen cross-sections across the two long parapets and twelve over
// the ends locate the centre independently of the doorway survey.
export const sixOrigin=engWorld(28.54,-54.699)
export const sixYaw=engYaw-.0014
export const sixWorld=(x:number,z:number)=>local(...sixOrigin,sixYaw,x,z)
export const sixLocal=(x:number,z:number)=>local(0,0,-sixYaw,x-sixOrigin[0],z-sixOrigin[1])
export const sixRise=4.32
export const sixBase=6.29
export const sixPortal:Pt=[-26.202,13.754]
export const sixFloor:Ring=[
  [-28.422,-13.697],[-28.422,13.754],[-21.936,13.754],[-21.936,18.336],
  [21.107,18.336],[21.107,12.154],[28.37,12.154],[28.37,-12.092],
  [21.107,-12.092],[21.107,-18.278],[-21.936,-18.278],[-21.936,-13.697]
]
export const sixFootprint:Ring=[
  sixFloor[0],sixFloor[1],[-27.079,13.754],[-27.079,16.871],[-22.673,16.871],[-22.673,13.754],
  ...sixFloor.slice(2),[-22.673,-13.697],[-22.673,-16.818],[-27.079,-16.818],[-27.079,-13.697]
]
export const sixMapped=(l:Layout)=>l.b.ref==='E6'&&l.edges.length===sixFootprint.length
export function sixEntries(l:Layout,plan:Plan){
  if(!sixMapped(l))return false
  l.yaw=sixYaw;l.origin=sixOrigin
  // The two automatic pairs are the public entrances. Additional
  // outward-swinging leaves in the four corner stairs are exit only.
  for(const i of [3,17]){
    const e=l.edges[i],t=e.length*.5
    const d={x:e.x,z:e.z,w:1.869,t,edge:i,yaw:e.yaw,official:true}
    e.door=d;l.doors.push(d);plan.entries.add(d,e.x,e.z,7)
  }
  return true
}
