import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,existsSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const out=process.argv[2],files=readdirSync(out).filter(f=>f.endsWith('.png')).sort()
const path=name=>resolve(out,name)
async function read(name){
  const image=await loadImage(path(name)),{width:w,height:h}=image
  const g=createCanvas(w,h).getContext('2d');g.drawImage(image,0,0)
  return {image,w,h,pixels:g.getImageData(0,0,w,h).data}
}
const sheet=createCanvas(4*360,Math.ceil(files.length/4)*240),g=sheet.getContext('2d')
g.fillStyle='#151515';g.fillRect(0,0,sheet.width,sheet.height)
writeFileSync(path('review.json'),JSON.stringify({columns:4,files},null,2))
for(const [i,file] of files.entries()){
  const {image,w,h}=await read(file),x=i%4*360,y=Math.floor(i/4)*240,k=Math.min(360/w,218/h)
  g.drawImage(image,x+(360-k*w)/2,y,k*w,k*h)
  if(/^d1[CW]\.png$/.test(file)){
    const full=createCanvas(w,h);full.getContext('2d').drawImage(image,0,0)
    writeFileSync(path(file.replace('.png','.jpg')),full.toBuffer('image/jpeg',94))
  }
}
writeFileSync(path('review.jpg'),sheet.toBuffer('image/jpeg',94))
for(const tag of ['d','m']){
  const pairs=[['1W','1bench'],['1W','1tree'],['1W','1building'],['1C','1avatar'],['1C','1restore'],['2L','2LOff'],['2X','2XOff'],['2X','2wind60'],['2X','2reset'],['3C','3shoefalse12'],['3C','3shoefalse18'],['3C','3shoetrue12'],['4C','4noon'],['4C','4cloudnull']]
  pairs.push(['1L','1LOff'],['1X','1XOff'],['1X','1wind'],['1X','1still'],['1C','1foot0'],['1C','1foot0.15'],['1C','1cloudnull'])
  for(const [a,b] of pairs){
    if(!existsSync(path(tag+b+'.png')))continue
    const {pixels:p}=await read(tag+a+'.png'),{pixels:q}=await read(tag+b+'.png')
    let count=0,max=0,brighter=0
    for(let k=0;k<p.length;k+=4){
      const d=Math.max(...[0,1,2].map(i=>Math.abs(p[k+i]-q[k+i])))
      if(d>1){count++;if(q[k]+q[k+1]+q[k+2]>p[k]+p[k+1]+p[k+2])brighter++}
      max=Math.max(max,d)
    }
    console.log(tag,a,b,{count,max,brighter})
  }
  if(existsSync(path(tag+'2.json'))){
    const trace=JSON.parse(readFileSync(path(tag+'2.json')))
    for(const boundary of [false,true]){
      const eyes=trace.filter(f=>f.name.startsWith('eye'+boundary))
      console.log(tag,'boundary',boundary,'samples',eyes.length,'matrices',new Set(eyes.map(f=>JSON.stringify(f.pass.matrix))).size,
        'receivers',eyes[0]?.court.samples,'partial',eyes[0]?.court.partial,'maximum',Math.max(...eyes.map(f=>f.court.max)))
    }
  }
}
