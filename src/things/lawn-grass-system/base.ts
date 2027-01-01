import * as T from 'three'
import type {Ring} from '../../geo.ts'
import type {TurfFinish} from './stage.ts'
import {tone,volume} from './shader.ts'

export const feather=3
// One outline, two corners per vector. Paths and courts inside it already
// have their own facets, so the mask only separates one lawn from the next.
export function outline(ring:Ring){
  const count=ring.length,data=new Float32Array(4*Math.ceil(count/2))
  ring.forEach((p,i)=>data.set(p,2*i))
  const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
  return {count,ring:{value:data},box:{value:new T.Vector4(Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z))}}
}
const shared=(count:number)=>`
uniform vec4 lgRing[${Math.ceil(count/2)}],lgBox,lgBase;
uniform vec3 lgColour;
${tone}${volume}${sward}
vec2 lgCorner(int i){vec4 v=lgRing[i>>1];return (i&1)==0?v.xy:v.zw;}
float lgMask(vec2 p){
  if(any(lessThan(p,lgBox.xy-${feather}.))||any(greaterThan(p,lgBox.zw+${feather}.)))return 0.;
  bool hit=false;
  float d=1.e6;
  vec2 b=lgCorner(${count-1});
  for(int i=0;i<${count};i++){
    vec2 a=lgCorner(i),e=a-b,w=p-b,q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    d=min(d,dot(q,q));
    if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
    b=a;
  }
  return hit?1.:1.-smoothstep(0.,${feather}.,sqrt(d));
}
`
// The short blades lying between the standing ones, as shade around a mean of
// one. Hashed cells never repeat. Each part fades out before its marks reach
// the size of a pixel, so it cannot shimmer or change the midtone.
const sward=`
uint lgHash(ivec2 c,int k){
  uint n=((uint(c.x)*1597334677u)^(uint(c.y)*3812015801u))+uint(k)*2654435769u;
  n*=1597334677u;n=(n^(n>>15u))*2246822519u;
  return n^(n>>13u);
}
float lgPart(uint n,int at,int size){return float((n>>uint(at))&((1u<<uint(size))-1u))/float((1u<<uint(size))-1u);}
float lgNoise(vec2 q,int k){
  ivec2 c=ivec2(floor(q));
  vec2 f=q-vec2(c);f*=f*(3.-2.*f);
  return mix(mix(lgPart(lgHash(c,k),4,10),lgPart(lgHash(c+ivec2(1,0),k),4,10),f.x),
    mix(lgPart(lgHash(c+ivec2(0,1),k),4,10),lgPart(lgHash(c+ivec2(1,1),k),4,10),f.x),f.y);
}
float lgTufts(vec2 p){
  return (.68+.62*smoothstep(.1,.9,.55*lgNoise(mat2(.8,-.6,.6,.8)*p/vec2(.06,.045),7)+.45*lgNoise(p/vec2(.19,.15),8)))/.9993;
}
// Two blades in every 22 mm cell, none longer than its neighbours' reach.
float lgStrokes(vec2 p){
  ivec2 c=ivec2(floor(p/.022));
  float top=-1.,shade=.6;
  for(int i=0;i<18;i++){
    ivec2 at=c+ivec2(i%3,(i/3)%3)-1;
    uint n=lgHash(at,i/9);
    float a=lgPart(n,12,7)*6.2831853,high=lgPart(n,19,7);
    vec2 u=vec2(cos(a),sin(a)),q=p-(vec2(at)+vec2(lgPart(n,0,6),lgPart(n,6,6)))*.022;
    float t=.5+dot(q,u)/.04312;
    if(high>top&&abs(t-.5)<.5&&abs(dot(q,vec2(-u.y,u.x)))<.0031*(1.-.5*t*t)){
      top=high;shade=(.76+.4*lgPart(n,26,6))*(.82+.34*t);
    }
  }
  return shade/.7697;
}
float lgSward(vec2 p,float texel){
  float fine=1.-smoothstep(.0015,.009,texel),rough=1.-smoothstep(.015,.07,texel);
  return (fine>0.?mix(1.,lgStrokes(p),fine):1.)*(rough>0.?mix(1.,lgTufts(p),rough):1.);
}
`
const anchor='vec3 soil=texture2D(earthTex,grassP).rgb;'
// The ground keeps the library's grain, slope and wear. Only its turf colour
// changes, plus the blades which are too far away to draw one by one.
const finish=`
float lgTexel=sqrt(length(dFdx(p))*length(dFdy(p)));
if(substrate==1.){
  float lgWeight=lgMask(p);
  if(lgWeight>0.){
    vec3 lgEye=cameraPosition-vPoint;
    float lgReach=length(lgEye);
    // Blades hide this much of the base on average from this angle. Their
    // area-weighted shade is .76 of the midtone.
    float lgHide=1.-exp(-lgBase.x*length(lgEye.xz)/max(.05,abs(lgEye.y)));
    vec3 lgGround=lgColour*lgTone(grassTex,p)/.963;
    lgGround*=1.-.24*lgHide*(1.-lgVolume(lgReach));
    // A close cut has less to show between its blades.
    lgGround*=mix(1.,lgSward(p,lgTexel),lgBase.y);
    lawn=mix(lawn,lgGround,lgWeight);
  }
}
`
export function base(ring:Ring,report:(error:string)=>void){
  const {count,ring:points,box}=outline(ring)
  const uniforms={lgRing:points,lgBox:box,lgColour:{value:new T.Color()},lgBase:{value:new T.Vector4()}}
  const stage:TurfFinish={version:'turf-1-'+count,compile(shader){
    if(!shader.fragmentShader.includes(anchor)||!shader.fragmentShader.includes('void main() {')){report('Missing ground hook');return}
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',shared(count)+'\nvoid main() {').replace(anchor,finish+anchor)
  }}
  return {uniforms,stage}
}
