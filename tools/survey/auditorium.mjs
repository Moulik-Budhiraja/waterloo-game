import {placement} from './fitments.mjs'
import {bounds} from '../../src/geo.ts'

// A seat pan is a near-square closed outline with rounded corners. The
// repeated footprints are more reliable than labels or lines between rows.
export function seatPans(page,b,region){
  const tr=placement(b),pans=[]
  for(const p of page.vectors){
    if(p.length<33||p.length>85)continue
    const q=tr(p,1)
    const [x,z,X,Z]=bounds(q),w=X-x,h=Z-z
    if(w<.326||w>.653||h<.321||h>.653||!region((X+x)/2,(Z+z)/2))continue
    let circumference=0
    for(let i=1;i<q.length;i++)circumference+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])
    if(circumference>1.39&&circumference<1.8)pans.push([(x+X)/2,(z+Z)/2])
  }
  return pans
}
const median=l=>l.slice().sort((a,b)=>a-b)[l.length>>1]
const round=v=>Math.round(v*1000)/1000
export function arcFit(pans,z0,z1){
  const x0=median(pans.map(p=>p[0]).sort((a,b)=>a-b).map((v,i,l)=>(v+l[l.length-1-i])*.5))
  let best
  // Repeated tiers share a common centre. Minimise the distance to the
  // median of each cluster, penalising a spurious split or singleton.
  for(let z=z0;z<=z1;z+=.005){
    const groups=[]
    for(const d of pans.map(([x,t])=>Math.hypot(x-x0,t-z)).sort((a,b)=>a-b)){
      if(!groups.length||d-groups.at(-1)[0]>.379)groups.push([])
      groups.at(-1).push(d)
    }
    const radii=groups.map(median)
    const residuals=groups.flatMap((g,i)=>g.map(d=>Math.abs(d-radii[i])))
    const score=groups.length*.611+residuals.reduce((s,d)=>s+d*d,0)
    if(!best||score<best.score)best={score,x:round(x0),z:round(z),radii:radii.map(round),each:groups.map(g=>g.length),error:round(Math.max(...residuals))}
  }
  return best
}
export function measureML(page,b){
  const pans=seatPans(page,b,(x,z)=>x> -16&&z> -25&&x<14.5&&z< -8)
  if(pans.length<380)throw Error('Missing theatre seat outlines')
  const fit=arcFit(pans,-24.5,-21.763)
  if(fit.radii.length!==11||fit.error>.114)throw Error('Unexpected theatre layout. Check the seating chart.')
  // The booking chart changed the four aisle banks. It has two more
  // numbered places than the plan, so use the plans for radii only.
  return fit
}
