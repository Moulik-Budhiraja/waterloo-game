import {clusters,sectors} from './clusters.ts'
import {lamp,reach} from '../wet-reflections-at-night/kernel.ts'
import type {Obstacle,Optics} from './occlusion.ts'
import type {Physics} from '../../physics.ts'
import {distSq,inRing} from '../../geo.ts'
import {requireLight,world,type Source} from './photometry.ts'

// The first four texels of each entry hold one physical sample. Bin headers,
// lists of sample offsets and static barriers share the same nearest sampler.
// Grow by whole 8192-sample pages, never by dropping entries from a full bin.
export const page=8192,width=256,glowStride=12
type Sample={s:Source,p:Source['position'],start:number,count:number}
export type Field=ReturnType<typeof pack>

// Index slab edges by south coordinate and apertures by distance along
// their wall. A horizontal parity ray needs only edges crossing its row.
// Leave small groups unsplit. Store the original edges, never a raster mask.
function sections(w:Obstacle){
  const rows:number[][]=[]
  const slab=w.slab
  const start=slab?w.a[1]:0
  const length=slab?w.b[1]-start:Math.hypot(w.a[0]-w.b[0],w.a[1]-w.b[1])
  const count=slab?slab.reduce((n,ring)=>n+ring.length,0):w.apertures!.length
  const n=count<=8?1:Math.min(128,Math.max(1,Math.ceil(length/2)))
  const scale=n>1?n/length:0
  for(let i=0;i<n;i++)rows.push([])
  function add(min:number,max:number,a:number,b:number,c:number,d:number){
    const lo=Math.max(0,Math.floor((min-start-.01)*scale))
    const hi=Math.min(n-1,Math.floor((max-start+.01)*scale))
    for(let i=lo;i<=hi;i++)rows[i].push(a,b,c,d)
  }
  if(slab){
    for(const ring of slab)for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
      if(b!==d)add(Math.min(b,d),Math.max(b,d),a,b,c,d)
    }
  }else for(const q of w.apertures!)add(q.left,q.right,q.left,q.right,q.base,q.top)
  return {rows,start,scale}
}
// A moving socket usually remains within the same few metres over many
// frames. Reuse the broad phase only. Re-test its exact distance and height
// against every candidate, and always rebuild the moving body mask.
type Neighbours={x:number,z:number,r:number,near:Obstacle[],generation:number}
export class Neighbourhoods {
  private rows=new Map<string,Neighbours>()
  private generation=0
  clear(){this.rows.clear()}
  begin(){this.generation++}
  end(){
    for(const [id,value] of this.rows)if(value.generation!==this.generation)this.rows.delete(id)
  }
  candidates(id:string,p:Source['position'],r:number,physics:Physics,optics?:Optics){
    let row=this.rows.get(id)
    if(!row||row.r!==r||Math.abs(p.x-row.x)>2||Math.abs(p.z-row.z)>2){
      const near:Obstacle[]=[]
      for(const b of [physics.walls,physics.headers,physics.outdoor]){
        for(const w of new Set(b.grid.around(p.x,p.z,r+2))){
          if(distSq(p.x,p.z,w.a,w.b)<=(r+w.r+3)**2)near.push(optics?.wall(w)??w)
        }
      }
      if(optics)for(const w of new Set(optics.slabs.around(p.x,p.z,r+2)))near.push(w)
      row={x:p.x,z:p.z,r,near,generation:this.generation}
      this.rows.set(id,row)
    }
    row.generation=this.generation
    return row.near
  }
}
export function pack(sources:readonly Source[],physics?:Physics,moving?:readonly Obstacle[],optics?:Optics,cache?:Neighbourhoods){
  const samples:Sample[]=[],barriers=new Map<Obstacle,number>(),references:number[]=[]
  const glows:number[]=[],ids:string[]=[]
  let switched=false,switchedGlow=false
  let left=Infinity,front=Infinity,right=-Infinity,back=-Infinity
  cache?.begin()
  for(const s of sources){
    if(s.world!==world)continue
    const r=reach(s)
    if(s.gate==='owner'&&s.effectiveCandela>0){
      switched=true
      if(s.halo)switchedGlow=true
    }
    for(const p of s.samples){
      left=Math.min(left,p.x-r);right=Math.max(right,p.x+r)
      front=Math.min(front,p.z-r);back=Math.max(back,p.z+r)
      const start=references.length
      function link(w:Obstacle){
        if(w.slab){
          const dy=p.y-w.base
          if(Math.abs(dy)>=r)return
          // A cone of possible ray hits cuts a disk on this floor. If the
          // disk is entirely outside its polygon (including voids), no ray
          // can encounter it. Reject only when no boundary enters the disk.
          const radiusSq=r*r-dy*dy+.001
          const dx=Math.max(w.a[0]-p.x,0,p.x-w.b[0]),dz=Math.max(w.a[1]-p.z,0,p.z-w.b[1])
          if(dx*dx+dz*dz>radiusSq)return
          if(!moving&&!w.slab.some(ring=>ring.some((a,i)=>distSq(p.x,p.z,a,ring[(i+1)%ring.length])<=radiusSq))){
            if(!w.slab.reduce((odd,ring)=>odd!==inRing(p.x,p.z,ring),false))return
            // Negative references mark a completely covered disk. A height
            // test alone is exact here, even at the edge of the light pool.
            if(!barriers.has(w))barriers.set(w,barriers.size)
            references.push(~barriers.get(w)!)
            return
          }
        }else{
          if(w.base>=p.y+r||w.top<=p.y-r||w.top<=w.base)return
          const d=distSq(p.x,p.z,w.a,w.b),dy=Math.max(0,w.base-p.y,p.y-w.top)
          if(d>(Math.sqrt(r*r-dy*dy)+w.r)**2||d<=w.r*w.r&&!dy)return
        }
        if(!barriers.has(w))barriers.set(w,barriers.size)
        references.push(barriers.get(w)!)
      }
      const local=r<=512&&Math.max(Math.abs(p.x),Math.abs(p.z))<1e12
      if(local&&physics&&cache&&s.samples.length===1){
        if(s.enabled)for(const w of cache.candidates(s.key,p,r,physics,optics))link(w)
      }else{
        if(optics&&local)for(const w of new Set(optics.slabs.around(p.x,p.z,r)))link(w)
        if(physics&&s.enabled)for(const bounds of [physics.walls,physics.headers,physics.outdoor]){
          const near=local?new Set(bounds.grid.around(p.x,p.z,r)):new Set(Array.from(bounds.grid.cells.values()).flat())
          for(const w of near)link(optics?.wall(w)??w)
        }
      }
      samples.push({s,p,start,count:references.length-start})
    }
    ids.push(s.owner+'/'+s.id)
    if(s.halo&&s.enabled&&s.candela*s.dimmer>0){
      // An exposed point (including a vehicle lens) is independent of
      // its beam. An aperture can only be seen from its front half-space.
      const axis=s.kind==='rectangle'?s.axis:undefined
      const area=axis?s.width!*s.height!:s.face==='head'?.04:s.face==='tail'?.025:0
      glows.push(s.position.x,s.position.y,s.position.z,...s.tint,
        Math.min(1,s.candela/80)*s.dimmer,s.gate==='automatic'?1:0,
        axis?.x??0,axis?.y??0,axis?.z??0,area*s.dimmer)
    }
  }
  cache?.end()
  if(moving)for(const w of moving){
    left=Math.min(left,w.a[0]-w.r,w.b[0]-w.r);right=Math.max(right,w.a[0]+w.r,w.b[0]+w.r)
    front=Math.min(front,w.a[1]-w.r,w.b[1]-w.r);back=Math.max(back,w.a[1]+w.r,w.b[1]+w.r)
  }
  if(!samples.length&&!moving?.length)left=right=front=back=0
  const cell=Math.max(10,Math.ceil(Math.max(right-left,back-front)/256))
  const nx=1+Math.floor((right-left)/cell),nz=1+Math.floor((back-front)/cell)
  const bins=new Map<number,number[]>()
  for(const [i,{s,p}] of samples.entries()){
    const r=reach(s)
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
  const masksByWall=new Map<Obstacle,ReturnType<typeof sections>>()
  for(const w of barriers.keys())if(w.apertures||w.slab){
    const mask=sections(w)
    masksByWall.set(w,mask)
    refs+=1+mask.rows.length+mask.rows.reduce((n,row)=>n+row.length/4,0)
  }
  const links=references.length
  for(const list of masks.values())references.push(...list)
  const end=refs+Math.ceil(references.length/4)
  const fine=moving?undefined:clusters(bins,samples,left,front,nx,cell,end)
  const sectorBase=end+(fine?.data.length??0)/4
  const split=moving?undefined:sectors(samples,references,[...barriers.keys()],walls,sectorBase)
  const height=Math.ceil((sectorBase+(split?.data.length??0)/4)/width)
  requireLight(height<=16384)
  const data=new Float32Array(width*height*4)
  if(split)data.set(split.data,sectorBase*4)
  if(fine){
    data.set(fine.data,end*4)
    for(const [k,head] of fine.heads)data[4*(headers+k)+2]=head
  }
  for(const [i,{s,p,start,count}] of samples.entries()){
    const head=count>=10&&split?.heads.get(start)
    const axis=s.axis,gate=s.gate==='automatic'?1:-1
    data.set([p.x,p.y,p.z,s.rangeM*s.rangeM,
      ...s.tint,gate*s.effectiveCandela/(20*s.samples.length),
      axis?.x??0,axis?.y??0,axis?.z??0,s.inner??0,
      s.kind==='spot'?s.outer!:s.kind==='rectangle'?-1:0,(lamp(s)?-1:1)*(refs*4+start),head?-head:count,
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
    const section=masksByWall.get(w)
    if(section){
      const {rows,start,scale}=section
      data.set([start,scale,rows.length-1],4*nextMask++)
      const head=nextMask
      nextMask+=rows.length
      for(const [i,row] of rows.entries()){
        data.set([nextMask,row.length/4],4*(head+i))
        data.set(row,4*nextMask)
        nextMask+=row.length/4
      }
    }
  }
  for(let i=0;i<references.length;i++){
    const k=references[i]
    data[4*refs+i]=k<0?-(walls+2*(~k)):walls+2*k
  }
  return {data,height,baseHeight:Math.ceil(end/width),headers,switched,switchedGlow,grid:[left,front,nx,nz],cell,glows:new Float32Array(glows),ids,
    samples:samples.length,barriers:barriers.size,links:references.length}
}

// Optional acceleration must never displace a light or a moving occluder.
// Keep the published texture intact until the staged batch is committed.
export function compactStatic(field:Field):Field{
  const {headers,grid,samples,baseHeight}=field
  const data=field.data.slice(0,baseHeight*width*4)
  for(let i=0;i<grid[2]*grid[3];i++)data[4*(headers+i)+2]=0
  for(let i=14;i<16*samples;i+=16)if(data[i]<0)data[i]=field.data[-4*data[i]+2]
  return {...field,data,height:baseHeight}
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
  vec2 coord=(p.xz-grid.xy)/(moving?motionCell:nightCell);
  vec2 tile=floor(coord);
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,grid.zw)))return ivec2(0);
  return ivec2(nightRead((moving?motionHeaders:nightHeaders)+int(tile.y)*int(grid.z)+int(tile.x),moving).xy);
}
ivec2 nightCluster(vec3 p,bool lens){
  vec2 coord=(p.xz-nightGrid.xy)/nightCell;
  vec2 tile=floor(coord);
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,nightGrid.zw)))return ivec2(0);
  ivec3 header=ivec3(nightRead(nightHeaders+int(tile.y)*int(nightGrid.z)+int(tile.x),false).xyz);
  if(header.z==0)return header.xy;
  ivec2 levels=ivec2(nightRead(header.z,false).xy);
  int y=int(floor(p.y*4./nightCell));
  if(y<levels.x||y>levels.y)return ivec2(0);
  ivec2 sub=ivec2(fract(coord)*4.);
  vec4 lists=nightRead(header.z+1+(y-levels.x)*16+sub.y*4+sub.x,false);
  return ivec2(lens?lists.zw:lists.xy);
}
ivec2 nightSection(int base,float point,bool moving){
  vec3 index=nightRead(base,moving).xyz;
  int row=int(clamp(floor((point-index.x)*index.y),0.,index.z));
  return ivec2(nightRead(base+1+row,moving).xy);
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
  if(refs.y<0.){
    int sector=(delta.x<0.?1:0)+(delta.z<0.?2:0)+(abs(delta.z)>abs(delta.x)?4:0)+(delta.y<0.?8:0);
    refs=nightRead(int(-refs.y)+sector,false).xy;
  }
  float gain=1.;
  for(int i=0;i<int(refs.y);i++){
    int j=int(abs(refs.x))+i;
    int k=int(nightRead(j>>2,moving)[j&3]);
    if(k<0){
      float height=nightRead(1-k,moving).x;
      if(abs(delta.y)>=1.e-7){
        float t=(height-a.y)/delta.y;
        if(t>.0001&&t<.9999)return 0.;
      }
      continue;
    }
    vec4 ends=nightRead(k,moving),h=nightRead(k+1,moving);
    if(h.w<0.){
      if(abs(delta.y)<1.e-7)continue;
      float t=(h.x-a.y)/delta.y;
      if(t<=.0001||t>=.9999)continue;
      vec2 p=a.xz+t*delta.xz;
      if(any(lessThan(p,ends.xy))||any(greaterThan(p,ends.zw)))continue;
      ivec2 section=nightSection(int(-h.w),p.y,moving);
      bool inside=false;
      for(int j=0;j<section.y;j++){
        vec4 edge=nightRead(section.x+j,moving);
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
    if(any(lessThan(max(u,v)+h.z,min(b,c)))||any(greaterThan(min(u,v)-h.z,max(b,c))))continue;
    float r=h.z*h.z;
    if(nightDist(b,u,v)<=r||nightDist(c,u,v)<=r||nightDist(u,b,c)<=r||nightDist(v,b,c)<=r||
       (nightCross(v-u,b-u)*nightCross(v-u,c-u)<0.&&nightCross(c-b,u-b)*nightCross(c-b,v-b)<0.)){
      if(h.w==0.)return 0.;
      vec2 edge=c-b;
      float t=nightCross(b-a.xz,edge)/nightCross(delta.xz,edge);
      if(!(t>0.&&t<1.))return 0.;
      float y=a.y+t*delta.y,across=dot(a.xz+t*delta.xz-b,normalize(edge));
      ivec2 section=nightSection(int(h.w),across,moving);
      bool openPane=false;
      for(int j=0;j<section.y;j++){
        vec4 q=nightRead(section.x+j,moving);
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
  if(nightEnabled==0.)return vec4(0.);
  float best=radius*radius;
  vec4 face=vec4(0.);
  for(int page=0;page<2;page++){
    bool moving=page==1;
    ivec2 bin=moving||radius>5.?nightBin(p,moving):nightCluster(p,true);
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
#ifdef WET_STREET
float wetLamp(int k,bool moving,vec3 p,vec4 origin,inout vec3 sum);
#endif
vec3 nightLocal(vec3 p,vec3 n,vec3 albedo,vec3 eye,float rough,float metal){
  if(nightEnabled==0.)return vec3(0.);
  vec3 sum=vec3(0.);
  for(int page=0;page<2;page++){
  bool moving=page==1;
  bool broad=moving;
  #ifdef WET_STREET
  broad=broad||(wetJ>0.&&rough>0.);
  #endif
  ivec2 bin=broad?nightBin(p,moving):nightCluster(p,false);
  for(int i=0;i<bin.y;i++){
    int k=nightIndex(bin,i,moving);
    vec4 origin=nightRead(k,moving);
    vec3 delta=p-origin.xyz;
    float d2=dot(delta,delta);
    float retain=1.;
    #ifdef WET_STREET
    if(wetJ>0.&&rough>0.&&d2<576.)retain=wetLamp(k,moving,p,origin,sum);
    #endif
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
      response=albedo*(1.-metal)+mix(vec3(.04),albedo,metal)*D*.25*retain;
    }
    sum+=incoming*response;
  }
  }
  return sum;
}
vec3 nightIrradiance(vec3 p,vec3 n){return nightLocal(p,n,vec3(1.),vec3(0.),0.,0.);}
`
