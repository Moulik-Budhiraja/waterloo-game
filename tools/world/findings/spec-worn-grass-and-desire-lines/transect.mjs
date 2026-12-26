// Pass the original 800 by 800 JPEG linked in the spec. No network access.
import {loadImage,createCanvas} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import proj4 from 'proj4'

const photo=await loadImage(process.argv[2])
assert.equal(photo.width,800)
assert.equal(photo.height,800)
const image=createCanvas(800,800).getContext('2d')
image.drawImage(photo,0,0)
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const row of [350,370,390,410]){
 const brown=x=>{
  const rgba=image.getImageData(x-2,row-2,5,5).data
  const median=k=>rgba.filter((_,i)=>i%4===k).sort()[12]
  return median(0)-median(1)>=8
 }
 assert(brown(410))
 let a=410,b=410
 while(a>=345&&brown(a-5))a-=5
 while(b<=475&&brown(b+5))b+=5
 const [lon,lat]=utm.inverse([536994+(a+b)/40,4812989-row/20])
 console.log({row,a,b,width:(b-a+5)/20,x:(lon+80.542)*80920,z:(43.47-lat)*111110})
}

if(process.argv[3]){
 const triangle=await loadImage(process.argv[3])
 assert.equal(triangle.width,600)
 assert.equal(triangle.height,600)
 image.drawImage(triangle,0,0)
 for(const x of [220,260,300]){
  const rows=[]
  for(let y=300;y<=344;y++){
   const red=image.getImageData(x-2,y,5,1).data.filter((_,i)=>i%4===0).sort()[2]
   if(red>=160)rows.push(y)
  }
  assert.equal(rows.at(-1)-rows[0]+1,rows.length)
  console.log(x,rows[0],rows.at(-1),rows.length/15)
 }
}
