import {Grid,bounds,distSq,inRing,type Pt,type Ring,type Rect} from '../../geo.ts'
import type {Campus} from '../../data.ts'
import type {Ground} from '../../height.ts'
import type {V} from '../../mesh.ts'
import {curbSections,streetCurbs} from '../../streets.ts'


export type Part={ring:Ring,code:number,id:string,holes?:Ring[],rank?:number}
export const turf:Part={ring:[],code:1,id:'lawn'}
type Edge=[Pt,Pt]
type Section={a:V[],b:V[],part:Part}
const horizontal=([x,,z]:V):Pt=>[x,z]
const material=(s:string)=>s==='asphalt'||s==='parking'?5:s==='grass'?1:s.includes('pav')||s==='brick'?4:3
function stroke(p:Ring,r:number){
 const axes=p.slice(1).map(([x,z],i)=>{
  const dx=x-p[i][0],dz=z-p[i][1],length=Math.hypot(dx,dz)||1
  return [-dz/length,dx/length]
 })
 const side=(width:number)=>p.map(([x,z],i):Pt=>{
  const a=axes[i-1]??axes[i],b=axes[i]??axes[i-1],k=width/Math.max(.625,1+a[0]*b[0]+a[1]*b[1])
  return [x+k*(a[0]+b[0]),z+k*(a[1]+b[1])]
 })
 return [...side(r),...side(-r).reverse()]
}
// Survey polygons can span hundreds of metres. Keep each coverage box
// once, with broad buckets for candidate IDs. A point still sees exactly
// the original small cells, in survey order.
class Coverage<T> implements Grid<T>{
 readonly size:number
 private blocks:Grid<number>
 private boxes:number[]=[]
 readonly values:T[]=[]
 private last=NaN
 private list?:T[]
 constructor(size:number,block:number){
  this.size=size
  this.blocks=new Grid(size*block)
 }
 key(x:number,z:number){return Math.floor(x/this.size)*16384+Math.floor(z/this.size)}
 add(value:T,x:number,z:number,pad=0){this.addBox(value,[x,z,x,z],pad)}
 addBox(value:T,rect:Rect,pad=0){
  const [x,z,u,v]=rect,s=this.size
  this.blocks.addBox(this.values.length,rect,pad)
  this.values.push(value)
  this.boxes.push(Math.floor((x-pad)/s),Math.floor((z-pad)/s),Math.floor((u+pad)/s),Math.floor((v+pad)/s))
  this.last=NaN
 }
 at(x:number,z:number){
  const k=this.key(x,z)
  if(k===this.last)return this.list
  const i=Math.floor(x/this.size),j=Math.floor(z/this.size)
  const candidates=this.blocks.at(x,z),b=this.boxes
  let out:T[]|undefined
  if(candidates)for(let a=0;a<candidates.length;a++){
   const id=candidates[a],p=4*id
   if(i<b[p]||i>b[p+2]||j<b[p+1]||j>b[p+3])continue
   if(out)out.push(this.values[id])
   else out=[this.values[id]]
  }
  this.last=k
  return this.list=out
 }
 *around(x:number,z:number,r:number){
  const s=this.size
  for(let i=Math.floor((x-r)/s);i<=Math.floor((x+r)/s);i++)
   for(let j=Math.floor((z-r)/s);j<=Math.floor((z+r)/s);j++){
    const list=this.at(i*s,j*s)
    if(list)yield* list
   }
 }
 // Preserve full ordered enumeration for inspections without retaining a
 // second index during gameplay.
 get cells(){
  const g=new Grid<T>(1),b=this.boxes
  for(let i=0;i<this.values.length;i++)g.addBox(this.values[i],[b[4*i],b[4*i+1],b[4*i+2],b[4*i+3]])
  return g.cells
 }
}

export class Corridor{
 runs=new Map<Ring,string>()
 levels=new Map<string,number>()
 private generated=new Set<string>()
 owns(line:Ring){return this.runs.has(line)||this.generated.has(String(line))}
 regions=new Coverage<Part>(2,16)
 private roadBand=new Coverage<Edge>(8,4)
 private roadsOnly=true
 private cuts?:Coverage<Edge>
 // Loaded Atlas pages supply the edges directly. Build the two fallback
 // indexes only when compiling terrain without a survey page.
 get band(){
  if(this.roadsOnly){
   for(const line of this.runs.keys())for(let i=1;i<line.length;i++){
    const e:Edge=[line[i-1],line[i]]
    this.roadBand.addBox(e,bounds(e),1)
   }
   this.roadsOnly=false
  }
  return this.roadBand
 }
 get edges(){
  if(this.cuts)return this.cuts
  const cuts=new Coverage<Edge>(2,8)
  for(const {ring} of this.regions.values)ring.forEach((a,i)=>{
   const e:Edge=[a,ring[(i+1)%ring.length]]
   cuts.addBox(e,bounds(e),.153)
  })
  return this.cuts=cuts
 }
 links=new Map<string,Ring>()
 tiles=new Set<string>()
 constructor(data:Campus){
  // A tile contains 32 whole band cells. Enumerating the padded tile box
  // directly has the same order as first encountering those cells.
  const addTiles=([x,z,u,v]:Rect,pad:number)=>{
   for(let i=Math.floor((x-pad)/256);i<=Math.floor((u+pad)/256);i++)
    for(let j=Math.floor((z-pad)/256);j<=Math.floor((v+pad)/256);j++)this.tiles.add(i+'_'+j)
  }
  const roads=data.streets.filter(l=>l.name==='Ring Road'&&l.type==='road')
  for(const {p} of roads)for(let i=1;i<p.length;i++){
   const e:Edge=[p[i-1],p[i]]
   const rect=bounds(e)
   this.roadBand.addBox(e,rect,24);addTiles(rect,24)
  }
  const near=([x,z]:Pt,r=18)=>this.roadBand.at(x,z)?.some(([a,b])=>distSq(x,z,a,b)<=r*r)
  const add=(ring:Ring,id:string,code:number)=>this.regions.addBox({ring,id,code},bounds(ring))
  for(const [i,a] of data.areas.entries()){
   if(!['paved','grass','parking'].includes(a.type)||!a.p.some(p=>near(p,24)))continue
   add(a.p,'area-'+i,material(a.surface||a.type))
   for(const hole of a.holes??[])add(hole,'opening-'+i,1)
  }
  for(const [i,l] of data.streets.entries()){
   if(l.sky||l.bridge||l.p.length<2||!l.p.some(p=>near(p)))continue
   if(l.cross){this.links.set('crossing-'+i,l.p);continue}
   if(!['foot','bike','approach','steps'].includes(l.type)||!(l.w>0))continue
   add(l.outline??stroke(l.p,l.w/2),'walk-'+i,material(l.surface??''))
  }
  for(const [i,l] of (data.streetPlan?.patches??[]).entries())if(l.p.some(p=>near(p)))add(l.p,'patch-'+i,material(l.surface))
  for(const [i,l] of roads.entries())add(l.outline??stroke(l.p,l.w/2),'road-'+i,5)
  streetCurbs(data.streetPlan?.curbs??[],(line,level,part)=>{
   if(line.length<2)return
   const id='curb-'+part
   this.runs.set(line,id)
   this.levels.set(id,level)
  })
  for(const [i,l] of data.streets.entries())if(l.cross&&!l.sky)this.links.set('crossing-'+i,l.p)
  for(const [line,id] of this.runs){
   if(line!==data.streetPlan?.curbs[Number(id.split('-')[1])])this.generated.add(String(line))
   for(let j=1;j<line.length;j++)addTiles(bounds([line[j-1],line[j]]),1)
  }
 }
 intersects(id:string,key:string){
  const [x,z]=key.split('_').map(n=>Number(n)*256)
  for(const [line,name] of this.runs)if(name===id){
   const [a,b,c,d]=bounds(line)
   return a<=x+257&&b<=z+257&&c>=x-1&&d>=z-1
  }
  return false
 }
 resolve(x:number,z:number){
  const list=this.regions.at(x,z)
  if(list)for(let i=list.length-1;i>=0;i--)if(inRing(x,z,list[i].ring))return list[i]
 }
 // A section is sampled only when its tile and bordering grade samples exist.
 *sections(g:Ground,x:number,z:number,overrides:Map<string,number>,original:boolean){
  const spans=new Grid<Section>(2),cuts=new Grid<Edge>(2),all:Section[]=[]
  const close=(p:V[])=>{
   const a=p[4],b=p[5]
   let lo=0,hi=1
   for(let j=0;j<16;j++){
    const t=(lo+hi)/2
    if(a[1]+(b[1]-a[1])*t>g.at(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t))lo=t
    else hi=t
   }
   p[5]=a.map((u,i)=>u+(b[i]-u)*lo) as V
  }
  const profiles:number[][]=[]
  for(const [line,id] of this.runs){
   const [u,v,U,W]=bounds(line)
   if(U<x-1||W<z-1||u>x+257||v>z+257)continue
   yield
   curbSections(g,line,this.levels.get(id)!,(cx,cz,build)=>{
    
    let previous:V[]|undefined
    build((a,b)=>{
     if(Math.max(a[1][0],b[1][0])<x-1||Math.min(a[1][0],b[1][0])>x+257||
        Math.max(a[1][2],b[1][2])<z-1||Math.min(a[1][2],b[1][2])>z+257)return
     if(id==='curb-317-0'&&!profiles.length)profiles.push(a.map(([u,h,v])=>h-g.at(u,v)))
     if(!original){
      if(a!==previous)close(a)
      close(b);previous=b
     }
     const ring=[a[0],a[5],b[5],b[0]].map(horizontal)
     const section={a,b,part:{ring,id,code:3}}
     spans.addBox(section,bounds(ring))
     all.push(section)
     for(const i of [1,3]){
      const e:Edge=[ring[i],ring[(i+1)%4]]
      cuts.addBox(e,bounds(e))
     }
     for(const [p,q] of [[a,line[0]],[b,line.at(-1)!]] as const){
      if(Math.hypot(p[1][0]-q[0],p[1][2]-q[1])<.1){
       const e:Edge=[horizontal(p[0]),horizontal(p[5])]
       cuts.addBox(e,bounds(e))
      }
     }
    })
   },overrides.get(id),!original,[x,z])
  }
  return {spans,cuts,all,profiles}
 }
}
