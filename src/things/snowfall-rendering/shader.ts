import type {Material} from 'three'
import {rainHeight} from '../../shelter.ts'

// Shared with the detached linear readback.
export const optics=`
float snowRadius(float u,float d,float temp,float speed){
  float wet=smoothstep(-4.,-1.,temp),fine=smoothstep(5.,10.,speed);
  return .001*(mix(mix(5.+7.*u,12.+14.*u,wet),3.+4.*u,fine)+.48*d);
}
float snowFade(float d,float y,float eye){
  return smoothstep(.8,2.,d)*(1.-smoothstep(14.,21.,d))*
    smoothstep(-8.,-6.5,y)*(1.-smoothstep(13.5,15.,y))*(1.-smoothstep(112.,160.,eye));
}
vec3 snowColour(float night,vec3 light){
  return mix(vec3(.834,.914,.977),vec3(.045,.062,.090),night)+.8*night*(light/(1.+light));
}
`
export const contour=`
float snowTap(vec2 uv,vec2 phase,float roundness){
  float p=length(uv);
  float angle=p==0.?0.:atan(uv.y,uv.x);
  float edge=.9+.06*cos(3.*angle+phase.x)+.04*cos(5.*angle+phase.y);
  return 1.-smoothstep(.45,1.,p/mix(edge,1.,roundness));
}
`
const shared=`
uniform float snowCount;
varying vec3 snowWorld;
varying vec3 snowShape;
varying vec3 snowLight;
`
export const maxEdges=96
const rooms=`
uniform vec4 snowWalls[${maxEdges}];
uniform vec3 snowLevels[${maxEdges}];
uniform int snowEdges;
bool indoors(vec3 p){
  bool inside=false;
  for(int i=0;i<snowEdges;i++){
    vec3 level=snowLevels[i];
    if(p.y>=level.x&&p.y<level.y){
      vec4 w=snowWalls[i];
      if((w.y>p.z)!=(w.w>p.z)&&p.x<w.x+(p.z-w.y)*(w.z-w.x)/(w.w-w.y))inside=!inside;
    }
    if(level.z>0.&&inside)return true;
  }
  return false;
}
`
const vertex=`
  snowLight=vec3(0.);
  snowWorld=pos;
  snowShape=vec3(0.);
  if(snowCount>0.){
    float weight=clamp(snowCount-float(gl_InstanceID),0.,1.);
    strength=weight*snowpack*(.42+.42*id)*snowFade(d,pos.y-cameraPosition.y,cameraPosition.y);
    if(pos.y<floorY||strength<=0.||indoors(pos))strength=0.;
    #ifdef NIGHT_LIGHTS
      if(strength>0.&&twilight>0.)snowLight=nightIrradiance(pos,vec3(0.));
    #endif
    float r=snowRadius(id,d,snowTemperature,length(vel.xz)/.415);
    vel.xz+=vec2(.7866*cos(time*1.38+id*100.),-.5529*sin(time*.97+seeds.y*50.));
    vec2 velocity=(viewMatrix*vec4(vel,0.)).xy;
    float speed=length(velocity);
    vec2 axis=speed==0.?vec2(1.,0.):velocity/speed;
    vec2 delta=axis*st.x*(r+min(1.5*r,.003*speed))+vec2(-axis.y,axis.x)*st.y*r;
    p=viewMatrix*vec4(pos,1.);
    p.xy+=delta;
    snowWorld+=vec3(delta,0.)*mat3(viewMatrix);
    snowShape=vec3(seeds.xz*6.28318530718+vec2(time,-time),smoothstep(8.,14.,d));
  }
`
const fragment=`
  if(snowCount>0.){
    vec2 dx=.25*dFdx(st),dy=.25*dFdy(st);
    if(strength<=0.||snowWorld.y<roofAt(snowWorld.xz)+.05)discard;
    float area=.25*(snowTap(st+dx+dy,snowShape.xy,snowShape.z)+snowTap(st+dx-dy,snowShape.xy,snowShape.z)
      +snowTap(st-dx+dy,snowShape.xy,snowShape.z)+snowTap(st-dx-dy,snowShape.xy,snowShape.z));
    gl_FragColor=vec4(snowColour(twilight,snowLight),strength*area);
  }
`
export function extend(s:Parameters<Material['onBeforeCompile']>[0]){
  s.vertexShader=shared+optics+rooms+'uniform float snowTemperature;\n'+s.vertexShader.replace('// snowfall:vertex',vertex)
  s.fragmentShader=shared+optics+contour+rainHeight+s.fragmentShader.replace('// snowfall:fragment',fragment)
}
