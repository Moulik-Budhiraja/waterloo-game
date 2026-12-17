// Put the bicycle cage record and its concrete spur into the built map without a
// full map build. Copies only the pixels and footstep cells that change, so other
// edits to the tile stay. A second run changes nothing. Run from source:
//   node tools/world/findings/sector--1_1-model/apply.mjs [--write]
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {surfaces} from '../../../surfaces.mjs'
import {bounds,COVER_HALF,COVER_SIDE} from '../../../../src/geo.ts'
import {surveyCage} from '../../../../src/bike-cage.ts'

const dir='public/assets/',key='-1_0',n=1540,west=-256
const text=readFileSync(dir+'campus.json','utf8'),before=JSON.parse(text),after=JSON.parse(text)
surveyCage(after.blocks,after.streets)
const inside=a=>{const [l,t,r,b]=bounds(a.p);return r>=west-18&&l<west+274&&b>=-18&&t<274}
function draw(map){
  const g=createCanvas(n,n).getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,n,n)
  g.setTransform(6,0,0,6,2-west*6,2)
  surfaces(g,map,inside)
  return g.getImageData(0,0,n,n).data
}
const old=draw(before),next=draw(after)
const tile=createCanvas(n,n).getContext('2d')
tile.drawImage(await loadImage(dir+'land/'+key+'.png'),0,0)
const img=tile.getImageData(0,0,n,n),stored=img.data.slice()
let moved=0,differ=0
const box=[Infinity,Infinity,-Infinity,-Infinity]
for(let k=0;k<old.length;k+=4){
  if([0,1,2].every(i=>old[k+i]===next[k+i]))continue
  moved++
  const x=(k/4%n-2)/6+west,z=(Math.floor(k/4/n)-2)/6
  box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],z);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],z)
  if([0,1,2].some(i=>Math.abs(old[k+i]-stored[k+i])>2))differ++
  for(let i=0;i<3;i++)img.data[k+i]=next[k+i]
}
tile.putImageData(img,0,0)
// The footstep grid, with the same classes as tools/cover.mjs.
const classes=data=>{
  const a=createCanvas(n,n),g=a.getContext('2d'),p=g.createImageData(n,n)
  p.data.set(data);g.putImageData(p,0,0)
  const b=createCanvas(512,512).getContext('2d')
  b.imageSmoothingEnabled=false
  b.drawImage(a,2,2,1536,1536,0,0,512,512)
  const q=b.getImageData(0,0,512,512).data
  return Uint8Array.from({length:512*512},(_,i)=>{
    const [r,v,c,s]=q.subarray(i*4,i*4+4)
    return s<185?8:v>202?c>180?r>188?7:6:r>197?7:4:r>208?c>124?2:5:c>204?3:r>49?2:1
  })
}
// Cells around the spur always follow the tile, so this also mends the footstep
// grid after a merge that kept only one side of it.
const cover=readFileSync(dir+'cover.bin'),is=classes(img.data)
let cells=0
for(let z=161;z<166.5;z+=.5)for(let x=-103;x<-98;x+=.5){
  const i=z*2*512+(x-west)*2,k=(z+COVER_HALF)*2*COVER_SIDE+(x+COVER_HALF)*2,s=(k&1)*4
  if((cover[k>>1]>>s&15)===is[i])continue
  cover[k>>1]=cover[k>>1]&~(15<<s)|is[i]<<s;cells++
}
console.log({moved,differ,cells,box,record:JSON.stringify(before)!==JSON.stringify(after)})
if(process.argv.includes('--write')){
  if(JSON.stringify(before)!==JSON.stringify(after))writeFileSync(dir+'campus.json',JSON.stringify(after)+(text.endsWith('\n')?'\n':''))
  if(moved)writeFileSync(dir+'land/'+key+'.png',tile.canvas.toBuffer('image/png'))
  if(cells)writeFileSync(dir+'cover.bin',cover)
}
