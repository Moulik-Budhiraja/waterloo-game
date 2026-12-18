// Optional evidence check. Pass a local folder with the three City exports.
// No external calls or files written. Each row represents a 0.1 m sample.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {busway} from '../../../../src/rail-line.ts'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]
for(const id of [8,43,44]){
  const image=await loadImage(readFileSync(join(process.argv[2],'ortho'+id+'.jpg')))
  if(image.width!==2800||image.height!==2800)throw Error('Expected 2800 square')
  const ctx=createCanvas(2800,2800).getContext('2d')
  ctx.drawImage(image,0,0)
  const {data}=ctx.getImageData(0,0,2800,2800)
  const grey=(u,v)=>{
    const [x,z]=busway.world(u,v)
    const [e,n]=utm.forward([-80.542+x/80920,43.47-z/111110])
    const i=4*(Math.floor((4813682-n)*10)*2800+Math.floor((e-537012)*10))
    return (data[i]+data[i+1]+data[i+2])/3
  }
  const row=(u,v)=>median(Array.from({length:30},(_,i)=>grey(u+i/10,v)))
  const seam=(u,v,sign)=>{
    const edges=Array.from({length:20},(_,i)=>{
      const t=v+i*.1
      return [t,sign*(row(u,t+.15)-row(u,t-.15))]
    })
    return +edges.sort((a,b)=>b[1]-a[1])[0][0].toFixed(1)
  }
  console.log(id,'platform 3 and 4 seams at u=13..16,35..38,46..49',
    ...[13,35,46].map(u=>[seam(u,7,-1),seam(u,14,1)]))
  console.log(id,'v, control, target, contrast')
  for(let i=43;i<=69;i++){
    const v=i/10,ref=row(13,v),band=row(35,v)
    console.log(v,Math.round(ref),Math.round(band),Math.round(ref-band))
  }
}
