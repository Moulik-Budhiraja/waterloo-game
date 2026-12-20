import type {Splits} from './borders.ts'
import {bounds,Grid,inRing,type Pt,type Ring} from '../../geo.ts'
import type {Part} from './ring.ts'
import type {Surfaces} from './index.ts'
import {grid,type LocalGround} from '../world-streaming/ground.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'

export const turf:Part={ring:[],code:1,id:'lawn'}
type Edge=[Pt,Pt]
// One fixed-point plan per page. Coordinates are in world 10-micrometre
// units, so a shared edge is bit-identical regardless of the load order.
export class Atlas {
 regions=new Grid<Part>(16)
 edges=new Grid<Edge>(2)
 parts:Part[]=[]
 splits?:Splits
 constructor(key:string,buffer:ArrayBuffer,splits?:Splits){
  this.splits=splits
  const view=new DataView(buffer),decoder=new TextDecoder()
  let off=0
  function int(){const n=view.getInt32(off,true);off+=4;return n}
  const tag=int(),x=int(),z=int(),count=int()
  if(tag!==0x33444e47||x/256+'_'+z/256!==key||count<0)throw Error('Wrong ground page '+key)
  const seen=new Set<string>()
  for(let i=0;i<count;i++){
   const code=view.getUint8(off),len=view.getUint8(off+1),n=view.getUint16(off+2,true)
   off+=4
   const rank=int(),id=decoder.decode(new Uint8Array(buffer,off,len));off+=len
   if(code<1||code>8||!id||!n)throw Error('Invalid ground part '+key)
   const rings:Ring[]=[]
   for(let j=0;j<n;j++){
    const m=int(),ring:Ring=[]
    if(m<3)throw Error('Degenerate ground part '+id)
    for(let k=0;k<m;k++)ring.push([int()/1e5,int()/1e5])
    rings.push(ring)
    for(let k=0;k<m;k++){
     const a=ring[k],b=ring[(k+1)%m]
     const u=Math.min(a[0],b[0]),v=Math.min(a[1],b[1]),U=Math.max(a[0],b[0]),V=Math.max(a[1],b[1])
     if(u>x+256||U<x||v>z+256||V<z)continue
     const s=a[0]<b[0]||a[0]===b[0]&&a[1]<b[1]?a+'/'+b:b+'/'+a
     if(seen.has(s))continue
     seen.add(s)
     // Index only the rows crossed by long diagonal edges.
     const slope=(b[0]-a[0])/(b[1]-a[1])
     const edge:Edge=[a,b]
     for(let r=Math.floor(Math.max(v,z)/2)*2;r<=Math.min(V,z+256);r+=2){
      const left=V===v?u:a[0]+(Math.max(v,r)-a[1])*slope
      const right=V===v?U:a[0]+(Math.min(V,r+2)-a[1])*slope
      this.edges.addBox(edge,[Math.max(x,Math.min(left,right)-1e-9),r,Math.min(x+256,Math.max(left,right)+1e-9),r])
     }
    }
   }
   const [ring,...holes]=rings,part={id,ring,holes,code,rank}
   this.parts.push(part)
   const [u,v,U,V]=bounds(ring)
   this.regions.addBox(part,[Math.max(x,u),Math.max(z,v),Math.min(x+256,U),Math.min(z+256,V)])
  }
  if(off!==buffer.byteLength)throw Error('Trailing ground data '+key)
 }
 resolve(x:number,z:number){
  const list=this.regions.at(x,z)
  if(list)for(let i=list.length-1;i>=0;i--){
   const part=list[i]
   if(inRing(x,z,part.ring)&&!part.holes?.some(h=>inRing(x,z,h)))return part
  }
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
