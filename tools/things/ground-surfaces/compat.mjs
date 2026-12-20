// Offline migration output. A pixel centre uses the same point query as a
// foot. Two padding samples come from the neighbouring page, even at corners.
import {createCanvas} from '@napi-rs/canvas'
import {join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {deflateSync,inflateSync} from 'node:zlib'

const n=1536,size=n+4
const colours=['000000','000000','ff00ff','0000ff','00ff00','ff0000','00ffff','ffffff','000000']
 .map((hex,i)=>[...hex.match(/../g).map(t=>parseInt(t,16)),i===8?0:255])
export class Land {
 pages=new Map()
 record(key,faces){
  const [x,z]=key.split('_').map(k=>256*k),pixel=new Uint8Array(n*n)
  const xs=Array.from({length:n},(_,i)=>x+(i+.5)/6)
  for(let j=0;j<n;j++){
   const v=z+(j+.5)/6,row=256*Math.floor(v/2)
   for(let i=0;i<n;i++){
    const u=xs[i]
    pixel[j*n+i]=faces.locate(Math.floor(u/2)+row,u,v)?.part.code??8
   }
  }
  this.pages.set(key,deflateSync(pixel,{level:1}))
  return pixel
 }
 write(dir){
  const land=join(dir,'land')
  mkdirSync(land,{recursive:true})
  const canvas=createCanvas(size,size),ctx=canvas.getContext('2d')
  const image=ctx.createImageData(size,size)
  let gutters=0
  for(const [key,packed] of this.pages){
   const [x,z]=key.split('_').map(Number)
   const centre=inflateSync(packed)
   for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
    const neighbour=this.pages.get((x+dx)+'_'+(z+dz))
    const src=neighbour&&neighbour!==packed?inflateSync(neighbour):centre
    const offset=(d)=>d<0?0:d>0?n+2:2
    const left=offset(dx),top=offset(dz)
    const right=left+(dx?2:n),bottom=top+(dz?2:n)
    if(src!==centre)gutters+=(right-left)*(bottom-top)
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
     const u=neighbour?i-2-dx*n:Math.max(0,Math.min(n-1,i-2))
     const v=neighbour?j-2-dz*n:Math.max(0,Math.min(n-1,j-2))
     const c=colours[src[v*n+u]],k=4*(j*size+i)
     for(let p=0;p<4;p++)image.data[k+p]=c[p]
    }
   }
   ctx.putImageData(image,0,0)
   writeFileSync(join(land,key+'.png'),canvas.toBuffer('image/png'))
  }
  return gutters
 }
}
