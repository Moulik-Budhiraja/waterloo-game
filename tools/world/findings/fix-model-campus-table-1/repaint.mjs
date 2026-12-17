// Repaint one ground tile around the South Campus Hall court, without a full map
// build. Only pixels that changed are copied, so every other edit to the tile and
// to the footstep grid stays as it was. A second run changes nothing. Run from
// the source folder:
//   node tools/world/findings/fix-model-campus-table-1/repaint.mjs [--write]
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {southCourt,surfaces} from '../../../surfaces.mjs'
import {bounds,COVER_HALF,COVER_SIDE} from '../../../../src/geo.ts'

const dir='public/assets/',key='0_0',n=1540
const campus=JSON.parse(readFileSync(dir+'campus.json'))
const inside=a=>{const [l,t,r,b]=bounds(a.p);return r>=-18&&l<274&&b>=-18&&t<274}
function draw(map=campus){
  const g=createCanvas(n,n).getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,n,n)
  g.setTransform(6,0,0,6,2,2)
  surfaces(g,map,inside)
  return g.getImageData(0,0,n,n).data
}
const next=draw(),traced=southCourt.splice(0)
// The court as painted before this trace, with the south path one point shorter.
southCourt.push(
  ['paved',[[122.1,113.95],[125.5,112.5],[124.6,117.6],[124,117.6]]],
  ['paved',[[130.75,104.3],[135.95,115.1],[136.42,116.02],[135.47,116.44],[130.34,118.71],[128.5,117.9],[130.3,104.5]]])
const bend=p=>p[0]===121&&p[1]===131.9
const old=draw({...campus,streets:campus.streets.map(r=>r.p.some(bend)?{...r,p:r.p.filter(p=>!bend(p))}:r)})
southCourt.splice(0,Infinity,...traced)

const tile=createCanvas(n,n).getContext('2d')
tile.drawImage(await loadImage(dir+'land/'+key+'.png'),0,0)
const img=tile.getImageData(0,0,n,n),stored=img.data.slice()
let moved=0,differ=0
for(let k=0;k<old.length;k+=4){
  if([0,1,2].every(i=>old[k+i]===next[k+i]))continue
  moved++
  if([0,1,2].some(i=>Math.abs(old[k+i]-stored[k+i])>2)&&[0,1,2].some(i=>Math.abs(next[k+i]-stored[k+i])>2))differ++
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
const cover=readFileSync(dir+'cover.bin'),was=classes(stored),is=classes(img.data)
let cells=0
for(let i=0;i<is.length;i++)if(was[i]!==is[i]){
  const k=((i>>9)+COVER_HALF*2)*COVER_SIDE+COVER_HALF*2+(i&511),s=(k&1)*4
  cover[k>>1]=cover[k>>1]&~(15<<s)|is[i]<<s;cells++
}
console.log({moved,differ,cells})
if(process.argv.includes('--write')){
  writeFileSync(dir+'land/'+key+'.png',tile.canvas.toBuffer('image/png'))
  writeFileSync(dir+'cover.bin',cover)
}
