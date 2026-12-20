import type {Barrier,Physics} from '../../physics.ts'
import {distSq} from '../../geo.ts'
import {requireLight,world,type Source} from './photometry.ts'

// The first four texels of each entry hold one physical sample. Bin headers,
// lists of sample offsets and static barriers share the same nearest sampler.
// Grow by whole 8192-sample pages, never by dropping entries from a full bin.
export const page=8192,width=256
type Sample={s:Source,p:Source['position'],start:number,count:number}
export type Field=ReturnType<typeof pack>
export function pack(sources:readonly Source[],physics?:Physics){
  const samples:Sample[]=[],barriers=new Map<Barrier,number>(),references:number[]=[]
  const glows:number[]=[],ids:string[]=[]
  let switched=false,switchedGlow=false
  let left=Infinity,front=Infinity,right=-Infinity,back=-Infinity
  for(const s of sources){
    if(s.world!==world)continue
    const r=s.rangeM
    if(s.gate==='owner'&&s.effectiveCandela>0){
      switched=true
      if(s.halo)switchedGlow=true
    }
    for(const p of s.samples){
      left=Math.min(left,p.x-r);right=Math.max(right,p.x+r)
      front=Math.min(front,p.z-r);back=Math.max(back,p.z+r)
      const start=references.length
      if(physics&&s.enabled)for(const bounds of [physics.walls,physics.headers,physics.outdoor]){
        // Avoid stepping through empty or unrepresentable grid coordinates.
        const near=r>512||Math.max(Math.abs(p.x),Math.abs(p.z))>1e12?
          new Set(Array.from(bounds.grid.cells.values()).flat()):new Set(bounds.grid.around(p.x,p.z,r))
        for(const w of near){
          if(w.base>=p.y+r||w.top<=p.y-r||w.top<=w.base)continue
          const d=distSq(p.x,p.z,w.a,w.b)
          if(d>(r+w.r)**2||d<=w.r*w.r&&p.y>=w.base&&p.y<=w.top)continue
          if(!barriers.has(w))barriers.set(w,barriers.size)
          references.push(barriers.get(w)!)
        }
      }
      samples.push({s,p,start,count:references.length-start})
    }
    ids.push(s.owner+'/'+s.id)
    if(s.halo&&s.enabled&&s.candela*s.dimmer>0){
      glows.push(s.position.x,s.position.y,s.position.z,...s.tint,
        Math.min(1,s.candela/80)*s.dimmer,s.gate==='automatic'?1:0)
    }
  }
  if(!samples.length)left=right=front=back=0
  const cell=Math.max(10,Math.ceil(Math.max(right-left,back-front)/256))
  const nx=1+Math.floor((right-left)/cell),nz=1+Math.floor((back-front)/cell)
  const bins=new Map<number,number[]>()
  for(const [i,{s,p}] of samples.entries()){
    const r=s.rangeM
    for(let z=Math.floor((p.z-r-front)/cell);z<=Math.floor((p.z+r-front)/cell);z++)
      for(let x=Math.floor((p.x-r-left)/cell);x<=Math.floor((p.x+r-left)/cell);x++){
        const key=z*nx+x
        if(!bins.has(key))bins.set(key,[])
        bins.get(key)!.push(i*4)
      }
  }
  const headers=4*page*Math.max(1,Math.ceil(samples.length/page))
  const lists=headers+nx*nz
  const walls=lists+Array.from(bins.values()).reduce((n,list)=>n+Math.ceil(list.length/4),0)
  const refs=walls+barriers.size*2
  const height=Math.ceil((refs+Math.ceil(references.length/4))/width)
  requireLight(height<=16384)
  const data=new Float32Array(width*height*4)
  for(const [i,{s,p,start,count}] of samples.entries()){
    const axis=s.axis,gate=s.gate==='automatic'?1:-1
    data.set([p.x,p.y,p.z,s.rangeM*s.rangeM,
      ...s.tint,gate*s.effectiveCandela/(20*s.samples.length),
      axis?.x??0,axis?.y??0,axis?.z??0,s.inner??0,
      s.kind==='spot'?s.outer!:s.kind==='rectangle'?-1:0,refs*4+start,count,
      s.enabled?gate*s.dimmer:0],16*i)
  }
  let next=lists
  for(const [k,list] of bins){
    data.set([next,list.length],4*(headers+k))
    data.set(list,next*4)
    next+=Math.ceil(list.length/4)
  }
  for(const [w,i] of barriers){
    data.set([...w.a,...w.b,w.base,w.top,w.r,0],4*(walls+2*i))
  }
  for(let i=0;i<references.length;i++)data[4*refs+i]=walls+2*references[i]
  return {data,height,headers,switched,switchedGlow,grid:[left,front,nx,nz],cell,glows:new Float32Array(glows),ids,
    samples:samples.length,barriers:barriers.size,links:references.length}
}

// Receiver position, normal and incident direction are all in world space.
// Test the interval strictly between the end faces against finite wall capsules.
export const shader=`
uniform highp sampler2D nightData;
uniform vec4 nightGrid;
uniform float nightCell,nightGate,nightTransmission,nightEnabled;
uniform int nightHeaders;
vec4 nightRead(int i){
  return texelFetch(nightData,ivec2(i&255,i>>8),0);
}
ivec2 nightBin(vec3 p){
  vec2 tile=floor((p.xz-nightGrid.xy)/nightCell);
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,nightGrid.zw)))return ivec2(0);
  return ivec2(nightRead(nightHeaders+int(tile.y)*int(nightGrid.z)+int(tile.x)).xy);
}
int nightIndex(ivec2 bin,int i){
  return int(nightRead(bin.x+(i>>2))[i&3]);
}
float nightDist(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  vec2 v=p-a-d*clamp(dot(p-a,d)/max(1.e-12,dot(d,d)),0.,1.);
  return dot(v,v);
}
float nightCross(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
bool nightBlocked(vec3 a,vec3 delta,vec2 refs){
  for(int i=0;i<int(refs.y);i++){
    int j=int(refs.x)+i;
    int k=int(nightRead(j>>2)[j&3]);
    vec4 ends=nightRead(k),h=nightRead(k+1);
    float lo=.0001,hi=.9999;
    if(abs(delta.y)<1.e-7){
      if(a.y<h.x||a.y>h.y)continue;
    }else{
      vec2 t=(h.xy-a.y)/delta.y;
      lo=max(lo,min(t.x,t.y));hi=min(hi,max(t.x,t.y));
      if(lo>hi)continue;
    }
    vec2 u=a.xz+lo*delta.xz,v=a.xz+hi*delta.xz,b=ends.xy,c=ends.zw;
    float r=h.z*h.z;
    if(nightDist(b,u,v)<=r||nightDist(c,u,v)<=r||nightDist(u,b,c)<=r||nightDist(v,b,c)<=r)return true;
    if(nightCross(v-u,b-u)*nightCross(v-u,c-u)<0.&&nightCross(c-b,u-b)*nightCross(c-b,v-b)<0.)return true;
  }
  return false;
}
float nightGain(float value){return value>=0.?value*nightGate:-value;}
vec3 nightFace(vec3 p){
  ivec2 bin=nightBin(p);
  float best=1.;
  vec3 face=vec3(0.);
  for(int i=0;i<bin.y;i++){
    int k=nightIndex(bin,i);
    vec3 delta=nightRead(k).xyz-p;
    float d=dot(delta,delta);
    if(d<best){
      best=d;
      vec4 energy=nightRead(k+1);
      face=energy.w==0.?vec3(0.):energy.rgb*nightGain(nightRead(k+3).w);
    }
  }
  return face*nightEnabled;
}
vec3 nightLocal(vec3 p,vec3 n,vec3 albedo,vec3 eye,float rough,float metal){
  if(nightEnabled==0.)return vec3(0.);
  ivec2 bin=nightBin(p);
  vec3 sum=vec3(0.);
  for(int i=0;i<bin.y;i++){
    int k=nightIndex(bin,i);
    vec4 origin=nightRead(k);
    vec3 delta=p-origin.xyz;
    float d2=dot(delta,delta);
    if(d2>=origin.w)continue;
    vec4 emission=nightRead(k+1);
    float power=nightGain(emission.w);
    if(power==0.)continue;
    vec4 meta=nightRead(k+3);
    vec3 L=vec3(0.);
    if(d2>0.){
      L=-delta*inversesqrt(d2);
      float mu=dot(n,n)==0.?1.:max(0.,dot(n,L));
      if(mu==0.)continue;
      power*=mu;
      if(meta.x!=0.){
        vec4 frame=nightRead(k+2);
        float c=clamp(-dot(L,frame.xyz),-1.,1.);
        if(meta.x<0.)power*=max(0.,c);
        else if(c<cos(radians(frame.w))){
          float t=clamp((meta.x-degrees(acos(c)))/(meta.x-frame.w),0.,1.);
          power*=t*t*(3.-2.*t);
        }
      }
      if(power==0.||nightBlocked(origin.xyz,delta,meta.yz))continue;
      power*=nightTransmission;
    }
    float ratio=d2/origin.w;
    vec3 incoming=emission.rgb*(power*(1.-ratio*ratio)/max(d2,.25));
    vec3 response=albedo;
    if(rough>0.&&d2>0.){
      vec3 H=L+eye;
      float nh=max(0.,dot(n,H))*inversesqrt(max(dot(H,H),1.e-12));
      float a=rough*rough; a*=a;
      float denom=nh*nh*(a-1.)+1.;
      float D=a/max(.000001,3.14159*denom*denom);
      response=albedo*(1.-metal)+mix(vec3(.04),albedo,metal)*D*.25;
    }
    sum+=incoming*response;
  }
  return sum;
}
vec3 nightIrradiance(vec3 p,vec3 n){return nightLocal(p,n,vec3(1.),vec3(0.),0.,0.);}
`
