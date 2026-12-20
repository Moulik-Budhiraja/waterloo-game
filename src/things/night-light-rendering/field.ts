import type {Obstacle,Optics} from './occlusion.ts'
import type {Physics} from '../../physics.ts'
import {distSq} from '../../geo.ts'
import {requireLight,world,type Source} from './photometry.ts'

// The first four texels of each entry hold one physical sample. Bin headers,
// lists of sample offsets and static barriers share the same nearest sampler.
// Grow by whole 8192-sample pages, never by dropping entries from a full bin.
export const page=8192,width=256
type Sample={s:Source,p:Source['position'],start:number,count:number}
export type Field=ReturnType<typeof pack>
export function pack(sources:readonly Source[],physics?:Physics,moving?:readonly Obstacle[],optics?:Optics){
  const samples:Sample[]=[],barriers=new Map<Obstacle,number>(),references:number[]=[]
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
          const wall=optics?.wall(w)??w
          if(!barriers.has(wall))barriers.set(wall,barriers.size)
          references.push(barriers.get(wall)!)
        }
      }
      if(optics&&r<=512&&Math.max(Math.abs(p.x),Math.abs(p.z))<1e12){
        for(const w of new Set(optics.slabs.around(p.x,p.z,r))){
          if(Math.abs(p.y-w.base)>=r)continue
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
  if(moving)for(const w of moving){
    left=Math.min(left,w.a[0]-w.r,w.b[0]-w.r);right=Math.max(right,w.a[0]+w.r,w.b[0]+w.r)
    front=Math.min(front,w.a[1]-w.r,w.b[1]-w.r);back=Math.max(back,w.a[1]+w.r,w.b[1]+w.r)
  }
  if(!samples.length&&!moving?.length)left=right=front=back=0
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
  // Store moving occluders once in every cell their cross-section touches.
  // A receiver traces its segment across these cells, including offscreen ones.
  const masks=new Map<number,number[]>()
  if(moving)for(const w of moving){
    if(!barriers.has(w))barriers.set(w,barriers.size)
    const [a,b]=w.a,[c,d]=w.b
    for(let z=Math.floor((Math.min(b,d)-w.r-front)/cell);z<=Math.floor((Math.max(b,d)+w.r-front)/cell);z++)
      for(let x=Math.floor((Math.min(a,c)-w.r-left)/cell);x<=Math.floor((Math.max(a,c)+w.r-left)/cell);x++){
        const key=z*nx+x
        if(!masks.has(key))masks.set(key,[])
        masks.get(key)!.push(barriers.get(w)!)
      }
  }
  const headers=moving?4*samples.length:4*page*Math.max(1,Math.ceil(samples.length/page))
  const lists=headers+nx*nz
  const walls=lists+Array.from(bins.values()).reduce((n,list)=>n+Math.ceil(list.length/4),0)
  let refs=walls+barriers.size*2
  for(const w of barriers.keys()){
    if(w.apertures)refs+=1+w.apertures.length
    if(w.slab)refs+=1+w.slab.reduce((n,ring)=>n+ring.length,0)
  }
  const links=references.length
  for(const list of masks.values())references.push(...list)
  const height=Math.ceil((refs+Math.ceil(references.length/4))/width)
  requireLight(height<=16384)
  const data=new Float32Array(width*height*4)
  for(const [i,{s,p,start,count}] of samples.entries()){
    const axis=s.axis,gate=s.gate==='automatic'?1:-1
    data.set([p.x,p.y,p.z,s.rangeM*s.rangeM,
      ...s.tint,gate*s.effectiveCandela/(20*s.samples.length),
      axis?.x??0,axis?.y??0,axis?.z??0,s.inner??0,
      s.kind==='spot'?s.outer!:s.kind==='rectangle'?-1:0,refs*4+start,count,
      gate*(faceClass(s.face)*2+(s.enabled?s.dimmer:0))],16*i)
  }
  let next=lists
  for(const [k,list] of bins){
    data.set([next,list.length],4*(headers+k))
    data.set(list,next*4)
    next+=Math.ceil(list.length/4)
  }
  let mask=4*refs+links
  for(const [key,list] of masks){
    data.set([mask,list.length],4*(headers+key)+2)
    mask+=list.length
  }
  let nextMask=walls+barriers.size*2
  for(const [w,i] of barriers){
    data.set([...w.a,...w.b,w.base,w.top,w.r,w.slab?-nextMask:w.apertures?nextMask:0],4*(walls+2*i))
    if(w.apertures){
      data[nextMask++*4]=w.apertures.length
      for(const q of w.apertures)data.set([q.left,q.right,q.base,q.top],4*nextMask++)
    }
    if(w.slab){
      const header=nextMask++
      for(const ring of w.slab)for(let j=0;j<ring.length;j++)
        data.set([...ring[j],...ring[(j+1)%ring.length]],4*nextMask++)
      data[header*4]=nextMask-header-1
    }
  }
  for(let i=0;i<references.length;i++)data[4*refs+i]=walls+2*references[i]
  return {data,height,headers,switched,switchedGlow,grid:[left,front,nx,nz],cell,glows:new Float32Array(glows),ids,
    samples:samples.length,barriers:barriers.size,links:references.length}
}

// Face tags distinguish coincident lenses (e.g. indicator and headlight).
const faces=['lamp','bulb','window','signal','head','tail','indicator','sign','spray','neon','stage','cycle']
function faceClass(face?:string){return face?Math.max(0,faces.indexOf(face)):0}

// Receiver position, normal and incident direction are all in world space.
// Test the interval strictly between the end faces against finite wall capsules.
export const shader=`
uniform highp sampler2D nightData;
uniform vec4 motionGrid,nightArea;
uniform int motionHeaders,motionOffset;
uniform float motionCell;
uniform vec4 nightGrid;
uniform float nightCell,nightGate,nightTransmission,nightEnabled;
uniform int nightHeaders;
vec4 nightRead(int i,bool moving){
  ivec2 uv=ivec2(i&255,i>>8);
  if(moving)uv.y+=motionOffset;
  return texelFetch(nightData,uv,0);
}
ivec2 nightBin(vec3 p,bool moving){
  vec4 grid=moving?motionGrid:nightGrid;
  vec2 tile=floor((p.xz-grid.xy)/(moving?motionCell:nightCell));
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,grid.zw)))return ivec2(0);
  return ivec2(nightRead((moving?motionHeaders:nightHeaders)+int(tile.y)*int(grid.z)+int(tile.x),moving).xy);
}
int nightIndex(ivec2 bin,int i,bool moving){
  return int(nightRead(bin.x+(i>>2),moving)[i&3]);
}
float nightDist(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  vec2 v=p-a-d*clamp(dot(p-a,d)/max(1.e-12,dot(d,d)),0.,1.);
  return dot(v,v);
}
float nightCross(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float nightMask(vec3 a,vec3 delta,vec2 refs,bool moving){
  float gain=1.;
  for(int i=0;i<int(refs.y);i++){
    int j=int(refs.x)+i;
    int k=int(nightRead(j>>2,moving)[j&3]);
    vec4 ends=nightRead(k,moving),h=nightRead(k+1,moving);
    if(h.w<0.){
      if(abs(delta.y)<1.e-7)continue;
      float t=(h.x-a.y)/delta.y;
      if(t<=.0001||t>=.9999)continue;
      vec2 p=a.xz+t*delta.xz;
      if(any(lessThan(p,ends.xy))||any(greaterThan(p,ends.zw)))continue;
      int base=int(-h.w),count=int(nightRead(base,moving).x);
      bool inside=false;
      for(int j=1;j<=count;j++){
        vec4 edge=nightRead(base+j,moving);
        if((edge.y>p.y)!=(edge.w>p.y)&&p.x<edge.x+(edge.z-edge.x)*(p.y-edge.y)/(edge.w-edge.y))inside=!inside;
      }
      if(inside)return 0.;
      continue;
    }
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
    if(nightDist(b,u,v)<=r||nightDist(c,u,v)<=r||nightDist(u,b,c)<=r||nightDist(v,b,c)<=r||
       (nightCross(v-u,b-u)*nightCross(v-u,c-u)<0.&&nightCross(c-b,u-b)*nightCross(c-b,v-b)<0.)){
      if(h.w==0.)return 0.;
      vec2 edge=c-b;
      float t=nightCross(b-a.xz,edge)/nightCross(delta.xz,edge);
      if(!(t>0.&&t<1.))return 0.;
      float y=a.y+t*delta.y,across=dot(a.xz+t*delta.xz-b,normalize(edge));
      int base=int(h.w),count=int(nightRead(base,moving).x);
      bool openPane=false;
      for(int j=1;j<=count;j++){
        vec4 q=nightRead(base+j,moving);
        if(across>=q.x&&across<=q.y&&y>=q.z&&y<=q.w){openPane=true;break;}
      }
      if(!openPane)return 0.;
      gain*=.8;
    }
  }
  return gain;
}
float movingMask(vec3 a,vec3 delta){
  vec2 start=(a.xz-motionGrid.xy)/motionCell;
  vec2 finish=start+delta.xz/motionCell;
  ivec2 lo=max(ivec2(0),ivec2(floor(min(start,finish))));
  ivec2 hi=min(ivec2(motionGrid.zw)-1,ivec2(floor(max(start,finish))));
  for(int z=lo.y;z<=hi.y;z++)for(int x=lo.x;x<=hi.x;x++){
    vec2 refs=nightRead(motionHeaders+z*int(motionGrid.z)+x,true).zw;
    if(refs.y>0.&&nightMask(a,delta,refs,true)==0.)return 0.;
  }
  return 1.;
}
float nightGain(float value){return value>=0.?value*nightGate:-value;}
vec4 nightLens(vec3 p,int tag,float radius){
  float best=radius*radius;
  vec4 face=vec4(0.);
  for(int page=0;page<2;page++){
    bool moving=page==1;
    ivec2 bin=nightBin(p,moving);
    for(int i=0;i<bin.y;i++){
      int k=nightIndex(bin,i,moving);
      vec3 delta=nightRead(k,moving).xyz-p;
      float d=dot(delta,delta);
      if(d>=best)continue;
      float code=nightRead(k+3,moving).w;
      if(int(abs(code)*.5)!=tag)continue;
      best=d;
      vec4 energy=nightRead(k+1,moving);
      float gain=energy.w==0.?0.:mod(abs(code),2.)*(code>=0.?nightGate:1.);
      face=vec4(energy.rgb*gain,gain);
    }
  }
  return face*nightEnabled;
}
float nightWindow(vec3 p,float occupied){
  // Distant pages retain their seeded aperture mask until transport is resident.
  if(any(lessThan(p.xz,nightArea.xy))||any(greaterThan(p.xz,nightArea.zw)))return nightGate*occupied;
  return occupied>0.?nightLens(p,2,3.5).a:0.;
}
vec3 nightFace(vec3 p){return nightLens(p,0,1.).rgb;}
vec3 nightLocal(vec3 p,vec3 n,vec3 albedo,vec3 eye,float rough,float metal){
  if(nightEnabled==0.)return vec3(0.);
  vec3 sum=vec3(0.);
  for(int page=0;page<2;page++){
  bool moving=page==1;
  ivec2 bin=nightBin(p,moving);
  for(int i=0;i<bin.y;i++){
    int k=nightIndex(bin,i,moving);
    vec4 origin=nightRead(k,moving);
    vec3 delta=p-origin.xyz;
    float d2=dot(delta,delta);
    if(d2>=origin.w)continue;
    vec4 emission=nightRead(k+1,moving);
    float power=nightGain(emission.w);
    if(power==0.)continue;
    vec4 meta=nightRead(k+3,moving);
    vec3 L=vec3(0.);
    if(d2>0.){
      L=-delta*inversesqrt(d2);
      float mu=dot(n,n)==0.?1.:max(0.,dot(n,L));
      if(mu==0.)continue;
      power*=mu;
      if(meta.x!=0.){
        vec4 frame=nightRead(k+2,moving);
        float c=clamp(-dot(L,frame.xyz),-1.,1.);
        if(meta.x<0.)power*=max(0.,c);
        else if(c<cos(radians(frame.w))){
          float t=clamp((meta.x-degrees(acos(c)))/(meta.x-frame.w),0.,1.);
          power*=t*t*(3.-2.*t);
        }
      }
      if(power==0.)continue;
      power*=nightMask(origin.xyz,delta,meta.yz,moving);
      if(power==0.)continue;
      power*=movingMask(origin.xyz,delta);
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
  }
  return sum;
}
vec3 nightIrradiance(vec3 p,vec3 n){return nightLocal(p,n,vec3(1.),vec3(0.),0.,0.);}
`
