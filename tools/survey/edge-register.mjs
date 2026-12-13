// Fit a scaled plan to outside edges of a point cloud. Each support line
// supplies normal distance only. Short bins keep the weight of a section
// independent of how often a scan strip passed over it.
import {quantile} from './cloud.mjs'

const product=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
function solve(rows){
  const m=Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=>
    rows.reduce((s,{a,b,w})=>s+w*a[i]*(j===4?b:a[j]),0)))
  for(let c=0;c<4;c++){
    let k=c
    for(let i=c+1;i<4;i++)if(Math.abs(m[i][c])>Math.abs(m[k][c]))k=i
    ;[m[c],m[k]]=[m[k],m[c]]
    if(Math.abs(m[c][c])<1e-8)throw Error('Insufficient independent plan edges')
    for(let j=4;j>=c;j--)m[c][j]/=m[c][c]
    for(let i=0;i<4;i++)if(i!==c)for(let j=4;j>=c;j--)m[i][j]-=m[i][c]*m[c][j]
  }
  return m.map(v=>v[4])
}

export function fitLines(lines,start){
  let coeff=start
  for(let n=0;n<13;n++){
    const spread=Math.max(.083,.84*.651**n)
    const data=lines.map(({a,b})=>({a,b,w:1/(1+((product(a,coeff)-b)/spread)**2)}))
    coeff=solve(data)
  }
  return coeff
}

export function register(cloud,edges,guess){
  const {origin,yaw,scale,anchor}=guess
  let fit=[...origin,Math.cos(yaw)*scale,Math.sin(yaw)*scale]
  const project=([x,z])=>{
    const u=x-anchor[0],v=z-anchor[1]
    return [fit[0]+fit[2]*u+fit[3]*v,fit[1]+fit[2]*v-fit[3]*u]
  }
  function measure(fit,edge){
    const [a,b,side,min,max,trim=0]=edge
    const [x,z]=project(a),[u,v]=project(b)
    const L=Math.hypot(u-x,v-z),angle=Math.atan2(z-v,u-x)
    const n=Math.max(1,Math.round(L/2.8)),bins=Array.from({length:n},()=>[])
    // side=+1 points to the right in plan coordinates.
    const nx=side*Math.sin(angle),nz=side*Math.cos(angle)
    cloud.strip((x+u)/2,(z+v)/2,L-.46,3.8,angle,(i,j,y,c)=>{
      if(y<min||y>max||c===7)return
      bins[Math.floor((i/L+.5)*n)].push(j*side)
    })
    const result=[]
    for(let i=0;i<n;i++){
      const heights=bins[i]
      if(heights.length<10)continue
      const h=quantile(heights,.998)+trim
      if(Math.abs(h)>1.56)continue
      const t=(i+.5)/n
      const du=a[0]-anchor[0]+(b[0]-a[0])*t,dv=a[1]-anchor[1]+(b[1]-a[1])*t
      result.push({a:[nx,nz,nx*du+nz*dv,nx*dv-nz*du],b:nx*x+nz*z+h})
    }
    return result
  }
  for(let i=0;i<4;i++)fit=fitLines(edges.filter(e=>!e.hold).flatMap(e=>measure(fit,e)),fit)
  const residuals=edges.map(e=>measure(fit,e).map(r=>product(r.a,fit)-r.b))
  return {origin:fit.slice(0,2),yaw:Math.atan2(fit[3],fit[2]),scale:Math.hypot(fit[2],fit[3]),residuals,project}
}
