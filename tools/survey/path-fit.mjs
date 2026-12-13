// Detect paired pavement edges in cross-sections of the path network.
// Centres are merely search seeds. Demand two independently visible edges
// and reject sections near junctions, below canopy, or on a parallel road.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {universityMap} from './walkways.mjs'
import {tiles,side,cells,scale,cacheFile} from './path-source.mjs'
import {brush} from './path-evidence.mjs'
import {segments,local,clamp,distSq} from '../../src/geo.ts'
import {quantile as q} from './cloud.mjs'

export const cm=n=>Math.round(n*100)/100
const d0=(x,z)=>Math.hypot(x+21.24,z-30.51)
import {idFor,walk} from '../walks.mjs'
export class PathAtlas {
  constructor(root){
    this.tiles=[]
    this.root=root
    const map=universityMap(root)
    for(const t of tiles()){
      const scores=readFileSync(cacheFile(join(root,'tiles'),'path',t.id))
      const laser=readFileSync(cacheFile(join(root,'tiles'),'laser',t.id))
      const wash=brush(t)
      wash.stroke(map.sidewalk,'#ff0000')
      const layer=wash.read()
      const a=new Uint8Array(cells)
      const cover=new Uint8Array(cells)
      for(let k=0;k<cells;k++){
        a[k]=layer[4*k]
        cover[k]=Math.max(laser[8*k+6],laser[8*k+7])
      }
      this.tiles[t.i+8*t.j]={scores,a,cover}
    }
  }
  at(x,z,p){
    const i=Math.floor((x+1040)*scale),j=Math.floor((z+992)*scale)
    const tile=this.tiles[(i>>10)+8*(j>>10)]
    if(!tile||i<0||j<0||i>=8192||j>=8192){
      p[0]=.5;p[1]=.5;p[2]=.5;p[3]=0
      return
    }
    const k=(i&1023)+(j&1023)*side
    p[0]=tile.scores[2*k]/255
    p[1]=tile.scores[2*k+1]/255
    p[2]=tile.a[k]/255
    p[3]=tile.cover[k]/255
  }
}

export function section(atlas,x,z,angle,w){
  const radius=Math.ceil(clamp(w*.5+3.4,4.675,8.5)*scale)
  const size=radius*2
  const early=new Float64Array(size+1),late=new Float64Array(size+1),cad=new Float64Array(size+1)
  const dark=new Float64Array(size+1)
  const p=[0,0,0,0],c=Math.cos(angle),s=Math.sin(angle)
  for(let i=0;i<size;i++){
    const u=x+(i-radius+.5)*s/scale,v=z+(i-radius+.5)*c/scale
    for(let j=-2;j<=2;j++){
      atlas.at(u+c*j/scale,v-s*j/scale,p)
      early[i+1]+=p[0]*.2
      late[i+1]+=p[1]*.2
      cad[i+1]+=p[2]*.2
      dark[i+1]+=p[3]*.2
    }
    for(const bins of [early,late,cad,dark])bins[i+1]+=bins[i]
  }
  const edges=[]
  for(let i=4;i<=size-4;i++){
    // Signed darkness jump over a metre on each side, along with
    // independent support from the University's geometric outlines.
    const a=(early[i+4]+early[i-4]-2*early[i])*.25
    const b=(late[i+4]+late[i-4]-2*late[i])*.25
    const m=(cad[i+3]+cad[i-3]-2*cad[i])/3
    if(a*b<=0||Math.abs(a)<.14||Math.abs(b)<.113)continue
    const support=Math.min(Math.abs(a),Math.abs(b))
    const e=(.52*a+.48*b)+.134*m
    if(Math.abs(e)<.279||Math.sign(e)!==Math.sign(a))continue
    const canopy=(dark[i+3]-dark[i-3])/6
    edges.push({i,s:Math.sign(e),v:Math.abs(e)+.24*support-.175*canopy,m:Math.sign(a)*m})
  }
  let best
  for(const a of edges)if(a.s>0)for(const b of edges)if(b.s<0){
    const n=b.i-a.i
    const width=n/scale,d=((b.i+a.i)/2-radius)/scale
    if(n<5||width<.49*w||width>Math.min(9,w*1.8+1.14)||Math.abs(d)>Math.min(1.94,.55+.42*w))continue
    const l=(early[b.i]-early[a.i])/n,r=(late[b.i]-late[a.i])/n
    if(l<.484||r<.478||l+r<1.1)continue
    const ratio=width/w
    const v=a.v+b.v+Math.min(a.v,b.v)*.65-.131*Math.abs(d)-.201*Math.abs(Math.log(ratio))
    if(v<1.026)continue
    if(!best||v>best.v)best={w:width,d,v,cad:a.m>.5&&b.m>.5}
  }
  return best
}

// Robust trend with a separate intercept for the two sides. With no
// reliable extent at the ends, keep parallel to the original direction.
function lineFit(samples,len){
  const m=q(samples.map(t=>t.d))
  let bias=m,slope=0
  for(let pass=0;pass<3;pass++){
    let xx=0,xy=0,x=0,y=0,n=0
    for(const t of samples){
      const dv=t.d-bias-slope*(t.x-len/2)
      const weight=t.v/(1+(dv/(pass===0?.67:.32))**2)
      const u=t.x-len/2
      xx+=weight*u*u;xy+=weight*u*t.d
      x+=weight*u;y+=weight*t.d;n+=weight
    }
    if(!n)return
    const variance=xx-x*x/n
    slope=clamp((xy-x*y/n)/(variance+n*1.97),-.098,.098)
    bias=clamp((y-x*slope)/n,-1.73,1.73)
  }
  const first=clamp(bias-len*slope*.5,-1.93,1.93),end=clamp(bias+len*slope*.5,-1.93,1.93)
  return {first,end,bias,slope}
}

export function fitWalk(atlas,r){
  if(!walk(r)||r.w>8||r.w<1.15||!r.p.some(([x,z])=>d0(x,z)<1020))return
  const seen=[],pieces=[]
  let goodLen=0,L=0
  for(const [a,b,len,angle] of segments(r.p)){
    const n=Math.max(1,Math.ceil(len/1.12))
    const samples=[]
    for(let i=0;i<n;i++){
      const x=len*(i+.5)/n
      const p=local(...a,angle,x,0)
      if(d0(...p)>1008)continue
      const f=section(atlas,...p,angle,r.w)
      if(f)samples.push({...f,x,p,len:len/n})
    }
    L+=len
    const picked={len,angle,a,b,n,samples}
    pieces.push(picked)
    for(const f of samples)seen.push(f)
  }
  if(seen.length<3)return
  let w=q(seen.map(t=>t.w))
  const tolerance=Math.max(.53,w*.217)
  const widths=seen.filter(t=>Math.abs(t.w-w)<=tolerance)
  if(widths.length<3)return
  w=cm(widths.reduce((sum,t)=>sum+t.w*t.len,0)/widths.reduce((n,t)=>n+t.len,0))
  const fits=[]
  for(const piece of pieces){
    const {len,angle,a,b,n,samples}=piece
    let good=samples.filter(t=>Math.abs(t.w-w)<=tolerance)
    if(!good.length)continue
    const f=lineFit(good,len)
    if(!f)continue
    const hit=good.filter(t=>Math.abs(t.d-f.bias-f.slope*(t.x-len*.5))<.413)
    if(hit.length/n<.255||hit.length<Math.min(n,2))continue
    const span=hit.at(-1).x-hit[0].x+len/n
    if(span<len*.44&&len>7)continue
    goodLen+=hit.length*len/n
    fits.push({...f,a,b,len,angle,hit:hit.length,n})
  }
  if(goodLen<2.75||goodLen/L<.24)return
  const before=seen.map(t=>Math.abs(t.d)+Math.abs(r.w-t.w)*.5)
  return {w,L,support:cm(goodLen/L),goodLen,coverage:cm(seen.filter(t=>t.cad).length/seen.length),before:q(before),fits}
}
if(import.meta.main){
  const [dir,path='public/assets/campus.json']=process.argv.slice(2)
  const {streets}=JSON.parse(readFileSync(path))
  const atlas=new PathAtlas(dir),found=[]
  let L=0
  for(const r of streets)if(walk(r)){
    for(const [a,,l] of segments(r.p))if(d0(...a)<1000)L+=l
    const f=fitWalk(atlas,r)
    if(f)found.push({key:idFor(r),name:r.name,p:r.p,beforeWidth:r.w,...f})
  }
  writeFileSync(join(dir,'walk-fits.json'),JSON.stringify(found))
  const all=found.reduce((a,b)=>a+b.L,0)
  console.log('metres',Math.round(L),'ways',found.length,'potential',Math.round(all),'verified',Math.round(found.reduce((a,b)=>a+b.goodLen,0)))
  console.log('median width delta',q(found.map(f=>Math.abs(f.w-f.beforeWidth))))
  for(const f of found.sort((a,b)=>b.before*b.goodLen-a.before*a.goodLen).slice(0,12)){
    console.log(f.key,Math.round(f.L),f.beforeWidth,f.w,cm(f.before),f.support,f.coverage,f.name||'')
  }
}
