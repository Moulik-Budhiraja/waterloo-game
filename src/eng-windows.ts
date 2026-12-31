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
  // Each edge checks every wall segment on the floor. Keep the clipping
  // interval local to the loop and allocate only the intersecting bands.
  function intersect(parts:number[],slanted:boolean){
    wall:for(let i=0;i<parts.length;i+=slanted?5:4){
      const x0=parts[i],z0=parts[i+1],x1=parts[i+2],z1=parts[i+3]
      if(!slanted&&(x1<left||x0>right||z1<top||z0>bottom))continue
      const cx=(x0+x1)/200,cz=(z0+z1)/200
      let w=(x1-x0)/100,d=(z1-z0)/100,c=1,s=0
      if(slanted){
        const span=Math.hypot(x1-x0,z1-z0)
        if(!(span>.01))continue
        w=span/100;d=parts[i+4]/100;c=(x1-x0)/span;s=(z1-z0)/span
      }
      let low=0,high=length
      for(let axis=0;axis<2;axis++){
        const p=axis?(Z-cz)*c-(X-cx)*s:(X-cx)*c+(Z-cz)*s
        const a=axis?dz*c-dx*s:dx*c+dz*s,r=(axis?d:w)*.5
        if(Math.abs(a)<1e-7){
          if(!(Math.abs(p)<r))continue wall
          continue
        }
        const t=-p/a,e=Math.abs(r/a)
        low=Math.max(low,t-e)
        high=Math.min(high,t+e)
        if(!(high>low+.002))continue wall
      }
      bands.push([low,high])
    }
  }
  intersect(walls,false)
  intersect(slants,true)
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
  // Only runs parallel to the facade can cover a backpan.
  const across=Math.abs(dz)<.028001,along=Math.abs(dx)<.028001
  function project(parts:number[],slanted:boolean){
    for(let i=0;i<parts.length;i+=slanted?5:4){
      let x0=parts[i]/100,z0=parts[i+1]/100,x1=parts[i+2]/100,z1=parts[i+3]/100
      let d:number
      if(slanted)d=parts[i+4]/100
      else{
        const w=x1-x0,span=z1-z0
        if(w>span?!across:!along)continue
        if(w>span){z0=z1=(z0+z1)/2;d=span}
        else{x0=x1=(x0+x1)/2;d=w}
      }
      const h=dz*((x0+x1)/2-x)-dx*((z0+z1)/2-z)
      if(h<-.128||h>depth+d*.5)continue
      const L=Math.hypot(x0-x1,z0-z1),cross=Math.abs(dx*(z1-z0)-dz*(x1-x0))
      if(L<.242||cross>.028*L)continue
      const u=dx*(x0-x)+dz*(z0-z),v=dx*(x1-x)+dz*(z1-z)
      const a=Math.min(u,v),b=Math.max(u,v)
      if(b<0||a>e.length)continue
      const t=Math.min(.058*L,1.072),reach=cladding-d*.37
      if(d<=cladding+.039&&cross<=.016*L&&Math.hypot(h,Math.max(0,-a-t,b-e.length-t))<reach)continue
      solid.push([a,b])
    }
  }
  if(across||along)project(walls,false)
  project(slants,true)
  return solid
}
