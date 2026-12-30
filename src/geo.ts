// [east, south] in metres, with y pointing up in the renderer.
export type Pt = [number, number]
export type Ring = Pt[]
export type Rect = [number,number,number,number]
export const CENTER: Pt = [-21.24,30.51]
export const RADIUS = 1300
// Silver Lake and the Perimeter Institute extend past the 1.3 km circle.
// Blend the extra reach into the circle on both sides of the park. Using
// a radial boundary keeps the player, minimap and survey on the same line.
export const PARK_REACH=220
// Half-metre cells, two surface codes per byte.
export const COVER_HALF=1792, COVER_SIDE=4*COVER_HALF
const east=Math.cos(.376),south=Math.sin(.376)
export function edgeRadius(x:number,z:number){
  const u=x-CENTER[0],v=z-CENTER[1]
  const c=Math.max(0,(u*east+v*south)/(Math.hypot(u,v)||1))
  const radius=RADIUS+PARK_REACH*c**22
  // Clear the north walk and the full pad at 33 Bricker, tapering
  // back to the original edge on either side of the street.
  if(u>0&&v<0){
    const angle=Math.atan2(v,u)
    // Keep both ends of the Albert sidewalk crossing at Cardill reachable.
    if(angle> -1.242&&angle< -1.202)
      return radius+27*smooth(-1.242,-1.226,angle)*(1-smooth(-1.218,-1.202,angle))
    return radius+6*smooth(-.248,-.237,angle)*(1-smooth(-.219,-.208,angle))
  }
  // Keep the west Albert walk and both paths into the library grounds
  // inside the park edge. Blend back before the Perimeter Institute.
  if(u<=0||v<.23*u||v>.31*u)return radius
  const angle=Math.atan2(v,u)
  return radius+28*smooth(.228,.260,angle)*(1-smooth(.263,.293,angle))
}
export function insideWorld(x:number,z:number,margin=0){
  const r=Math.hypot(x-CENTER[0],z-CENTER[1])+margin
  return r<=RADIUS||r<=edgeRadius(x,z)
}
export const clamp=(x:number,a:number,b:number)=>Math.max(a, Math.min(b,x))
export const lerp=(a:number,b:number,f:number)=>a+(b-a)*f
export const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export const wrap=(a:number)=>Math.atan2(Math.sin(a), Math.cos(a))
export function random(seed:number) {
  return () => {
    let z=seed+=0x6D2B79F5
    z=Math.imul(z^(z>>>15),z|1)
    z^=z+Math.imul(z^(z>>>7),z|61)
    return ((z^(z>>>14))>>>0)/4294967296
  }
}
export function bounds(p:Ring):Rect {
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const [x,z] of p){x0=Math.min(x0,x); z0=Math.min(z0,z); x1=Math.max(x1,x); z1=Math.max(z1,z)}
  return [x0,z0,x1,z1]
}
export function midpoint(p:Ring):Pt{
  const [a,b,c,d]=bounds(p)
  return [(a+c)*.5,(b+d)*.5]
}
export function inRing(x:number,z:number,p:Ring){
  let flag=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[i],b=p[j]
    if((a[1]>z)!==(b[1]>z) && x<((b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))flag=!flag
  }
  return flag
}
export function winding(p:Ring){
  let a=0
  for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1]
  return a*.5
}
export function along(x:number,z:number,a:Pt,b:Pt){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  return clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1)
}
export function distSq(x:number,z:number,a:Pt,b:Pt){
  const f=along(x,z,a,b), dx=x-lerp(a[0],b[0],f),dz=z-lerp(a[1],b[1],f)
  return dx*dx+dz*dz
}
export function nearLine(x:number,z:number,p:Ring,threshold:number) {
  for(let i=1;i<p.length;i++)if(distSq(x,z,p[i-1],p[i])<threshold*threshold)return true
  return false
}
export function local(x:number,z:number,yaw:number,u:number,v:number):Pt{
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*u+s*v,z-s*u+c*v]
}
export function boxRing(x:number,z:number,w:number,d:number,yaw:number):Ring{
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>local(x,z,yaw,i*w*.5,j*d*.5))
}
export function* segments(p:Ring,closed=false):Generator<[Pt,Pt,number,number]>{
  for(let i=0;i<p.length-(closed?0:1);i++){
    const a=p[i],b=p[(i+1)%p.length]
    const d=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(d>.02)yield [a,b,d,Math.atan2(a[1]-b[1],b[0]-a[0])]
  }
}
export function sampleLine(p:Ring,metres:number):Pt{
  for(const [a,b,len] of segments(p)){
    if(metres<=len)return [lerp(a[0],b[0],metres/len),lerp(a[1],b[1],metres/len)]
    metres-=len
  }
  return p[p.length-1]
}
// The chart and each streamed page use source order. Find the first item
// after a row, including any ties, without sorting the whole list again.
export function afterRow<T>(items:T[],row:number,order:(item:T)=>number){
  let lo=0,hi=items.length
  if(!hi||order(items[hi-1])<=row)return hi
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(order(items[mid])>row)hi=mid
    else lo=mid+1
  }
  return lo
}
export class Grid<T>{
  cells=new Map<number,T[]>()
  constructor(publicSize=20){this.size=publicSize}
  size:number
  key(x:number,z:number){return Math.floor(x/this.size)*16384+Math.floor(z/this.size)}
  at(x:number,z:number){return this.cells.get(this.key(x,z))}
  addBox(thing:T, rect:Rect, pad=0) {
    const [x,z,u,v]=rect,s=this.size
    for(let i=Math.floor((x-pad)/s);i<=Math.floor((u+pad)/s);i++){
      for(let j=Math.floor((z-pad)/s);j<=Math.floor((v+pad)/s);j++){
        const key=i*16384+j,contents=this.cells.get(key)
        if(contents)contents.push(thing)
        else this.cells.set(key,[thing])
      }
    }
  }
  add(thing:T,x:number,z:number,pad=0){this.addBox(thing,[x,z,x,z],pad)}
  *around(x:number,z:number,r:number){
    const s=this.size
    for(let i=Math.floor((x-r)/s);i<=Math.floor((x+r)/s);i++){
      for(let j=Math.floor((z-r)/s);j<=Math.floor((z+r)/s);j++){
        const c=this.cells.get(i*16384+j)
        if(c)yield* c
      }
    }
  }
}

export type PointCells<T>={readonly size:number,at:(x:number,z:number)=>readonly T[]|undefined}
type Span<T>={value:T,left:number,top:number,right:number,bottom:number}

// A read-only survey can share identical lists across neighbouring cells.
// Moving obstacles and callers that edit individual lists still use Grid.
export class CellSurvey<T>{
  private spans:Span<T>[]=[]
  private size:number
  constructor(size:number){this.size=size}
  addBox(value:T,[x,z,u,v]:Rect,pad=0){
    const s=this.size,left=Math.floor((x-pad)/s),right=Math.floor((u+pad)/s)
    const top=Math.floor((z-pad)/s),bottom=Math.floor((v+pad)/s)
    if(left<=right&&top<=bottom)this.spans.push({value,left,top,right,bottom})
  }
  add(value:T,x:number,z:number,pad=0){this.addBox(value,[x,z,x,z],pad)}
  finish():PointCells<T>{
    const spans=this.spans,size=this.size
    this.spans=[]
    let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity,count=0
    for(const r of spans){
      west=Math.min(west,r.left);north=Math.min(north,r.top)
      east=Math.max(east,r.right);south=Math.max(south,r.bottom)
      count+=(r.right-r.left+1)*(r.bottom-r.top+1)
    }
    const stride=south-north+1,cells=(east-west+1)*stride
    // A remote edit can lie far outside the dense campus survey.
    if(!count||cells>262144||cells>8*count||count>4194304||north< -8192||south>=8192||
       !Number.isSafeInteger(west*16384-8192)||!Number.isSafeInteger(east*16384+8192)){
      const grid=new Grid<T>(1)
      for(const r of spans)grid.addBox(r.value,[r.left,r.top,r.right,r.bottom])
      return {size,at:(x,z)=>grid.at(x/size,z/size)}
    }
    const offsets=new Uint32Array(cells+1)
    for(const r of spans)for(let i=r.left;i<=r.right;i++){
      let slot=(i-west)*stride+r.top-north
      for(let j=r.top;j<=r.bottom;j++)offsets[slot++]++
    }
    // Fill backwards from the end of each list to keep the original order.
    let end=0
    for(let k=0;k<=cells;k++)offsets[k]=end+=offsets[k]
    const items=new Array<T>(count)
    for(let k=spans.length-1;k>=0;k--){
      const r=spans[k]
      for(let i=r.left;i<=r.right;i++){
        let slot=(i-west)*stride+r.top-north
        for(let j=r.top;j<=r.bottom;j++)items[--offsets[slot++]]=r.value
      }
    }
    const lists=new Array<T[]|undefined>(cells)
    let last:T[]|undefined
    for(let i=0;i<cells;i++){
      const start=offsets[i],n=offsets[i+1]-start
      if(!n)continue
      let j=0
      if(last?.length===n)while(j<n&&Object.is(last[j],items[start+j]))j++
      if(j<n)last=items.slice(start,start+n)
      lists[i]=last
    }
    return {size,at(x,z){
      let i=Math.floor(x/size),j=Math.floor(z/size)
      if(j< -8192||j>=8192){
        // Match Grid.key even when a remote query aliases a local cell.
        const key=i*16384+j
        i=Math.round(key/16384);j=key-i*16384
      }
      if(i>=west&&i<=east&&j>=north&&j<=south)return lists[(i-west)*stride+j-north]
    }}
  }
}
