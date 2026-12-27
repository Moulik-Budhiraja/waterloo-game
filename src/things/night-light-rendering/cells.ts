import {reach} from '../wet-reflections-at-night/kernel.ts'
import type {Source} from './photometry.ts'

// One district tile can include windows and fixtures from many storeys.
// Refine dense tiles in three dimensions. Retain the original tile and
// order for ties, large lens searches, and any tile we can't subdivide.
type Spot={s:Source,p:Source['position']}
export type Focus={x:number,z:number}
const rise=4,lensRadius=5
type Tile={ox:number,oz:number,across:number,stride:number,bottom:number}
function markSpans(tile:Tile,samples:Spot[],list:ArrayLike<number>,daytime:Uint8Array,pad:number,
  counts:Int32Array,spans:Uint16Array,remaining:number){
  const {ox,oz,across,stride,bottom}=tile,layer=across*across
  let span=0
  for(let i=0;i<list.length;i++){
    const k=list[i],{p,s}=samples[k/4],r=Math.max(lensRadius,reach(s))+pad
    const add=1+(daytime[k/4]<<16)
    const cx=p.x-ox,cz=p.z-oz
    const xmin=Math.max(0,Math.floor((cx-r)/stride)),xmax=Math.min(across-1,Math.floor((cx+r)/stride))
    const zmin=Math.max(0,Math.floor((cz-r)/stride)),zmax=Math.min(across-1,Math.floor((cz+r)/stride))
    const low=Math.floor((p.y-r)/rise),high=Math.floor((p.y+r)/rise),rr=r*r
    for(let z=zmin;z<=zmax;z++){
      const dz=Math.max(0,z*stride-cz,cz-(z+1)*stride),zz=dz*dz
      for(let x=xmin;x<=xmax;x++){
        const dx=Math.max(0,x*stride-cx,cx-(x+1)*stride),xx=dx*dx
        if(xx>rr-zz)continue
        // A sphere reaches consecutive storeys in each column. Trim
        // both ends with the original distance test, in the same order
        // of operations even at a rounded boundary.
        let a=low,b=high
        while(a<=b){
          const dy=Math.max(0,a*rise-p.y,p.y-(a+1)*rise)
          if(xx<=rr-dy*dy-zz)break
          a++
        }
        while(b>a){
          const dy=Math.max(0,b*rise-p.y,p.y-(b+1)*rise)
          if(xx<=rr-dy*dy-zz)break
          b--
        }
        if(b<a)continue
        const first=(a-bottom)*layer+z*across+x,end=(b+1-bottom)*layer+z*across+x
        counts[first]+=add
        counts[end]-=add
        spans[span++]=i;spans[span++]=first;spans[span++]=end
        remaining-=b-a+1
        if(remaining<0)return -1
      }
    }
  }
  return span
}

export const refinable=(n:number)=>n>=16&&n<=4096

type Bins={forEach(visit:(row:ArrayLike<number>,key:number)=>void):void}
export function refine(bins:Bins,samples:Spot[],left:number,front:number,nx:number,cell:number,
    start:number,limit:number,focus?:Focus,reserve=0){
  const cells=new Map<number,number>()
  const extent=Math.max(Math.abs(left),Math.abs(front),cell*257)
  if(extent>1e5||start>=limit)return {cells,extra:new Float32Array()}
  let extra=new Float32Array(0),used=0
  // Positions, radii and grid coordinates are rounded to highp floats on
  // the GPU. Include cells on both sides of a possible rounded boundary.
  const pad=.005+extent*1e-6
  let daytime=new Uint8Array(0)
  const dense:{key:number,list:ArrayLike<number>,d:number,priority:number}[]=[]
  bins.forEach((list,key)=>{
    if(!refinable(list.length))return
    if(!daytime.length){
      daytime=new Uint8Array(samples.length)
      for(let i=0;i<samples.length;i++){
        const {s}=samples[i]
        daytime[i]=+(s.gate==='owner'&&s.effectiveCandela>0)
      }
    }
    const x=left+(key%nx+.5)*cell,z=front+(Math.floor(key/nx)+.5)*cell
    let day=0
    for(let i=0;i<list.length;i++)day+=daytime[list[i]/4]
    const d=focus?(x-focus.x)**2+(z-focus.z)**2:0
    // Rank by the approximate screen area of a tile and the number of
    // candidates it covers. Unswitched lamps also compete for daylight.
    dense.push({key,list,d,priority:(list.length+3*day)/(d+1024)})
  })
  if(!dense.length)return {cells,extra}
  dense.sort((a,b)=>b.priority-a.priority)
  // At most 64 storeys, 16 cells per storey and 4096 samples per tile.
  // The low 16 bits count all samples. The high 16 count daylight samples.
  // The extra storey marks the end of spans through the top of the tile.
  const counts=new Int32Array(65*16),full=new Uint32Array(64*16),lit=new Uint32Array(64*16)
  let spans=new Uint16Array(0)
  for(const {key,list,d} of dense){
    const across=d<=1600?4:2,stride=cell/across
    if(start+used+64>=limit)break
    let bottom=Infinity,top=-Infinity
    for(let i=0;i<list.length;i++){
      const {p,s}=samples[list[i]/4],r=Math.max(lensRadius,reach(s))+pad
      bottom=Math.min(bottom,Math.floor((p.y-r)/rise))
      top=Math.max(top,Math.floor((p.y+r)/rise))
    }
    const height=top-bottom+1
    if(height>64||Math.abs(bottom)>1e4)continue
    const ox=left+(key%nx)*cell,oz=front+Math.floor(key/nx)*cell
    const layer=across*across,n=height*layer
    let required=used+1+n
    if(start+required>limit)continue
    const capacity=3*layer*list.length
    if(capacity>spans.length)spans=new Uint16Array(Math.min(3*16*4096,Math.max(capacity,2*spans.length)))
    counts.fill(0,0,n+layer)
    const span=markSpans({ox,oz,across,stride,bottom},samples,list,daytime,pad,counts,spans,(limit-start-required)*4)
    if(span<0)continue
    // Sum the starts and ends in each column to size all lists before
    // publishing the tile, including the padding on each list.
    for(let j=0;j<n;j++){
      if(j>=layer)counts[j]+=counts[j-layer]
      const day=counts[j]>>>16,count=counts[j]&65535
      required+=Math.ceil(count/4)
      if(day!==count)required+=Math.ceil(day/4)
    }
    if(start+required>limit)continue
    if(required*4>extra.length){
      const next=new Float32Array(Math.min((limit-start)*4,Math.max(required*4,extra.length*2,4096,reserve)))
      next.set(extra)
      if(extra.length)extra.buffer.transfer?.(0)
      extra=next
    }
    cells.set(key,start+used)
    extra[used*4]=bottom
    extra[used*4+1]=height
    extra[used*4+2]=across
    let header=4*(++used)
    used+=n
    for(let j=0;j<n;j++){
      const day=counts[j]>>>16,count=counts[j]&65535
      extra[header]=start+used
      extra[header+1]=count
      full[j]=used*4
      used+=Math.ceil(count/4)
      extra[header+2]=day===count?extra[header]:start+used
      extra[header+3]=day
      lit[j]=day===count?0:used*4
      if(day!==count)used+=Math.ceil(day/4)
      header+=4
    }
    // Spans hold the sample's list index, first cell and exclusive end.
    // Visit them in source order so equal-distance lens ties still agree.
    for(let i=0;i<span;i+=3){
      const k=list[spans[i]],day=daytime[k/4]
      for(let j=spans[i+1];j<spans[i+2];j+=layer){
        extra[full[j]++]=k
        if(day&&lit[j])extra[lit[j]++]=k
      }
    }
  }
  return {cells,extra:extra.subarray(0,used*4)}
}

export const lookup=`
ivec2 nightBin(vec3 p,bool moving,bool lighting,float radius){
  vec4 grid=moving?motionGrid:nightGrid;
  vec2 coord=(p.xz-grid.xy)/(moving?motionCell:nightCell);
  vec2 tile=floor(coord);
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,grid.zw)))return ivec2(0);
  if(moving)return ivec2(movingBin(ivec2(tile)).xy);
  vec4 bin=nightRead(nightHeaders+int(tile.y)*int(grid.z)+int(tile.x),false);
  bool day=lighting&&nightGate==0.;
  if(day&&bin.w==0.)return ivec2(0);
  if(bin.z==0.||radius>${lensRadius}.)return ivec2(bin.xy);
  int base=int(bin.z);
  vec3 stack=nightRead(base,false).xyz;
  float level=floor(p.y/${rise}.)-stack.x;
  if(level<0.||level>=stack.y)return ivec2(0);
  int span=int(stack.z);
  ivec2 cell=ivec2((coord-tile)*stack.z);
  vec4 row=nightRead(base+1+(int(level)*span+cell.y)*span+cell.x,false);
  return ivec2(day?row.zw:row.xy);
}
`
