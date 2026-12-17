import {inRing,type Ring} from './geo.ts'
import {ringMask} from './tatham-lot.ts'

// Southwest parking entrance on Amos. Spring 2026 city aerial, layer 44.
// Fit the measured mouth to the existing curb and keep its change of bearing.
const drop:Ring=[[-742.12,1005.54],[-739.65,1008.64],[-736.73,1012.17]]
const apron:Ring=[...drop,[-739.4,1013.87],[-744.44,1007.63]]

export function amosEntrance(line:Ring){
  if(line[0][0]!==-763.64||line[0][1]!==978.55)return
  const i=line.findIndex(([x,z])=>x===drop[0][0]&&z===drop[0][1])
  if(i<1||line[i+1]?.[0]!==drop[1][0])return
  // Skip the next sample just beyond the opening so the raised curb has
  // room to taper over its full 1.12 m.
  return {before:line.slice(0,i+1),flush:drop,after:[drop[2],...line.slice(i+3)]}
}

export function amosApron(x:number,z:number){
  return x> -745&&x< -736&&z>1005&&z<1014&&inRing(x,z,apron)
}

export const amosMask=`
float amos=0.;
if(p.x> -745.&&p.x< -736.&&p.y>1005.&&p.y<1014.){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  ${ringMask(apron,'amos')}
  r*=1.-amos;g*=1.-amos;b=mix(b,1.,amos);
}
`
