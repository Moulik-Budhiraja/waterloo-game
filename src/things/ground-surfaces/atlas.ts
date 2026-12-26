import type {Splits} from './borders.ts'
import {Grid,type Pt,type Ring,type Rect} from '../../geo.ts'
import type {Part} from './ring.ts'
import type {Surfaces} from './index.ts'
import {grid,type LocalGround} from '../world-streaming/ground.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'

export const turf:Part={ring:[],code:1,id:'lawn'}
type Edge=[Pt,Pt]
const same=(a:Pt,b:Pt)=>a[0]===b[0]&&a[1]===b[1]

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
 #data:DataView
 #start:number
 #rings:number
 constructor(id:string,code:number,rank:number,data:DataView,start:number,n:number,rect:Rect){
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
   const end=off+4+view.getInt32(off,true)*8
   let hit=false,bz=view.getInt32(end-4,true)/1e5,prev=end-8
   for(off+=4;off<end;off+=8){
    const az=view.getInt32(off+4,true)/1e5
    if((az>z)!==(bz>z)){
     const ax=view.getInt32(off,true)/1e5,bx=view.getInt32(prev,true)/1e5
     if(x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit
    }
    bz=az;prev=off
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
  const view=new DataView(buffer),decoder=new TextDecoder()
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
