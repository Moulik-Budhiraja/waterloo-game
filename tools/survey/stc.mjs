import {placement} from './fitments.mjs'
import {local} from '../../src/geo.ts'
import inventory from './inventory.json' with {type:'json'}

// Each fixed chair is drawn as two close parallel strokes across the
// back and shorter arms. Several arms are broken by plot order. Match
// an arm at either end and keep the outermost of the two back strokes.
export function stcSeats(page,b,n){
  const project=placement(b),backs=[],ends=[],items=[]
  for(const v of page.vectors){
    if(Math.abs(v[0]-.54)>.01)continue
    const p=project(v,1)
    for(let j=1;j<p.length;j++){
      const [x,z]=p[j-1],[u,t]=p[j],d=Math.hypot(u-x,t-z)
      if(d>.205&&d<.249)ends.push([x,z,u,t,(u-x)/d,(t-z)/d])
      if(d>.425&&d<.49)backs.push([x,z,u,t,(u-x)/d,(t-z)/d])
    }
    // The polygon in the back row of 0060 is a single loose chair.
    if(n===-1&&p.length===12&&Math.hypot(p[0][0]+151.9,p[0][1]-126.8)<.22){
      const x=p.map(q=>q[0]),z=p.map(q=>q[1])
      items.push([Math.max(...x),(Math.min(...z)+Math.max(...z))*.5,-1,0])
    }
  }
  for(const [x,z,u,v,c,s] of backs){
    let sum=0
    const near=(a,b)=>Math.min(Math.hypot(x-a,z-b),Math.hypot(u-a,v-b))<.033
    for(const [a,b,h,k,C,S] of ends){
      if(Math.abs(C*c+S*s)>.09||!near(a,b)&&!near(h,k))continue
      sum+=(a+h-x-u)*s-(b+k-z-v)*c
    }
    if(Math.abs(sum)<.127)continue
    const sign=Math.sign(sum),X=(x+u)/2,Z=(z+v)/2,dx=s*sign,dz=-c*sign
    if(Math.abs(dz)>.995)continue
    const other=items.findIndex(([a,b])=>Math.hypot(a-X,b-Z)<.067)
    if(other>=0){
      const [a,b]=items[other]
      if((a-X)*dx+(b-Z)*dz<0)continue
      items.splice(other,1)
    }
    items.push([X,Z,dx,dz])
  }
  const byHall={}
  for(const [x,z,c,s] of items){
    const [u]=local(0,0,.593412,x,z)
    const id=n!==-1?'1012':x> -167?z>137?'0050':'0060':u< -89?'0010':u< -73?'0020':'0040'
    const seat=[x,z,Math.atan2(c,s)].map(t=>Math.round(t*1000))
    if(n===1&&z>152&&x< -190)(byHall.inset??=[]).push(seat)
    else (byHall[id]??=[]).push(seat)
  }
  return byHall
}
export function compareDrawings(lower,upper){
  const offset=(points,k)=>points.reduce((a,b)=>a+b[k],0)/points.length
  const du=offset(upper,0)-offset(lower.inset,0),dv=offset(upper,1)-offset(lower.inset,1)
  function residuals(parts,x0=0,z0=0){
    const remaining=upper.slice()
    return parts.map(([x,z,a])=>{
      const dist=([u,v,b])=>Math.hypot(u-x-x0,v-z-z0,b-a)
      const best=remaining.reduce((best,q)=>!best||dist(q)<dist(best)?q:best,null)
      if(!best)return Infinity
      remaining.splice(remaining.indexOf(best),1)
      return dist(best)
    })
  }
  const worst=Math.max(...residuals(lower.inset,du,dv),...residuals(lower['1012']))
  if(upper.length!==lower.inset.length||worst>26||lower['1012'].length<150)throw Error('Disagreement between STC seat plans '+worst)
  return {count:upper.length,downstairs:lower['1012'].length,worst:Math.ceil(worst)}
}
export function seatAudit(data){
  const chairs=data['STC-2']?.[8]
  if(!chairs)return
  const stats=Object.entries({...data['STC--1'][8],...chairs}).map(([id,p])=>{
    const [capacity]=inventory.STC[id]
    if(Math.abs(p.length-capacity)>4)throw Error('STC '+id+' seating discrepancy '+p.length+' vs '+capacity)
    return id+' '+p.length+'/'+capacity
  })
  console.log('STC drawn / inventory',stats.join(', '))
}
