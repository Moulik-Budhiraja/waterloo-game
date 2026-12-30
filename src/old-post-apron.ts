import {inRing,nearLine,type Ring} from './geo.ts'
import type {PavingArea} from './paving-rings.ts'

// Spring 2026 layer 44. Project the driveway mouth onto the existing
// two curb segments, retaining the bend and tapering on the straights.
const apron:Ring=[[-1230.53,302.16],[-1228.94,303.4],[-1226.32,304.52],
  [-1228.747,308.898],[-1232.826,306.137]]

export function oldPostEntrance(line:Ring){
  if(line[0][0]!==-1281.47||line[0][1]!==261.85)return
  const i=line.findIndex(([x,z])=>x===apron[1][0]&&z===apron[1][1])
  if(i<2||line[i+1]?.[0]!==-1224.37)return
  // The previous sample is too close for the standard 1.12 m taper.
  return {before:[...line.slice(0,i-1),apron[0]],flush:apron.slice(0,3),after:[apron[2],...line.slice(i+1)]}
}

// Footsteps include the 358 mm concrete gutter drawn by the curb mesh.
const paved:Ring=[apron[0],[-1230.30984,301.87770],[-1228.75652,303.08910],
  [-1226.17928,304.19082],...apron.slice(2)]
const edge=[...paved,paved[0]]
export function oldPostApron(x:number,z:number,margin=0){
  return x> -1233.2&&x< -1225.8&&z>301.5&&z<309.2&&
    (inRing(x,z,paved)||(margin>0&&nearLine(x,z,edge,margin)))
}

export function oldPostMask(pavingArea:PavingArea){
  const area=pavingArea('p.x> -1233.&&p.x< -1226.&&p.y>302.&&p.y<309.')
  return `
float oldPost=0.;
if(${area.test}){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  ${area.paint(apron,'oldPost')}
  r*=1.-oldPost;g*=1.-oldPost;b=mix(b,1.,oldPost);
}
`
}

export const oldPostPanels=`
if(oldPost>0.){
  // Place the joint along the street edge of the two-metre sidewalk.
  vec2 uv=mat2(.828104,-.560574,.560574,.828104)*(p-vec2(-1229.665,305.861));
  walk=mix(walk,vec3(.52,.51,.48)*concreteSlabs(uv,2.46),oldPost);
}
`

// Survey inputs used by the ground compiler.
export const groundSurvey={paved}
