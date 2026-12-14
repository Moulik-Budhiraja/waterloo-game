import {local,type Pt,type Ring} from './geo.ts'
import type {Block} from './data.ts'
import type {Layout,Plan,Entrance} from './layout.ts'
import {entry} from './west-openings.ts'

// Unit C opens onto the north car park at 419 Phillip Street. Register
// the municipal footprint to the long south and west roof edges in the
// spring laser survey, then use its NW corner as the local datum.
export const clinicId=133938874,clinicBase=11.139,clinicYaw=.43186
export const clinicOrigin:Pt=[-99.389,-1067.542]
export const clinicWorld=(u:number,v:number)=>local(...clinicOrigin,clinicYaw,u,v)
export const clinicLocal=(x:number,z:number)=>local(0,0,-clinicYaw,x-clinicOrigin[0],z-clinicOrigin[1])
export const clinicPublic=(b:Block)=>b.id===clinicId&&b.ref==='WEI'&&!!b.visit
export const clinicOutline:Ring=[
  [0,0],[0,31.26],[37.695,31.26],[37.695,37.78],[92.332,37.78],[92.332,28.47],
  [91.034,28.47],[91.034,13.137],[83.652,13.137],[83.652,-4.833],[60.426,-4.833],
  [60.426,.684],[38.083,.684],[38.083,0]
]
// The film's clear height is measured from finished floor. The door
// bank, unlike the interior, starts at the structural datum.
export const clinicDoor={u:16.698,w:1.918,h:2.138+.025}
export const clinicRear:Pt=[34.611,2.684]
export const lobbyX=clinicRear[0],lobbyZ=clinicRear[1],lobbySouth=7.478
export const clinicShop={u:lobbyX+6.098,left:3.543,right:10.915,deep:8.754}
export const clinicCeiling=2.924
export const clinicInside:Ring=[
  [clinicDoor.u-1.029,0],[clinicDoor.u-1.029,lobbySouth],
  [clinicShop.u,lobbySouth],[clinicShop.u,clinicShop.right],[clinicShop.u+clinicShop.deep,clinicShop.right],
  [clinicShop.u+clinicShop.deep,clinicShop.left],[clinicShop.u,clinicShop.left],
  [clinicShop.u,lobbyZ+2.41],[lobbyX,lobbyZ+2.41],[lobbyX,0]
]
export function clinicEntries(l:Layout,plan:Plan){
  if(!clinicPublic(l.b))return false
  l.origin=clinicOrigin;l.yaw=clinicYaw
  const d:Entrance|undefined=entry(l,plan,clinicWorld(clinicDoor.u,0),clinicDoor.w)
  if(d)d.height=clinicDoor.h
  return true
}

// The two forecourt blocks are parallel to the facade. The outside
// banks use diagonals. The centre lines, paint and vehicle envelopes
// share one surveyed set of stalls. Slots index from west or north.
export const clinicRows=[
  {x:.054,z:-3.561,pitch:2.779,n:4,dx:0,dz:-1,w:11.031,v:0,paired:true,filled:[0,1,4,6]},
  {x:18.043,z:-3.534,pitch:2.78,n:4,dx:0,dz:-1,w:11.035,v:0,paired:true,filled:[6,7],accessible:[0,1,4,5]},
  {x:-21.996,z:-26.843,pitch:2.819,n:25,dx:1,dz:0,w:0,v:5.51,filled:[4,12,14,16,18,19,21,22]},
  {x:-14.215,z:-10.23,pitch:3.957,n:14,dx:0,dz:1,w:4.082,v:4.002,filled:[0,1,2,3,5,7,9,10,12]},
  {x:-14.215,z:-10.23,pitch:3.957,n:14,dx:0,dz:1,w:-4.18,v:4.014,filled:[5,6]},
  {x:.11,z:32.054,pitch:2.754,n:13,dx:1,dz:0,w:0,v:5.514,filled:[0,2,3,4,5,6,7,8,9,10,11,12]},
  {x:107.096,z:-12.69,pitch:3.961,n:11,dx:0,dz:1,w:-4.149,v:4.097,filled:[0,1,2,3,4,5,6,7,8,9,10]}
]
