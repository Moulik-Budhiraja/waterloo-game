// Export the decoded clean layers to glTF colour, tangent normal and ORM PNGs.
import {createCanvas} from '@napi-rs/canvas'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {catalogue} from '../../../src/things/material-library/catalog.ts'
import {decode} from '../../../src/things/material-library/codec.ts'
const out=process.argv[2]
mkdirSync(out,{recursive:true})
const [a,b]=['base','detail'].map(name=>{
 const file=readFileSync('public/assets/things/material-library/'+name+'.ktx2.bin')
 return decode(file.subarray(Number(file.readBigUInt64LE(80))),512)
})
const canvas=createCanvas(512,512),ctx=canvas.getContext('2d')
for(const {layer,family,scale} of catalogue)for(const channel of ['base','normal','orm']){
 const image=ctx.createImageData(512,512)
 for(let i=0;i<image.data.length;i+=4){
  const k=i+layer*512**2*4,x=(b[k]/127.5-1)*scale,y=(b[k+1]/127.5-1)*scale
  image.data.set(channel==='base'?[a[k],a[k+1],a[k+2],255]:channel==='orm'?[255,b[k+2],b[k+3],255]:
   [127.5*(1+x),127.5*(1+y),127.5*(1+Math.sqrt(1-x*x-y*y)),255],i)
 }
 ctx.putImageData(image,0,0)
 writeFileSync(out+'/'+family+'-'+channel+'.png',canvas.toBuffer('image/png'))
}
