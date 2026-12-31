import type {Block} from '../../data.ts'
import {bounds,CellSurvey,type PointCells,inRing,smooth,winding,type Ring,type Rect} from '../../geo.ts'
import {requireValid} from '../environment-state/index.ts'

// The streaming plan only keeps fixed landmarks and resident pages. Its
// existing map sheets contain the complete set of footprints in survey order.
export type Outline=Pick<Block,'p'|'holes'|'base'|'h'|'lifted'>&{removed?:[number,number][]}
export type Building=Outline&{id:number}
export const windPlans=new WeakMap<object,Building[]>()
declare const __WIND_HEIGHTS__:([number,number,number,...Ring[]]|null)[]
export function mapWalls(plan:object,rows:Building[]){
  windPlans.set(plan,rows.map((row,i)=>{
    const extra=typeof __WIND_HEIGHTS__==='undefined'?null:__WIND_HEIGHTS__[i]
    if(!extra||row.id!==undefined)return row
    const [id,base,h,...holes]=extra
    return {...row,id,base,h,holes}
  }))
}
type Edge={x:number,z:number,u:number,v:number,dx:number,dz:number,inv:number,nx:number,nz:number}
type Wall={outside?:boolean,convex:boolean,box:Rect,rings:Ring[],edges:Edge[],roof:number,under:number,tall:boolean,inferred:boolean}
export type Exposure={shelter:number,channel:number,inferred:boolean}

function compile(row:Outline,inferred:boolean):Wall{
  requireValid(row&&Number.isFinite(row.base)&&row.h>0&&Number.isFinite(row.h+row.base)&&
    (row.lifted===undefined||Number.isFinite(row.lifted)&&row.lifted>=0)&&
    (row.holes===undefined||Array.isArray(row.holes))&&(row.removed===undefined||Array.isArray(row.removed)))
  const rings=[row.p,...row.holes??[]],edges:Edge[]=[]
  for(const ring of rings){
    requireValid(Array.isArray(ring)&&ring.length>=3)
    for(const p of ring)requireValid(Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))
    requireValid(Number.isFinite(winding(ring))&&winding(ring)!==0)
  }
  for(const r of row.removed??[])requireValid(Array.isArray(r)&&r.length===2&&r.every(Number.isInteger)&&
    rings[r[0]]&&r[1]>=0&&r[1]<rings[r[0]].length)
  for(const [j,ring] of rings.entries()){
    const sign=Math.sign(winding(ring))*(j?-1:1)
    for(let i=0;i<ring.length;i++){
      if(row.removed?.some(([r,e])=>r===j&&e===i))continue
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z
      const d2=dx*dx+dz*dz
      if(!d2)continue
      const k=sign/Math.sqrt(d2)
      edges.push({x,z,u,v,dx,dz,inv:1/d2,nx:-dz*k,nz:dx*k})
    }
  }
  const box=bounds(row.p)
  // A malformed owner edit must not be able to loop over unbounded cells.
  requireValid(box.every(v=>Number.isSafeInteger(Math.floor(v/16)))&&
    (4+(box[2]-box[0])/16)*(4+(box[3]-box[1])/16)<1e6)
  const convex=rings.length===1&&edges.length===row.p.length&&edges.length<=12&&
    edges.every(e=>row.p.every(([x,z])=>(x-e.x)*e.nx+(z-e.z)*e.nz>=-1e-10))
  return {convex,box,rings,edges,roof:row.base+row.h,under:row.lifted?row.base+row.lifted:-Infinity,tall:row.h>=24,inferred}
}

export function walls(rows:Building[]){
  const blocks=new Map<number,Wall>()
  for(const b of rows){
    requireValid(b&&Number.isSafeInteger(b.id)&&!blocks.has(b.id))
    blocks.set(b.id,compile(b,true))
  }
  return index(blocks)
}
export type Walls={
  count:number
  volume:(x:number,z:number,east:number,south:number)=>ReturnType<typeof volume>
  gain:(x:number,y:number,z:number,east:number,south:number,report?:Exposure)=>number
  replace:(id:number,outline:Outline|null)=>Walls
}
function index(blocks:Map<number,Wall>):Walls{
  const plots=new CellSurvey<Wall>(16)
  let top=-Infinity
  for(const block of blocks.values()){
    plots.addBox(block,block.box,24)
    top=Math.max(top,block.roof)
  }
  const grid=plots.finish()
  // Reuse compiled segments. Publish the new grid in one swap so a
  // transport step holding the preceding snapshot can still finish.
  function replace(id:number,outline:Outline|null):ReturnType<typeof index>{
    const next=new Map(blocks)
    if(outline===null)next.delete(id)
    else next.set(id,compile(structuredClone(outline),false))
    return index(next)
  }
  function gain(x:number,y:number,z:number,east:number,south:number,report?:Exposure){
    return resolve(x,y,z,east,south,undefined,report)
  }
  function resolve(x:number,y:number,z:number,east:number,south:number,subset?:Wall[],report?:Exposure){
    const candidates=y<top?subset??grid.at(x,z):undefined
    if(!candidates)return 1
    let shelter=0,left=0,right=0
    for(let i=0;i<candidates.length;i++){
      const w=candidates[i],box=w.box
      if(y>=w.roof||y<=w.under||x<=box[0]-24||x>=box[2]+24||z<=box[1]-24||z>=box[3]+24)continue
      let best=576,nx=0,nz=0
      for(let j=0;j<w.edges.length;j++){
        const e=w.edges[j],px=e.x-x,pz=e.z-z
        const t=-(px*e.dx+pz*e.dz)*e.inv
        const u=t<=0?px:t>=1?e.u-x:px+t*e.dx
        const v=t<=0?pz:t>=1?e.v-z:pz+t*e.dz
        const d=u*u+v*v
        if(d>=best)continue
        if(d<1e-20){best=0;nx=e.nx;nz=e.nz;break}
        best=d;nx=u;nz=v
      }
      if(best>=576)continue
      if(best>0&&x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]&&!w.outside&&inRing(x,z,w.rings[0])){
        let hole=false
        for(let j=1;j<w.rings.length;j++)if(inRing(x,z,w.rings[j])){hole=true;break}
        if(!hole)continue
      }
      if(report&&w.inferred)report.inferred=true
      const d=Math.sqrt(best),b=(nx*east+nz*south)/(d||1)
      const weight=(1-smooth(8,24,d))*smooth(0,4,w.roof-y)*smooth(0,2,y-w.under)
      if(b<-.5)shelter=Math.max(shelter,weight*smooth(.5,.9,-b))
      else if(w.tall&&Math.abs(b)<.5){
        const side=nz*east-nx*south,score=weight*(1-smooth(.1,.5,Math.abs(b)))
        if(side>0)right=Math.max(right,score)
        if(side<0)left=Math.max(left,score)
      }
    }
    const channel=Math.min(left,right)
    if(report){report.shelter=shelter;report.channel=channel}
    return (1-.7*shelter)*(1+.25*channel)
  }
  return Object.freeze<Walls>({gain,replace,count:blocks.size,volume:(x,z,east,south)=>volume(grid,resolve,x,z,east,south)})
}

// A convex polygon's closest feature is constant throughout a cell if
// the cell is wholly inside one of its face / vertex Voronoi regions.
// Cache the feature, never the sample. Ambiguous cells and non-convex
// outlines use the ordinary resolver. Heights still vary within a cell.
function feature(w:Wall,x:number,z:number,r:number){
  let inside=true
  const edges=w.edges
  for(let i=0;i<edges.length;i++){
    const e=edges[i],px=e.x-x,pz=e.z-z
    const d=px*e.nx+pz*e.nz
    if(d>=-r)inside=false
    if(d>=24+r)return -1
    const len=1/Math.sqrt(e.inv),t=-(px*e.dx+pz*e.dz)/len
    if(d>=-r&&t>r&&len-t>r){
      if(d>r)return i*2
      // A cell cutting the middle of a face can straddle the footprint.
      // Accept only if it cannot also cross another boundary.
      if(edges.every(a=>a===e||(a.x-x)*a.nx+(a.z-z)*a.nz< -r))return i*2
    }
    if(t< -r){
      const prior=edges[i?i-1:edges.length-1]
      if(-(px*prior.dx+pz*prior.dz)*Math.sqrt(prior.inv)>r)return i*2+1
    }
  }
  return inside?-1:-2
}
// True or false only when the crossing test used by inRing is
// constant throughout this half-open two-metre square. The interpolation
// is monotone along each edge, including rounded endpoint evaluations.
function ringAcross(ring:Ring,l:number,n:number,r:number,s:number){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j],start=Math.min(a[1],b[1]),end=Math.max(a[1],b[1])
    if(start===end||start>=s||end<=n)continue
    const dx=b[0]-a[0],dz=b[1]-a[1]
    const x=dx*(Math.max(start,n)-a[1])/dz+a[0],u=dx*(Math.min(end,s)-a[1])/dz+a[0]
    if(x<=l&&u<=l)continue
    if(!(x>=r&&u>=r&&start<=n&&end>=s))return
    inside=!inside
  }
  return inside
}
function footprint(w:Wall,l:number,n:number,r:number,s:number){
  const outer=ringAcross(w.rings[0],l,n,r,s)
  if(!outer)return outer
  for(let i=1;i<w.rings.length;i++){
    const hole=ringAcross(w.rings[i],l,n,r,s)
    if(hole!==false)return hole===true?false:undefined
  }
  return true
}
function projection(e:Edge,x:number,z:number,X:number,Z:number){
  return -((e.dx>0?X:x)*e.dx+(e.dz>0?Z:z)*e.dz)*e.inv
}
// Keep all edges that could win a closest-point query anywhere inside a
// square. Bound the same rounded projection as gain, including its separate
// endpoint branch. Keep ties in survey order and retain every near-zero hit.
function shortlist(w:Wall,l:number,n:number,side:number,east:number,south:number,channel:boolean):Wall|undefined{
  const r=l+side,s=n+side,box=w.box
  if(r<=box[0]-24||l>=box[2]+24||s<=box[1]-24||n>=box[3]+24)return
  const lower:number[]=[]
  // The smallest upper distance bounds the winner. A competing edge
  // can still win on a tie, or end the search early below 1e-20.
  let limit=576,effect=Infinity
  for(const e of w.edges){
    const x=e.x-r,X=e.x-l,z=e.z-s,Z=e.z-n
    const a=projection(e,x,z,X,Z),b=projection(e,X,Z,x,z)
    if(!Number.isFinite(a)||!Number.isFinite(b))return w
    // The projection interval includes both clamps. At t >= 1 the
    // resolver subtracts directly from the stored endpoint.
    const lo=Math.min(1,Math.max(0,a)),hi=Math.min(1,Math.max(0,b))
    let u=x+(e.dx>0?lo:hi)*e.dx,U=X+(e.dx>0?hi:lo)*e.dx
    let v=z+(e.dz>0?lo:hi)*e.dz,V=Z+(e.dz>0?hi:lo)*e.dz
    if(hi===1){
      u=Math.min(u,e.u-r);U=Math.max(U,e.u-l)
      v=Math.min(v,e.v-s);V=Math.max(V,e.v-n)
    }
    const du=Math.max(0,u,-U),dv=Math.max(0,v,-V)
    const farX=Math.max(U,-u),farZ=Math.max(V,-v)
    const dot=(east>=0?u:U)*east+(south>=0?v:V)*south
    const d2=du*du+dv*dv
    if(!Number.isFinite(d2))return w
    // A negative dot divided by the shortest distance is a lower bound
    // on alignment. A channel needs two tall walls on opposite sides.
    if(d2<1e-20||channel&&w.tall||!(dot/Math.sqrt(d2)>=-.5))effect=Math.min(effect,d2)
    lower.push(d2)
    limit=Math.min(limit,farX*farX+farZ*farZ)
  }
  // Keep even a non-blocking winner if it could mask another edge.
  limit=Math.max(limit,1e-20)
  if(effect>limit)return
  if(l<box[2]&&r>box[0]&&n<box[3]&&s>box[1]){
    const inside=footprint(w,l,n,r,s)
    // Near the perimeter the first edge normal takes precedence over
    // the footprint. Keep every possible hit below the squared cutoff.
    if(inside&&l>box[0]&&r<=box[2]&&n>box[1]&&s<=box[3]&&lower.every(d=>d>=1e-20))return
    if(inside===false)w={...w,outside:true}
  }
  const edges=w.edges.filter((_,i)=>lower[i]<=limit)
  return edges.length===w.edges.length?w:{...w,edges}
}
type Tile={l:number,n:number,cells?:Wall[],point?:{x:number,z:number,roof:number,under:number}}
// Outside the footprint, two adjacent segments often both clamp to
// the same vertex throughout the square. Prove that for every possible
// winner and keep the exact segment resolver for coincident points.
function cornerOf(cells:Wall[],l:number,n:number,r:number,s:number){
  if(cells.length!==1)return
  const w=cells[0],box=w.box
  if(!(r<=box[0]||l>=box[2]||s<=box[1]||n>=box[3]))return
  if(l<=box[0]-24||r>=box[2]+24||n<=box[1]-24||s>=box[3]+24)return
  let px:number|undefined,pz:number|undefined
  for(const e of w.edges){
    const x=e.x-r,X=e.x-l,z=e.z-s,Z=e.z-n
    const a=projection(e,x,z,X,Z),b=projection(e,X,Z,x,z)
    if(!Number.isFinite(a)||!Number.isFinite(b)||!(a>=1||b<=0))return
    const u=a>=1?e.u:e.x,v=a>=1?e.v:e.z
    if(px===undefined){px=u;pz=v}
    else if(px!==u||pz!==v)return
  }
  if(px===undefined||pz===undefined)return
  // A near-zero hit uses the first edge normal instead of the offset.
  const du=Math.max(0,l-px,px-r),dv=Math.max(0,n-pz,pz-s)
  if(du*du+dv*dv>=1e-20)return {x:px,z:pz,roof:w.roof,under:w.under}
}
type Part={mightBlock:boolean,wall?:Wall,x:number,z:number,nx:number,nz:number,h:number,c:number,side:number,roof:number,under:number,corner:boolean}
type Resolve=(x:number,y:number,z:number,east:number,south:number,subset?:Wall[])=>number
function volume(grid:PointCells<Wall>,resolve:Resolve,cx:number,cz:number,east:number,south:number){
  const size=96,x0=Math.floor(cx)-24,z0=Math.floor(cz)-24,r=Math.SQRT2/4+1e-8
  const starts=new Int32Array(size*size),ends=new Int32Array(size*size),active=new Uint8Array(size*size)
  const primary:(Part|undefined)[]=new Array(size*size),opposite:(Part|undefined)[]=new Array(size*size)
  const below=new Float64Array(size*size).fill(-Infinity),roof=new Float64Array(size*size).fill(-Infinity)
  // A 2 m square lies within one 16 m bin. Mixed cells share its
  // candidate list and keep their original roof and activity flags.
  const divisions=8,side=grid.size/divisions,stride=Math.ceil(size*.5/side)+1
  const west=Math.floor(x0/side)*side,north=Math.floor(z0/side)*side
  // At an integer origin outside (-96, 0), subtracting it from
  // a point within this 48 m volume is exact. On the positive side
  // the result fits the point's precision. On the negative side the
  // two magnitudes differ by at most a factor of two. Near zero the
  // rounded half-metre cell can spill across a square boundary.
  const aligned=(v:number)=>Number.isSafeInteger(v)&&Math.abs(v)<2**48&&(v>=0||v<=-96)
  const exact=aligned(x0)&&aligned(z0)
  const clips:(Tile|undefined)[]=[]
  function prepare(key:number,l:number,n:number,rows:readonly Wall[]){
    const cells:Wall[]=[],r=l+side,s=n+side
    let tall=0
    for(const w of rows)if(w.tall)tall++
    for(const w of rows){
      const part=shortlist(w,l,n,side,east,south,tall>1)
      if(part)cells.push(part)
    }
    const point=cornerOf(cells,l,n,r,s)
    return clips[key]={l,n,cells:point||!cells.length?undefined:cells,point}
  }
  // Many neighbouring cells refer to the very same wall or corner.
  const parts:Part[]=[],faces=new Map<Edge,Part>(),corners=new Map<Edge,Part>(),sides=new Map<Edge,Part>(),boundary=new Map<Wall,Part>()
  // Without a channel the strongest shelter wins. Bound the horizontal
  // falloff and alignment over the whole half-metre square. A competing
  // wall must cover the full height interval, including both fades.
  const lower=new Float64Array(32),upper=new Float64Array(32)
  const projectionRadius=r*Math.hypot(east,south)
  function pruneShelter(first:number,x:number,z:number){
    const last=parts.length
    // Keep the ordinary list for a lone part, unusually dense cells
    // and coordinates outside the rounding allowance in r.
    if(last<=first+1||last-first>lower.length||Math.abs(x)>1e5||Math.abs(z)>1e5)return
    for(let i=first;i<last;i++){
      const p=parts[i],j=i-first
      lower[j]=0;upper[j]=1
      if(p.wall)continue // A boundary needs the exact feature at the drop.
      const u=p.x-x,v=p.z-z
      if(Math.abs(u)>1e5||Math.abs(v)>1e5)continue
      const d=p.corner?Math.sqrt(u*u+v*v):u*p.nx+v*p.nz
      if(d<=r)continue
      let lo=p.h,hi=p.h
      if(p.corner){
        // Both distance and signed projection can change by at most
        // the radius of the cell in their respective coordinates.
        const a=-u*east-v*south
        lo=smooth(.5,.9,(a-projectionRadius)/(d+r))
        hi=smooth(.5,.9,(a+projectionRadius)/(d-r))
      }
      lower[j]=lo*(1-smooth(8,24,d+r))
      upper[j]=hi*(1-smooth(8,24,d-r))
    }
    // Preserve order and ties. Compact only after all comparisons.
    for(let i=first;i<last;i++){
      const a=parts[i],limit=upper[i-first]+1e-8
      for(let j=first;j<last;j++)if(lower[j-first]>limit){
        const b=parts[j]
        if(b.roof>=a.roof&&b.under<=a.under){upper[i-first]=-1;break}
      }
    }
    let next=first
    for(let i=first;i<last;i++)if(upper[i-first]>=0)parts[next++]=parts[i]
    parts.length=next
  }
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
    const x=x0+.5*i+.25,z=z0+.5*j+.25
    const rows=grid.at(x,z)
    starts[k]=parts.length
    let mixed=false,left=false,right=false
    if(rows)for(let a=0;a<rows.length;a++){
      const w=rows[a],box=w.box
      if(x<box[0]-24-r||x>box[2]+24+r||z<box[1]-24-r||z>box[3]+24+r)continue
      if(!w.convex){
        // Reject even a concave outline if the entire cell is outside
        // the footprint and more than 24 m from all of its segments.
        if((x<box[0]||x>box[2]||z<box[1]||z>box[3])&&w.edges.every(e=>{
          const t=Math.min(1,Math.max(0,((x-e.x)*e.dx+(z-e.z)*e.dz)*e.inv))
          const dx=e.x+t*e.dx-x,dz=e.z+t*e.dz-z
          return dx*dx+dz*dz>(24+r)**2
        }))continue
        mixed=true;break
      }
      const region=feature(w,x,z,r)
      if(region===-2){
        // At a boundary between adjacent features, reclassify just this
        // polygon. Other buildings in the cell retain their fast paths.
        let part=boundary.get(w)
        if(!part){
          part={x:0,z:0,nx:0,nz:0,h:0,c:+w.tall,side:0,corner:false,mightBlock:true,
            roof:w.roof,under:w.under,wall:w}
          boundary.set(w,part)
        }
        parts.push(part)
        if(w.tall)left=right=true
        continue
      }
      if(region===-1)continue
      const e=w.edges[region>>1],corner=!!(region&1)
      const {nx,nz}=e,b=nx*east+nz*south
      const h=smooth(.5,.9,-b),c=w.tall?1-smooth(.1,.5,Math.abs(b)):0
      if(!corner&&!h&&!c)continue
      const u=e.x-x,v=e.z-z,d=corner?Math.sqrt(u*u+v*v):u*nx+v*nz
      const along=u*east+v*south,side=corner?v*east-u*south:nz*east-nx*south
      const mightBlock=corner?along-r<-.5*(d-r):h>0
      const mightChannel=corner?w.tall&&Math.abs(along)-r<.5*(d+r):c>0
      if(d>=24+r||!mightChannel&&!mightBlock)continue
      if(mightChannel){
        if(side<(corner?r:0))left=true
        if(side>(corner?-r:0))right=true
      }
      const cache=corner?mightBlock?corners:sides:faces
      let part=cache.get(e)
      if(!part){
        part={x:e.x,z:e.z,nx,nz,h,c:corner?Number(w.tall):c,side,mightBlock,
          roof:w.roof,under:w.under,corner,wall:undefined}
        cache.set(e,part)
      }
      parts.push(part)
    }
    if(mixed){
      parts.length=starts[k]
      const l=Math.floor(x/side)*side,n=Math.floor(z/side)*side
      // A negative end stores the square index. Reserve -1 for a point
      // lookup just below zero, where division by the grid size can
      // underflow to -0 and select the neighbouring bin.
      const key=l+side===0||n+side===0?1:2+(l-west)/side+stride*(n-north)/side
      if(key!==1&&!clips[key])prepare(key,l,n,rows!)
      ends[k]=-key
    }else if(!left||!right||parts.length-starts[k]===1){
      let next=starts[k]
      for(let n=next;n<parts.length;n++)if(parts[n].mightBlock)parts[next++]=parts[n]
      parts.length=next
      pruneShelter(starts[k],x,z)
    }
    if(!mixed)ends[k]=parts.length
    // An active cell can shelter. A channel additionally needs two sides.
    active[k]=ends[k]===starts[k]?0:left&&right?2:1
    // Even an ambiguous cell is free above the highest candidate roof.
    if(mixed){
      const tile=clips[-ends[k]]
      // The shortlisted roofs are sufficient only when every point
      // in this cell is guaranteed to use that same list.
      if(tile&&exact){
        if(tile.point)roof[k]=tile.point.roof
        else if(tile.cells)for(const wall of tile.cells)roof[k]=Math.max(roof[k],wall.roof)
      }else for(const wall of rows!)roof[k]=Math.max(roof[k],wall.roof)
    }else for(let n=starts[k];n<parts.length;n++)roof[k]=Math.max(roof[k],parts[n].roof)
    // A full-alignment face dominates every more distant corner until
    // its roof fade starts. Check the *whole* cell and exclude channels.
    if(!mixed&&(!left||!right))for(let n=starts[k];n<parts.length;n++){
      const p=parts[n]
      if(p.corner||p.wall||p.h!==1||p.under!==-Infinity)continue
      const d=(p.x-x)*p.nx+(p.z-z)*p.nz
      if(d<r)continue
      let closest=true
      if(d+r>8)for(let a=starts[k];a<parts.length;a++){
        const q=parts[a]
        if(q===p)continue
        if(!q.corner||(q.x-p.x)*p.nx+(q.z-p.z)*p.nz<0&&Math.hypot(q.x-x,q.z-z)<d+2*r){
          closest=false;break
        }
      }
      if(closest){
        below[k]=p.roof-4
        primary[k]=p
        break
      }
    }
    // Two flat channel walls also reduce to two plane distances on
    // cells entirely in front of both faces and below their roof fades.
    if(ends[k]-starts[k]===2&&left&&right){
      const a=parts[starts[k]],b=parts[starts[k]+1]
      if(a.c===1&&b.c===1&&!a.corner&&!b.corner&&!a.wall&&!b.wall&&a.side*b.side<0&&
        a.under===-Infinity&&b.under===-Infinity&&(a.x-x)*a.nx+(a.z-z)*a.nz>=r&&(b.x-x)*b.nx+(b.z-z)*b.nz>=r){
        below[k]=Math.min(a.roof,b.roof)-4
        primary[k]=a;opposite[k]=b
      }
    }
  }
  function gain(x:number,y:number,z:number){
    const k=Math.floor((x-x0)*2)+size*Math.floor((z-z0)*2)
    return y<roof[k]?obstructed(k,x,y,z):1
  }
  function attenuation(p:Part,d:number,y:number){
    let weight=d<=8?1:1-smooth(8,24,d)
    if(y>p.roof-4)weight*=smooth(0,4,p.roof-y)
    if(y<p.under+2)weight*=smooth(0,2,y-p.under)
    return weight
  }
  function obstructed(k:number,x:number,y:number,z:number){
    if(y<=below[k]){
      const p=primary[k]!,q=opposite[k]
      const d=(p.x-x)*p.nx+(p.z-z)*p.nz
      if(!q)return 1-.7*(1-smooth(8,24,d))
      const distance=Math.max(d,(q.x-x)*q.nx+(q.z-z)*q.nz)
      return 1+.25*(1-smooth(8,24,distance))
    }
    const end=ends[k]
    if(end<0){
      const tile=clips[-end]
      // A rounded half-metre cell can straddle a square boundary.
      if(tile&&x>=tile.l&&x<tile.l+side&&z>=tile.n&&z<tile.n+side)return query(tile,x,y,z)
      return nearby(x,y,z)
    }
    // A lone fixed plane cannot channel wind. Its alignment is
    // constant, but a drop may still be within either height fade.
    if(end===starts[k]+1){
      const p=parts[end-1]
      if(!p.wall&&!p.corner&&active[k]===1){
        if(y>=p.roof||y<=p.under)return 1
        const d=(p.x-x)*p.nx+(p.z-z)*p.nz
        if(d<0)return 1
        return 1-.7*(attenuation(p,d,y)*p.h)
      }
    }
    return combine(k,x,y,z,end)
  }
  function nearby(x:number,y:number,z:number){
    const l=Math.floor(x/grid.size*divisions)*side,n=Math.floor(z/grid.size*divisions)*side
    const i=(l-west)/side,j=(n-north)/side
    if(!(i>=0&&i<stride&&j>=0&&j<stride&&x>=l&&x<l+side&&z>=n&&z<n+side))
      return resolve(x,y,z,east,south)
    const key=2+i+stride*j
    const tile=clips[key]??prepare(key,l,n,grid.at(x,z)??[])
    return query(tile,x,y,z)
  }
  function query(tile:Tile,x:number,y:number,z:number){
    const p=tile.point
    if(!p)return tile.cells?resolve(x,y,z,east,south,tile.cells):1
    if(!(y<p.roof&&y>p.under))return 1
    const u=p.x-x,v=p.z-z,dd=u*u+v*v
    if(dd>=576)return 1
    const d=Math.sqrt(dd),b=(u*east+v*south)/d
    if(!(b<-.5))return 1
    const weight=(1-smooth(8,24,d))*smooth(0,4,p.roof-y)*smooth(0,2,y-p.under)
    return 1-.7*(weight*smooth(.5,.9,-b))
  }
  function combine(k:number,x:number,y:number,z:number,end:number){
    const channel=active[k]===2
    let shelter=0,left=0,right=0
    for(let i=starts[k];i<end;i++){
      const p=parts[i]
      if(y>=p.roof||y<=p.under)continue
      let u=p.x-x,v=p.z-z,h=p.h,c=p.c,side=p.side,corner=p.corner
      let d=u*p.nx+v*p.nz
      if(p.wall){
        const region=feature(p.wall,x,z,0)
        if(region===-1)continue
        if(region===-2)return nearby(x,y,z)
        const e=p.wall.edges[region>>1]
        u=e.x-x;v=e.z-z;corner=!!(region&1)
        if(!corner){
          d=u*e.nx+v*e.nz
          const b=e.nx*east+e.nz*south
          h=smooth(.5,.9,-b)
          if(channel&&c){c=1-smooth(.1,.5,Math.abs(b));side=e.nz*east-e.nx*south}
          else c=0
        }
      }
      if(d<0&&!corner)continue
      if(corner){
        d=Math.sqrt(u*u+v*v)
        const b=(u*east+v*south)/d
        if(b<-.5){h=smooth(.5,.9,-b);c=0}
        else if(channel&&c&&b<.5){
          h=0;c=1-smooth(.1,.5,Math.abs(b));side=v*east-u*south
        }else continue
      }
      const weight=attenuation(p,d,y)
      if(h){
        shelter=Math.max(shelter,weight*h)
        if(!channel&&shelter===1)return 1-.7
      }else if(side<0)left=Math.max(left,weight*c)
      else if(side>0)right=Math.max(right,weight*c)
    }
    return (1-.7*shelter)*(1+.25*Math.min(left,right))
  }
  return {gain,active,roof,size,x0,z0,obstructed,empty:!active.some(Boolean),
    // A wrapped position can round onto either edge of the 43 m box.
    // Leave room on both sides so the last column never aliases the
    // first column of the next row in the shelter and gust tables.
    contains:(x:number,z:number)=>x>x0+21.5+1e-8&&x<x0+26.5-1e-8&&z>z0+21.5+1e-8&&z<z0+26.5-1e-8}
}
