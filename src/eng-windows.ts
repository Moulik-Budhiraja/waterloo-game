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
  // Reject distant walls in the survey's centimetres before intersecting.
  // Keep a millimetre of slack at either end of the inset segment.
  const U=u+inset*dz,V=v-inset*dx
  const left=Math.min(X,U)*100-.1,right=Math.max(X,U)*100+.1
  const top=Math.min(Z,V)*100-.1,bottom=Math.max(Z,V)*100+.1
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
    if(x1<left||x0>right||z1<top||z0>bottom)continue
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

// Return the spans cast on a curtain wall by thick partitions just behind
// it. Parallel glazing sills inside the cladding are already suppressed by
// partitions(). A transverse room divider only occupies a mullion.
export function backpans(assembly:Assembly|undefined,e:{a:Pt,b:Pt,length:number},cladding:number,depth=.498){
  const solid:Pt[]=[]
  if(!assembly)return solid
  const [walls,,slants=[]]=assembly
  const [x,z]=e.a,dx=(e.b[0]-x)/e.length,dz=(e.b[1]-z)/e.length
  function project(x0:number,z0:number,x1:number,z1:number,d:number,L=Math.hypot(x0-x1,z0-z1)){
    if(L<.242||Math.abs(dx*(z1-z0)-dz*(x1-x0))>.028*L)return
    const h=dz*((x0+x1)/2-x)-dx*((z0+z1)/2-z)
    if(h<-.128||h>depth+d*.5)return
    const u=dx*(x0-x)+dz*(z0-z),v=dx*(x1-x)+dz*(z1-z)
    const a=Math.min(u,v),b=Math.max(u,v)
    if(b<0||a>e.length)return
    const t=Math.min(.058*L,1.072),reach=cladding-d*.37
    if(d<=cladding+.039&&Math.abs(dx*(z1-z0)-dz*(x1-x0))<=.016*L&&Math.hypot(h,Math.max(0,-a-t,b-e.length-t))<reach)return
    solid.push([a,b])
  }
  // Axis-aligned runs share the parallelism test. Keep the exact test in
  // project for the borderline cases and for every slanted partition.
  const across=Math.abs(dz)<.028001,along=Math.abs(dx)<.028001
  for(let i=0;i<walls.length&&(across||along);i+=4){
    const x0=walls[i]/100,z0=walls[i+1]/100,x1=walls[i+2]/100,z1=walls[i+3]/100
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0
    if(w>d){
      if(across)project(x0,z,x1,z,d,Math.abs(w))
    }else if(along)project(x,z0,x,z1,w,Math.abs(d))
  }
  for(let i=0;i<slants.length;i+=5)
    project(slants[i]/100,slants[i+1]/100,slants[i+2]/100,slants[i+3]/100,slants[i+4]/100)
  return solid
}
