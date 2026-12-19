// Put this repair's map edits into the built files without a full map build:
// the Pride route, the two bed outlines and young tree of the court north of
// it, and the ground image there, beside the Physics pole and along the Two Row
// Path by the letters. Run again after a
// merge that replaces campus.json, a land tile or cover.bin. Safe to repeat.
//   node tools/world/findings/fix-model-campus-lamp-1/apply.mjs [--write]
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {surfaces} from '../../../surfaces.mjs'
import {youngTrees} from '../../../arts-quad.mjs'
import {beds,northCourt,pride} from '../../../../src/arts-quad.ts'
import {porterPoint} from '../../../../src/porter-plan.ts'
import {bounds,COVER_HALF,COVER_SIDE,inRing,local} from '../../../../src/geo.ts'
import walks from '../../../survey/walks.json' with {type:'json'}

const write=process.argv.includes('--write'),dir='public/assets/',n=1540
const text=readFileSync(dir+'campus.json','utf8'),campus=JSON.parse(text)
if(JSON.stringify(campus)!==text.trimEnd())throw Error('campus.json is not in its usual form')
const round=p=>p.map(v=>+v.toFixed(2)),ring=i=>beds[i].map(p=>round(porterPoint(...p)))
// The same corners the map build gives the route, from tools/survey/walks.json.
const route=campus.streets.find(r=>r.type==='foot'&&r.p.at(-1)[0]===23.19&&r.p.at(-1)[1]===90.7&&r.p[0][1]<55)
route.p=[walks.moved['17.54,53.14'],walks.moved['18.89,60.83'],...walks.bends['16.94,64.21|23.19,90.7'],[23.19,90.7]]
// The mapped gardens were 1 to 2 m off. They are also holes in the paved quad.
const [block,leg]=[ring(3),ring(4)]
const west=ring(2),east=[block[0],block[1],block[2],leg[1],leg[2],leg[3],[leg[0][0],block[3][1]],block[3]]
for(const [key,p] of [['10.8,57.84',west],['19.07,56.24',east]])for(const a of campus.areas)
  for(const list of [[a,'p'],...(a.holes||[]).map((_,i)=>[a.holes,i])])if(list[0][list[1]][0].join()===key)list[0][list[1]]=p
const tree=youngTrees().at(-1)
if(!campus.trees.some(t=>t[0]===tree[0]&&t[1]===tree[1]))campus.trees.push(tree)
const next=JSON.stringify(campus)+text.slice(text.trimEnd().length)
console.log('campus.json',next===text?'no change':'changed')
if(write)writeFileSync(dir+'campus.json',next)

// Repaint only inside these outlines, so every other edit to a tile stays.
const court=(u,v)=>porterPoint(...local(...pride.p,pride.a,u,v))
const places=[
  // Both edges of the Two Row Path, from the wedge seat to the cross walk.
  [0,0,[[26,21],[30,24.5],[42.5,38.6],[39.5,41.5],[35.5,37.5],[30,29.5]]],
  [0,0,[[21.5,3],[25,3],[37.5,19.5],[49.3,35],[68.4,62.4],[64,62.4],[44.5,37],[22.8,8.4]]],
  // The lawn north of the east cross walk, down to its edge in the aerial.
  [0,0,[[63.8,61],[84.6,61],[83.6,64.1],[65.6,64.1]]],
  [0,0,[court(-9.2,-9.5),court(-1.9,-12.6),court(6.2,-14),court(6.2,-2.2),court(-9.2,-2.2)]],
  [-1,-1,[[-44,-74],[-38,-77],[-24,-53],[-26,-49.6],[-34,-49.6]]]
]
const cover=readFileSync(dir+'cover.bin')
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
for(const [i,j,area] of places){
  const x0=i*256,z0=j*256,file=dir+`land/${i}_${j}.png`
  const g=createCanvas(n,n).getContext('2d')
  g.fillStyle='#000';g.fillRect(0,0,n,n)
  g.setTransform(6,0,0,6,2-x0*6,2-z0*6)
  surfaces(g,campus,a=>{const [l,t,r,b]=bounds(a.p);return r>=x0-18&&l<x0+274&&b>=z0-18&&t<z0+274})
  const fresh=g.getImageData(0,0,n,n).data,tile=createCanvas(n,n).getContext('2d')
  tile.drawImage(await loadImage(file),0,0)
  const img=tile.getImageData(0,0,n,n),stored=img.data.slice()
  let moved=0,edge=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(y*n+x)*4,px=x0+(x-1.5)/6,pz=z0+(y-1.5)/6
    if([0,1,2].every(c=>Math.abs(fresh[k+c]-img.data[k+c])<3)||!inRing(px,pz,area))continue
    moved++
    // A change on the outline would leave a seam.
    if(!inRing(px+.4,pz,area)||!inRing(px-.4,pz,area)||!inRing(px,pz+.4,area)||!inRing(px,pz-.4,area))edge++
    for(let c=0;c<3;c++)img.data[k+c]=fresh[k+c]
  }
  const was=classes(stored),is=classes(img.data)
  let cells=0
  for(let c=0;c<is.length;c++)if(was[c]!==is[c]){
    const k=((c>>9)+(z0+COVER_HALF)*2)*COVER_SIDE+(x0+COVER_HALF)*2+(c&511),s=(k&1)*4
    cover[k>>1]=cover[k>>1]&~(15<<s)|is[c]<<s;cells++
  }
  console.log(file,{moved,edge,cells})
  if(write&&moved){
    tile.putImageData(img,0,0)
    writeFileSync(file,tile.canvas.toBuffer('image/png'))
  }
}
if(write)writeFileSync(dir+'cover.bin',cover)
