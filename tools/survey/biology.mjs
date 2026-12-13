import {placement} from './fitments.mjs'

const round=d=>Math.round(d*1000)/1000
// Unlike the swivel chair symbols at EV3, the 271 sheet plots the
// continuous fronts of the seating tiers. The lower seven are polylines,
// the upper ones are pairs of cubic Beziers split near the centre.
export function biologyTiers(page,b){
  const project=placement(b),front=[],curves=[]
  for(const v of page.vectors){
    if(v[0]!==.36||v.length!==9)continue
    const q=project(v,1)
    if(q.some(([x,z])=>x< -151.08||x> -137.31||z<91.816||z>106.942))continue
    const [a,p,u,d]=q
    if(a[1]>104.99&&d[1]<93.77&&Math.abs(u[0]-p[0])<.02&&Math.abs(d[0]-a[0])<.041)front.push(q)
    if(a[0]< -141.49||d[0]< -141.49||a[1]-d[1]<2.171)continue
    const curve=Array.from({length:9},(_,i)=>{
      const t=i/8,h=1-t
      return [0,1].map(k=>a[k]*h**3+3*p[k]*h*h*t+3*u[k]*h*t*t+d[k]*t**3)
    })
    curves.push(curve)
  }
  front.sort((a,b)=>a[1][0]-b[1][0])
  for(const q of curves.filter(line=>line.at(-1)[1]>98.794&&line.at(-1)[1]<99.46).sort((a,b)=>a.at(-1)[0]-b.at(-1)[0])){
    const other=curves.find(line=>Math.hypot(line[0][0]-q.at(-1)[0],line[0][1]-q.at(-1)[1])<.029)
    if(other)front.push(q.concat(other.slice(1)))
  }
  if(front.length!==14)throw Error('Check the tier curves in B1 271: '+front.map(row=>row[0]))
  return front.map(row=>row.map(p=>p.map(round)))
}
