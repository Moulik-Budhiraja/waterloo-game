import {chartFragment,chartVertex} from './glass.ts'
import {couttsOrigin,couttsYaw} from '../../coutts-plan.ts'
import {railEnds,railings} from '../../coutts-steps.ts'
import {plazaYaw} from '../../plaza.ts'
import type {Material} from 'three'

type Shader=Parameters<Material['onBeforeCompile']>[0]
const c=Math.cos(couttsYaw),s=Math.sin(couttsYaw)
const built=`
  vec2 deltaPlan=vPoint.xz-vec2(${couttsOrigin});
  vec2 planUV=vec2(dot(deltaPlan,vec2(${c},-${s})),dot(deltaPlan,vec2(${s},${c})));
  bool bar=m==14.&&planUV.x>=${railEnds[0]-.001}&&planUV.x<=${railEnds[1]+.001}&&
    min(abs(planUV.y-${railings[0]}),abs(planUV.y-${railings[1]}))<.026;
  bool morningOwned=m==4.||m==28.||bar;
  float direct=bar?step(24.,planUV.y):step(morningSplit.x,dot(vPoint.xz-vec2(262.,-255.),vec2(${Math.cos(plazaYaw)},-${Math.sin(plazaYaw)})));
  float morningAmount=morningSplit.y>.5?morningSlope(swUp,direct):morningTop(vPoint,swUp);
  vec2 crystal=vPoint.xz;
`
const cabin=(motor:boolean)=>`
  vec3 cabinNormal=normalize(cross(dFdx(panelPos),dFdy(panelPos)))*(gl_FrontFacing?1.:-1.);
  bool pane=${motor?'typeID==2.&&':''}panelPos.z<0.&&abs(panelPos.x)<.86&&
    -cabinNormal.z>max(.02,abs(cabinNormal.x));
  bool cap=${motor?'typeID==1.&&panelPos.y>1.34&&abs(panelPos.x)<.87&&swUp>.2':'false'};
  bool morningOwned=pane||cap;
  float morningAmount=morningPane(morningSlope(pane?1.:swUp,morningExposure(swPoint)),cap);
  vec2 crystal=pane?panelPos.xy:panelPos.xz;
`
const air=(flight:boolean)=>`
  bool morningOwned=${flight?'diffuseColor.g>diffuseColor.r*1.03&&diffuseColor.g>diffuseColor.b':'swUp>.2'};
  float morningAmount=${flight?'morningSlope(swUp,morningExposure(swPoint))':'morningTop(swPoint,swUp)'};
  vec2 crystal=swPoint.xz;
`
export function elevated(shader:Shader,role:'built'|'motor'|'window'|'flight'|'skyline',response:string,weights:string){
  const ride=role==='motor'||role==='window'
  const code=role==='built'?built:ride?cabin(role==='motor'):air(role==='flight')
  if(!shader.fragmentShader.includes(weights))throw Error('Missing frost receiver hook')
  if(ride)shader.vertexShader=chartVertex+shader.vertexShader.replace('swDeposit=swRide;',
    'swDeposit=swRide; morningIndex=morningLookup(swTransform[3].xyz);')
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',response+(ride?chartFragment:'')+'\nvoid main() {')
    .replace(weights,`
      ${code}
      if(morningOwned&&morningEnabled>0.){
        swRaw.z=morningCold*morningAmount*(1.-swRaw.y);
        if(swRaw.z>0.){
          ivec2 cell=ivec2(floor(crystal/.003));
          swGrain=mix(swGrain,float(mlIndex(mlIndex(mlIndex(swSeed,4),cell.x),cell.y))/4294967296.,.5);
        }
        ${role==='flight'?'diffuseColor.rgb*=1.-.06*morningAmount*(1.-morningCold)*(1.-swRaw.x)*(1.-swRaw.y)*(1.-clamp(swRaw.w/.05,0.,1.));':''}
      }
      ${weights}`)
}
