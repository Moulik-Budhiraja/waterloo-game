import {borders as limitsOf} from './borders.ts'
import {Terrain} from '../../terrain.ts'
import type {Campus} from '../../data.ts'
import {Surfaces} from './index.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {LocalGround} from '../world-streaming/ground.ts'
import type {Atlas} from './atlas.ts'

// Inspect a single real preview lease at a time. Never switch the live player's
// height source, even during image decoding, and never commit a preview.
export async function scan(active:Surfaces,data:Campus,reverse=false){
 const world=active.world!,manifest=active.manifest!,keys=Object.keys(manifest.pages).sort()
 if(reverse)keys.reverse()
 const initial=world.stats()
 const base=Object.create(active.base!) as LocalGround
 base.pages=new Map()
 const index=base.surfaces=new Surfaces()
 index.ring=active.ring;index.base=base
 const t=new Terrain(data,base,active.terrain!.gfx)
 t.all=new Set(keys)
 const borders=new Map<string,Array<[number,string]>>()
 const splits=new Map<string,Map<number,[number,string,number]>>()
 const report={ready:0,edges:0,pairs:0,splitPairs:0,splitMissing:0,splitHeight:0,splitPart:0,splitCode:0,heightErrors:0,classChanges:0,maxExtra:0,triangles:0,parts:0,peak:0,bytes:0,hash:0,additionalHandles:0}
 for(const key of keys){
  const k=key as AreaKey,ticket=world.previewPage(k)
  try{
   await ticket.staged
   const plan=ticket.sample(k,'ground-surfaces') as Atlas
   const grid=ticket.sample(k,'ground') as LocalGround['pages'] extends Map<AreaKey,infer V>?V:never
   if(!plan||!grid)throw Error('Incomplete preview '+key)
   base.pages.set(k,grid)
   index.pages.set(k,plan)
   const [i,j]=key.split('_').map(Number)
   await t.load(i,j)
   await index.groundReady([key])
   const tile=t.tiles.get(k)!,g=tile.mesh.geometry,sheet=index.tiles.get(k)!
   if(tile.texture.image.width!==1540||tile.texture.image.height!==1540)throw Error('Mask dimensions '+key)
   report.ready++;report.parts+=plan.parts.length
   report.triangles+=g.index!.count/3
   report.maxExtra=Math.max(report.maxExtra,g.userData.extra)
   report.peak=Math.max(report.peak,index.tiles.size)
   report.bytes+=g.index!.array.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)
   const limits=limitsOf(g,i*256,j*256)
   for(const [side,[dx,dz]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
    const other=(i+dx)+'_'+(j+dz)
    if(!t.all.has(other))continue
    const name=[key,other].sort().join('/'),prev=borders.get(name),row:[number,string][]=[]
    for(let n=0;n<=256;n++){
     const x=i*256+(dx?dx>0?256:0:n),z=j*256+(dz?dz>0?256:0:n)
     const hit=sheet.locate(Math.floor(x/2)+256*Math.floor(z/2),x,z)
     const y=hit?.y??base.at(x,z),part=hit?.part.id??'void'
     report.hash^=Math.imul(Math.round(y*1e5),Math.imul(31,i+8)+j+9+n)
     if(prev){
      report.pairs++
      if(Math.abs(y-prev[n][0])>.001)report.heightErrors++
      if(part!==prev[n][1])report.classChanges++
     }else row.push([y,part])
    }
    const last=splits.get(name),here=new Map<number,[number,string,number]>()
    for(const n of limits[side]){
     const x=i*256+(dx?dx>0?256:0:n),z=j*256+(dz?dz>0?256:0:n)
     const hit=sheet.locate(Math.floor(x/2)+256*Math.floor(z/2),x,z)
     const h=hit?.y??base.at(x,z),id=hit?.part.id??'void'
     if(!last)here.set(n,[h,id,hit?.part.code??8])
     else if(last.has(n)){
      const [old,part,code]=last.get(n)!
      report.splitPairs++
      if(Math.abs(h-old)>.001)report.splitHeight++
      if(id!==part)report.splitPart++
      if(code!==(hit?.part.code??8))report.splitCode++
      last.delete(n)
     }else report.splitMissing++
    }
    if(last){report.splitMissing+=last.size;splits.delete(name)}
    else splits.set(name,here)
    if(prev){report.edges++;borders.delete(name)}
    else borders.set(name,row)
   }
  }finally{
   ticket.cancel();t.clear()
   index.pages.clear();base.pages.clear()
  }
 }
 if(index.tiles.size||borders.size||splits.size)throw Error('Preview leak')
 report.additionalHandles=world.stats().handles-initial.handles
 return report
}
