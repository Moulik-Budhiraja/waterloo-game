import {extendTraffic,sweepGraham,grahamIsland} from '../streets-graham.mjs'
// Incremental outer-ring survey build. Reuse the normal driveway solver
// and retain independently surveyed paths in the existing city centre.
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {insideWorld,CENTER,COVER_SIDE,COVER_HALF,bounds,local} from '../../src/geo.ts'
import {Ground} from '../../src/height.ts'
import {edgeFrame,orientedBounds} from '../../src/layout.ts'
import {homes,homeEntries} from '../../src/city-homes.ts'
import {lobbyDoor} from '../../src/city-entries.ts'
import {clearLaneTrees} from '../streets-trees.mjs'
import {extendApproaches} from '../city-access.mjs'

const dir='public/assets/',file=dir+'campus.json'
const original=readFileSync(file,'utf8'),data=JSON.parse(original)
const {streets,drives,streetPlan}=data
const cover=readFileSync(dir+'cover.bin'),ground=new Ground(readFileSync(dir+'ground.bin').buffer,cover)
if(streets.some(r=>r.name==='Hagey Boulevard'&&r.w===3.99))throw Error('Outer band already applied')
const first=streets.length
const outer=data.blocks.filter(b=>{
  if(!b.city?.front||b.lifted)return false
  const p=b.survey||b.p,yaw=edgeFrame(p).reduce((a,b)=>a.length>b.length?a:b).yaw
  if(!insideWorld(...orientedBounds(p,yaw).origin))return false
  const [x,z]=b.city.front
  const a=Math.atan2(z-CENTER[1],x-CENTER[0])
  return Math.hypot(x-CENTER[0],z-CENTER[1])>1237+320*Math.max(0,Math.cos(a-.376))**22
})
extendApproaches(data,outer)
for(const b of outer)for(const e of edgeFrame(b.p)){
  const doors=homes.has(b.city.style)?homeEntries(b,e):[lobbyDoor(b,e)].filter(Boolean)
  for(const door of doors){
    const sill=local(e.x,e.z,e.yaw,door.x,.22)
    const clear=ground.at(...sill)+2.43+(b.city.form?.rise??0)-b.base
    if(clear>b.h)b.h=Math.ceil(clear*100)/100
  }
}
console.log(outer.length,'outer buildings,',streets.length-first,'approaches')

extendTraffic(drives)
sweepGraham(data)
console.log(clearLaneTrees(data.trees,data.blocks,data.areas,streets,data))
const paint=streets.slice(first)
const start=streetPlan.patches.length
grahamIsland(streetPlan)
const patches=streetPlan.patches.slice(start)
for(const key of data.tiles){
  const [x,z]=key.split('_').map(n=>256*n)
  const localLines=paint.filter(l=>{
    const [a,b,c,d]=bounds(l.p)
    return a<x+260&&b<z+260&&c>x-4&&d>z-4
  })
  if(!localLines.length)continue
  const path=dir+'land/'+key+'.png',canvas=createCanvas(1540,1540),g=canvas.getContext('2d')
  g.drawImage(await loadImage(path),0,0)
  const small=createCanvas(512,512).getContext('2d')
  small.imageSmoothingEnabled=false
  const sample=()=>{
    small.clearRect(0,0,512,512);small.drawImage(canvas,2,2,1536,1536,0,0,512,512)
    return small.getImageData(0,0,512,512).data
  }
  const before=sample()
  g.setTransform(6,0,0,6,2-x*6,2-z*6)
  g.lineJoin=g.lineCap='round'
  for(const l of localLines){
    g.beginPath();g.moveTo(...l.p[0])
    for(const q of l.p.slice(1))g.lineTo(...q)
    g.lineWidth=l.w;g.strokeStyle=l.surface==='asphalt'?'#f00':'#00f';g.stroke()
  }
  for(const {p,surface} of patches){
    g.beginPath();g.moveTo(...p[0])
    for(const q of p.slice(1))g.lineTo(...q)
    g.closePath()
    g.fillStyle={grass:'#000',parking:'#f00',concrete:'#00f'}[surface]
    g.fill()
  }
  const pixels=sample()
  for(let i=0;i<512*512;i++){
    const k=(2*(z+COVER_HALF)+(i>>9))*COVER_SIDE+2*(x+COVER_HALF)+(i&511),s=(k&1)*4
    const r=pixels[4*i],v=pixels[4*i+1],b=pixels[4*i+2]
    if(before[4*i]===r&&before[4*i+1]===v&&before[4*i+2]===b)continue
    const m=pixels[4*i+3]<185?8:v>202?b>180?r>188?7:6:r>197?7:4:r>208?b>124?2:5:b>204?3:r>49?2:1
    cover[k>>1]=(cover[k>>1]&~(15<<s))|(m<<s)
  }
  writeFileSync(path,canvas.toBuffer('image/png'))
}
writeFileSync(dir+'cover.bin',cover)
writeFileSync(file,JSON.stringify(data)+original.slice(original.trimEnd().length))
