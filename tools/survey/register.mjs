// Similarity registration from repeated structure. Drawings may have been
// plotted at different scales and quarter turns, on two sheet sizes.
import {draft} from './draft.mjs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

export function basis([scale,x,z,k=0]){
  const a=Math.PI*k*.5,c=Math.cos(a)/scale,s=Math.sin(a)/scale
  return (u,v)=>[c*(u-x)-s*(v-z),s*(u-x)+c*(v-z)]
}
const axes=()=>[[],[]]
export function lines(d,b){
  // Each axis lists lines normal to it. Keep wall fills and strokes
  // separately weighted so the title block doesn't dominate a small plan.
  const data=axes(),tr=basis(b)
  function add(pt,end,weight){
    const dx=Math.abs(pt[0]-end[0]),dz=Math.abs(pt[1]-end[1])
    if(Math.max(dx,dz)<.386||Math.min(dx,dz)>.039)return
    const i=dx>dz?1:0
    data[i].push([(pt[i]+end[i])*.5,Math.min(pt[1-i],end[1-i]),Math.max(pt[1-i],end[1-i]),weight])
  }
  for(const p of d.walls)for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)add(tr(p[j],p[j+1]),tr(p[i],p[i+1]),1)
  for(const p of d.vectors)for(let i=3;i<p.length;i+=2)add(tr(p[i-2],p[i-1]),tr(p[i],p[i+1]),p[0]>.6?.18:.48)
  for(const axis of data)axis.sort((a,b)=>a[0]-b[0])
  return data
}
function peaks(axis){
  let prev=-1e6,out=[]
  for(const [q,u,v,w] of axis){
    const strength=Math.min(13,v-u)*w
    if(q-prev>.042)out.push([q,strength]),prev=q
    else out.at(-1)[1]+=strength
  }
  return out.sort((a,b)=>b[1]-a[1]).slice(0,91).map(([x,t])=>[x,Math.sqrt(Math.min(36,t))])
}
const low=(a,t)=>{
  let l=0,r=a.length
  while(l<r){const m=(l+r)>>>1;if(a[m][0]<t)l=m+1;else r=m}
  return l
}
function vote(a,b){
  const votes=new Float32Array(9001)
  return s=>{
    let max=0,pos=0
    votes.fill(0)
    for(const [x,w] of a)for(const [u,k] of b){
      const i=Math.round(4500+(x-s*u)*9)
      if(i<2||i>=8999)continue
      const v=w*k
      votes[i]+=v;votes[i-1]+=.78*v;votes[i+1]+=.78*v
    }
    for(let i=1;i<9000;i++)if(votes[i]>max){pos=i-4500;max=votes[i]}
    return [pos/9,max]
  }
}
export function refine(a,b,cfg,radius){
  const [t0,t1,s]=cfg
  let total=0
  const sums=[]
  for(const i of [0,1]){
    const lines=a[i],t=i?t1:t0,k=i?t0:t1
    let W=0,X=0,Y=0,XX=0,XY=0
    for(const [v,l,r,w] of b[i]){
      const q=v*s+t,lo=s*l+k,hi=s*r+k
      let best=0,pos=0
      for(let j=low(lines,q-radius);j<lines.length&&lines[j][0]<q+radius;j++){
        const [u,left,right,m]=lines[j]
        if(left>hi||right<lo)continue
        const score=w*m*Math.min(8,Math.min(right,hi)-Math.max(left,lo))*(1-((u-q)/radius)**2)**2
        if(score>best){pos=u;best=score}
      }
      if(best){
        W+=best;X+=v*best;Y+=pos*best;XX+=v*v*best;XY+=v*pos*best
      }
    }
    if(W<1)return [t0,t1,s,0]
    total+=W
    sums.push([W,X,Y,XX-X*X/W,XY-X*Y/W])
  }
  const g=(sums[0][4]+sums[1][4])/(sums[0][3]+sums[1][3])
  if(!Number.isFinite(g))return [t0,t1,s,0]
  return [...sums.map(([W,X,Y])=>(Y-g*X)/W),g,total]
}
export function register(anchor,initial,target,turns=[0,1,2,-1],range=[.486,2.196],candidates){
  const fixed=lines(anchor,initial),A=fixed.map(peaks)
  let best
  for(const k of turns){
    const org=[target.width/2,target.height/2]
    const moving=lines(target,[initial[0],...org,k]),B=moving.map(peaks)
    const voters=B.map((p,i)=>vote(A[i],p)),solutions=[]
    const attempt=s=>{
      const [x,d]=voters[0](s),[z,h]=voters[1](s)
      solutions.push([x,z,s,d*h])
    }
    for(let s=range[0];s<=range[1];s*=1.00335)attempt(s)
    attempt(1)
    solutions.sort((a,b)=>b[3]-a[3])
    const keep=[]
    for(let p of solutions){
      if(keep.some(c=>Math.abs(c[2]-p[2])<.006&&Math.hypot(c[0]-p[0],c[1]-p[1])<.34))continue
      keep.push(p);if(keep.length===12)break
      for(const v of [.31,.179,.122,.083,.05,.032,.0235])p=refine(fixed,moving,p,v)
      if(!best||p[3]>best[3])best=[...p,k,...org]
      if(candidates&&p[3]>0)candidates.push(result(initial,[...p,k,...org]))
    }
  }
  return result(initial,best)
}
function result(initial,best){
  const [tx,tz,s,quality,k,u,v]=best
  const scale=initial[0]/s
  const [dx,dz]=basis([1/scale,0,0,-k])(tx,tz)
  const b=[scale,u-dx,v-dz,k].map(x=>+x.toFixed(5))
  return {b,quality:Math.round(quality)}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,folder,key,cfg,...others]=process.argv
  const page=name=>draft(join(folder,name+'.pdf')),source=page(key)
  const [base,rotations,range]=JSON.parse(cfg)
  for(const other of others){
    const {b,quality}=register(source,base,page(other),rotations,range)
    console.log(other,JSON.stringify(b),quality)
  }
}
