// Save a marked comparison using the original city grids. No image warping.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {aerial,physics,centres,pixels,controls} from './check.mjs'
const canvas=createCanvas(1616,1084), g=canvas.getContext('2d')
const ink='#102632',white='#f7fafb',gold='#ffcb50',blue='#65eeff',rose='#ff9db5'
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function label(s,x,y,size,c=white) {
  g.font='bold '+size+'px sans-serif'
  g.fillStyle=c;g.fillText(s,x,y)
}
function marker(x,y,r,s,color,dx=1) {
  for(const [width,stroke] of [[4,ink],[2,color]]) {
    g.beginPath();g.arc(x,y,r,0,2*Math.PI)
    g.lineWidth=width;g.strokeStyle=stroke;g.stroke()
  }
  const w=s.length*12+14, left=dx===1?x+r+4:x-r-4-w
  box(left,y-13,w,26,ink);label(s,left+6,y+6,16,color)
}
box(0,0,1616,1084,ink)
label('Science Quad    /    Bicycle parking',18,40,29)
label('S   South pin       N   North pin       65   Physics inventory point',720,38,21,blue)
for(const [i,id] of [44,9].entries()){
  const response=await fetch(aerial(id))
  assert.ok(response.ok)
  const im=await loadImage(Buffer.from(await response.arrayBuffer()))
  assert.equal(im.width,1500);assert.equal(im.height,1050)
  const left=16+i*800
  label(i?'2022    /    more of the bench area visible':'Spring 2026    /    tree cover and building shadow',left,84,21)
  g.drawImage(im,left,100,780,546)
  const world=([x,y])=>[left+x*.52,100+y*.52]
  for(const [name,...coords] of controls)marker(...world(coords[i]),6,name,name==='D'?rose:gold)
  marker(...world(pixels(physics)),13,'65',blue)
  centres.forEach((p,j)=>marker(...world(pixels(p)),13,j?'N':'S',blue,-1))
  box(left+18,615,78,4,white);label('10 m',left+107,623,17)
  label('North up',left+666,623,17)
  for(const [j,p] of centres.entries()){
    const [x,y]=pixels(p),start=left+j*395
    g.drawImage(im,x-112.5,y-90,225,180,start,657,385,308)
    marker(start+192.5,811,51.33,j?'N':'S',blue,-1)
  }
}
label('A–C   Ground controls       D   Independent check       Blue rings in close views span 4 m. They show search locations only.',16,1006,20)
label('City of Waterloo imagery archive   /   Layers 44 and 9      •      © OpenStreetMap contributors      •      University of Waterloo rack inventory',16,1052,18)
writeFileSync(new URL('comparison.jpg',import.meta.url),canvas.toBuffer('image/jpeg',93))
