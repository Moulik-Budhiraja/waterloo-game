// node tools/city-gallery-verify.mjs SOURCE IMAGERY campus.json
// Use the triangles seen by the player, including the barrel and roof
// pitches. The national surface model is a metre grid of first returns.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Atlas} from './streets-source.mjs'
import {getElevations,offset} from './elevation.mjs'
import {renderedTop} from './city-geometry.mjs'
import {bounds,segments,distSq,inRing} from '../src/geo.ts'
import {Batch} from '../src/mesh.ts'
import {galleryPublic,galleryYaw,galleryWorld,galleryPosts} from '../src/city-gallery-plan.ts'
import {gallerySkin} from '../src/city-gallery-shell.ts'

let scan
export function galleryTop(b,x,z){
  if(!scan){
    const mesh=new Batch()
    gallerySkin(mesh,new Batch(),{b},{poster:{sign(){}}},true)
    scan=renderedTop(mesh)
  }
  return scan(x,z)
}
const summary=a=>{
  a=a.map(n=>Math.abs(n)).sort((a,b)=>a-b)
  const q=p=>+a[Math.floor((a.length-1)*p)].toFixed(3)
  return {count:a.length,median:q(.5),p90:q(.9),worst:q(1)}
}
// Match cap edges using contrast inside and outside the bright annulus.
// Each spring pass has a different sun angle. Search for the shared grid
// independently on each flight, without supplying a centre for each post.
export async function forecourt(images,flight){
  const frame=new Atlas(images,flight,3)
  const step=.05,cx=10.6,cz=6.2
  const {width,data}=await frame.crop(...galleryWorld(cx,cz),52,8,galleryYaw,1/step)
  const green=p=>data[4*p+1]
  const samples=[]
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18,x=Math.sin(a),z=Math.cos(a)
    samples.push([.588,.824,1.064].map(r=>Math.round(x*r/step)+Math.round(z*r/step)*width))
  }
  const rows=[]
  for(let y=35;y<=125;y++){
    const scores=new Float32Array(width)
    for(let x=59;x<width-58;x++){
      const pixel=x+y*width
      let s=0
      for(const [a,b,c] of samples)s+=green(pixel+b)-.5*green(pixel+a)-.5*green(pixel+c)
      scores[x]=s/36
    }
    rows.push(scores)
  }
  let max=-Infinity,best
  for(let j=0;j<rows.length;j++)for(let i=82;i<239;i++)for(let k=136;k<152;k+=.25){
    let score=0
    for(let n=0;n<6;n++)score+=rows[j][Math.round(i+k*n)]
    if(score>max){max=score;best={u:(i+.5)*step-26+cx,v:(j+35.5)*step-4+cz,pitch:k*step}}
  }
  const d=galleryPosts.map((x,i)=>Math.hypot(x-best.u-i*best.pitch,best.v-6.47))
  return {flight,start:+best.u.toFixed(3),setback:+best.v.toFixed(3),pitch:+best.pitch.toFixed(3),error:summary(d)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [src,images,data]=process.argv.slice(2)
  const b=JSON.parse(readFileSync(data)).blocks.find(galleryPublic)
  const dsm=await getElevations(src,'dsm')
  const [a,c,d,e]=bounds(b.p),edges=[...segments(b.p,true)]
  const errors=[],single=[]
  for(let x=Math.ceil(a);x<d;x++)for(let z=Math.ceil(c);z<e;z++){
    if(!inRing(x,z,b.p)||edges.some(([p,q])=>distSq(x,z,p,q)<1.4**2))continue
    const measured=dsm[offset(x,z)]-330
    const y=galleryTop(b,x,z)
    if(!Number.isFinite(y))throw Error('Uncovered roof at '+[x,z])
    errors.push(y-measured)
    single.push(b.base+b.h-measured)
  }
  const flights=[]
  for(const n of [42,44])flights.push(await forecourt(images,n))
  console.log(JSON.stringify({roof:summary(errors),singleHeight:summary(single),flights}))
}
