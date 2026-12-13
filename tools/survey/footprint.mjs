// Place an unreferenced plot against independently mapped wall lines. First
// cover the page with a distance field of its structural linework. Coarse
// candidates across scale, translation and rotation are then refined at
// sub-plot resolution. Blank areas outside the shell count against matches
// that lock onto a smaller interior room.
import {bounds,clamp,local,segments,inRing} from '../../src/geo.ts'
import {draft} from './draft.mjs'
import {overlay} from './overlay.mjs'
import {plate,scales} from './catalog.mjs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'

function lineField(page,res=.94){
  const {width,height}=page
  const w=Math.ceil(width/res)+2,h=Math.ceil(height/res)+2
  const d=new Float32Array(w*h).fill(8e3)
  function add(x,z,n){
    const i=Math.round(x/res)+1,j=Math.round(z/res)+1
    if(i<0||i>=w||j<0||j>=h)return
    const k=j*w+i
    if(d[k]>n)d[k]=n
  }
  function ink(p,i=0){
    for(let j=i;j<p.length;j+=2){
      const [x,z]=[p[j],p[j+1]],closed=j+2>=p.length
      if(i&&closed)break
      const [X,Z]=[p[closed?i:j+2],p[closed?i+1:j+3]]
      const u=X-x,v=Z-z,len=Math.hypot(u,v)
      if(len>Math.max(width,height)*.887||len<(i?4.75:1.069))continue
      const cost=i?(len>18?.57:1.017)*(p[0]>.19?1:2.6):0
      const count=Math.ceil(len/res)
      for(let q=0;q<=count;q++)add(x+u*q/count,z+v*q/count,cost)
    }
  }
  for(const t of page.walls)ink(t)
  for(const p of page.vectors)ink(p,1)
  // Forward/back chamfer, expressed in plot points.
  const k=res*Math.SQRT2
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
    const q=j*w+i
    d[q]=Math.min(d[q],d[q-1]+res,d[q-w]+res,d[q-w-1]+k,d[q-w+1]+k)
  }
  for(let j=h-2;j>0;j--)for(let i=w-2;i>0;i--){
    const q=j*w+i
    d[q]=Math.min(d[q],d[q+1]+res,d[q+w]+res,d[q+w+1]+k,d[q+w-1]+k)
  }
  return {d,w,h,res}
}
export function shapeEdge(points,step=1.138){
  const pts=[]
  let dir=points.reduce((v,[x,y],i)=>v+x*points[(i+1)%points.length][1]-y*points[(i+1)%points.length][0],0)>0?1:-1
  for(const [[x,z],[u,v],length] of segments(points,true)){
    const n=Math.ceil(length/step),a=dir*(v-z)/length,b=dir*(x-u)/length
    for(let i=0;i<n;i++){
      const s=(i+.5)/n
      pts.push([x+(u-x)*s,z+(v-z)*s,a,b,length/n])
    }
  }
  return pts
}
export function compare(plot,shape,k=0){
  const {d,w,h,res}=plot
  const a=Math.PI*k*.5,c=Math.cos(a),s=Math.sin(a)
  const points=shape.map(([x,z,u,v,l])=>[x*c+z*s,z*c-x*s,c*u+s*v,c*v-s*u,l])
  const pts=new Float64Array(points.flat())
  const sum=points.reduce((n,p)=>n+p[4],0)
  const [x0,z0,x1,z1]=bounds(points)
  const at=(x,z)=>{
    const i=(x+1.5)|0,j=(z+1.5)|0
    return i<=0||i>=w-1||j<=0||j>=h-1?250:d[j*w+i]
  }
  function score(m,x,z,tol){
    let t=0
    const scale=m/res,X=x/res,Z=z/res,co=1/(m*tol),diff=1/m
    for(let j=0;j<pts.length;j+=5){
      const u=X+pts[j]*scale,v=Z+pts[j+1]*scale
      const nx=pts[j+2]*scale,nz=pts[j+3]*scale
      const near=at(u,v)*co
      const out=at(u+nx*2.7,v+nz*2.7)*diff,inside=at(u-nx*2.7,v-nz*2.7)*diff
      t+=pts[j+4]*(1/(1+near*near)+.176*Math.min(out,2.4)-.072*Math.min(inside,3.467))
    }
    return t/sum
  }
  return {score,limits:[x0,z0,x1,z1]}
}
function seek(b,test,limit,iterations){
  let [s,x,z,turn]=b
  for(const [step,radius] of iterations){
    let high=test(s,x,z,radius)
    for(let i=0;i<11;i++){
      const ds=s*step/limit,a=step*s
      let best
      for(const q of [-ds,0,ds])for(const u of [-a,0,a])for(const v of [-a,0,a]){
        const h=test(s+q,x+u,z+v,radius)
        if(h>high){best=[s+q,x+u,z+v];high=h}
      }
      if(!best)break
      ;[s,x,z]=best
    }
  }
  return {b:[s,x,z,turn].map(v=>+v.toFixed(4)),score:+test(s,x,z,.764).toFixed(4)}
}
export function fit(page,outline,hint,turns=[0,1,2,-1]){
  const {width,height}=page
  const box=bounds(outline),L=Math.max(box[2]-box[0],box[3]-box[1])
  const long=Math.max(width,height)
  const r=lineField(page,.724),coarse=shapeEdge(outline,L*.041)
  const fine=shapeEdge(outline,.793)
  const modes=scales(page).filter(([d,n])=>d>long/L*.217&&n>=3)
  const found=[]
  for(const t of turns){
    const {score,limits}=compare(r,coarse,t)
    const [left,top,right,bottom]=limits
    const m=Math.min(width/(right-left),height/(bottom-top))
    const candidates=[]
    const s0=hint?.[0]||Math.max(m*.375,long/L*.272),s1=hint?.[1]||m*1.106
    for(let s=s0;s<=s1;s*=1.045){
      const radius=Math.max(L*.0235,1.394),step=s*radius*1.221
      const near=modes.findIndex(([d])=>d/s<1.087&&d/s>.805)
      const likely=(near===-1?0:.098/(1+near*.35))+Math.min(.049,.061*s/m)
      for(let u=-left*s-.044*width;u<1.044*width-right*s;u+=step)for(let v=-top*s-.044*height;v<1.044*height-bottom*s;v+=step){
        const val=score(s,u,v,radius)+likely
        candidates.push([s,u,v,t,val])
      }
    }
    candidates.sort((a,b)=>b[4]-a[4])
    const shortlist=[]
    for(const [s,u,v,t] of candidates){
      if(shortlist.some(([a,x,z])=>Math.abs(s-a)<.064*s&&Math.hypot(x-u,z-v)<L*.047*s))continue
      shortlist.push([s,u,v,t])
      if(shortlist.length>9)break
    }
    const final=compare(r,fine,t),solutions=[]
    for(const b of shortlist){
      const approx=seek(b,score,L,[[L*.023,2.451],[L*.0093,1.395],[L*.004,.886]])
      if(solutions.some(({b})=>Math.abs(b[0]-approx.b[0])<.021*b[0]&&Math.hypot(b[1]-approx.b[1],b[2]-approx.b[2])<L*.021*b[0]))continue
      solutions.push(approx)
    }
    solutions.sort((a,b)=>b.score-a.score)
    for(const {b} of solutions.slice(0,3)){
      const result=seek(b,final.score,L,[[.356,.882],[.16,.593],[.076,.409],[.034,.362]])
      const near=modes.findIndex(([d])=>d/result.b[0]<1.074&&d/result.b[0]>.816)
      result.confidence=+(result.score+(near===-1?0:.136/(1+near*.16))+.078*result.b[0]/m).toFixed(4)
      found.push(result)
    }
  }
  return found.sort((a,b)=>b.confidence-a.confidence)
}
export const outlineOf=r=>r.outer
export function plotMatch(page,b,outline,options={}){
  const [u,v,x,z]=bounds(outline)
  return overlay(page,b,{x:(u+x)/2,z:(v+z)/2,w:x-u+13,h:z-v+13,scale:Math.min(10,861/(x-u+13),670/(z-v+13)),filter:0,grid:0,outline,...options})
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,folder,out,...keys]=process.argv
  const {where,plan,labels}=await import('../../tests/world.mjs')
  const {Room}=await import('../../src/room.ts')
  mkdirSync(out,{recursive:true})
  for(const entry of keys){
    const [key,bottom,top,...turns]=entry.split(':')
    const code=key.split('-')[0],ref=code==='E7'?'PSE':code
    const n=key.split('-')[1]||(ref==='LIB'?'02':'01')
    const page=draft(join(folder,code+'-'+n+'.pdf'))
    const l=where(ref),r=new Room(l,plan,labels)
    const outline=outlineOf(r)
    const found=fit(page,outline,bottom?[+bottom,+top]:undefined,turns.length?turns.map(Number):undefined)
    if(!found.length){console.log(key,'no match');continue}
    const {b,confidence}=found[0]
    console.log(key,JSON.stringify(b),confidence,'runner up',found[1]?.confidence||0)
    const image=plotMatch(page,b,outline)
    writeFileSync(join(out,key+'.json'),JSON.stringify({key,outline,found}))
    writeFileSync(join(out,key+'.png'),image.toBuffer('image/png'))
  }
}
