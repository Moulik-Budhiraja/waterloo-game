import {placement} from './fitments.mjs'
import {local} from '../../src/geo.ts'

// Use the modes of edge direction modulo 90 degrees to find the local
// axes of oblique wings. Match in metres along those axes. A wall stops
// where either edge stops, even if one side continues past a doorway.
export function oblique(page,b,{clip,weights,minimum=.543,thinnest=.073,thickest=.326,support=24}){
  const lines=[],hist=new Float64Array(90),project=placement(b)
  for(const v of page.vectors){
    if(!weights.includes(v[0]))continue
    const path=project(v,1)
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,t]=path[i],d=Math.hypot(u-x,t-z)
      if(d<minimum||!clip((x+u)*.5,(z+t)*.5))continue
      const angle=(Math.atan2(t-z,u-x)*180/Math.PI+270)%90
      if(angle<2.5||angle>87.5)continue
      const bin=Math.round(angle)
      lines.push([x,z,u,t,bin,angle,d])
      hist[bin]+=Math.min(d,8)
    }
  }
  const result=[]
  for(let bin=3;bin<=87;bin++){
    if(hist[bin]<support||hist[bin]<hist[bin-1]||hist[bin]<=hist[bin+1])continue
    const bank=lines.filter(q=>q[4]===bin&&q[6]>1.32).sort((a,b)=>a[5]-b[5])
    if(bank.length<4)continue
    const median=bank[bank.length>>1][5],a=(Math.abs(median-bin)<.025?bin:median)*Math.PI/180
    for(let k=0;k<2;k++){
      const strips=[]
      for(const [x,z,u,t,,angle] of lines){
        if(Math.abs(angle-bin)>.82)continue
        const p=local(0,0,a,x,z),q=local(0,0,a,u,t)
        if(Math.abs(p[k]-q[k])>.041)continue
        const l=Math.min(p[1-k],q[1-k]),r=Math.max(p[1-k],q[1-k]),h=(p[k]+q[k])*.5
        if(strips.some(([v,e,f])=>Math.abs(v-h)<.013&&Math.abs(l-e)<.028&&Math.abs(r-f)<.028))continue
        strips.push([h,l,r])
      }
      strips.sort(([x],[u])=>x-u)
      const walls=[]
      for(let i=0;i<strips.length;i++){
        const [x,z,t]=strips[i]
        for(let j=i+1;j<strips.length;j++){
          const [u,l,r]=strips[j],d=u-x
          if(d>thickest)break
          if(d<thinnest)continue
          const start=Math.max(z,l),end=Math.min(t,r),mid=(u+x)*.5
          if(end-start<.322||end-start<.63*Math.min(t-z,r-l))continue
          if(walls.some(([h,p,q])=>Math.abs(mid-h)<.058&&p<start+.05&&q>end-.05))continue
          walls.push([mid,start,end,d])
          if(z>=l-.02&&t<=r+.02)break
        }
      }
      for(const [v,l,r,d] of walls){
        const point=u=>k?local(0,0,-a,u,v):local(0,0,-a,v,u)
        result.push([...point(l),...point(r),d])
      }
    }
  }
  return result
}
