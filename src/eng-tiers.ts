import {clamp,lerp,type Pt,type Ring} from './geo.ts'
import type {Room} from './room.ts'
import {CARPET,LIGHT,STEEL} from './mesh.ts'

// A common centre for all banks, including the short pieces cut by aisles.
// Subtract each bank's mean squared distance to eliminate its own radius.
// The resulting two normal equations use every measured chair position.
export function fitTiers(rows:Ring[][]){
  let xx=0,xz=0,zz=0,xr=0,zr=0
  for(const [line] of rows){
    const mean=[0,0,0]
    for(const [x,z] of line){
      mean[0]+=x;mean[1]+=z;mean[2]+=x*x+z*z
    }
    for(const [x,z] of line){
      const u=x-mean[0]/line.length,v=z-mean[1]/line.length,r=(x*x+z*z-mean[2]/line.length)*.5
      xx+=u*u;xz+=u*v;zz+=v*v;xr+=u*r;zr+=v*r
    }
  }
  const det=xx*zz-xz*xz
  if(!(det>.002))throw Error('Insufficient chair curves to fit lecture tiers')
  const cx=(xr*zz-xz*zr)/det,cz=(xx*zr-xz*xr)/det
  const radius=(x:number,z:number)=>Math.hypot(x-cx,z-cz)
  const measured=rows.map(([line])=>line.map(([x,z])=>radius(x,z)))
  const means=measured.map(v=>v.reduce((s,t)=>s+t,0)/v.length)
  const sorted=means.slice().sort((a,b)=>a-b),levels:number[]=[]
  for(const r of sorted)if(!levels.length||r-levels.at(-1)!>.14)levels.push(r)
  const ranks=means.map(r=>levels.findIndex(t=>Math.abs(t-r)<.14))
  const radii=levels.map((_,i)=>{
    const ds=measured.filter((_,j)=>ranks[j]===i).flat()
    return ds.reduce((s,v)=>s+v,0)/ds.length
  })
  const low=radii[1],top=radii.at(-1)!,steps=radii.length-2
  const error=Math.max(...measured.map((ds,i)=>Math.max(...ds.map(v=>Math.abs(v-radii[ranks[i]])))))
  return {cx,cz,low,top,radii,steps,ranks,radius,error}
}

export type Tiers=ReturnType<typeof fitTiers>

// Use one continuous tread across each row. It supports the inside and
// outside aisles, the curved banks, and the open floor behind the chairs.
export function contours(r:Room,fit:Tiers,h:number,color:number,arc:(radius:number)=>Pt,back:Ring,lanes:number[]){
  const {cx,cz,radii,steps}=fit
  for(let i=1;i<=steps;i++){
    const radius=(radii[i]+radii[i+1])*.5
    const [a,b]=arc(radius),n=Math.ceil(Math.abs(b-a)*radius/.433)
    const points:Ring=[],y=.016+h*i/steps
    for(let j=0;j<=n;j++){
      const theta=lerp(a,b,j/n)
      const x=cx+Math.sin(theta)*radius,z=cz+Math.cos(theta)*radius
      points.push([x,z])
      if(!j)continue
      const [u,v]=points[j-1],w=Math.hypot(x-u,z-v)
      const X=(x+u)*.5,Z=(z+v)*.5,yaw=Math.atan2(v-z,x-u)
      r.m.box(X,y-h*.5/steps,Z,w+.006,h/steps,.029,color,CARPET,yaw)
      if(lanes.some(t=>Math.abs(t-(theta-(b-a)/n*.5))*radius<.583)){
        r.m.box(X,y-.018,Z,w+.009,.039,.042,0xaba59a,STEEL,yaw)
        if(j%2)r.m.box(X,y-.079,Z,.091,.027,.033,0xfdeacd,LIGHT,yaw)
      }
    }
    r.m.slab([...points,...back],y,color,CARPET)
  }
}

// The walking surface ramps between the real chair elevations. Movement
// stays smooth while the avatar's feet remain within half a riser.
export function tierY(fit:Tiers,h:number,x:number,z:number){
  return .016+h*clamp((fit.radius(x,z)-fit.low)/(fit.top-fit.low),0,1)
}
