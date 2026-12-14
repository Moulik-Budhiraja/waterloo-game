import {local,type Pt} from './geo.ts'

// A common coordinate system for DC, the lecture halls and the CIM wing.
// The main glazed gallery runs along the z axis, positive toward Engineering.
export const dcOrigin:Pt=[-18.9657971,-259.80620666]
export const dcYaw=.463022251
export const dcWorld=(u:number,v:number)=>local(...dcOrigin,dcYaw,u,v)
export const dcLocal=(x:number,z:number)=>local(0,0,-dcYaw,x-dcOrigin[0],z-dcOrigin[1])
// The south-west return of Mathematics 4 fits around MC's projecting
// stair and lift tower. Use the same return on the enclosure and decks.
export const m4Plan:Pt[]=[
  [-94.131,-66.286],[-22.368,-66.286],[-22.368,-104.137],
  [-105.027,-104.137],[-105.027,-71.764],[-94.131,-71.764]
]
export const dcPlace=(ref?:string)=>ref==='DC'||ref==='CIM'
export const dcElevations=[-3.925,0,3.871,7.539,11.121]
export const atriumHeight=15.522
export const vaultHeight=15.681
export const gallerySides=[.708,43.016]

// The DC room polygons and outside footprint share an offset along the
// gallery. The laser centres of both auditoria lie on the same cross axis.
// Leave the independent CIM, Earth Sciences and E3 registrations alone.
export const dcShift=1.493
export const davisOrigin=dcWorld(0,dcShift)
export const davisWorld=(x:number,z:number)=>local(...davisOrigin,dcYaw,x,z)
export const davisLocal=(x:number,z:number)=>local(0,0,-dcYaw,x-davisOrigin[0],z-davisOrigin[1])
export const hallMid=21.859,hallZ=-58.085-dcShift
export const hallX=(x:number,s:number)=>s>0?x:2*hallMid-x
export const hallWidths=[12.482,8.465] as const
export const hallDepth=[45.604,66.104] as const
export const hallEaves=[5.627,3.963] as const
// Position, offset from centre, crown and top of the exposed beam.
export const hallRibs=[
  [49.306,12.625,7.537,7.139],
  [53.683,11.688,6.872,6.417],
  [59.348,10.515,6.18,5.756]
] as const
export const davisEntry={z:-38.796-dcShift,w:2.834,h:2.222}
export const ventZ=[-83.373,-58.034,-28.089,-8.057,11.785,33.039].map(z=>z-dcShift)
export const hallCorners=(s:number):Pt[]=>{
  const p=(k:0|1,sign:number):Pt=>[hallX(hallDepth[k],s),hallZ+hallWidths[k]*sign]
  return [p(0,s),p(1,s),p(1,-s),p(0,-s)]
}


// Level one at both galleries is the upper landing of the two halls.
// The short stair sections beside the teaching wall are ten treads long.
export const dais={rear:45.827,entry:5.534,pole:64.595,front:64.214,edge:65.079,depth:1.747,
  landing:1.535,foot:4.169,outlet:5.825,width:1.989,aisle:1.653}
export const deskRadius=[5.673,6.779,7.891,8.982,10.094,11.228,12.339,13.435,14.541,15.653,16.768]
export const deskLimit=[4.174,5.563,6.574,7.463,8.104,8.55,8.761,9.033,9.322,9.586,9.774]
export const deskRear=deskRadius.at(-1)!+1.112
export const davisPit=(s:number):Pt[]=>[
  [45.967,-12.243],[65.974,-8.301],[65.974,8.301],[45.967,12.243]
].map(([x,z])=>[hallX(x,s),hallZ+z])
