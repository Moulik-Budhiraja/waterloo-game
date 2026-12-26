import type {SurfaceStage} from '../surface-weather-layer/shader.ts'
import type {DataTexture} from 'three'

// Records are nearest sampled. Each page gutter includes the adjoining
// page's strikes so a ray crossing an edge still has exactly one origin.
const code=`
uniform sampler2D iceStrikes;
uniform int iceBroken;
float iceLine(vec2 p,vec2 a,vec2 b,float width,float start){
  vec2 v=b-a;
  float t=clamp(dot(p-a,v)/dot(v,v),0.,1.);
  float r=.0015*(1.-start-.5*t);
  float d=length(p-a-t*v);
  return clamp((r+.5*width-d)/width,0.,1.)-clamp((.5*width-r-d)/width,0.,1.);
}
float iceStar(vec2 p,float yaw,float width){
  float reach[5]=float[5](.11,.08,.095,.07,.10);
  float mask=0.;
  for(int i=0;i<5;i++){
    float a=yaw+float(i)*1.2566370614;
    float b=a+(i%2==0?.3141592654:-.3141592654);
    vec2 mid=-vec2(sin(a),cos(a))*.5*reach[i];
    vec2 end=mid-vec2(sin(b),cos(b))*.5*reach[i];
    mask=max(mask,max(iceLine(p,vec2(0.),mid,width,0.),iceLine(p,mid,end,width,.5)));
  }
  return mask;
}
vec3 iceScatter(vec3 base,vec3 p,float H){
  float width=max(.0001,max(length(dFdx(p.xz)),length(dFdy(p.xz))));
  if(iceBroken==0||H<=0.)return base;
  vec2 q=p.xz*4.,page=floor(q/64.);
  for(int i=0;i<swCount;i++){
    vec4 e=swPages[i];
    if(any(notEqual(e.xy,page))||p.y<swHeights[i].x-.05||p.y>swHeights[i].y+.2)continue;
    vec2 uv=e.zw+floor(q)-page*64.+1.5;
    if(texture2D(iceStrikes,uv/264.).a<.25)return base;
    float mask=0.;
    for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
      vec2 delta=vec2(float(j),float(k));
      vec4 r=texture2D(iceStrikes,(uv+delta)/264.);
      if(r.a<.9)continue;
      vec2 d=(fract(q)-delta-r.xy)*.25;
      if(length(d)<.111+width)mask=max(mask,iceStar(d,r.z*6.2831853072,width));
    }
    return mix(base,vec3(.76,.82,.88),.45*mask*H);
  }
  return base;
}
`
export function paving(stage:SurfaceStage,iceStrikes:{value:DataTexture|null},iceBroken:{value:number}){
  return stage.pavingFinish({version:'fissure-1',compile(shader,role){
    Object.assign(shader.uniforms,{iceStrikes,iceBroken})
    const base=role==='fields'?'value':'diffuseColor.rgb'
    const h=role==='fields'?'swRaw.y':'swPaving?swRaw.y:0.'
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',code+'\nvoid main() {')
      .replace('swColour('+base+',','swColour(iceScatter('+base+',vPoint,'+h+'),')
  }})
}
