import {lamp,reach} from '../wet-reflections-at-night/kernel.ts'
import {maskLookup,maskStride,restoreMasks} from './mask-intervals.ts'
import {MovingCells,movingLookup} from './moving-cells.ts'
import {directions,indexReach,rayLookup} from './rays.ts'
import {refine,lookup,type Focus} from './cells.ts'
import {Optics,type Obstacle} from './occlusion.ts'
import {surveyCheck} from './survey.ts'
import type {Physics} from '../../physics.ts'
import {distSq,inRing,type Grid} from '../../geo.ts'
import {requireLight,world,type Source} from './photometry.ts'

// The first four texels of each entry hold one physical sample. Bin headers,
// lists of sample offsets and static barriers share the same nearest sampler.
// Grow by whole 8192-sample pages, never by dropping entries from a full bin.
export const page=8192,width=256,glowStride=12
type Beam={left:number,right:number,front:number,back:number}
type Sample={s:Source,p:Source['position'],start:number,count:number,beam?:Beam}
export type Field=ReturnType<typeof pack>

// The street signals share one stable run between light changes.
// Keep only its immutable columns. Every enabled lens still visits the
// current wall list and gets fresh links and cell membership.
type SignalRun={rows:Source[],ids:string[],glows:Float32Array,data:Float32Array,
  west:number,north:number,cell:number,boxes:Int32Array,
  left:number,front:number,right:number,back:number,switched:boolean,switchedGlow:boolean}
function matchSignals(block:SignalRun|undefined,sources:readonly Source[]){
  if(!block)return -1
  const {rows}=block,start=sources.indexOf(rows[0])
  if(start<0||start+rows.length>sources.length)return -1
  for(let i=1;i<rows.length;i++)if(rows[i]!==sources[start+i])return -1
  return start
}
function signalRun(sources:readonly Source[],ids:string[],glows:Float32Array,data:Float32Array,
    west:number,north:number,cell:number):SignalRun|undefined{
  let n=0,first=0,len=0
  for(let i=0;i<sources.length;i++){
    const s=sources[i]
    n=s.face==='signal'&&s.world===world&&s.kind==='point'&&s.samples.length===1?n+1:0
    if(n>len){len=n;first=i+1-len}
  }
  // Keep at most 256 KiB of typed columns, even if all lenses are lit.
  // Short runs cost less to rewrite than to index.
  if(len<64||len>2048)return
  const boxes=new Int32Array(len*4)
  // A source, a physical sample and an exposed halo each have a
  // different offset when an earlier light is hidden or rectangular.
  let names=0,count=0,glow=0,end=0
  let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity
  let switched=false,switchedGlow=false
  for(let i=0;i<first+len;i++){
    const s=sources[i]
    if(s.world!==world)continue
    const lit=s.halo&&s.enabled&&s.candela*s.dimmer>0
    if(lit)end+=glowStride
    if(i<first){names++;count+=s.samples.length;glow=end;continue}
    const p=s.samples[0],r=s.rangeM
    if(!Object.isFrozen(s)||!Object.isFrozen(s.samples)||!Object.isFrozen(p)||
        !Object.isFrozen(s.position)||!Object.isFrozen(s.axis)||!Object.isFrozen(s.tint)||
        !(r<=512&&Math.max(Math.abs(p.x),Math.abs(p.z))<1e12))return
    if(s.gate==='owner'&&s.effectiveCandela>0){
      switched=true
      if(s.halo)switchedGlow=true
    }
    const at=4*(i-first)
    boxes[at]=Math.floor((p.x-r-west)/cell);boxes[at+1]=Math.floor((p.x+r-west)/cell)
    boxes[at+2]=Math.floor((p.z-r-north)/cell);boxes[at+3]=Math.floor((p.z+r-north)/cell)
    left=Math.min(left,p.x-r);right=Math.max(right,p.x+r)
    front=Math.min(front,p.z-r);back=Math.max(back,p.z+r)
  }
  return {boxes,west,north,cell,rows:sources.slice(first,first+len),glows:glows.slice(glow,end),ids:ids.slice(names,names+len),
    data:data.slice(16*count,16*(count+len)),left,right,front,back,switched,switchedGlow}
}

// A displayed page lives in the texture's restoration copy. Recycle the
// outgoing work array only after publication, never during a staged update.
export class MotionBuffers {
  signals?:SignalRun
  spare?:Float32Array<ArrayBuffer>
  readonly cells=new MovingCells()
  readonly samples:Sample[]=[]
  readonly refs:number[]=[]
  spareGlows?:Float32Array<ArrayBuffer>
  acquire(length:number){
    const previous=this.spare
    this.spare=undefined
    if(!previous||previous.buffer.byteLength<length*4)return new Float32Array(length)
    return new Float32Array(previous.buffer,0,length).fill(0)
  }
}

// Reserve the moving tail when writing the stationary page so the renderer
// can use the same allocation for the WebGL context restoration copy.
export function motionRows(height:number){return Math.ceil(height/64)*64}

// A unit ray at angle t from the beam axis differs from that axis by at
// most 2*sin(t/2) in each component. Pad the angle and origin for highp
// rounding and keep the full five-metre lens search around the emitter.
function footprint(s:Source,p:Source['position'],reuse?:Beam){
  const {axis,outer,rangeM:r}=s
  if(s.kind!=='spot'||!axis||!outer||outer>45||r<6||r>512||
    Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>1e5)return
  const spread=2*Math.sin((outer+1)*Math.PI/360)
  const beam=reuse??{left:0,right:0,front:0,back:0}
  beam.left=p.x+Math.max(-r,Math.min(-5.2,r*(axis.x-spread)-.2))
  beam.right=p.x+Math.min(r,Math.max(5.2,r*(axis.x+spread)+.2))
  beam.front=p.z+Math.max(-r,Math.min(-5.2,r*(axis.z-spread)-.2))
  beam.back=p.z+Math.min(r,Math.max(5.2,r*(axis.z+spread)+.2))
  return beam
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
type Mask=ReturnType<typeof sections>
function maskSize(mask:Mask){return 1+mask.rows.length+mask.rows.reduce((n,row)=>n+row.length/4,0)}
function writeMask(data:Float32Array,nextMask:number,mask:Mask){
  const {rows,start,scale}=mask
  const meta=4*nextMask++
  data[meta]=start;data[meta+1]=scale;data[meta+2]=rows.length-1
  const head=nextMask
  nextMask+=rows.length
  for(let i=0;i<rows.length;i++){
    const row=rows[i],a=4*(head+i)
    data[a]=nextMask;data[a+1]=row.length/4
    data.set(row,4*nextMask)
    nextMask+=row.length/4
  }
  return nextMask
}

// A moving socket usually remains within the same few metres over many
// frames. Reuse the broad phase only. Re-test its exact distance and height
// against every candidate, and always rebuild the moving body mask.
type Neighbours={x:number,z:number,r:number,near:Obstacle[],generation:number}

type Tile={x:number,z:number,endX:number,endZ:number,list:Obstacle[]}
type Membership={tiles:Map<number,Tile>,keys:Float64Array,items:Obstacle[],
  reserve?:{links:number,fine:number,rays:number},check?:ReturnType<typeof surveyCheck>,unused?:number}
const reserve=(size=0)=>Math.min(262144,Math.ceil(size*1.125))
// Overlapping light searches can visit the same cell hundreds of times.
// Compare its ordered membership once per survey. Only raw references
// are shared. Glass cuts, position and height are still read on every hit.
const previous=new WeakMap<Optics,Membership>()
// The fixed page already rounds its samples up to whole 8192-lamp
// blocks. New apertures fit in that padding without changing any ray,
// sample or bin address. If it fills, repack the entire page as usual.
export function verifySurvey(optics:Optics){
  const saved=previous.get(optics),check=saved?.check
  if(!saved||!check)return
  return (next:readonly Source[],field:Field)=>{
    // A later pack can recycle the membership arrays even if abandoned.
    if(previous.get(optics)!==saved)return
    const changes=check(next)
    if(!changes)return
    const begin=saved.unused??4*field.samples
    let end=begin
    const masks=changes.map(({wall})=>{
      if(!wall.apertures)return
      const mask=sections(wall)
      end+=maskSize(mask)
      return mask
    })
    if(end>field.headers)return
    return (upload:(begin:number,end:number,low:number,high:number)=>void)=>{
      if(!changes.length)return
      const {data}=field
      const prior=changes.map(({slot})=>data[slot])
      let at=begin,low=Infinity,high=0
      for(let i=0;i<changes.length;i++){
        const {slot}=changes[i],mask=masks[i]
        data[slot]=mask?at:0
        if(mask)at=writeMask(data,at,mask)
        low=Math.min(low,slot);high=Math.max(high,slot+1)
      }
      try{upload(begin,end,low,high)}catch(error){
        for(let i=0;i<changes.length;i++)data[changes[i].slot]=prior[i]
        data.fill(0,4*begin,4*end)
        throw error
      }
      for(const change of changes)change.commit()
      saved.unused=end
    }
  }
}
function membership(grids:Grid<Obstacle>[],optics:Optics,tiles:Map<number,Tile>){
  const last=previous.get(optics)
  previous.delete(optics)
  let cells=grids.length,entries=0
  for(const grid of grids){
    cells+=grid.cells.size
    grid.cells.forEach(row=>{entries+=row.length})
  }
  // A larger grid still builds completely but does not persist a copy.
  if(cells>65536||entries>131072)return
  const shape=last&&last.keys.length===cells*2&&last.items.length===entries?last:undefined
  let ordered=!!shape
  const keys=shape?.keys??new Float64Array(cells*2)
  const items=shape?.items??new Array<Obstacle>(entries)
  const dirty=new Set<number>()
  let i=0,j=0
  function row(list:Obstacle[],key:number){
    if(keys[i]!==key||keys[i+1]!==list.length)ordered=false
    keys[i++]=key;keys[i++]=list.length
    let changed=false
    for(let k=0;k<list.length;k++){
      if(items[j]!==list[k])changed=true
      items[j++]=list[k]
    }
    if(ordered&&changed)dirty.add(key)
  }
  // Keep grid boundaries. A repeated wall is removed within one grid,
  // but belongs twice to a tile when it appears in two different grids.
  for(const grid of grids){
    if(keys[i]!==grid.size||keys[i+1]!==grid.cells.size)ordered=false
    keys[i++]=grid.size;keys[i++]=grid.cells.size
    grid.cells.forEach(row)
  }
  previous.set(optics,{tiles,keys,items})
  if(!shape||!ordered)return
  // With the same cell layout a reordered, replaced or duplicated wall
  // only invalidates tiles touching its cell. Moving a grid boundary or
  // changing the length of a row above discards every prior tile.
  function reusable({x,z,endX,endZ}:Tile){
    if(!dirty.size)return true
    for(let i=x;i<=endX;i++)for(let j=z;j<=endZ;j++)if(dirty.has(i*16384+j))return false
    return true
  }
  return {tiles:shape.tiles,reusable}
}
function wallTiles(grids:Grid<Obstacle>[],optics?:Optics){
  if(grids.length&&grids.every(g=>g.size===grids[0].size))return [tiles(grids,optics)]
  if(optics)previous.delete(optics)
  return grids.map(grid=>tiles([grid]))
}
function tiles(grids:Grid<Obstacle>[],optics?:Optics,bound=false){
  const size=grids[0].size
  const cache=new Map<number,Tile>(),prior=optics&&membership(grids,optics,cache)
  const none:Obstacle[]=[]
  let first=-Infinity,last=Infinity
  if(bound){
    // Room floors occupy a small part of the world. Queries outside the
    // occupied key interval need neither a cell scan nor an empty tile.
    first=Infinity;last=-Infinity
    grids[0].cells.forEach((_,key)=>{first=Math.min(first,key);last=Math.max(last,key)})
  }
  const seen=new Map<Obstacle,number>()
  // Bound the complete retained survey, including its membership copy.
  let serial=0,room=262144-(optics?previous.get(optics)?.items.length??0:0)
  function remember(key:number,tile:Tile){
    room-=tile.list.length
    if(optics&&(room<0||cache.size>=8192))previous.delete(optics)
    if(room>=0&&cache.size<8192)cache.set(key,tile)
    return tile.list
  }
  return (p:Source['position'],r:number)=>{
    const x=Math.floor((p.x-r)/size),z=Math.floor((p.z-r)/size)
    const endX=Math.floor((p.x+r)/size),endZ=Math.floor((p.z+r)/size)
    if(endX*16384+endZ<first||x*16384+z>last)return none
    const key=((x*16384+z)*64+endX-x)*64+endZ-z
    const old=cache.get(key)
    if(old&&old.x===x&&old.z===z&&old.endX===endX&&old.endZ===endZ)return old.list
    const tile=prior?.tiles.get(key)
    if(prior&&tile&&tile.x===x&&tile.z===z&&tile.endX===endX&&tile.endZ===endZ&&prior.reusable(tile))
      return remember(key,tile)
    const list:Obstacle[]=[]
    for(let g=0;g<grids.length;g++){
      const grid=grids[g]
      const begin=serial
      for(let i=x;i<=endX;i++)for(let j=z;j<=endZ;j++){
        const row=grid.cells.get(i*16384+j)
        if(!row)continue
        for(let k=0;k<row.length;k++){
          const w=row[k]
          let id=seen.get(w)
          if(id===undefined||id<=begin){
            list.push(w)
            id=++serial
            seen.set(w,id)
          }
        }
      }
    }
    return remember(key,{x,z,endX,endZ,list})
  }
}
// An obstacle may be shared by hundreds of lights in the frame.
function numberOf(barriers:Map<Obstacle,number>,w:Obstacle){
  let k=barriers.get(w)
  if(k===undefined){k=barriers.size;barriers.set(w,k)}
  return k
}

function wallInRange(w:Obstacle,p:Source['position'],r:number){
  if(w.base>=p.y+r||w.top<=p.y-r||w.top<=w.base)return false
  const d=distSq(p.x,p.z,w.a,w.b),dy=Math.max(0,w.base-p.y,p.y-w.top)
  return d<=(Math.sqrt(r*r-dy*dy)+w.r)**2&&(d>w.r*w.r||!!dy)
}

function touchesBoundary(rings:NonNullable<Obstacle['slab']>,x:number,z:number,radiusSq:number){
  for(const ring of rings)for(let i=0;i<ring.length;i++)
    if(distSq(x,z,ring[i],ring[(i+1)%ring.length])<=radiusSq)return true
  return false
}

// A survey can have hundreds of thousands of signed wall references.
// Release the work column after writing the page. Moving lights already
// have their own reusable, much smaller list.
class WallLinks {
  length=0
  data:Int32Array<ArrayBuffer>
  constructor(count:number){this.data=new Int32Array(count)}
  push(value:number){
    if(this.length===this.data.length){
      const next=new Int32Array(Math.max(1024,this.length*2))
      next.set(this.data)
      this.data.buffer.transfer?.(0)
      this.data=next
    }
    this.data[this.length++]=value
  }
}

function link(w:Obstacle,p:Source['position'],r:number,mobile:boolean,barriers:Map<Obstacle,number>,references:number[]|WallLinks,beam?:Beam){
  if(beam&&(Math.max(w.a[0],w.b[0])+w.r<beam.left||Math.min(w.a[0],w.b[0])-w.r>beam.right||
    Math.max(w.a[1],w.b[1])+w.r<beam.front||Math.min(w.a[1],w.b[1])-w.r>beam.back))return
  if(w.slab){
    const dy=p.y-w.base
    if(Math.abs(dy)>=r)return
    // A cone of possible ray hits cuts a disk on this floor. If the
    // disk is entirely outside its polygon (including voids), no ray
    // can encounter it. Reject only when no boundary enters the disk.
    const radiusSq=r*r-dy*dy+.001
    const dx=Math.max(w.a[0]-p.x,0,p.x-w.b[0]),dz=Math.max(w.a[1]-p.z,0,p.z-w.b[1])
    if(dx*dx+dz*dz>radiusSq)return
    if(!mobile&&!touchesBoundary(w.slab,p.x,p.z,radiusSq)){
      let covered=false
      for(const ring of w.slab)if(inRing(p.x,p.z,ring))covered=!covered
      if(!covered)return
      // Negative references mark a completely covered disk. A height
      // test alone is exact here, even at the edge of the light pool.
      references.push(~numberOf(barriers,w))
      return
    }
  }else if(!wallInRange(w,p,r))return
  references.push(numberOf(barriers,w))
}

// Nearby car lamps and signal heads often ask for exactly the same
// obstacle cells. Only share the ordered cells during one motion upload.
// A light still uses its own centre, radius and final blocker checks.
function movingTiles(physics:Physics,optics?:Optics){
  let walls:ReturnType<typeof wallTiles>|undefined
  let floors:ReturnType<typeof tiles>|undefined
  return (p:Source['position'],r:number,near:Obstacle[])=>{
    walls??=wallTiles([physics.walls.grid,physics.headers.grid,physics.outdoor.grid])
    const range=r+2
    for(const group of walls){
      const list=group(p,range)
      for(let i=0;i<list.length;i++){
        const w=list[i]
        if(distSq(p.x,p.z,w.a,w.b)<=(r+w.r+3)**2)near.push(optics?.wall(w)??w)
      }
    }
    if(optics){
      floors??=tiles([optics.slabs])
      const list=floors(p,range)
      for(let i=0;i<list.length;i++)near.push(list[i])
    }
  }
}
export class Neighbourhoods {
  private rows=new Map<string,Neighbours>()
  private generation=0
  private seen=new WeakMap<Obstacle,number>()
  private visit=0
  clear(){this.rows.clear();this.seen=new WeakMap();this.visit=0}
  begin(){this.generation++}
  end(){
    this.rows.forEach((value,id)=>{if(value.generation!==this.generation)this.rows.delete(id)})
  }
  // A blocker can occupy several cells. Keep its first encounter in the
  // same order as Grid.around. Separate visits preserve repeats across
  // different grids. A weak key cannot hold a removed barrier in memory.
  private append(grid:Grid<Obstacle>,p:Source['position'],range:number,near:Obstacle[],optics?:Optics,radius?:number){
    const {size,cells}=grid,{x,z}=p,visit=++this.visit,seen=this.seen
    const right=Math.floor((x+range)/size),back=Math.floor((z+range)/size),front=Math.floor((z-range)/size)
    for(let i=Math.floor((x-range)/size);i<=right;i++)for(let j=front;j<=back;j++){
      const row=cells.get(i*16384+j)
      if(!row)continue
      for(let k=0;k<row.length;k++){
        const w=row[k]
        if(seen.get(w)===visit)continue
        seen.set(w,visit)
        if(radius===undefined||distSq(x,z,w.a,w.b)<=(radius+w.r+3)**2)near.push(optics?.wall(w)??w)
      }
    }
  }
  // The four samples of a moving window share a fixture id. Each keeps
  // its exact search box and the original floor-first ordering.
  exact(p:Source['position'],r:number,enabled:boolean,physics:Physics,optics?:Optics){
    const near:Obstacle[]=[]
    if(optics)this.append(optics.slabs,p,r,near)
    if(enabled){
      this.append(physics.walls.grid,p,r,near,optics)
      this.append(physics.headers.grid,p,r,near,optics)
      this.append(physics.outdoor.grid,p,r,near,optics)
    }
    return near
  }
  candidates(id:string,p:Source['position'],r:number,physics:Physics,optics?:Optics,collect?:ReturnType<typeof movingTiles>){
    let row=this.rows.get(id)
    if(!row||row.r!==r||Math.abs(p.x-row.x)>2||Math.abs(p.z-row.z)>2){
      const near:Obstacle[]=[]
      if(collect)collect(p,r,near)
      else{
        this.append(physics.walls.grid,p,r+2,near,optics,r)
        this.append(physics.headers.grid,p,r+2,near,optics,r)
        this.append(physics.outdoor.grid,p,r+2,near,optics,r)
        if(optics)this.append(optics.slabs,p,r+2,near)
      }
      row={x:p.x,z:p.z,r,near,generation:this.generation}
      this.rows.set(id,row)
    }
    row.generation=this.generation
    return row.near
  }
}
// A moving batch writes the same twelve floats per visible lens as a
// fixed survey. Count them first so each staged view has the exact size.
function haloData(sources:readonly Source[],reused?:Float32Array<ArrayBuffer>,block?:SignalRun,first=-1){
  let size=0
  for(let i=0;i<sources.length;i++){
    const s=sources[i]
    if(i===first&&block){size+=block.glows.length;i+=block.rows.length-1}
    else if(s.world===world&&s.halo&&s.enabled&&s.candela*s.dimmer>0)size+=glowStride
  }
  if(reused&&reused.buffer.byteLength>=size*4)
    return reused.length===size?reused:new Float32Array(reused.buffer,0,size)
  return new Float32Array(size)
}

export function pack(sources:readonly Source[],physics?:Physics,moving?:readonly Obstacle[],optics?:Optics,cache?:Neighbourhoods,
  buffers?:MotionBuffers,focus?:Focus,tail=0,track=false){
  const samples=buffers?.samples??[],barriers=new Map<Obstacle,number>()
  // Reserve scratch space from the last survey without keeping its buffers.
  // Limit the hint when the district shrinks. All tables still grow on demand.
  const prior=!moving&&optics?previous.get(optics)?.reserve:undefined
  const initial=physics?Math.max(8*sources.length,Math.min(prior?.links??0,32*sources.length)):0
  const references=buffers?.refs??new WallLinks(initial)
  // A custom resolver can change a later source or obstacle mid-build.
  const memo=moving&&physics&&cache&&sources.length>=64&&
    cache.begin===Neighbourhoods.prototype.begin&&cache.end===Neighbourhoods.prototype.end&&
    cache.candidates===Neighbourhoods.prototype.candidates&&cache.exact===Neighbourhoods.prototype.exact&&
    (!optics||optics.wall===Optics.prototype.wall)?buffers:undefined
  const block=memo?.signals,first=matchSignals(block,sources)
  let base=-1
  const glows=haloData(sources,buffers?.spareGlows,block,first),ids:string[]=[]
  if(buffers)buffers.spareGlows=undefined
  let prefix='',owner:string|undefined
  let count=0,glow=0
  references.length=0
  let switched=false,switchedGlow=false
  let left=Infinity,front=Infinity,right=-Infinity,back=-Infinity
  // A custom wall resolver can edit another cell while this build is
  // still in progress. Leave such lookups live, including the floor grid.
  const survey=!moving&&!cache&&sources.length>=128&&optics&&optics.wall===Optics.prototype.wall
  if(!moving&&optics&&!survey)previous.delete(optics)
  const floors=!moving&&optics?tiles([optics.slabs],undefined,survey):undefined
  const groups=physics?[physics.walls,physics.headers,physics.outdoor]:[]
  const fixed=!moving?wallTiles(groups.map(b=>b.grid),survey?optics:undefined):undefined
  const collect=memo&&physics?movingTiles(physics,optics):undefined
  cache?.begin()
  for(let source=0;source<sources.length;source++){
    if(source===first&&block&&cache&&physics){
      base=count
      left=Math.min(left,block.left);right=Math.max(right,block.right)
      front=Math.min(front,block.front);back=Math.max(back,block.back)
      switched||=block.switched;switchedGlow||=block.switchedGlow
      glows.set(block.glows,glow);glow+=block.glows.length
      ids.push(...block.ids)
      for(let j=0;j<block.rows.length;j++){
        const s=block.rows[j],p=s.samples[0],r=s.rangeM
        const start=references.length
        if(s.enabled){
          const near=cache.candidates(s.key,p,r,physics,optics,collect)
          for(let k=0;k<near.length;k++)link(near[k],p,r,true,barriers,references)
        }
        const old=samples[count]
        if(old){
          old.s=s;old.p=p;old.beam=undefined
          old.start=start;old.count=references.length-start
        }else samples.push({s,p,start,count:references.length-start,beam:undefined})
        count++
      }
      source+=block.rows.length-1
      continue
    }
    const s=sources[source]
    if(s.world!==world)continue
    const r=reach(s)
    if(s.gate==='owner'&&s.effectiveCandela>0){
      switched=true
      if(s.halo)switchedGlow=true
    }
    for(let j=0;j<s.samples.length;j++){
      const p=s.samples[j]
      left=Math.min(left,p.x-r);right=Math.max(right,p.x+r)
      front=Math.min(front,p.z-r);back=Math.max(back,p.z+r)
      const start=references.length
      const local=r<=512&&Math.max(Math.abs(p.x),Math.abs(p.z))<1e12
      const old=samples[count]
      const beam=moving&&s.kind==='spot'&&!lamp(s)?footprint(s,p,old?.beam):undefined
      if(local&&physics&&cache&&s.samples.length===1){
        if(s.enabled){
          const near=cache.candidates(s.key,p,r,physics,optics,collect)
          for(let i=0;i<near.length;i++)link(near[i],p,r,!!moving,barriers,references,beam)
        }
      }else if(local&&moving&&physics&&cache){
        const near=cache.exact(p,r,s.enabled,physics,optics)
        for(let i=0;i<near.length;i++)link(near[i],p,r,true,barriers,references,beam)
      }else{
        if(optics&&local){
          if(floors){
            const near=floors(p,r)
            for(let i=0;i<near.length;i++)link(near[i],p,r,!!moving,barriers,references,beam)
          }else for(const w of new Set(optics.slabs.around(p.x,p.z,r)))link(w,p,r,!!moving,barriers,references,beam)
        }
        if(local&&fixed&&s.enabled){
          for(let group=0;group<fixed.length;group++){
            const list=fixed[group](p,r)
            for(let i=0;i<list.length;i++){
              const w=list[i]
              if(w.slab)link(optics?.wall(w)??w,p,r,false,barriers,references)
              else if(wallInRange(w,p,r))references.push(numberOf(barriers,optics?.wall(w)??w))
            }
          }
        }else if(physics&&s.enabled)for(const bounds of groups){
          const near=local?new Set(bounds.grid.around(p.x,p.z,r)):new Set(Array.from(bounds.grid.cells.values()).flat())
          for(const w of near)link(optics?.wall(w)??w,p,r,!!moving,barriers,references,beam)
        }
      }
      if(old){old.s=s;old.p=p;old.start=start;old.count=references.length-start;old.beam=beam}
      else samples.push({s,p,start,count:references.length-start,beam})
      count++
    }
    if(owner!==s.owner){owner=s.owner;prefix=owner+'/'}
    ids.push(prefix+s.id)
    if(s.halo&&s.enabled&&s.candela*s.dimmer>0){
      // An exposed point (including a vehicle lens) is independent of
      // its beam. An aperture can only be seen from its front half-space.
      const axis=s.kind==='rectangle'?s.axis:undefined
      const area=axis?s.width!*s.height!:s.face==='head'?.04:s.face==='tail'?.025:0
      glows[glow++]=s.position.x;glows[glow++]=s.position.y;glows[glow++]=s.position.z
      glows[glow++]=s.tint[0];glows[glow++]=s.tint[1];glows[glow++]=s.tint[2]
      glows[glow++]=Math.min(1,s.candela/80)*s.dimmer;glows[glow++]=s.gate==='automatic'?1:0
      glows[glow++]=axis?.x??0;glows[glow++]=axis?.y??0;glows[glow++]=axis?.z??0;glows[glow++]=area*s.dimmer
    }
  }
  samples.length=count
  cache?.end()
  if(moving)for(const w of moving){
    left=Math.min(left,w.a[0]-w.r,w.b[0]-w.r);right=Math.max(right,w.a[0]+w.r,w.b[0]+w.r)
    front=Math.min(front,w.a[1]-w.r,w.b[1]-w.r);back=Math.max(back,w.a[1]+w.r,w.b[1]+w.r)
  }
  if(!samples.length&&!moving?.length)left=right=front=back=0
  const cell=Math.max(10,Math.ceil(Math.max(right-left,back-front)/256))
  const nx=1+Math.floor((right-left)/cell),nz=1+Math.floor((back-front)/cell)
  const cells=moving&&buffers?buffers.cells:new MovingCells()
  const mobile=moving?cells:undefined
  cells.begin(nx,nz,samples.length+(moving?.length??0))
  for(let i=0;i<samples.length;i++){
    if(i===base&&block&&block.cell===cell&&block.west===left&&block.north===front){
      const {boxes}=block
      for(let j=0;j<boxes.length;j+=4)cells.add(boxes[j],boxes[j+1],boxes[j+2],boxes[j+3],i*4+j,false)
      i+=block.rows.length-1
      continue
    }
    const {s,p,beam}=samples[i],r=reach(s)
    const x0=Math.floor(((beam?.left??p.x-r)-left)/cell),x1=Math.floor(((beam?.right??p.x+r)-left)/cell)
    const z0=Math.floor(((beam?.front??p.z-r)-front)/cell),z1=Math.floor(((beam?.back??p.z+r)-front)/cell)
    cells.add(x0,x1,z0,z1,i*4,false)
  }
  // Store moving occluders once in every cell their cross-section touches.
  // A receiver traces its segment across these cells, including offscreen ones.
  if(moving&&mobile)for(const w of moving){
    const id=numberOf(barriers,w)
    const [a,b]=w.a,[c,d]=w.b
    mobile.add(Math.floor((Math.min(a,c)-w.r-left)/cell),Math.floor((Math.max(a,c)+w.r-left)/cell),
      Math.floor((Math.min(b,d)-w.r-front)/cell),Math.floor((Math.max(b,d)+w.r-front)/cell),id,true)
  }
  const offset=4*page*Math.max(1,Math.ceil(samples.length/page))
  const {headers,lists}=mobile?.layout(4*samples.length)??{headers:offset,lists:offset+nx*nz}
  const walls=lists+cells.texels
  requireLight(walls<=16384*width)
  const bins=mobile?undefined:cells.fixed()
  let refs=walls+barriers.size*2
  // Both passes visit the same insertion-ordered map. Keep only the
  // sections that exist, in their eventual texture order.
  const masks:ReturnType<typeof sections>[]=[]
  barriers.forEach((_,w)=>{
    if(!w.apertures&&!w.slab)return
    const mask=sections(w)
    masks.push(mask)
    refs+=maskSize(mask)
  })
  const links=references.length+(mobile?.links??0)
  const end=refs+Math.ceil(links/4)
  // Bound the extra index to two MiB. Spend it on nearby tiles and rays
  // first. A lamp outside these lists still uses the exact coarse search.
  const hint=64*sources.length
  const fine=bins?refine(bins,samples,left,front,nx,cell,end,Math.min(end+65536,16384*width),focus,
    Math.min(prior?.fine??0,hint)):undefined
  // Use only space already reserved for the moving page. The original
  // list remains available if the static page grows to the texture limit.
  const capacity=Math.min(16384,motionRows(Math.ceil(end/width)))*width
  const tables=mobile&&cell<=1000&&Math.max(Math.abs(left),Math.abs(front),Math.abs(right),Math.abs(back))<=1e5?
    Math.min(mobile.dense,Math.max(0,Math.floor((capacity-end)/maskStride))):0
  const rayStart=(end+tables*maskStride)*4+(fine?.extra.length??0)
  const linksBySample=references instanceof WallLinks?references.data.subarray(0,references.length):references
  const rays=moving?undefined:directions(samples,barriers,linksBySample,walls,rayStart,Math.min(rayStart+262144,16384*width*4),focus,
    Math.min(prior?.rays??0,hint))
  if(survey){
    const saved=previous.get(optics)
    if(saved){
      saved.reserve={links:reserve(references.length),fine:reserve(fine?.extra.length),rays:reserve(rays?.data.length)}
      if(track&&physics)saved.check=surveyCheck(sources,physics,optics,saved,barriers,walls)
    }
  }
  const height=Math.ceil((rayStart+(rays?.data.length??0))/(4*width))
  requireLight(height<=16384)
  const length=width*height*4
  const data=buffers?.acquire(length)??(tail?new Float32Array(width*Math.min(16384,height+motionRows(tail))*4)
    .subarray(0,length):new Float32Array(length))
  for(let i=0;i<samples.length;i++){
    if(i===base&&block){
      // Wall numbers and link offsets belong to the current page.
      data.set(block.data,i*16)
      for(let j=0;j<block.rows.length;j++){
        const row=samples[i+j],a=16*(i+j)
        data[a+13]=refs*4+row.start;data[a+14]=row.count
      }
      i+=block.rows.length-1
      continue
    }
    const {s,p,start,count}=samples[i],a=i*16
    const axis=s.axis,gate=s.gate==='automatic'?1:-1
    data[a]=p.x;data[a+1]=p.y;data[a+2]=p.z;data[a+3]=s.rangeM*s.rangeM
    data[a+4]=s.tint[0];data[a+5]=s.tint[1];data[a+6]=s.tint[2];data[a+7]=gate*s.effectiveCandela/(20*s.samples.length)
    data[a+8]=axis?.x??0;data[a+9]=axis?.y??0;data[a+10]=axis?.z??0;data[a+11]=s.inner??0
    data[a+12]=s.kind==='spot'?s.outer!:s.kind==='rectangle'?-1:0
    data[a+13]=(lamp(s)?-1:1)*(refs*4+start);data[a+14]=count
    data[a+15]=gate*(faceClass(s.face)*2+(s.enabled?s.dimmer:0))
  }
  if(fine){
    data.set(fine.extra,end*4)
    fine.extra.buffer.transfer?.(0)
  }
  if(rays){
    data.set(rays.data,rayStart)
    rays.offsets.forEach((offset,i)=>{data[16*i+14]=-offset})
  }
  if(bins&&fine)bins.write(data,headers,lists,fine.cells)
  let nextMask=walls+barriers.size*2,nextSection=0
  barriers.forEach((i,w)=>{
    const a=4*(walls+2*i)
    data[a]=w.a[0];data[a+1]=w.a[1];data[a+2]=w.b[0];data[a+3]=w.b[1]
    data[a+4]=w.base;data[a+5]=w.top;data[a+6]=w.r;data[a+7]=w.slab?-nextMask:w.apertures?nextMask:0
    if(w.apertures||w.slab){
      nextMask=writeMask(data,nextMask,masks[nextSection++])
    }
  })
  for(let i=0;i<linksBySample.length;i++){
    const k=linksBySample[i]
    data[4*refs+i]=k<0?-(walls+2*(~k)):walls+2*k
  }
  if(references instanceof WallLinks)references.data.buffer.transfer?.(0)
  if(rays){
    indexReach(data,samples.length,walls,barriers.size,rayStart,rays)
    rays.data.buffer.transfer?.(0)
  }
  mobile?.write(data,headers,lists,4*refs+references.length,walls,end,tables,cell,left,front)
  if(buffers&&first<0)buffers.signals=memo?signalRun(sources,ids,glows,data,left,front,cell):undefined
  return {data,height,tables,tableStart:end,baseHeight:Math.ceil(end/width),headers,switched,switchedGlow,grid:[left,front,nx,nz],cell,
    glows,ids,samples:samples.length,barriers:barriers.size,links}
}

export function coarse(field:Field){
  const {baseHeight,grid,headers,samples,data}=field
  if(field.height===baseHeight)return
  if(field.tables){
    restoreMasks(data,field.tableStart,field.tables)
    field.tables=0
  }else{
    for(let j=0;j<grid[2]*grid[3];j++)data[4*(headers+j)+2]=0
    for(let j=0;j<samples;j++){
      const k=j*16+14
      if(data[k]<0)data[k]=data[-data[k]-1]
    }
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
uniform vec4 motionGrid,nightArea,nightClear,nightLensClear;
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
${movingLookup}
${lookup}
ivec2 nightSection(int base,float point,bool moving){
  vec3 index=nightRead(base,moving).xyz;
  int row=int(clamp(floor((point-index.x)*index.y),0.,index.z));
  return ivec2(nightRead(base+1+row,moving).xy);
}
int nightIndex(ivec2 bin,int i,bool moving){
  int slot=bin.x+i;
  return int(nightRead(slot>>2,moving)[slot&3]);
}
float nightDist(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  vec2 v=p-a-d*clamp(dot(p-a,d)/max(1.e-12,dot(d,d)),0.,1.);
  return dot(v,v);
}
float nightCross(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
${rayLookup}
float nightMask(vec3 a,vec3 delta,vec2 refs,bool moving,int bits){
  if(!moving&&refs.y<0.)refs=rayList(delta,int(-refs.y));
  // The lower five fractional bits store quarter metres. Compare in
  // units of 1/64, with bit 5 selecting vertical instead of XZ reach.
  vec2 reach=vec2(max(abs(delta.x),abs(delta.z)),abs(delta.y))*.0625+vec2(0.,.5);
  float gain=1.;
  int count=int(refs.y),first=int(abs(refs.x));
  while(bits!=0||count>0){
    int j=first;
    if(bits!=0){
      int bit=bits&-bits;
      j+=int(floor(log2(float(bit))+.5));
      bits-=bit;
    }else{
      first++;count--;
    }
    float entry=nightRead(j>>2,moving)[j&3];
    if(!moving){
      float bound=fract(abs(entry));
      if(bound>(bound<.5?reach.x:reach.y))continue;
    }
    int k=int(entry);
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
    // A ray through the wall needs no closest-point projections.
    // Keep the four distance checks for grazes and zero-length segments.
    if((nightCross(v-u,b-u)*nightCross(v-u,c-u)<0.&&nightCross(c-b,u-b)*nightCross(c-b,v-b)<0.)||
       nightDist(v,b,c)<=r||nightDist(u,b,c)<=r||nightDist(b,u,v)<=r||nightDist(c,u,v)<=r){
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
${maskLookup}
// The lamp's own wall list and the moving cells use the same tests. One
// call site keeps the driver from inlining that search for each list form.
// Preserve the lamp's fractional transmission. Body shadows are binary.
vec2 shadowRay(vec3 a,vec3 delta,vec2 walls,bool moving,float power,bool film){
  vec3 endPoint=a+delta;
  bool local=all(lessThan(max(abs(a),abs(endPoint)),vec3(1.e5)));
  vec2 start=(a.xz-motionGrid.xy)/motionCell;
  vec2 finish=start+delta.xz/motionCell;
  ivec2 lo=max(ivec2(0),ivec2(floor(min(start,finish))));
  ivec2 hi=min(ivec2(motionGrid.zw)-1,ivec2(floor(max(start,finish))));
  bool lamp=true;
  int x=lo.x,z=lo.y;
  while(lamp||(lo.x<=hi.x&&z<=hi.y)){
    int bits=0;
    vec2 refs=walls;
    if(!lamp){
      refs=movingBin(ivec2(x,z)).zw;
      if(refs.y<0.){
        if(local){
          bits=movingCandidates(int(-refs.y),start,finish,ivec2(x,z),vec2(a.y,endPoint.y));
          refs.y=0.;
        }else refs.y=nightRead(int(-refs.y),true).z;
      }
    }
    float gain=nightMask(a,delta,refs,moving||!lamp,bits);
    if(lamp){
      power*=gain;
      if(film?!(power>0.):power==0.)return vec2(power,1.);
      lamp=false;
    }else{
      if(gain==0.)return vec2(power,0.);
      x++;
      if(x>hi.x){x=lo.x;z++;}
    }
  }
  return vec2(power,1.);
}
float nightGain(float value){return value>=0.?value*nightGate:-value;}
// Running lights can share the receiver and both cell lists with the
// primary tag. Keep three independent radii and first-hit tie breaks.
vec4 nightLenses(vec3 p,int tag,float radius,float running,out vec3 head,out vec3 tail){
  head=vec3(0.);tail=vec3(0.);
  if(nightEnabled==0.)return vec4(0.);
  if(nightGate==0.&&running==0.&&abs(radius)<=5.){
    float limit=tag==1?nightLensClear.x:tag==2?nightLensClear.y:
      tag==3?nightLensClear.z:tag==7?nightLensClear.w:0.;
    vec2 offset=p.xz-nightClear.xy;
    if(dot(offset,offset)<limit)return vec4(0.);
  }
  vec3 best=vec3(radius*radius,running*running,running*running);
  vec4 face=vec4(0.);
  for(int page=0;page<2;page++){
    bool moving=page==1;
    ivec2 bin=nightBin(p,moving,false,nightSearch(tag,max(radius,running)));
    for(int i=0;i<bin.y;i++){
      int k=nightIndex(bin,i,moving);
      vec3 delta=nightRead(k,moving).xyz-p;
      float d=dot(delta,delta);
      if(d>=max(best.x,max(best.y,best.z)))continue;
      float code=nightRead(k+3,moving).w;
      int source=int(abs(code)*.5);
      if(source==tag){if(d>=best.x)continue;best.x=d;}
      else if(source==4){if(d>=best.y)continue;best.y=d;}
      else if(source==5){if(d>=best.z)continue;best.z=d;}
      else continue;
      vec4 energy=nightRead(k+1,moving);
      float gain=energy.w==0.?0.:mod(abs(code),2.)*(code>=0.?nightGate:1.);
      if(source==tag)face=vec4(energy.rgb*gain,gain);
      else if(source==4)head=energy.rgb*gain;
      else tail=energy.rgb*gain;
    }
  }
  head*=nightEnabled;tail*=nightEnabled;
  return face*nightEnabled;
}
vec4 nightLens(vec3 p,int tag,float radius){
  vec3 head,tail;
  return nightLenses(p,tag,radius,0.,head,tail);
}
#ifdef WET_STREET
float wetLamp(int k,bool moving,vec3 p,vec3 delta,vec4 meta,out vec4 energy,out vec3 weights,out float gain);
vec3 wetReflected(vec4 energy,vec3 weights,float gain);
#endif
vec3 nightLocal(vec3 p,vec3 n,vec3 albedo,vec3 eye,float rough,float metal){
  // Only snow uses the lit luminance in the solar material pass.
  // Keep the glass masks, normals and coverage from the surface shader.
  #ifdef SOLAR_GLASS_ONLY
  return vec3(0.);
  #else
  if(nightEnabled==0.)return vec3(0.);
  vec2 offset=p.xz-nightClear.xy;
  float horizontal2=dot(offset,offset);
  if(nightGate==0.&&horizontal2<nightClear.z)return vec3(0.);
  int pages=horizontal2<nightClear.w?1:2;
  vec3 sum=vec3(0.);
  for(int page=0;page<pages;page++){
  bool moving=page==1;
  ivec2 bin=nightBin(p,moving,true,0.);
  for(int i=0;i<bin.y;i++){
    int k=nightIndex(bin,i,moving);
    vec4 origin=nightRead(k,moving);
    vec3 delta=p-origin.xyz;
    float d2=dot(delta,delta);
    bool direct=d2<origin.w;
    // The wet film can reflect a street lamp beyond its direct range.
    // Other lights only need the material pass, even in heavy rain.
    #ifdef WET_STREET
    bool wet=wetJ>0.&&rough>0.&&d2<576.;
    if(!direct&&!wet)continue;
    vec4 meta=nightRead(k+3,moving);
    wet=wet&&meta.y<0.;
    #else
    const bool wet=false;
    if(!direct)continue;
    #endif
    vec3 L=vec3(0.);
    float mu=1.;
    if(direct&&d2>0.){
      L=-delta*inversesqrt(d2);
      mu=dot(n,n)==0.?1.:max(0.,dot(n,L));
      if(mu==0.)direct=false;
    }
    if(!direct&&!wet)continue;
    float retain=1.;
    #ifdef WET_STREET
    // Share one shadow call between the film and the material.
    for(int pass=wet?0:1;pass<(direct?2:1);pass++){
    bool film=pass==0;
    #else
    const bool film=false;
    vec4 meta=nightRead(k+3,moving);
    #endif
    vec4 emission;
    vec3 path=delta;
    float power;
    bool testMask;
    #ifdef WET_STREET
    vec3 weights;
    if(film){
      retain=wetLamp(k,moving,p,delta,meta,emission,weights,power);
      if(weights.y==0.)continue;
      path=delta+.002*wetN;
      testMask=wetVisibility<0.;
      if(!testMask)power*=wetVisibility;
    }else
    #endif
    {
      emission=nightRead(k+1,moving);
      power=nightGain(emission.w);
      if(power==0.)continue;
      testMask=d2>0.;
      if(testMask){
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
      }
    }
    if(testMask){
      vec2 shadow=shadowRay(origin.xyz,path,meta.yz,moving,power,film);
      if(!film&&shadow.x==0.)continue;
      power=shadow.x*shadow.y;
    }
    #ifdef WET_STREET
    if(film){
      sum+=wetReflected(emission,weights,power);
      continue;
    }
    #endif
    if(testMask)power*=nightTransmission;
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
    #ifdef WET_STREET
    }
    #endif
  }
  }
  return sum;
  #endif
}
vec3 nightIrradiance(vec3 p,vec3 n){return nightLocal(p,n,vec3(1.),vec3(0.),0.,0.);}
`
