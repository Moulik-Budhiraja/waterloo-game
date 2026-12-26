import type {Material} from 'three'
import {kernel} from './kernel.ts'

const header=`
#define WET_STREET
uniform float wetActive,wetVisibility;
float wetJ=0.,wetG=0.,wetFilm=0.;
vec3 wetN,wetDX,wetDY;
vec3 wetFace=vec3(0.);
`+kernel

// A negative blocker pointer tags a participating sample. Energy is packed
// before clock projection. Undo only the owner's dimmer and 20-lux scale.
const lighting=`
float wetLamp(int k,bool moving,vec3 p,vec4 origin,inout vec3 sum){
  vec4 meta=nightRead(k+3,moving);
  if(meta.y>=0.)return 1.;
  vec3 delta=p-origin.xyz;
  float distanceM=length(delta),blend=wetJ*wetReach(distanceM);
  vec4 energy=nightRead(k+1,moving);
  float dimmer=mod(abs(meta.w),2.);
  if(energy.w==0.||dimmer==0.)return 1.;
  vec3 centre;
  vec2 axes;
  float K=wetKernel(cameraPosition-p,-delta,wetN,wetDX,wetDY,centre,axes);
  if(K>0.){
    float gain=nightTransmission;
    if(meta.x>0.){
      vec4 frame=nightRead(k+2,moving);
      float angle=degrees(acos(clamp(dot(delta/distanceM,frame.xyz),-1.,1.)));
      gain*=1.-smoothstep(frame.w,meta.x,angle);
    }
    vec3 path=delta+.002*wetN;
    if(wetVisibility<0.){
      gain*=nightMask(origin.xyz,path,meta.yz,moving);
      if(gain>0.)gain*=movingMask(origin.xyz,path);
    }else gain*=wetVisibility;
    float peak=wetPeak(abs(energy.w)*20./dimmer);
    sum+=energy.rgb*(blend*.32*wetFilm*K*wetG*gain*peak*dimmer);
  }
  return 1.-blend;
}
// Only a unique physical socket can own a luminous volume hit.
float wetSocket(vec3 hit,vec3 p,out float amount){
  amount=0.;
  float onState=1.;
  int matches=0;
  for(int page=0;page<2;page++){
    bool moving=page==1;
    ivec2 bin=nightBin(hit,moving,false,1.);
    for(int i=0;i<bin.y;i++){
      int k=nightIndex(bin,i,moving);
      vec3 L=nightRead(k,moving).xyz;
      if(distance(hit,L)>1.)continue;
      vec4 meta=nightRead(k+3,moving);
      if(meta.y>=0.)continue;
      if(++matches>1){amount=0.;return 1.;}
      onState=nightRead(k+1,moving).w==0.?0.:mod(abs(meta.w),2.);
      amount=wetJ*wetReach(distance(p,L));
    }
  }
  return onState;
}
`
const prepare=`
wetDX=dFdx(vPoint);wetDY=dFdy(vPoint);
wetN=normalize(cross(wetDX,wetDY));
vec2 wetWeights=clamp(vec2(street,interlock),0.,1.);
float wetTotal=wetWeights.x+wetWeights.y;
if(wetN.y>0.&&wetTotal>0.){
  wetJ=wetActive*min(1.,wetTotal)*wetLiquid(swWater)*nightGate;
  wetFilm=wetF(cameraPosition-vPoint,inverseTransformDirection(normal,viewMatrix));
  wetG=wetBreak(swGrain,wetWeights.y/wetTotal*wetJoint);
}
`
export function stage(source:string){
  if(!['float interlock=','vec4 swWater=','outgoingLight+=nightLocal(','float swGrain='].every(t=>source.includes(t)))return source
  return header+source.replace('float swGrain=', 'float wetJoint=0.;\nfloat swGrain=')
    // Reuse the original bond, pitch and footprint instead of drawing a grid.
    .replace('mlLayout=i==1?1.:0.;','mlLayout=i==1||i==3?1.:0.;')
    .replace('a.colour=mix(a.colour,brick?', 'if(!brick)wetJoint=seam;else a.colour=mix(a.colour,brick?')
    .replace('vec3 nightIrradiance(', lighting+'\nvec3 nightIrradiance(')
    .replace('if(city.wear>0.){\n vec3 V=',prepare+'\nif(city.wear>0.){\n vec3 V=')
    .replace('vec3 spec=mix(envLight*F*(1.-.64*R),filmProbe,swReflect(swWater));',
      'vec3 spec=mix(envLight*F*(1.-.64*R),filmProbe,swReflect(swWater))-.32*wetLiquid(swWater)*wetFilm*wetFace;')
}

function create(){
  return {materials:new Set<Material>(),bound:new Set<Material>(),live:false,
    uniforms:{wetActive:{value:1},wetVisibility:{value:-1}}}
}
const cities=new WeakMap<object,ReturnType<typeof create>>()
export function binding(city:object){
  let state=cities.get(city)
  if(!state)cities.set(city,state=create())
  return state
}
export function wetReceiver(city:object,m:Material){
  const state=binding(city),compile=m.onBeforeCompile,key=m.customProgramCacheKey
  state.materials.add(m)
  m.addEventListener('dispose',()=>{state.materials.delete(m);state.bound.delete(m)})
  m.customProgramCacheKey=()=>key.call(m)+(state.live?'-wet-street-v1-fields':'')
  m.onBeforeCompile=(s,r)=>{
    compile.call(m,s,r)
    state.bound.delete(m)
    if(!state.live)return
    const result=stage(s.fragmentShader)
    if(result===s.fragmentShader)return
    Object.assign(s.uniforms,state.uniforms)
    s.fragmentShader=result
    state.bound.add(m)
  }
}
