import type {Splits} from './borders.ts'
import {Grid,type Pt,type Ring,type Rect} from '../../geo.ts'
import type {Part} from './ring.ts'
import type {Surfaces} from './index.ts'
import {grid,type LocalGround} from '../world-streaming/ground.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'

export const turf:Part={ring:[],code:1,id:'lawn'}
type Edge=[Pt,Pt]
const same=(a:Pt,b:Pt)=>a[0]===b[0]&&a[1]===b[1]

// A run of neighbouring probes along a curb or across a terrain tile
// usually visits the same long rings. Each page keeps at most 2 KiB of
// offsets into the original survey. A collision replaces one entire row.
class SurveyView extends DataView<ArrayBuffer> {
 rows?:Int32Array
 candidates(start:number,end:number,z:number){
  const rows=this.rows??=new Int32Array(16*32),base=((start>>4)&15)*32
  // Mark the first visit with -start. Build only on a second nearby
  // probe so isolated queries can use a single pass over the ring.
  if((rows[base]!==start&&rows[base]!==-start)||z<rows[base+1]||z>=rows[base+2]){
   const row=Math.floor(z)
   rows[base]=-start;rows[base+1]=row-1;rows[base+2]=row+2
   return -1
  }
  if(rows[base]===start)return base
  rows[base]=start
  // Intersect the stored half-open band in fixed-point units. Integer
  // metre boundaries are exact in both representations.
  const hi=rows[base+2]*1e5,lo=rows[base+1]*1e5
  let prev=this.getInt32(end-4,true),size=base+4
  for(let at=start+4;at<end;at+=8){
   const next=this.getInt32(at+4,true)
   if(next!==prev&&(next<hi||prev<hi)&&(next>lo||prev>lo)){
    // Dense outlines still use the full crossing test.
    if(size===base+32){size=-1;break}
    rows[size++]=at
   }
   prev=next
  }
  rows[base+3]=size
  return base
 }
}

function crosses(data:DataView,x:number,z:number,a:number,b:number,az:number,bz:number){
 const ax=data.getInt32(a,true)/1e5,bx=data.getInt32(b,true)/1e5
 return x<(bx-ax)*(z-az)/(bz-az)+ax
}

// Keep one copy of the fixed-point plan. Only the flight painter and
// mesh compiler need coordinate pairs. Point queries read crossings directly.
class SurveyPart implements Part {
 id:string
 code:number
 rank:number
 #left:number
 #top:number
 #right:number
 #bottom:number
 #data:SurveyView
 #start:number
 #rings:number
 constructor(id:string,code:number,rank:number,data:SurveyView,start:number,n:number,rect:Rect){
  this.id=id;this.code=code;this.rank=rank
  this.#left=rect[0];this.#top=rect[1];this.#right=rect[2];this.#bottom=rect[3]
  this.#data=data;this.#start=start;this.#rings=n
 }
 private path(at:number){
  const view=this.#data,m=view.getInt32(at,true),ring=new Array<Pt>(m)
  for(let i=0;i<m;i++,at+=8)ring[i]=[view.getInt32(at+4,true)/1e5,view.getInt32(at+8,true)/1e5]
  return ring
 }
 get ring(){return this.path(this.#start)}
 get holes(){
  const holes:Ring[]=[]
  let at=this.#start
  for(let j=1;j<this.#rings;j++){
   at+=4+8*this.#data.getInt32(at,true)
   holes.push(this.path(at))
  }
  return holes
 }
 toJSON(){return {id:this.id,ring:this.ring,holes:this.holes,code:this.code,rank:this.rank}}
 // Same crossing test and operation order as inRing, including vertices.
 contains(x:number,z:number){
  // Retain a margin in x for rounding in the intersection calculation.
  if(z<this.#top/1e5||z>=this.#bottom/1e5||x<this.#left/1e5-1e-9||x>this.#right/1e5+1e-9)return false
  const view=this.#data
  let off=this.#start
  for(let j=0;j<this.#rings;j++){
   const count=view.getInt32(off,true),end=off+4+count*8
   // Only store offsets representable as positive signed words.
   const base=count>24&&end<=0x7fffffff&&typeof x==='number'&&typeof z==='number'?view.candidates(off,end,z):-1
   const rows=view.rows
   let hit=false
   if(rows&&base>=0&&rows[base+3]>=0){
    for(let i=base+4,limit=rows[base+3];i<limit;i++){
     const k=rows[i],prev=k===off+4?end-8:k-8
     const az=view.getInt32(k+4,true)/1e5,bz=view.getInt32(prev+4,true)/1e5
     if((az>z)!==(bz>z)&&crosses(view,x,z,k,prev,az,bz))hit=!hit
    }
    off=end
   }else{
    // Compare integer endpoints with the greatest fixed-point value
    // at or below z. Decode the nearest tick to settle rounding ties
    // exactly as the floating-point comparison does on the cached path.
    let cut=Math.round(z*1e5)
    if(cut/1e5>z)cut--
    let bz=view.getInt32(end-4,true),prev=end-8
    for(off+=4;off<end;off+=8){
     const az=view.getInt32(off+4,true)
     if((az>cut)!==(bz>cut)&&crosses(view,x,z,off,prev,az/1e5,bz/1e5))hit=!hit
     bz=az;prev=off
    }
   }
   if(j===0?!hit:hit)return false // Inside the outer ring and outside every hole.
  }
  return true
 }
}

// One fixed-point plan per page. Coordinates are in world 10-micrometre
// units, so a shared edge is bit-identical regardless of the load order.
export class Atlas {
 regions=new Grid<SurveyPart>(16)
 parts:SurveyPart[]=[]
 splits?:Splits
 private x:number
 private z:number
 private cuts?:Grid<Edge>
 constructor(key:string,buffer:ArrayBuffer,splits?:Splits){
  this.splits=splits
  // A caller can reuse or transfer its input after the page is decoded.
  buffer=buffer.slice(0)
  const view=new SurveyView(buffer),decoder=new TextDecoder()
  let off=0
  function int(){const n=view.getInt32(off,true);off+=4;return n}
  const tag=int(),x=int(),z=int(),count=int()
  this.x=x;this.z=z
  if(tag!==0x33444e47||x/256+'_'+z/256!==key||count<0)throw Error('Wrong ground page '+key)
  for(let i=0;i<count;i++){
   const code=view.getUint8(off),len=view.getUint8(off+1),n=view.getUint16(off+2,true)
   off+=4
   const rank=int(),id=decoder.decode(new Uint8Array(buffer,off,len));off+=len
   if(code<1||code>8||!id||!n)throw Error('Invalid ground part '+key)
   const start=off
   let u=Infinity,v=Infinity,U=-Infinity,V=-Infinity
   for(let j=0;j<n;j++){
    const m=int()
    if(m<3)throw Error('Degenerate ground part '+id)
    if(m*8>buffer.byteLength-off)throw RangeError('Truncated ground part '+id)
    if(j){off+=m*8;continue}
    for(let k=0;k<m;k++){
     const a=int(),b=int()
     u=Math.min(u,a);v=Math.min(v,b);U=Math.max(U,a);V=Math.max(V,b)
    }
   }
   const part=new SurveyPart(id,code,rank,view,start,n,[u,v,U,V])
   this.parts.push(part)
   this.regions.addBox(part,[Math.max(x,u/1e5),Math.max(z,v/1e5),Math.min(x+256,U/1e5),Math.min(z+256,V/1e5)])
  }
  if(off!==buffer.byteLength)throw Error('Trailing ground data '+key)
  // Discard spare capacity left by incremental bucket construction.
  for(const [k,parts] of this.regions.cells)this.regions.cells.set(k,parts.slice())
 }
 // Only the synchronous mesh compiler traverses these lists. Reuse them
 // for the whole build, then release them even when compilation throws.
 get edges(){
  if(this.cuts)return this.cuts
  const edges=new Grid<Edge>(2),seen=new Map<number,Edge>(),{x,z}=this
  for(const part of this.parts)for(const ring of [part.ring,...part.holes]){
   const m=ring.length
   segments:for(let k=0;k<m;k++){
    const a=ring[k],b=ring[(k+1)%m]
    const u=Math.min(a[0],b[0]),v=Math.min(a[1],b[1]),U=Math.max(a[0],b[0]),V=Math.max(a[1],b[1])
    if(u>x+256||U<x||v>z+256||V<z)continue
    // A reversed edge has the same midpoint. Check both endpoints to
    // distinguish intersecting lines and any other hash collisions.
    let key=Math.imul(Math.round((a[0]+b[0])*1e5),0x9e3779b1)^Math.round((a[1]+b[1])*1e5)
    while(seen.has(key)){
     const [p,q]=seen.get(key)!
     if(same(a,p)&&same(b,q)||same(a,q)&&same(b,p))continue segments
     key++
    }
    // Index only the rows crossed by long diagonal edges.
    const slope=(b[0]-a[0])/(b[1]-a[1])
    const edge:Edge=[a,b]
    seen.set(key,edge)
    for(let r=Math.floor(Math.max(v,z)/2)*2;r<=Math.min(V,z+256);r+=2){
     const left=V===v?u:a[0]+(Math.max(v,r)-a[1])*slope
     const right=V===v?U:a[0]+(Math.min(V,r+2)-a[1])*slope
     edges.addBox(edge,[Math.max(x,Math.min(left,right)-1e-9),r,Math.min(x+256,Math.max(left,right)+1e-9),r])
    }
   }
  }
  // A cell with a second edge can have room for a dozen more. Release
  // that slack before several adjacent pages share a load checkpoint.
  edges.cells.forEach((list,key,cells)=>{
   if(list.length>1)cells.set(key,list.slice())
  })
  this.cuts=edges
  queueMicrotask(()=>{this.cuts=undefined})
  return edges
 }
 resolve(x:number,z:number):Part{
  const list=this.regions.at(x,z)
  if(list)for(let i=list.length-1;i>=0;i--)if(list[i].contains(x,z))return list[i]
  return turf
 }
}

const base='/assets/things/ground-surfaces/'
type Manifest={date:string,pages:Record<string,string>,splits?:Record<string,Splits>}
export async function loadManifest(date:string){
 const r=await fetch(base+'manifest.json')
 if(!r.ok)throw Error('No ground manifest')
 const m:Manifest=await r.json()
 if(!date||m.date!==date)throw Error('Mismatched ground survey')
 return m
}
export async function loadPlan(m:Manifest,key:string,signal?:AbortSignal){
 const integrity=m.pages[key]
 if(!integrity)throw Error('No ground plan '+key)
 const timeout=AbortSignal.timeout(45000)
 const r=await fetch(base+key+'.bin',{signal:signal?AbortSignal.any([signal,timeout]):timeout,integrity})
 if(!r.ok)throw Error('Missing surface plan '+key)
 return new Atlas(key,await r.arrayBuffer(),m.splits?.[key])
}
export async function streamPlans(world:WorldStreaming,index:Surfaces,date:string){
 const {pages}=index
 const manifest=await loadManifest(date)
 let initial=world.current()?.keys.length??0
 const ready=new Promise<void>((resolve,reject)=>{
  if(!initial)resolve()
  world.register({id:'ground-surfaces',layer:'terrain',async stage(page,signal,local){
   const key=page.key
   let plan:Atlas,build:ReturnType<Surfaces['stageTile']>|undefined
   try{
    plan=await loadPlan(manifest,key,signal)
    signal.throwIfAborted()
    if(local.visible&&index.terrain){
     // Unpublished providers cannot see each other's pending snapshots.
     // Read the same authenticated halo without touching live grade data.
     const payload=await world.payload(page.ground,signal)
     signal.throwIfAborted()
     const base=Object.create(index.base!) as LocalGround
     base.pages=new Map([[key,grid(payload)]])
     build=index.stageTile(key,plan,base)
    }
   }catch(e){reject(e);throw e}
   const drop=()=>{build?.drop();if(pages.get(key)===plan)pages.delete(key)}
   return {publish(){build?.publish();pages.set(key,plan);if(initial>0&&--initial===0)resolve()},rollback:drop,dispose:drop,snapshot:()=>plan}
  }})
 })
 await ready
 return manifest
}
