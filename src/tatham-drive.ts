import type {PavingArea} from './paving-rings.ts'
import {inRing,type Pt,type Ring} from './geo.ts'
import {paint,white} from './streets-paint.ts'
import type {CampusProps} from './site.ts'
import {lotAt,lotUv,toLot} from './tatham-lot.ts'
import {eastReturn,forkAsphalt,forkPaving,forkSurvey,loopSurvey,loopWalk,northReturn,southReturn,yardEdge} from './tatham-fork.ts'

// The drive south of the Tatham Centre lot, its west walk, the bend that joins
// it and the junction with Ring Road. Edges are from the city's spring 2026
// aerial in the lot's own axes: u across the drive, v south from the pavers.
// Ring Road itself keeps its mapped line, so the outer ends ease onto that.
// West of the bend the road continues in tatham-fork.ts.
// Survey: tools/world/findings/fix-model-campus-bin-1.

// Kerb faces, road on the right going south on the west side.
export const west:Ring=[[0,28.4],[0,33],[.1,38],[.2,44],[.28,48],[.33,52],[.43,58],[.54,62],[.62,66],[.66,70],[.62,72],[.58,73.3]]
const corner:Ring=[[.58,73.3],[.4,74.2],[-.15,75],[-.8,75.5],[-1.6,75.85]]
const bendNorth:Ring=[[-1.6,75.85],[-3,76.08],[-4.5,76.05],[-6.75,75.82],[-9.25,75.68],[-11.75,75.7],[-14,76.08],[-16.25,76.58],[-18.75,77.2],[-21.25,78.2],[-25,79.98],[-26.6,80.65]]
const sidePath:Ring=[[-26.6,80.65],[-28,81.25],[-30.6,82.65]]
const bendSouth:Ring=[...eastReturn,[-28,88.45],[-26.6,87.55]]
const steps:Ring=[[-26.6,87.55],[-25.75,87.05],[-23.75,86.1],[-23.1,85.75]]
const bendEast:Ring=[[-23.1,85.75],[-21.75,85.1],[-19.25,84.15],[-17.25,83.5],[-13,82.25],[-9.5,81.8],[-8,81.8],[-6,82],[-4.25,82.35],[-2.5,82.9],[-1,83.5],[0,84.3],[1,85.2],[1.5,86.1],[1.9,87.3]]
const tip:Ring=[[1.9,87.3],[2.05,88.4],[1.85,89.7],[1.4,90.75]]
const ramp:Ring=[[17.6,75.05],[16,75.55],[14.3,75.9]]
// From the ramp round the planted corner and north to the crossing.
export const east:Ring=[[14.3,75.9],[13,75.75],[11.6,75.2],[10.5,74.6],[9.75,74],[8.9,73],[8.2,72],[7.62,71],[7.25,70],[7.02,69],[6.9,67.8],[6.85,66],[6.75,62],[6.7,58],[6.6,52],[6.5,48],[6.48,44],[6.42,38],[6.36,33],[6.6,28.5]]
// Ring Road kerbs that run on into this junction, named by the mapped end that
// stands in it. The survey takes over from there.
const northeast:Ring=[[21.5,71.5],[20,73.2],[18.8,74.35],[17.6,75.05]]
const southeast:Ring=[[23.51,92.74],[22.3,90.3],[21.4,88.7],[20.85,87.25],[20.7,85.6]]
const southwest:Ring=[[8.9,96.3],[10.4,95.2],[12,94.75],[13.6,94.7],[15.1,95.05],[16.4,95.9],[17.6,97.2],[18.5,98.7],[19.4,100.2]]
const joins:[Pt,(line:Ring)=>Ring][]=[
  [[15.49,77.13],l=>[...l.slice(0,5),...northeast]],
  [[3.42,89.11],l=>[tip.at(-1)!,...l.slice(1)]],
  [[21.17,84.21],l=>[...southeast,...l]],
  [[10.46,94.71],l=>[...l.slice(0,-1),...southwest]]
]
// Undefined when the mapped kerb does not reach this junction.
export function joined(line:Ring):Ring|undefined{
  const ends=[line[0],line.at(-1)!].map(q=>lotUv(...q))
  const hit=joins.find(([q])=>ends.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.1))
  return hit?.[1](line.map(q=>lotUv(...q)))
}
export const kerbs:Ring[]=[west,bendNorth,northReturn,southReturn,bendSouth,bendEast,east]
export const flush:Ring[]=[corner,sidePath,yardEdge,steps,tip,ramp]

export const asphalt:Ring[]=[ // reaches past the survey wherever it meets mapped road
  // Starts inside the lot's own asphalt, so no seam shows between the two.
  [[0,32.5],...west.slice(1),[.6,80],[9,80],...east.slice(4,-1),[6.385,32.5]],
  [...corner,...bendNorth,...sidePath,[-28,88.45],...steps,...bendEast,[6,86],[6,74]],
  // The mouth, across the old walk to the middle of Ring Road.
  [[0,76],...bendEast.slice(-4),...tip,[.17,92.34],[-3.6,96.1],[4.8,96.7],[25.5,77],[26.27,66.44],[23.13,69.56],...northeast,...ramp,...east.slice(0,10),[6,74]],
  // The way into the south lot eases back to the mapped drive by the gate.
  [[6.2,98.9],[7.04,98.08],...southwest,[22.9,103.6],[26.5,100],...southeast,[21.17,84.21],[24.5,80.95],[15,83],[4.8,93.5]],
  forkAsphalt
]
const concrete:Ring[]=[
  [[-.9,30.3],[-2.65,30.3],[-2.62,33],[-2.57,38],[-2.5,44],[-2.4,48],[-2.35,52],[-2.25,58],[-2.15,62],[-2.1,66],[-2.05,69],[-2.15,72],[-2.4,73.5],[.8,74.3],[1.5,73],[1.5,32.5],[-.9,32.5]],
  [[22.6,82.75],[24.25,84.45],[23.45,85.5],[23.5,86.8],[24.04,88.5],[25.6,90.45],[23.51,92.74],[21.6,90.3],[20,87],[20.4,84.9]],
  [[-27,87.1],[-23.4,85.4],[-20.3,88.6],[-19.8,89.2],[-21.2,91.2],[-22.4,90.6],[-26.4,87.4]],
  loopWalk
]
// The walk round the bend and both ends of the Ring Road walk are unit pavers.
const paving:Ring[]=[
  [[.8,74.3],[-2.4,73.5],[-5.5,73.3],[-7.5,73],[-10,72.9],[-12.5,73.2],[-15,73.6],[-17.5,74.1],[-20,74.9],[-22.6,75.75],[-23.6,76],[-25.3,75.1],[-28.9,73.1],[-29.6,76],[-29.5,78.8],[-31,79],[-31.3,83.2],[-20,79.5],[-5,78],[2,77]],
  [[1.75,87.2],[0,89],[-1.5,90.65],[-3,92.25],[-3.4,92.7],[-3.4,96.5],[1,93],[3,89]],
  [[13.75,75.4],[14.9,73.8],[17.1,71.5],[19.1,69.7],[22,67.6],[24.7,65.6],[25.6,67.3],[22,73],[18,76.5],[14,76.5]],
  forkPaving
]
const beds:Ring[]=[
  // Wider than the survey, so it meets the lot's own mulch without a line.
  [[6,32],[9,32],[9,43],[6,43]],
  // Continue the lot bed to the west loop. Its east edge is under concrete.
  [[7,30],[18,30],[13,36],[11.5,40],[11.5,43],[7,43]],
  // The campus sign bed on the corner.
  [[6.5,65.7],[7.9,65.2],[10,64.5],[12.5,64.3],[15,64.7],[16.5,65.9],[18,68],[19.1,69.7],[17.1,71.5],[14.9,73.8],[13.75,75.4],[13.8,76.2],[6.5,73]]
]
// Only ground inside these is replaced. Everything left over is lawn.
export const surveyed:Ring[]=[
  [[-3.2,30.4],[-1,30.4],[-1,32.6],[8,32.6],[8,64.6],[10,64],[12.5,63.8],[15.2,64.2],[16.9,65.6],[18.4,67.6],[19.2,69],[21.9,67],[24.5,65],[25.2,67.5],[23.4,75.66],[3.6,95.2],[-3,95.45],[-3,91.4],[-.3,88.3],[0,85.6],[-2.8,84],[-9,83],[-13,83.4],[-17,84.6],[-20,88.5],[-19.7,89.2],
    [-21,91],[-20.9,92.7],[-22.9,92.7],[-26.6,89.2],[-28.6,89.6],[-31.2,82.6],[-31,78.9],[-29.4,78.8],[-29.5,76],[-28.8,73.1],[-25.2,74.5],[-23.5,75.4],[-20,73.6],[-15,72.5],[-10,71.8],[-3.2,71.6]],
  [[7.04,98.3],[10,97.6],[13.5,96.6],[15.6,98.2],[18.8,101.2],[21.6,103.2],[24.9,99.9],[23.51,92.9],[26,90.45],[24.4,88.4],[23.8,86.8],[23.8,85.6],[24.6,84.4],[22.7,82.6],[15,84.5],[6,94.5]],
  forkSurvey,loopSurvey
]
export const driveRings={surveyed,asphalt,concrete,paving,beds}
export type Surface='asphalt'|'concrete'|'pavers'|'bed'|'lawn'
export function driveGround(x:number,z:number):Surface|undefined{
  if(x<box[0]||z<box[1]||x>box[2]||z>box[3])return
  const [u,v]=lotUv(x,z),on=(rings:Ring[])=>rings.some(r=>inRing(u,v,r))
  if(!on(surveyed))return
  return on(asphalt)?'asphalt':on(concrete)?'concrete':on(paving)?'pavers':on(beds)?'bed':'lawn'
}
// World bounds of the surveyed ground, shared with the shader.
export const box=surveyed.flat().reduce((b,p)=>{
  const [x,z]=lotAt(...p)
  return [Math.min(b[0],x),Math.min(b[1],z),Math.max(b[2],x),Math.max(b[3],z)]
},[Infinity,Infinity,-Infinity,-Infinity])

// Mapped paint that the survey replaces: two short stop bars, and the part of
// the Ring Road centre line that crosses the mouth.
const bars:Pt[]=[[5.54,80.57],[4.46,70.36]]
export const gap:[Pt,Pt]=[[19.43,79.37],[5.27,93.41]]
export function repaint(p:Ring):Ring[]{
  const near=([x,z]:Pt,[u,v]:Pt)=>{const q=lotUv(x,z);return Math.hypot(q[0]-u,q[1]-v)<.1}
  if(p.length===2&&bars.some(b=>near(p[0],b)))return []
  const i=p.findIndex(q=>near(q,gap[0])),j=p.findIndex(q=>near(q,gap[1]))
  return i>0&&j>i?[p.slice(0,i+1),p.slice(j)]:[p]
}
// Both stop signs stood in the road once it had its true width. Their new
// places beside the bars are inferred: the aerial does not resolve a thin post.
const signs:[Pt,Pt][]=[[[1.96,70.11],[-2.55,71.35]],[[3.53,82.07],[.15,86]]]
export function signAt(x:number,z:number):Pt{
  const [u,v]=lotUv(x,z),hit=signs.find(([q])=>Math.hypot(u-q[0],v-q[1])<.1)
  return hit?lotAt(...hit[1]):[x,z]
}
export const stopBars:[Pt,Pt,number][]=[[[.86,71.25],[3.55,71.05],.46],[[1.45,85.05],[3.95,82.72],.4]]
// Centre lines, faded to a pale ochre.
const worn=0xd6b566
const lines:Ring[]=[[[3.46,66.6],[3.5,69.95]],[[-2,79.8],[-.2,80.35],[1.5,81],[3,81.9],[3.75,82.5]]]

export function tathamDrive(site:CampusProps,curb:(site:CampusProps,line:Ring,level?:number)=>void){
  const g=site.plan.terrain,at=([u,v]:Pt)=>lotAt(u,v)
  for(const k of kerbs)curb(site,k.map(at))
  for(const k of flush)curb(site,k.map(at),0)
  site.add(...lotAt(2,78),m=>{
    for(const [a,b,w] of stopBars)paint(m,g,at(a),at(b),w,white,.02)
    for(const l of lines)for(let i=1;i<l.length;i++)paint(m,g,at(l[i-1]),at(l[i]),.11,worn,.02)
  })
}

const f=(n:number)=>n.toFixed(4)
// Runs after the lot mask, which ends where this begins.
export function driveMask(pavingArea:PavingArea){
  const area=pavingArea(`p.x>${f(box[0])}&&p.x<${f(box[2])}&&p.y>${f(box[1])}&&p.y<${f(box[3])}`,toLot)
  const each=(rings:Ring[],name:string)=>rings.map(r=>area.paint(r,name,true)).join('')
  return `
if(${area.test}){
  vec2 lot=${toLot};
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5),zone=0.;${each(surveyed,'zone')}
  if(zone>.001){
  float road=0.,path=0.,unit=0.,bed=0.;${each(asphalt,'road')}${each(concrete,'path')}${each(paving,'unit')}${each(beds,'bed')}
  path*=1.-road;unit*=(1.-road)*(1.-path);bed*=(1.-road)*(1.-path)*(1.-unit);
  r=mix(r,road+bed,zone);g=mix(g,unit,zone);b=mix(b,path+bed,zone);
  }
}
`
}
