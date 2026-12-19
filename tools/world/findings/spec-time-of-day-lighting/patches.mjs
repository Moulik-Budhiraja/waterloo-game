// Pass the two original Commons JPEGs in reference order, then a measure.mjs output folder.
import {loadImage,createCanvas} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
const [june,november,dir]=process.argv.slice(2)
for(const [file,w,h,boxes] of [
 [june,6000,3376,[[2480,3168,352,128]]],
 [november,3039,2014,[[1272,1094,101,41],[1799,1049,122,41]]],
 [dir+'/7-close.png',960,540,[[330,382,40,18],[660,391,40,18]]],
 [dir+'/8-close.png',960,540,[[585,410,35,9],[575,369,35,12]]]
]){
 const im=await loadImage(file)
 assert.deepEqual([im.width,im.height],[w,h])
 const g=createCanvas(w,h).getContext('2d')
 g.drawImage(im,0,0)
 for(const box of boxes){
  const pixels=g.getImageData(...box).data
  const rgb=[0,1,2].map(k=>pixels.filter((_,i)=>i%4===k).reduce((a,b)=>a+b,0)/(pixels.length/4))
  console.log(box, rgb.map(v=>v.toFixed(2)), 'R/B', (rgb[0]/rgb[2]).toFixed(4))
 }
}
