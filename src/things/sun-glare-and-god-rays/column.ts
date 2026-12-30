import {reflectance,tent} from './surface.ts'
import {solarPath} from '../sky-and-atmosphere/shader.ts'
import {bankShader} from '../fog-and-mist/column.ts'

export type Column={end:number,albedo:number,pane:number,neighbours:number[],centre:number,U:number}

// Borrow the dome's optical coefficients and residual grid. The aperture
// already contains cloud opacity, but a shaft has its own sun path even
// when no part of the disc projects into the frame.
const common=`
#include <packing>
${solarPath}
${bankShader}
uniform highp sampler2D depth,casters,skyTex,sheets;
uniform mat4 inverseProjection,world,toCaster;
uniform vec3 light;
uniform vec2 wind,metre;
uniform float time,replaceClouds,cloudiness,H;
uniform bool march,forced,diagnostic,hasGlass;
uniform int columnEdges;
uniform vec4 columnWall[64];
uniform vec2 columnFloor;
float outside(vec3 eye,vec3 ray,float lengthM){
  if(columnEdges==0)return 0.;
  float t=lengthM;
  if(abs(ray.y)>.00001)t=min(t,((ray.y>0.?columnFloor.y:columnFloor.x)-eye.y)/ray.y);
  for(int i=0;i<columnEdges;i++){
    vec4 wall=columnWall[i];
    vec2 a=wall.xy-eye.xz,n=vec2(wall.w,-wall.z);
    float det=dot(ray.xz,n);
    if(abs(det)<1.e-8)continue;
    float s=dot(a,n)/det,u=dot(a,vec2(ray.z,-ray.x))/det;
    if(s>=0.&&u>=0.&&u<=1.)t=min(t,s);
  }
  return max(0.,t);
}
uniform vec4 pocket,adjacent;
uniform float openCentre;
uniform vec2 probe;
varying vec3 direction,energy;
varying float columnGain;

vec2 cloudUV(vec3 r){
  float bearing=dot(r.xz,r.xz)<1.e-12?0.:atan(r.z,r.x);
  return vec2(bearing*.15915494+.5,asin(clamp(r.y,-.9999,.9999))*.31831+.5);
}
vec3 clouds(float speed,vec2 offset){
  vec3 shift=speed*light.y*vec3(wind.x,0.,wind.y);
  float t=fract(time/480.);
  return mix(textureLod(skyTex,cloudUV(normalize(light-shift*t))+offset,0.).rgb,
             textureLod(skyTex,cloudUV(normalize(light+shift*(1.-t)))+offset,0.).rgb,smoothstep(0.,1.,t));
}
float weather(){
  if(forced)return pocket.w;
  if(cloudiness<=.06||replaceClouds>.5)return 1.;
  vec3 photo=clouds(.0576,vec2(0.));
  float shape=smoothstep(.19,.64,photo.r+.06-photo.b*.09);
  float blanket=smoothstep(.48,1.,cloudiness);
  float density=mix(shape*smoothstep(.06,.51,cloudiness),.68+.39*clouds(.0336,vec2(.421,0.)).r+.26*shape,blanket);
  return (1.-min(density,.994))*(1.-blanket);
}
float visibleAt(vec3 p,vec2 delta){
  return step(p.z,unpackRGBAToDepth(textureLod(casters,p.xy+metre*delta,0.)));
}
float squareAt(vec3 p,vec2 delta){
  return .25*(visibleAt(p,delta+vec2(.025,.025))+visibleAt(p,delta+vec2(.025,-.025))
             +visibleAt(p,delta+vec2(-.025,.025))+visibleAt(p,delta-vec2(.025)));
}
vec2 visibility(vec3 p){
  if(forced)return vec2(openCentre,dot(adjacent,vec4(.25)));
  vec3 margin=vec3(.776*metre,0.);
  if(any(lessThan(p,margin))||any(greaterThan(p,1.-margin)))return vec2(0.);
  float s=squareAt(p,vec2(0.));
  if(s==0.&&!diagnostic)return vec2(0.);
  float n=.25*(squareAt(p,vec2(.75,0.))+squareAt(p,vec2(-.75,0.))
               +squareAt(p,vec2(0.,.75))+squareAt(p,vec2(0.,-.75)));
  return vec2(s,n);
}
float localPass(vec3 p){
  if(bankStrength<=0.)return 1.;
  vec2 span=bankSpan(p,light,0.,100000.);
  float ds=(span.y-span.x)/clamp(ceil((span.y-span.x)/5.),1.,104.);
  float tau=0.;
  for(int j=0;j<104;j++){
    float at=span.x+(float(j)+.5)*ds;
    if(at>=span.y)break;
    tau+=bankAt(p+light*at)*ds;
  }
  return exp(-tau);
}
vec3 incident(vec3 p){
  if(forced)return vec3(1.);
  vec3 t=sqrt(sunlightAt(max(p.y,0.),light.y));
  return H*(.4*max(t.r,max(t.g,t.b))+.6*t)*localPass(p);
}
`

export const tileSize=8
// Bound the angular tent on both axes. For p=(pixel-centre)/focal,
// a=1+dot(p,p), b=sqrt(a-p.x²) >= 1. The farthest contributing tap is
// at most fx*a*tan(radius)/(b-|p.x|*tan(radius)). Round the tangent
// up, allow another pixel and include the entire last tile. Fall back
// to the dense filter for projections outside this numerical range.
export function tileReach(pixels:number,focal:number,centre:number,
    across:number,crossFocal:number,crossCentre:number){
  const x=Math.max(Math.abs(centre),Math.abs(pixels-centre))/focal
  const y=Math.max(Math.abs(crossCentre),Math.abs(across-crossCentre))/crossFocal
  if(!(x>=0&&y>=0&&x<20&&y<20&&focal>0&&focal<1e7&&crossFocal>0&&crossFocal<1e7))return -1
  return Math.ceil((1+focal*.0262*(1+x*x+y*y)/(1-.0262*x))/tileSize)
}

// Mark a tile only from the actual lit source. No brightness threshold.
export const occupancy=`
uniform highp sampler2D reflection;
void main(){
  ivec2 start=ivec2(gl_FragCoord.xy)*${tileSize};
  ivec2 end=min(start+${tileSize},textureSize(reflection,0));
  for(int y=start.y;y<end.y;y++){
    for(int x=start.x;x<end.x;x++){
      if(any(notEqual(texelFetch(reflection,ivec2(x,y),0).rgb,vec3(0.)))){
        gl_FragColor=vec4(1.);
        return;
      }
    }
  }
  gl_FragColor=vec4(0.);
}
`

// Horizontal filtering marks an entire tile's rows as possible sources.
// Vertical filtering only needs the alpha of one such row per tile.
const bounds=`
uniform highp sampler2D occupied;
uniform ivec2 reach;
bool litRow(ivec2 at){
  if(reach.x<0)return true;
  ivec2 cell=at/${tileSize};
  int last=min(cell.x+reach.x,textureSize(occupied,0).x-1);
  for(int x=max(0,cell.x-reach.x);x<=last;x++){
    if(texelFetch(occupied,ivec2(x,cell.y),0).r>0.)return true;
  }
  return false;
}
bool litColumn(sampler2D image,ivec2 at){
  if(reach.y<0)return true;
  int y=at.y/${tileSize};
  int last=min(y+reach.y,(textureSize(image,0).y-1)/${tileSize});
  for(int row=max(0,y-reach.y);row<=last;row++){
    if(texelFetch(image,ivec2(at.x,${tileSize}*row),0).a>0.)return true;
  }
  return false;
}
`
const optics=`
uniform highp sampler2D reflection,blurred;
uniform vec2 focal,centre;
uniform bool reflecting;
${bounds}
${tent}
`
export const horizontal=optics+`
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);
  if(!litRow(at)){gl_FragColor=vec4(0.);return;}
  gl_FragColor=vec4(spread(reflection,at,ivec2(1,0),focal,centre),1.);
}`
export const illuminate=common+`
${reflectance}
uniform highp sampler2D surfaceMask;
uniform bool detached;
uniform vec4 testFinish;
uniform vec3 testEye,testNormal,testSun;
uniform float testCoverage;
void main(){
  if(detached){
    float v=solarSource(normalize(testNormal),normalize(testEye),normalize(testSun),
      testFinish.x,testFinish.y,testFinish.z,testFinish.w);
    gl_FragColor=vec4(vec3(v*clamp(testCoverage,0.,1.)),1.);
    return;
  }
  vec4 mask=texelFetch(surfaceMask,ivec2(gl_FragCoord.xy),0);
  gl_FragColor=vec4(0.);
  if(!(mask.r>0.)||!(mask.b>0.))return;
  vec3 ray=normalize(direction),eye=world[3].xyz,p=eye+ray*mask.b;
  vec3 q=(toCaster*vec4(p+.01*light,1.)).xyz;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return;
  float lit=squareAt(q,vec2(0.));
  gl_FragColor.a=lit;
  if(lit==0.)return;
  float h=max(0.,.5*(p.y+eye.y));
  vec3 tau=mask.b*(airR*exp(-h/8000.)+airM*exp(-h/1200.));
  if(bankStrength>0.){
    vec2 span=bankSpan(eye,ray,0.,mask.b);
    float stepM=max(0.,span.y-span.x)/16.;
    for(int i=0;i<16;i++)tau+=stepM*bankAt(eye+ray*(span.x+(float(i)+.5)*stepM));
  }
  gl_FragColor.rgb=min(1.6,mask.r)*incident(p)*weather()*lit*exp(-tau);
}`
export const column=common+optics+`
uniform float layerInput;
void main(){
  if(layerInput>=0.&&!diagnostic){
    gl_FragColor=vec4(vec3(layerInput*columnGain),0.);
    return;
  }
  vec2 uv=diagnostic?probe:gl_FragCoord.xy/vec2(textureSize(depth,0));
  float z=textureLod(depth,uv,0.).r;
  vec4 hit=inverseProjection*vec4(uv*2.-1.,2.*z-1.,1.);
  vec3 ray=diagnostic?normalize(mat3(world)*hit.xyz):normalize(direction);
  if(forced)ray=light;
  float cosine=clamp(dot(ray,light),-1.,1.);
  vec3 reflected=vec3(0.);
  if(!diagnostic&&reflecting){
    ivec2 at=ivec2(gl_FragCoord.xy);
    if(litColumn(blurred,at))reflected=.5*(texelFetch(reflection,at,0).rgb+spread(blurred,at,ivec2(0,1),focal,centre));
  }
  if(!diagnostic&&cosine<=.5){
    gl_FragColor=vec4(reflected*columnGain,0.);
    return;
  }
  float d=degrees(atan(length(cross(ray,light)),cosine));
  vec2 k=max(vec2(0.),1.-d/vec2(4.,16.));
  vec3 lens=energy*dot(k*k,vec2(.65,.35));
  float L=forced?pocket.x:(z>=1.?32.:min(32.,length(hit.xyz)/abs(hit.w)));
  float ds=L/32.,pass=1.,cloud=weather();
  vec3 sum=vec3(0.),eye=world[3].xyz;
  float start=forced?0.:outside(eye,ray,L);
  vec2 sheet=hasGlass?textureLod(sheets,uv,0.).ra:vec2(1.);
  sheet.x*=32.;
  vec3 origin=(toCaster*vec4(eye+.01*light,1.)).xyz;
  vec3 slope=mat3(toCaster)*ray;
  vec4 record=vec4(0.);
  if(march&&L>0.&&(diagnostic||cloud>0.)){
    for(int i=0;i<32;i++){
      float a=max(start,float(i)*ds),b=float(i+1)*ds;
      if(forced){a=max(a,4.);b=min(b,8.);}
      if(b<=a)continue;
      float at=.5*(a+b);
      vec3 p=eye+ray*at;
      vec2 mask=visibility(origin+slope*at);
      float h=max(0.,p.y);
      float mol=airR.g*exp(-h/8000.),dust=airM*exp(-h/1200.);
      float fog=bankStrength>0.?bankAt(p):0.;
      float ext=forced?-log(.875)/4.:mol+dust+fog;
      float albedo=forced?pocket.y:(mol+.9*dust+.98*fog)/max(ext,1.e-20);
      float tau=max(0.,b-a)*ext;
      float w=pass*(tau<.001?tau*(1.-.5*tau):1.-exp(-tau));
      pass=max(0.,pass-w);
      float contrast=max(0.,mask.x-mask.y);
      float pane=forced?pocket.z:mix(sheet.y,1.,clamp((sheet.x-a)/(b-a),0.,1.));
      if(contrast>0.&&w>0.)sum+=incident(p)*(w*albedo*contrast*pane);
      if(diagnostic&&i==int(gl_FragCoord.x))record=vec4(w,mask,L);
    }
  }
  float angular=max(0.,1.-d/60.);
  vec3 shaft=.45*angular*angular*clamp(8.*cloud*sum,0.,1.);
  gl_FragColor=diagnostic?(gl_FragCoord.y<1.?record:vec4(shaft,d)):vec4(lens+(shaft+reflected)*columnGain,0.);
}
`
