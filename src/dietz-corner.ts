import {inRing,type Ring} from './geo.ts'
import {ringMask} from './tatham-lot.ts'

// Northeast corner of Erb West and Dietz North, ordered from Erb toward Dietz.
// City spring 2026 orthophoto, layer 44. The north end eases back to
// the mapped road edge. The crossing lands on the lowered middle arc.
const erb:Ring=[[659.87,1031.9],[658.57,1032.54],[657.07,1032.83],[655.77,1032.69]]
export const dropped:Ring=[erb.at(-1)!,[654.47,1032.55],[653.45,1032.28],[652.57,1031.91],[651.27,1031.0]]
const dietz:Ring=[dropped.at(-1)!,[650.42,1030.405],[649.74,1029.63],[649.09,1028.59],[648.45,1027.59],[647.72,1026.7],[646.87,1026.02],[645.86,1025.51],[644.6,1025.08],[643.57,1024.72]]
const face:Ring=[...erb,...dropped.slice(1),...dietz.slice(1)]
const road:Ring=[...face,[642,1026],[644,1033],[646,1038],[650,1040],[660,1034]]
const walk:Ring=[...face,[644.55,1025.02],[645.7,1025.27],[646.84,1025.35],[648.21,1025.22],[649.12,1024.98],[651.25,1027.1],[652.84,1028.96],
  [654.2,1029.81],[655.84,1030.36],[657.46,1030.44],[659.35,1029.85]]

export function dietzSurface(x:number,z:number){
  if(x<642||x>660||z<1022||z>1040)return
  return inRing(x,z,road)?'asphalt':inRing(x,z,walk)?'concrete':undefined
}
export const dietzMask=`
if(p.x>642.&&p.x<660.&&p.y>1022.&&p.y<1040.){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5),streetEdge=0.,landing=0.;
  ${ringMask(road,'streetEdge')}${ringMask(walk,'landing')}
  float area=min(1.,streetEdge+landing);
  r=r*(1.-area)+streetEdge;g*=1.-area;b=b*(1.-area)+area-streetEdge;
}
`

export function dietzCurb(line:Ring):Ring|undefined{
  const [x,z]=line[0],[u,v]=line.at(-1)!
  if(Math.hypot(u-659.87,v-1031.9)<.05)return [...line.slice(0,-1),...erb]
  if(Math.hypot(x-650.29,z-1036.36)<.05)return dietz
}
