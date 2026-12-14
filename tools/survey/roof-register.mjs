// Match rectangles with a different elevation from the surrounding slab.
// Sections across the middle of each edge avoid corner returns. Sampling
// the two sides together removes the bias from sparse ground tracks.
import {quantile as Q} from './cloud.mjs'
import {local} from '../../src/geo.ts'

const round=x=>+x.toFixed(5)
const midpoint=(a,b)=>(a+b)/2
export function roofPoints(cloud,origin,yaw,width,depth){
  const train=[],held=[]
  cloud.strip(...origin,width,depth,yaw,(x,z,y,type,i,k,strip)=>{
    if(type!==6)return
    const [u,v]=local(...origin,yaw,x,z)
    const id=((Math.imul(Math.round(u*100),50743)^Math.imul(Math.round(v*100),95917)^strip)>>>0)%4
    ;(id===3?held:train).push([x,z,y])
  })
  return {train,held}
}
export function edges(data,[u,v,w,d,lo,hi],pad=2,angle=0){
  const points=[]
  for(const [x,z,y] of data){
    if(y<lo||y>hi)continue
    const [a,b]=local(0,0,-angle,x-u,z-v)
    if(Math.abs(a)<w*.5+pad&&Math.abs(b)<d*.5+pad)points.push([a,b,y])
  }
  function side(axis,sign){
    const count=10,size=(axis?w:d)*.762,values=[]
    for(let i=0;i<count;i++){
      const cross=size*((i+.5)/count-.5)
      const band=points.filter(p=>Math.abs(p[1-axis]-cross)<size/(2*count)&&Math.sign(p[axis])===sign)
      if(band.length<4)continue
      const edge=sign*Q(band.map(p=>sign*p[axis]),.999)
      if(Math.abs(edge-(axis?d:w)*sign*.5)<pad)values.push(edge)
    }
    const median=Q(values)
    const mad=Q(values.map(p=>Math.abs(p-median)))
    const ok=values.filter(p=>Math.abs(p-median)<Math.max(.133,mad*3.32))
    if(ok.length<4)throw Error('Insufficient edge support '+[u,v,axis,sign,ok.length])
    return Q(ok)
  }
  const x0=side(0,-1),x1=side(0,1),z0=side(1,-1),z1=side(1,1)
  const [x,z]=local(u,v,angle,midpoint(x0,x1),midpoint(z0,z1))
  return [x,z,x1-x0,z1-z0,Q(points.map(p=>p[2]))].map(round)
}
// Least-squares similarity. A common scale preserves tower spacing,
// corridor widths, chair pitch and wall thickness across all floors.
export function register(marks){
  if(marks.length<2)throw Error('Need separated roof controls')
  const [x,z,u,v]=[0,1,2,3].map(i=>marks.reduce((s,p)=>s+p[i],0)/marks.length)
  let A=0,B=0,C=0
  for(const [a,b,c,d] of marks){
    A+=(a-x)*(c-u)+(b-z)*(d-v)
    B+=(b-z)*(c-u)-(a-x)*(d-v)
    C+=(a-x)**2+(b-z)**2
  }
  if(C<1e-6)throw Error('Coincident roof controls')
  A/=C;B/=C
  const origin=[u-A*x-B*z,v-A*z+B*x]
  const points=marks.map(([a,b,c,d])=>Math.hypot(origin[0]+A*a+B*b-c,origin[1]+A*b-B*a-d))
  return {origin:origin.map(round),yaw:round(Math.atan2(B,A)),scale:round(Math.hypot(A,B)),
    rms:round(Math.sqrt(points.reduce((t,q)=>t+q*q,0)/points.length)),errors:points.map(round)}
}
