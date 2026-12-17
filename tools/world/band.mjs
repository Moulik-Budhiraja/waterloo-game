// Incremental outer-ring survey build. Reuse the normal driveway solver
// and retain independently surveyed paths in the existing city centre.
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {insideWorld,CENTER,COVER_SIDE,COVER_HALF,bounds,distSq,local,segments} from '../../src/geo.ts'
import {Ground} from '../../src/height.ts'
import {edgeFrame,orientedBounds} from '../../src/layout.ts'
import {homes,homeEntries} from '../../src/city-homes.ts'
import {lobbyDoor} from '../../src/city-entries.ts'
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

// Carry outgoing traffic past the draw distance. Keep stop bars and all
// transfers measured along their original lane when lengthening the start.
for(const [i,lane] of drives.entries()){
  const {p}=lane
  if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.1)continue
  for(const start of [true,false]){
    const a=start?p[0]:p.at(-1),b=start?p[1]:p.at(-2)
    if(lane[start?'from':'next']||!insideWorld(...a,-135))continue
    const d=Math.hypot(a[0]-b[0],a[1]-b[1])
    let q
    for(let s=5;s<=250;s+=5){
      q=a.map((v,k)=>+(v+s*(v-b[k])/d).toFixed(2))
      if(!insideWorld(...q,-148))break
    }
    if(!start)p.push(q)
    else{
      const shift=Math.hypot(a[0]-q[0],a[1]-q[1])
      p.unshift(q)
      for(const stop of lane.stops)stop[0]+=shift
      for(const r of drives)for(const link of [r.from,r.next])if(link?.to===i)link.s+=shift
    }
  }
}

// Wes Graham Way has two concentric lanes. The imported single centre
// stroke is narrower than both wheel tracks. Widen it to the swept lanes.
const graham=([x,z])=>Math.hypot(x+640.35,z+1110.24)
const lanes=drives.filter(l=>l.name==='Hagey Boulevard').map(l=>l.p.filter(p=>graham(p)<72))
for(const p of lanes)streets.push({p,w:3.99,type:'road',surface:'asphalt',name:'Hagey Boulevard'})
const tracks=lanes.flatMap(p=>[...segments(p)])
const curbClear=p=>!tracks.some(([a,b])=>distSq(...p,a,b)<1.83**2)
streetPlan.curbs=streetPlan.curbs.flatMap(p=>{
  if(!p.some(q=>graham(q)<75))return [p]
  const kept=[]
  let path=[]
  for(const [a,b,d,yaw] of segments(p)){
    const n=Math.ceil(d/.3)
    for(let i=0;i<n;i++){
      const q=local(...a,yaw,d*i/n,0)
      if(curbClear(q))path.push(q)
      else{if(path.length>1)kept.push(path);path=[]}
    }
  }
  if(curbClear(p.at(-1)))path.push(p.at(-1))
  if(path.length>1)kept.push(path)
  return kept
})
const paint=streets.slice(first)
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
