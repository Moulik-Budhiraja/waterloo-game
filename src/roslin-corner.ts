import {inRing,type Ring} from './geo.ts'
import type {PavingArea} from './paving-rings.ts'

// Northeast corner of Roslin North and Erb West. Spring 2026 Waterloo
// orthophoto, layer 44. The painted edges locate the flush section.
// Keep the driveway open beyond the Roslin end of the return.
const erb:Ring=[[823.44,934.12],[821.73,934.97],[820.35,935.37],[819.16,935.51],[818.14,935.49]]
export const roslinDrop:Ring=[erb.at(-1)!,[817.1,935.35],[816.04,935.09],[815.06,934.71],[814.15,934.22],[813.48,933.75]]
const roslin:Ring=[roslinDrop.at(-1)!,[812.69,933.02],[811.93,932.11]]
const face:Ring=[...erb,...roslinDrop.slice(1),...roslin.slice(1)]
const street:Ring=[...face,[810.18,930.22],[808.98,930.88],[814.15,939.48],[816,939.94],[824.68,936.01]]
const apron:Ring=[...face,[812.05,931.32],[813.41,931.14],[814.31,932.19],[815.39,932.95],
  [816.54,933.35],[817.7,933.48],[818.78,933.4],[819.92,933.08],[822.32,931.73],[823.76,933.91]]

export function roslinSurface(x:number,z:number){
  if(x<808||x>825||z<930||z>940)return
  return inRing(x,z,street)?'asphalt':inRing(x,z,apron)?'concrete':undefined
}

export function roslinMask(pavingArea:PavingArea){
  const area=pavingArea('p.x>808.&&p.x<825.&&p.y>930.&&p.y<940.')
  return `
if(${area.test}){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5),road=0.,walk=0.;
  ${area.paint(street,'road')}${area.paint(apron,'walk')}
  float area=min(1.,road+walk);
  r=r*(1.-area)+road;g*=1.-area;b=b*(1.-area)+area-road;
}
`
}

export function roslinCurb(line:Ring):Ring|undefined{
  const [x,z]=line[0],[u,v]=line.at(-1)!
  if(u===823.44&&v===934.12)return [...line.slice(0,-1),...erb]
  if(x===814.35&&z===938.32)return roslin
}

// Survey inputs used by the ground compiler.
export const groundSurvey={street,apron}
