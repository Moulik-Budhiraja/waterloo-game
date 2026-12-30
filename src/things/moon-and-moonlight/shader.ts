import {Vector3} from 'three'

export function lunarUniforms(){
  return {lunarRadius:{value:0},lunarNorth:{value:new Vector3()},lunarRight:{value:new Vector3()},
    lunarTint:{value:new Vector3()},lunarOutput:{value:0}}
}

// The original dome stays independently compilable as the recovery path.
export const lunarShader=`
#if defined(AIR_TABLE) || defined(AIR_ANALYTIC)
uniform highp float lunarRadius;
uniform vec3 lunarNorth,lunarRight,lunarTint;
uniform float lunarOutput;

// The procedural sky uses the same two advected layers as the background.
// Explicit LOD avoids implicit derivatives inside non-uniform control flow.
float lunarClear(vec3 r,float blanket){
  #ifdef CLOUD_VOLUME
    if(vapourActive>.5)return 1.;
  #endif
  if(replaceClouds>.5)return 1.-cloudiness*cloudiness;
  if(blanket>=1.)return 0.;
  if(cloudiness<=.06)return 1.;
  float t=fract(time/480.),f=smoothstep(0.,1.,t);
  vec3 w=r.y*vec3(wind.x,0.,wind.y);
  vec3 low=.0576*w,high=.0336*w;
  vec3 photo=mix(textureLod(skyTex,skyUv(normalize(r-low*t)),0.).rgb,
    textureLod(skyTex,skyUv(normalize(r+low*(1.-t))),0.).rgb,f);
  float layers=mix(textureLod(skyTex,skyUv(normalize(r-high*t))+vec2(.421,0.),0.).r,
    textureLod(skyTex,skyUv(normalize(r+high*(1.-t)))+vec2(.421,0.),0.).r,f);
  float shape=smoothstep(.19,.64,photo.r+.06-photo.b*.09);
  float d=mix(shape*smoothstep(.06,.51,cloudiness),.68+.39*layers+.26*shape,blanket);
  return (1.-clamp(d,0.,1.))*(1.-blanket);
}

// Geometric coverage, illuminated coverage, transmitted radiance weight.
highp vec3 lunarFace(highp vec3 r,highp vec3 dx,highp vec3 dy,float blanket){
  highp vec3 total=vec3(0.);
  if(dot(r,toMoon)<=0.||length(r-toMoon)>1.001*lunarRadius+length(dx)+length(dy))return total;
  for(int j=0;j<8;++j)for(int i=0;i<8;++i){
    vec2 offset=(vec2(float(i),float(j))-3.5)/8.;
    highp vec3 ray=normalize(r+offset.x*dx+offset.y*dy);
    highp vec3 p=(ray-toMoon*dot(ray,toMoon))/lunarRadius;
    float rr=dot(p,p);
    if(rr>1.)continue;
    total.x+=1.;
    vec3 normal=p-toMoon*sqrt(max(0.,1.-rr));
    if(dot(normal,toSun)<=0.)continue;
    total.y+=1.;
    if(ray.y<=0.)continue;
    vec2 uv=vec2(dot(p,lunarRight),dot(p,lunarNorth));
    float e=min(length((uv-vec2(-.32,.16))/vec2(.35,.45)),length(uv-vec2(.33,.24))/.25);
    total.z+=(.78+.22*smoothstep(.6,1.,e))*smoothstep(0.,.10,ray.y)*lunarClear(ray,blanket);
  }
  return total/64.;
}
#endif
`
