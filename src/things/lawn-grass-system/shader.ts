import {bends,slots} from './roots.ts'
import {far,near} from './profiles.ts'

export const perBlock=16*slots,wide=4*perBlock
// The lawn texture's slow pass gives ground and blades the same patches of
// lighter and darker turf. Dividing by its mean leaves the midtone alone.
export const tone=`
vec3 lgTone(sampler2D lawn,vec2 p){
  return (.69+textureLod(lawn,mat2(.72,.69,-.69,.72)*p*.03458,3.).rgb*vec3(1.62,1.35,4.))/vec3(.9036,.9640,.8813);
}`
export const volume=`
float lgVolume(float d){return 1.-smoothstep(${near}.,${far}.,d);}`
// One copy of the placement and motion, for the drawn blade and its probe.
export const placement=`
uniform highp usampler2D lgRoots;
uniform vec4 lgTurf;
uniform float lgTime;
struct LgRoot{vec3 point,normal,side,face;float width,height,rest,join,rank;bool live;};
float lgBits(uint v,int at,int n){return float((v>>uint(at))&((1u<<uint(n))-1u));}
vec3 lgPlane(vec3 v,vec3 n){
  v-=n*dot(v,n);
  float l=dot(v,v);
  return l>1.e-12?v*inversesqrt(l):vec3(0.);
}
// Turf height in metres, density per slot, cut in metres and an unused lane.
LgRoot lgRead(vec2 block,int at){
  LgRoot r;
  uvec4 d=texelFetch(lgRoots,ivec2(at%${wide},at/${wide}),0);
  r.live=(d.w>>31)==1u;
  r.point=vec3(block.x+(float(d.x&65535u)+.5)/65536.,uintBitsToFloat(d.y),block.y+(float(d.x>>16)+.5)/65536.);
  vec2 n=(vec2(lgBits(d.w,0,9),lgBits(d.w,9,9))-256.)/320.;
  r.normal=vec3(n.x,sqrt(max(.01,1.-dot(n,n))),n.y);
  float a=lgBits(d.z,0,12)*${(2*Math.PI/4096).toFixed(12)};
  r.side=lgPlane(vec3(-sin(a),0.,cos(a)),r.normal);
  r.face=lgPlane(vec3(cos(a),0.,sin(a)),r.normal);
  r.width=.004+.004*lgBits(d.z,12,8)/255.;
  r.height=min(min(.3,lgTurf.z),lgTurf.x*(.85+.3*lgBits(d.z,20,10)/1023.));
  float bend=lgBits(d.z,30,2);
  r.rest=bend<.5?${bends[0]}:bend<1.5?${bends[1]}:${bends[2]};
  r.join=lgBits(d.w,18,8)/255.;
  r.rank=lgBits(d.w,26,4);
  return r;
}
float lgWave(vec2 p,float t){return sin(dot(p,vec2(.87,.42))+t*1.93)+.42*sin(p.x*2.6-t*3.2);}
// Downwind in the plane of the ground. Calm air has no direction at all.
vec3 lgAir(vec2 wind,vec3 n,float H,float wave){
  float speed=length(wind);
  if(speed<=0.)return vec3(0.);
  return lgPlane(vec3(wind.x,0.,wind.y)/speed,n)*(.3*H*min(1.,speed*.1)*(1.+.25*wave));
}
`
export const vertex=`
uniform highp sampler2D lgWindow;
uniform sampler2D lgLawn;
uniform vec3 lgColour;
uniform float lgPixel,snowCover;
attribute vec4 blade;
varying vec3 lgTint;
${tone}${volume}${placement}
vec3 lgPoint,lgNormal,lgRest;
mat4 lgMatrix;
`
// Weather and frost rewrite the two marked lines. The first wants the root
// and a clump-sized height. The second is replaced by the cover at the root.
export const stand=`
  vec4 lgBlock=texelFetch(lgWindow,ivec2(0,gl_InstanceID),0);
  LgRoot lg=lgRead(lgBlock.xy,int(lgBlock.z)*${perBlock}+int(blade.w));
  lgMatrix=mat4(1.);lgMatrix[3].xyz=lg.point;
  lgRest=vec3(0.,.13*blade.y-.012,0.);
#define instanceMatrix lgMatrix
#define position lgRest
  vec3 base=instanceMatrix[3].xyz;
#undef position
#undef instanceMatrix
#define position lgPoint
  float lgStand=1.-smoothstep(.08,.56,snowCover);
  float lgReach=distance(cameraPosition,lg.point);
  float lgShare=clamp(lgTurf.y*lg.join-lg.rank,0.,1.)*lgVolume(lgReach);
  float lgHigh=lg.height*lgStand;
  float lgTrue=lg.width*lgShare;
  lgPoint=lg.point;lgNormal=lg.normal;
  // Blend a blade thinner than a pixel into the turf behind it. It keeps its
  // share of the light and does not sparkle as the camera moves. The limit on
  // the gain lets a blade leave by narrowing, so an empty rank draws nothing.
  float lgWide=max(lgTrue,min(8.*lgTrue,min(lgPixel*lgReach,.02))),lgSolid=lgTrue/max(lgWide,1.e-6);
  if(lg.live&&lgTrue>1.e-7&&lgHigh>0.){
    vec4 north=texelFetch(lgWindow,ivec2(1,gl_InstanceID),0),south=texelFetch(lgWindow,ivec2(2,gl_InstanceID),0);
    vec2 f=lg.point.xz-lgBlock.xy;
    vec2 wind=mix(mix(north.xy,north.zw,f.x),mix(south.xy,south.zw,f.x),f.y);
    float u=blade.y;
    vec3 lean=lg.face*(lg.rest*lgHigh)+lgAir(wind,lg.normal,lgHigh,lgWave(lg.point.xz,lgTime));
    lgPoint+=lg.normal*(u*lgHigh)+lean*(u*u)+lg.side*(blade.x*lgWide);
    vec3 flat_=normalize(cross(lg.side,lg.normal*lgHigh+lean*(2.*u)));
    flat_*=sign(dot(flat_,cameraPosition-lgPoint)+1.e-9);
    lgNormal=normalize(mix(lg.normal,normalize(flat_+lg.normal*1.3),lgSolid));
  }
  lgTint=lgColour*lgTone(lgLawn,lg.point.xz)*mix(1.,blade.z,lgSolid);
`
