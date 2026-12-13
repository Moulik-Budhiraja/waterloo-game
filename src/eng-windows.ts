import type {Assembly} from './data.ts'
import type {Pt} from './geo.ts'

// Intersect a line just inside the façade with every plotted wall band.
// Return the intervals left open, in metres from edge.a along the edge.
// An empty section has no evidence of windows and returns no openings.
export function facadeOpenings(assembly:Assembly|undefined,edge:{a:Pt,b:Pt},inset=.096,minimum=.34){
  if(!assembly)return []
  const [walls,,slants=[]]=assembly
  const {a:[x,z],b:[u,v]}=edge,length=Math.hypot(u-x,v-z)
  if(length<minimum)return []
  const dx=(u-x)/length,dz=(v-z)/length,X=x+inset*dz,Z=z-inset*dx
  const bands:Pt[]=[]
  function intersect(cx:number,cz:number,w:number,d:number,c=1,s=0){
    let low=0,high=length
    const span=(p:number,a:number,r:number)=>{
      if(Math.abs(a)<1e-7)return Math.abs(p)<r
      const t=-p/a,e=Math.abs(r/a)
      low=Math.max(low,t-e)
      high=Math.min(high,t+e)
      return high>low+.002
    }
    if(!span((X-cx)*c+(Z-cz)*s,dx*c+dz*s,w*.5))return
    if(!span((Z-cz)*c-(X-cx)*s,dz*c-dx*s,d*.5))return
    bands.push([low,high])
  }
  for(let i=0;i<walls.length;i+=4){
    const x0=walls[i],z0=walls[i+1],x1=walls[i+2],z1=walls[i+3]
    intersect((x0+x1)/200,(z0+z1)/200,(x1-x0)/100,(z1-z0)/100)
  }
  for(let i=0;i<slants.length;i+=5){
    const x0=slants[i],z0=slants[i+1],x1=slants[i+2],z1=slants[i+3]
    const w=Math.hypot(x1-x0,z1-z0)
    if(w>.01)intersect((x0+x1)/200,(z0+z1)/200,w/100,slants[i+4]/100,(x1-x0)/w,(z1-z0)/w)
  }
  const open:Pt[]=[]
  if(!bands.length)return open
  let prev=0
  bands.sort((a,b)=>a[0]-b[0])
  for(const [left,right] of bands){
    if(left-prev>minimum)open.push([prev,left])
    prev=Math.max(prev,right)
  }
  if(length-prev>minimum)open.push([prev,length])
  return open
}
