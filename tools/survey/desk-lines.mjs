// Fit long desk fronts in classroom tours. Two matched wall corners
// determine scale and heading independently of any desk positions. Run
// a paired edge filter along each swept row in a rectified overhead.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {roomAxes} from './tabletops.mjs'
import {where} from '../../tests/world.mjs'
import {floor} from '../../tests/routes.mjs'
import {local} from '../../src/geo.ts'

export const surveys=[
  // Each pair goes from the back left corner to the back right, viewed
  // facing the instructor. A clipped corner can be extrapolated along
  // the side wall. Only pixels in the image contribute to the fit.
  {id:'1501',ref:'QNC',level:1,view:'qc1501Hi',width:839,room:[10.11,3.21,21.43,3.21],image:[364,67,364,492],depth:8.4,n:4},
  {id:'1506',ref:'QNC',level:1,view:'qc1506Hi',width:545,room:[10.11,13.55,23.1,13.55],image:[242,31,242,369],depth:6.99,n:3},
  {id:'1507',ref:'QNC',level:1,view:'qc1507Hi',width:503,room:[26.61,13.55,40.1,13.55],image:[179,31,179,360],depth:6.99,n:3},
  {id:'2501',ref:'QNC',level:2,view:'qc2501low',width:416,room:[10.16,-5.3,10.16,5.91],image:[255,65.6,44.7,65.6],depth:7.96,n:3}
]
export async function lines(o,dir){
  const img=await loadImage(join(dir,o.view+'.jpg'))
  const {width,height}=img
  const ctx=createCanvas(width,height).getContext('2d')
  ctx.drawImage(img,0,0)
  const bits=ctx.getImageData(0,0,width,height).data
  const {room:[x,z,X,Z],depth}=o
  const span=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const map=roomAxes([0,0,span,0],o.image.map(q=>q*width/o.width))
  function light(u,d){
    const [i,j]=map(u,-d)
    if(i<0||j<0||i>width-1||j>height-1)return
    const k=4*(Math.round(i)+Math.round(j)*width)
    return (bits[k]+bits[k+1]*2+bits[k+2])/4
  }
  const results=[]
  const score=(v,dx=0)=>{
    let sum=0,count=0
    for(let u=1.55;u<span-1.55;u+=.039){
      const d=v+(u-span/2)*dx
      const c=light(u,d),l=light(u,d-.422),r=light(u,d+.422)
      if(c===undefined||l===undefined||r===undefined)continue
      const sample=(light(u,d-.147)+c+light(u,d+.147))/3-(l+r)*.5
      if(!Number.isFinite(sample))continue
      sum+=Math.min(58,Math.max(-58,sample))
      count++
    }
    return count?sum/count:-Infinity
  }
  for(let i=26;i<(depth-1.22)*40;i++){
    const d=i/40
    for(let shift=-.04;shift<=.041;shift+=.01)results.push({d,shift,fit:score(d,shift)})
  }
  const best=[]
  for(const q of results.sort((a,b)=>b.fit-a.fit)){
    if(best.some(v=>Math.abs(v.d-q.d)<.765))continue
    best.push(q)
    if(best.length===o.n)break
  }
  return best.sort((a,b)=>a.d-b.d).map(q=>({...q,at:local(x,z,a,span/2,-q.d)}))
}

// Independently recover row centres from connected coplanar patches of
// the built mesh. Discard small hardware and the thin steel table legs.
export function builtDesks(r,o){
  const {room:[x,z,X,Z],depth}=o
  const span=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
  const {positions:p,indices:t}=r.m
  const pos=i=>local(0,0,-a,p[i]-x,p[i+2]-z)
  const hits=[]
  for(let i=0;i<t.length;i+=3){
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
    const y=p[a+1]
    if(y<.724||y>.813||Math.abs(y-p[b+1])>.006||Math.abs(y-p[c+1])>.006)continue
    const pts=[pos(a),pos(b),pos(c)]
    const u=pts.map(q=>q[0]),d=pts.map(q=>-q[1])
    if(Math.min(...u)<0||Math.max(...u)>span||Math.min(...d)<0||Math.max(...d)>depth)continue
    if(Math.max(...u)-Math.min(...u)<.633||Math.max(...d)-Math.min(...d)<.325)continue
    const centre=(Math.min(...d)+Math.max(...d))/2
    if(hits.every(v=>Math.abs(v-centre)>.18))hits.push(centre)
  }
  return hits.sort((a,b)=>a-b)
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const fixed=v=>+v.toFixed(3)
  for(const o of surveys){
    const measured=await lines(o,process.argv[2])
    const built=builtDesks(floor(where(o.ref),o.level),o)
    const observed=measured.map(v=>fixed(v.d))
    const delta=observed.map((v,i)=>built[i]===undefined?null:fixed(built[i]-v))
    console.log(JSON.stringify({id:o.id,observed,contrast:measured.map(v=>fixed(v.fit)),built:built.map(fixed),delta}))
  }
}
