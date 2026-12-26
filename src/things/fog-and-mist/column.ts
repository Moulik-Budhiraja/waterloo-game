import {lake} from './field.ts'
import {diffuse} from '../sky-and-atmosphere/diffuse.ts'
import {sunlight,type Point} from '../sky-and-atmosphere/optics.ts'
import {gain,type Model} from '../sky-and-atmosphere/transport.ts'

// 64 by 36, eight bits per node. Packed uniform vectors keep the saturated
// material path sampler free. Both renderers borrow the same immutable grid.
export function grid(){
  const data=new Uint32Array(576)
  for(let i=0;i<2304;i++){
    const P=lake.mask(902+i%64*7,301+Math.floor(i/64)*7)
    data[i>>2]|=Math.round(255*P)<<((i&3)*8)
  }
  return data
}
export type Bank={strength:number,grid:ReturnType<typeof grid>}
export function bankInputs(){
  const origin=new Float32Array(3),source=new Float32Array(3)
  const uniforms={bankEye:{value:origin},bankSource:{value:source},bankStrength:{value:0},
    bankGrid:{value:new Uint32Array(576)}}
  const empty=uniforms.bankGrid.value
  function bind(bank?:Bank,model?:Model,p?:Point){
    uniforms.bankStrength.value=bank?.strength??0
    uniforms.bankGrid.value=bank?.grid??empty
    if(!bank||!model||!p)return
    origin.set([p.x,p.y,p.z])
    const u=model.sun[1],scale=gain(u),beam=sunlight(0,u,model.m),sky=diffuse(model.table,0,u)
    for(let i=0;i<3;i++)source[i]=.98*scale[i]*(beam[i]/(4*Math.PI)+sky[i])
  }
  return {bind,uniforms}
}

export const bankShader=`
uniform highp uvec4 bankGrid[144];
uniform vec3 bankEye,bankSource;
uniform float bankStrength;
float bankNode(int i){
  uint word=bankGrid[i>>4][(i>>2)&3];
  return float((word>>uint(8*(i&3)))&255u)/255.;
}
float bankAt(vec3 p){
  vec2 q=clamp((p.xz-vec2(902.,301.))/7.,vec2(0.),vec2(62.9999,34.9999));
  int i=int(q.x)+64*int(q.y);
  vec2 f=fract(q);
  float mask=mix(mix(bankNode(i),bankNode(i+1),f.x),mix(bankNode(i+64),bankNode(i+65),f.x),f.y);
  return bankStrength*mask*(1.-smoothstep(-4.267,1.733,p.y));
}
vec2 bankSpan(vec3 eye,vec3 dir,float start,float end){
  vec3 inv=1./mix(dir,vec3(1.e-9),lessThan(abs(dir),vec3(1.e-9)));
  vec3 a=(vec3(902.,-6.267,301.)-eye)*inv,b=(vec3(1343.,1.733,546.)-eye)*inv;
  vec3 lo=min(a,b),hi=max(a,b);
  return vec2(max(start,max(lo.x,max(lo.y,lo.z))),min(end,min(hi.x,min(hi.y,hi.z))));
}
// Integrate front to back. Air radiance emitted ahead of the lake is
// never attenuated by the lake. Surface and dome share the same slices.
void bankMarch(vec3 eye,vec3 dir,vec2 span,vec3 ext,vec3 base,inout vec3 T,inout vec3 I){
  float stepM=(span.y-span.x)/clamp(ceil((span.y-span.x)/5.),1.,104.);
  for(int i=0;i<104;i++){
    float at=span.x+(float(i)+.5)*stepM;
    if(at>=span.y)break;
    float e=bankAt(eye+dir*at);
    vec3 joint=ext+e,pass=exp(-joint*stepM);
    I+=T*(1.-pass)*(base*ext+bankSource*e)/joint;
    T*=pass;
  }
}
`
