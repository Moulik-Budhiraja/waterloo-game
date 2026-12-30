import {inRing,nearLine,type Ring} from './geo.ts'
import type {PavingArea} from './paving-rings.ts'

// Waterloo spring 2026 layer 44, south of Hickory. Snap the concrete
// edge to the game's curb, retaining the planting strip to the east.
const field:Ring=[[859.15,-801.01],[879.03,-806.50],[882.12,-799.84],
  [875.55,-798.75],[868.48,-795.43],[864.86,-792.17],[862.46,-791.14]]
const entry:Ring=[[857.8,-803.75],[859.92,-804.36],[864.72,-805.75],
  [869.52,-807.13],[874.32,-808.52],[877.91,-809.55],...field.slice(1),field[0]]
const edge=[...entry,entry[0]]
export function larchPaving(x:number,z:number,margin=0){
  return x>857.4&&x<882.5&&z> -810&&z< -790.8&&
    (inRing(x,z,entry)||(margin>0&&nearLine(x,z,edge,margin)))
}

export function larchMask(pavingArea:PavingArea){
  const area=pavingArea('p.x>857.&&p.x<883.&&p.y> -810.&&p.y< -790.')
  return `
float larch=0.,mosaic=0.;
if(${area.test}){
  vec2 lot=p;
  float soft=max(.008,(fwidth(p.x)+fwidth(p.y))*.5);
  ${area.paint(entry,'larch')}
  ${area.paint(field,'mosaic')}
  r*=1.-larch;g*=1.-larch;b=mix(b,1.,larch);
}
`
}

// Larch Street Woonerf project photos show mixed grey rectangular
// units. Module size and joint spacing are estimates, in metres.
export const larchPanels=`
if(larch>0.){
  vec2 uv=mat2(.964,.266,-.266,.964)*(p-vec2(859.15,-801.01));
  vec3 apron=vec3(.578,.564,.527)*concreteSlabs(uv,2.);
  vec2 unit=uv/vec2(.25,.5);
  float blur=max(fwidth(unit.x),fwidth(unit.y));
  float tone=noise21(floor(unit));
  float value=tone<.23?.14:tone<.57?.32:.56;
  vec2 edge=min(fract(unit),1.-fract(unit))*vec2(.25,.5);
  float joint=smoothstep(.001,.006+min(.02,blur*.1),min(edge.x,edge.y));
  float stone=mix(value*(.78+.22*joint),.37,smoothstep(.32,1.,blur));
  walk=mix(walk,mix(apron,vec3(1.,.99,.96)*stone*(.84+.32*texture2D(stoneTex,uv*.4).r),mosaic),larch);
}
`

// Survey inputs used by the ground compiler.
export const groundSurvey={entry}
