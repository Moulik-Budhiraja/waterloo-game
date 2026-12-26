import {directions,rayLookup} from './rays.ts'
import {refine,lookup,type Focus} from './cells.ts'
import type {Obstacle,Optics} from './occlusion.ts'
import type {Physics} from '../../physics.ts'
import {distSq,inRing,type Grid} from '../../geo.ts'
import {requireLight,world,type Source} from './photometry.ts'

// The first four texels of each entry hold one physical sample. Bin headers,
// lists of sample offsets and static barriers share the same nearest sampler.
// Grow by whole 8192-sample pages, never by dropping entries from a full bin.
export const page=8192,width=256,glowStride=12
type Sample={s:Source,p:Source['position'],start:number,count:number}
export type Field=ReturnType<typeof pack>

// A displayed page lives in the texture's restoration copy. Recycle the
// outgoing work array only after publication, never during a staged update.
export class MotionBuffers {
  spare?:Float32Array
  private rows:number[][]=[]
  private used=0
  begin(){this.used=0}
  row(){
    const list=this.rows[this.used++]??=[]
    list.length=0
    return list
  }
  acquire(length:number){
    const previous=this.spare
    this.spare=undefined
    if(!previous||previous.buffer.byteLength<length*4)return new Float32Array(length)
    return new Float32Array(previous.buffer,0,length).fill(0)
  }
}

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
type Tile={x:number,z:number,endX:number,endZ:number,list:Obstacle[]}
// Many windows and all the samples of a panel see the same grid cells.
// Share their ordered broad phase only for this one rebuild. Distance,
// height, apertures and floor coverage are still evaluated per sample.
function tiles(grid:Grid<Obstacle>,optics?:Optics){
  const cache=new Map<number,Tile>()
  const seen=new Set<Obstacle>()
  return (p:Source['position'],r:number)=>{
    const size=grid.size
    const x=Math.floor((p.x-r)/size),z=Math.floor((p.z-r)/size)
    const endX=Math.floor((p.x+r)/size),endZ=Math.floor((p.z+r)/size)
    const key=((x*16384+z)*64+endX-x)*64+endZ-z
    const old=cache.get(key)
    if(old&&old.x===x&&old.z===z&&old.endX===endX&&old.endZ===endZ)return old.list
    const list:Obstacle[]=[]
    seen.clear()
    for(let i=x;i<=endX;i++)for(let j=z;j<=endZ;j++){
      const row=grid.cells.get(i*16384+j)
      if(row)for(const w of row)if(!seen.has(w)){
        seen.add(w)
        list.push(optics?.wall(w)??w)
      }
    }
    cache.set(key,{x,z,endX,endZ,list})
    return list
  }
}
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
export function pack(sources:readonly Source[],physics?:Physics,moving?:readonly Obstacle[],optics?:Optics,cache?:Neighbourhoods,
  buffers?:MotionBuffers,focus?:Focus){
  const samples:Sample[]=[],barriers=new Map<Obstacle,number>(),references:number[]=[]
  const glows:number[]=[],ids:string[]=[]
  let switched=false,switchedGlow=false
  let left=Infinity,front=Infinity,right=-Infinity,back=-Infinity
  const floors=!moving&&optics?tiles(optics.slabs):undefined
  const groups=physics?[physics.walls,physics.headers,physics.outdoor]:[]
  const fixed=!moving?groups.map(b=>tiles(b.grid,optics)):undefined
  cache?.begin()
  buffers?.begin()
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
        if(optics&&local){
          if(floors)for(const w of floors(p,r))link(w)
          else for(const w of new Set(optics.slabs.around(p.x,p.z,r)))link(w)
        }
        if(local&&fixed&&s.enabled){
          for(const candidates of fixed)for(const w of candidates(p,r))link(w)
        }else if(physics&&s.enabled)for(const bounds of groups){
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
      glows.push(s.position.x,s.position.y,s.position.z,s.tint[0],s.tint[1],s.tint[2],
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
  for(let i=0;i<samples.length;i++){
    const {s,p}=samples[i]
    const r=s.rangeM
    for(let z=Math.floor((p.z-r-front)/cell);z<=Math.floor((p.z+r-front)/cell);z++)
      for(let x=Math.floor((p.x-r-left)/cell);x<=Math.floor((p.x+r-left)/cell);x++){
        const key=z*nx+x
        let row=bins.get(key)
        if(!row)bins.set(key,row=buffers?.row()??[])
        row.push(i*4)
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
        let row=masks.get(key)
        if(!row)masks.set(key,row=buffers?.row()??[])
        row.push(barriers.get(w)!)
      }
  }
  const headers=moving?4*samples.length:4*page*Math.max(1,Math.ceil(samples.length/page))
  const lists=headers+nx*nz
  let walls=lists
  for(const list of bins.values())walls+=Math.ceil(list.length/4)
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
  // Bound the extra index to two MiB. Spend it on nearby tiles and rays
  // first. A lamp outside these lists still uses the exact coarse search.
  const fine=moving?undefined:refine(bins,samples,left,front,nx,cell,end,Math.min(end+65536,16384*width),focus)
  const rayStart=end*4+(fine?.extra.length??0)
  const rays=moving?undefined:directions(samples,barriers,references,walls,rayStart,Math.min(rayStart+262144,16384*width*4),focus)
  const height=Math.ceil((rayStart+(rays?.data.length??0))/(4*width))
  requireLight(height<=16384)
  const data=buffers?.acquire(width*height*4)??new Float32Array(width*height*4)
  for(let i=0;i<samples.length;i++){
    const {s,p,start,count}=samples[i],a=i*16
    const axis=s.axis,gate=s.gate==='automatic'?1:-1
    data[a]=p.x;data[a+1]=p.y;data[a+2]=p.z;data[a+3]=s.rangeM*s.rangeM
    data[a+4]=s.tint[0];data[a+5]=s.tint[1];data[a+6]=s.tint[2];data[a+7]=gate*s.effectiveCandela/(20*s.samples.length)
    data[a+8]=axis?.x??0;data[a+9]=axis?.y??0;data[a+10]=axis?.z??0;data[a+11]=s.inner??0
    data[a+12]=s.kind==='spot'?s.outer!:s.kind==='rectangle'?-1:0
    data[a+13]=refs*4+start;data[a+14]=count
    data[a+15]=gate*(faceClass(s.face)*2+(s.enabled?s.dimmer:0))
  }
  if(fine)data.set(fine.extra,end*4)
  if(rays){
    data.set(rays.data,rayStart)
    for(const [i,offset] of rays.offsets)data[16*i+14]=-offset
  }
  let next=lists
  for(const [k,list] of bins){
    data[4*(headers+k)]=next;data[4*(headers+k)+1]=list.length
    if(fine){
      data[4*(headers+k)+2]=fine.cells.get(k)??0
      data[4*(headers+k)+3]=+list.some(k=>data[k*4+7]<0)
    }
    data.set(list,next*4)
    next+=Math.ceil(list.length/4)
  }
  let mask=4*refs+links
  for(const [key,list] of masks){
    data[4*(headers+key)+2]=mask;data[4*(headers+key)+3]=list.length
    mask+=list.length
  }
  let nextMask=walls+barriers.size*2
  for(const [w,i] of barriers){
    const a=4*(walls+2*i)
    data[a]=w.a[0];data[a+1]=w.a[1];data[a+2]=w.b[0];data[a+3]=w.b[1]
    data[a+4]=w.base;data[a+5]=w.top;data[a+6]=w.r;data[a+7]=w.slab?-nextMask:w.apertures?nextMask:0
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

export function coarse(field:Field){
  const {baseHeight,grid,headers,samples,data}=field
  if(field.height===baseHeight)return
  for(let j=0;j<grid[2]*grid[3];j++)data[4*(headers+j)+2]=0
  for(let j=0;j<samples;j++){
    const k=j*16+14
    if(data[k]<0)data[k]=data[-data[k]-1]
  }
  field.height=baseHeight
  field.data=data.subarray(0,baseHeight*width*4)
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
${lookup}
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
${rayLookup}
float nightMask(vec3 a,vec3 delta,vec2 refs,bool moving){
  if(!moving&&refs.y<0.)refs=rayList(delta,int(-refs.y));
  float gain=1.;
  for(int i=0;i<int(refs.y);i++){
    int j=int(refs.x)+i;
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
    ivec2 bin=nightBin(p,moving,false,radius);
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
  ivec2 bin=nightBin(p,moving,true,0.);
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
