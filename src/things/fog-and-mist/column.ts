import type {field} from './basins.ts'
import {beginFogGrid} from '../../scene-uniforms.ts'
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
type Sample=ReturnType<typeof field>['sample']
export type Bank={version?:number,strength:number,shallow?:number,thaw?:number,grid:Uint32Array,sample?:Sample}
// A world-aligned window of the indexed field. Each node holds eight bits
// of horizontal coverage and two signed heights at 1/16 m resolution.
const encode=(y:number)=>Math.max(0,Math.min(4095,Math.round(y*16)+1536))
export function windowGrid(sample:Sample,x:number,z:number,data:Uint32Array){
  for(let i=0;i<768;i++){
    const q=sample(x+i%32*16,-100,z+Math.floor(i/32)*16)
    data[i]=Math.round(q.P*255)|(encode(q.stage)<<8)|(encode(q.floor)<<20)
  }
}
export function bankInputs(){
  const origin=new Float32Array(3),source=new Float32Array(3)
  const uniforms={bankEye:{value:origin},bankSource:{value:source},bankStrength:{value:0},
    bankGrid:{value:new Uint32Array(768)},bankOffset:{value:new Float32Array(2)},
    bankMix:{value:new Float32Array(2)}}
  beginFogGrid(uniforms.bankGrid.value)
  let last:Bank|undefined,key=''
  function bind(bank?:Bank,model?:Model,p?:Point){
    uniforms.bankStrength.value=bank?.strength??0
    if(!bank?.strength||!model||!p){last=undefined;return}
    const x=Math.floor(p.x/16)*16-240,z=Math.floor(p.z/16)*16-176
    const id=x+'/'+z+'/'+bank.version
    if(last!==bank||key!==id){
      beginFogGrid(uniforms.bankGrid.value)
      if(bank.sample)windowGrid(bank.sample,x,z,uniforms.bankGrid.value)
      else uniforms.bankGrid.value.set(bank.grid)
      uniforms.bankOffset.value.set([x,z])
      last=bank;key=id
    }
    uniforms.bankMix.value.set([bank.shallow??bank.strength,bank.thaw??0])
    origin.set([p.x,p.y,p.z])
    const u=model.sun[1],scale=gain(u),beam=sunlight(0,u,model.m),sky=diffuse(model.table,0,u)
    for(let i=0;i<3;i++)source[i]=.98*scale[i]*(beam[i]/(4*Math.PI)+sky[i])
  }
  return {bind,uniforms}
}

export const bankShader=`
uniform highp uvec4 bankGrid[192];
uniform vec3 bankEye,bankSource;
uniform vec2 bankOffset,bankMix;
uniform float bankStrength;
vec3 bankNode(int i){
  uint word=bankGrid[i>>2][i&3];
  return vec3(float(word&255u)/255.,float((word>>8u)&4095u)/16.-96.,float(word>>20u)/16.-96.);
}
float bankAt(vec3 p){
  vec2 q=clamp((p.xz-bankOffset)/16.,vec2(0.),vec2(30.9999,22.9999));
  int i=int(q.x)+32*int(q.y);
  vec2 f=fract(q);
  vec3 node=mix(mix(bankNode(i),bankNode(i+1),f.x),mix(bankNode(i+32),bankNode(i+33),f.x),f.y);
  float a=p.y-node.z;
  if(a<0.)return 0.;
  return bankMix.x*node.x*(1.-smoothstep(2.,8.,p.y-node.y))+bankMix.y*(1.-smoothstep(40.,120.,a));
}
vec2 bankSpan(vec3 eye,vec3 dir,float start,float end){
  vec3 inv=1./mix(dir,vec3(1.e-9),lessThan(abs(dir),vec3(1.e-9)));
  vec3 a=(vec3(bankOffset.x,-96.,bankOffset.y)-eye)*inv;
  vec3 b=(vec3(bankOffset.x+496.,280.,bankOffset.y+368.)-eye)*inv;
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
