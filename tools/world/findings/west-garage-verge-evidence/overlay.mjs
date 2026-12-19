import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {align,block,target,lot,fit,check,frame,photo} from './register.mjs'
import {plots,corners,middle,fringe} from './measure.mjs'
import {W,H} from './cover.mjs'
const dir=process.argv[2]
if(!dir)throw Error('Supply an existing output directory outside source')
const photos={}
for(const n of [44,43,8]){
  const path=join(dir,n+'.jpg')
  const url='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536220,4811980,536340,4812100&bboxSR=26917&imageSR=26917&size=1200,1200&layers=show:'+n+'&format=jpg&f=image'
  photos[n]=await loadImage(existsSync(path)?readFileSync(path):Buffer.from(await (await fetch(url)).arrayBuffer()))
  if(photos[n].width!==1200||photos[n].height!==1200)throw Error('Check export extent')
}
const cyan='#62f5fc',yellow='#ffe264',red='#ff7855',white='#ffffff',bg='#12212f'
let c,g
function sheet(w,h){
  c=createCanvas(w,h);g=c.getContext('2d')
  g.fillStyle=bg;g.fillRect(0,0,w,h)
}
function text(str,x,y,size=18,color=white){
  g.font='bold '+size+'px Helvetica';g.fillStyle=color;g.fillText(str,x,y)
}
function tag(str,x,y,color=white){
  g.font='bold 16px Helvetica'
  g.fillStyle=bg;g.fillRect(x-4,y-16,g.measureText(str).width+8,21)
  text(str,x,y,16,color)
}
function outline(poly,color,width=2){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath()
  for(const p of poly)g.lineTo(...p)
  g.closePath();g.stroke()
}
function save(file){writeFileSync(join(dir,file+'.jpg'),c.toBuffer('image/jpeg',94))}
sheet(1200,1020)
text('Centennial Public School   /   Spring 2026',22,34,24)
text('North up     •     10 cm per pixel     •     NAD83 UTM 17N',665,32,17)
g.save();g.translate(0,55);g.beginPath();g.rect(0,0,1200,900);g.clip();g.drawImage(photos[44],0,0)
for(const p of [lot,block(-18386668),block(1183834478),block(1183834473),block(1183834475),block(1183834476)])outline(p.map(align),cyan,1.7)
outline(target.map(align),yellow,3)
outline(corners(fringe).map(p=>photo(...p)),red,3)
outline(corners(middle).map(p=>photo(...p)),white)
for(const [k,[,p]] of [...fit,...check].entries()){
  g.fillStyle=k<4?cyan:yellow
  g.beginPath();g.arc(...p,5,0,Math.PI*2);g.fill()
  tag(['A','B','C','D','E','F'][k],p[0]+9,p[1]-6,g.fillStyle)
}
tag('Lot 446933424',425,310,cyan)
tag('5 × 2 m',428,595,red)
tag('19 × 3 m',712,463)
tag('1183834474',699,599,yellow)
tag('4473',496,827,cyan);tag('4475',665,747,cyan);tag('4476',818,681,cyan)
tag('SW',382,533)
g.fillStyle=white;g.fillRect(32,877,100,4);tag('10 m',32,868)
g.restore()
g.fillStyle=bg;g.fillRect(0,955,c.width,65)
text('A–D   Fit controls',22,981,17,cyan);text('E–F   Withheld corners',235,981,17,yellow)
text('Exposed frame',493,981,17,yellow);text('Uncovered patch',718,981,17,red);text('Central sample',960,981,17)
text('City of Waterloo imagery, archive 44. Outlines from Waterloo Walk and OpenStreetMap contributors.',22,1006,15)
save('registration')

sheet(1200,2825)
text('From the southwest corner of the lot toward the northeast',20,34,23)
text('Each row spans 40 m along the parked cars and 18 m into the yards.',20,62)
for(const [i,n] of [44,43,8].entries()){
  const x=20+i*395
  g.drawImage(photos[n],490,500,260,200,x,110,375,288)
  text(['Spring 2026','Summer 2025','August 2023'][i],x,95,19)
  if(!i)outline(frame.map(([u,v])=>[x+(u-490)*375/260,110+(v-500)*288/200]),yellow,2)
}
text('Yellow marks the frame. The pale cover is visible in the two earlier flights.',20,422,17,yellow)
for(let i=-1;i<4;i++){
  const y=462+(i+1)*464
  g.save();g.translate(210,y);g.beginPath();g.rect(0,0,960,432);g.clip()

  g.save();g.scale(2.4,2.4);g.rotate(.677);g.translate(-424,-513);g.drawImage(photos[i<0?8:44],0,0);g.restore()
  if(i>0){
    g.fillStyle='#05111f99';g.fillRect(0,0,960,432)
    const layer=createCanvas(W,H),ctx=layer.getContext('2d'),img=ctx.createImageData(W,H)
    const {mask,trees}=plots[i-1]
    for(let j=0;j<mask.length;j++)if(mask[j])img.data.set([62,224,229,195],j*4)
    ctx.putImageData(img,0,0)
    g.drawImage(layer,0,0,1200,432)
    for(const [s,t] of trees){
      g.fillStyle=bg;g.strokeStyle=white;g.lineWidth=1.5;g.beginPath();g.arc(24*s,24*t,4,0,Math.PI*2);g.fill();g.stroke()
    }
  }
  for(const [box,col] of [[fringe,red],[middle,white]])outline(corners(box).map(([s,t])=>[s*24,t*24]),col,2.5)
  g.restore()
  text(['August 2023','Spring 2026','Near','Middle','Far'][i+1],20,y+182,21)
  text(['Aerial','Aerial','x = −778','x = −824','x = −880'][i+1],20,y+212)
  for(let u=0;u<=40;u+=5)text(u+' m',205+24*u,y-6,13)
  for(let t=0;t<=15;t+=5)text(t+' m',160,y+24*t+6,13)
}
text('Cyan shows projected leaves. Circles mark tree centres. Both axes are in metres. The top edge follows the lot.',20,2780,17,cyan)
text('Red marks the gap. White marks the central sample. City of Waterloo imagery, archive layers 44, 43 and 8.',20,2806,17)
save('canopy')
