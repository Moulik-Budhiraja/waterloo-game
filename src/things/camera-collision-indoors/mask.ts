import {Matrix4,Vector4,Vector3} from 'three'
import {smooth} from '../../geo.ts'

export function eligible(kind:string,width:number,depth:number){
  return ['pole','rail','spindle','grab','sapling'].includes(kind)&&Math.min(width,depth)>0&&Math.max(width,depth)<=.12
}
export class Fade {
  weight=0
  private active=false
  private time=0
  private from=0
  step(overlap:boolean,dt:number){
    if(this.active!==overlap){
      this.active=overlap;this.from=this.weight;this.time=0
    }
    this.time+=dt
    this.weight=overlap?this.from+(1-this.from)*smooth(0,.05,this.time):this.from*(1-smooth(.1,.3,this.time))
    return this.weight
  }
  retained(gap:number){
    if(gap<=0&&this.active)return 0
    return 1-this.weight*(1-smooth(0,.08,gap))
  }
}

// Screen coordinates are measured in image heights. The five head probes
// form a diamond, extended down to the two projected shoulder endpoints.
export class Mask {
  lens={value:new Vector4(0,0,0,0)}
  subject={value:new Vector4()}
  previous={value:new Matrix4()}
  footprint={value:new Vector4()}
  clear(){this.lens.value.w=0;this.footprint.value.w=0}
  set(eye:Vector3,head:Vector3,scale:number,weight:number,direction:Vector3,active:boolean){
    this.lens.value.set(eye.x,eye.y,eye.z,scale)
    this.subject.value.set(head.x,head.y,head.z,weight)
    // Store the last affected projection in world coordinates. Following
    // the new aim during release would drag a hole across a stationary pole.
    if(active){
      const right=new Vector3(-direction.z,0,direction.x).normalize(),up=right.clone().cross(direction)
      const view=this.previous.value.makeBasis(right,up,direction.clone().negate()).setPosition(eye).invert()
      const h=head.clone().applyMatrix4(view)
      this.footprint.value.set(h.x,h.y,h.z,scale)
    }else if(!weight)this.footprint.value.w=0
    if(active)this.subject.value.w=-weight-1
  }
}
export const maskHeader=`
uniform vec4 followLens,followHead,followFootprint;
uniform mat4 followPrevious;
flat varying float followSpan;
float edgeGap(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
}
`
export const maskFragment=`
if(followSpan>.5 && followLens.w>0. && distance(cameraPosition,followLens.xyz)<.0001){
  vec3 h=(viewMatrix*vec4(followHead.xyz,1.)).xyz;
  vec3 v=(viewMatrix*vec4(vPoint,1.)).xyz;
  bool restoring=followHead.w>0. && followFootprint.w>0.;
  float strength=followHead.w<0.?-followHead.w-1.:followHead.w;
  float projectionScale=followLens.w;
  bool foreground=v.z>h.z;
  if(restoring){
    h=followFootprint.xyz;
    v=(followPrevious*vec4(vPoint,1.)).xyz;
    projectionScale=followFootprint.w;
  }
  if(foreground && v.z>h.z && v.z<0. && h.z<-.05){
    vec2 at=v.xy*(-projectionScale/v.z);
    float scale=-projectionScale/h.z;
    vec2 p=at/scale-h.xy;
    p.x=abs(p.x);
    vec2 a=vec2(0.,.075),b=vec2(.075,0.),c=vec2(.22,-.24),d=vec2(0.,-.24);
    float gap=min(edgeGap(p,a,b),min(edgeGap(p,b,c),edgeGap(p,c,d)));
    if(p.y>=-.24 && p.x+p.y<=.075 && p.x+p.y*(.145/.24)<=.075)gap=0.;
    gap=min(gap*scale,length(at)-.025);
    float opacity=gap<=0. && !restoring?0.:1.-strength*(1.-smoothstep(0.,.08,gap));
    if(opacity<=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;
  }
}
`
