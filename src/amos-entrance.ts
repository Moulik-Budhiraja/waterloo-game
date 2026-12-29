import {inRing,type Ring} from './geo.ts'
import type {PavingArea} from './paving-rings.ts'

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

export function amosMask(pavingArea:PavingArea){
  const area=pavingArea('p.x> -745.&&p.x< -736.&&p.y>1005.&&p.y<1014.')
  return `
float amos=0.;
if(${area.test}){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  ${area.paint(apron,'amos')}
  r*=1.-amos;g*=1.-amos;b=mix(b,1.,amos);
}
`
}

// City sidewalk 4232 projected onto the existing two-metre walk. The mapped
// path ends 0.87 m before the survey. Infer square panels from its width.
export const amosWalk={start:[-773.957,971.595],axis:[.62514157,.78051138],length:121.89,width:2}
const {start,axis,length,width}=amosWalk
export const amosPanels=`
if(p.x> -775.&&p.x< -696.&&p.y>970.&&p.y<1068.){
  vec2 delta=p-vec2(${start});
  vec2 along=vec2(${axis});
  vec2 uv=vec2(dot(delta,along),dot(delta,vec2(-along.y,along.x)));
  if(uv.x>=0.&&uv.x<=${length}&&(abs(uv.y)<=${width/2+.12}||amos>0.)){
    // Evaluate both surfaces across the joint so the seam filter can
    // sample adjacent pixels on either side of the apron.
    uv.y+=${(width/2).toFixed(1)};
    float panel=concreteSlabs(uv,${width.toFixed(1)});
    if(amos>0.){
      vec2 apronUV=vec2(dot(p-vec2(-739.65,1008.64),along),uv.y);
      float drive=concreteSlabs(apronUV,2.62);
      panel=mix(drive,panel,smoothstep(-.012,.012,uv.y));
    }
    walk=mix(walk,vec3(.52,.51,.48)*panel,uv.y<0.&&amos>0.?amos:1.);
  }
}
`

// Coleridge Place at Amos, north landing of city sidewalk 4232.
// The painted edges meet this curb 2.28 and 4.89 m from its east end.
// Keep the bend inside the opening and taper only the raised sections.
export function coleridgeLanding(line:Ring){
  if(line[0][0]!==-694.41||line[0][1]!==1065.02||line[1]?.[0]!==-698.81||line[2]?.[0]!==-703.1)return
  const east:Ring[number]=[-696.258,1066.049]
  const west:Ring[number]=[-698.896,1067.518]
  return {before:[line[0],east],flush:[east,line[1],west],after:[west,...line.slice(2)]}
}

// Survey inputs used by the ground compiler.
export const groundSurvey={apron}
