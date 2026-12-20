import {Grid,bounds,distSq,inRing,type Pt,type Ring} from '../../geo.ts'
import type {Campus} from '../../data.ts'
import type {Ground} from '../../height.ts'
import type {V} from '../../mesh.ts'
import {curbSections,streetCurbs} from '../../streets.ts'


export type Part={ring:Ring,code:number,id:string,holes?:Ring[],rank?:number}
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
export class Corridor{
 runs=new Map<Ring,string>()
 levels=new Map<string,number>()
 private generated=new Set<string>()
 owns(line:Ring){return this.runs.has(line)||this.generated.has(String(line))}
 edges=new Grid<Edge>(2)
 regions=new Grid<Part>(2)
 band=new Grid<Edge>(8)
 links=new Map<string,Ring>()
 tiles=new Set<string>()
 constructor(data:Campus){
  const roads=data.streets.filter(l=>l.name==='Ring Road'&&l.type==='road')
  for(const {p} of roads)for(let i=1;i<p.length;i++){
   const e:Edge=[p[i-1],p[i]]
   this.band.addBox(e,bounds(e),24)
  }
  const near=([x,z]:Pt,r=18)=>this.band.at(x,z)?.some(([a,b])=>distSq(x,z,a,b)<=r*r)
  const add=(ring:Ring,id:string,code:number)=>{
   this.regions.addBox({ring,id,code},bounds(ring))
   ring.forEach((a,i)=>{
    const e:Edge=[a,ring[(i+1)%ring.length]]
    this.edges.addBox(e,bounds(e),.153)
   })
  }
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
   for(let j=1;j<line.length;j++){
    const e:Edge=[line[j-1],line[j]]
    this.band.addBox(e,bounds(e),1)
   }
  }
  for(const k of this.band.cells.keys()){
   const i=Math.round(k/16384),j=k-i*16384
   this.tiles.add(Math.floor(i/32)+'_'+Math.floor(j/32))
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
 sections(g:Ground,x:number,z:number,overrides:Map<string,number>,original:boolean){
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
