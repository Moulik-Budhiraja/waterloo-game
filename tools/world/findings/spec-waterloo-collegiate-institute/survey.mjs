// Read-only WCI survey. Run from the source root with Node 24.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld,inRing} from '../../../../src/geo.ts'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'

const id='waterloo-collegiate-institute'
const read=file=>JSON.parse(readFileSync('public/assets/'+file,'utf8'))
const base='things/landmark-register/',layer=base+'placements/sites/'
const {revision,cells}=read(layer+'manifest.json')
const places=read(base+revision+'.json').records.filter(r=>r.mentions.some(m=>m.item===id))
const parts=new Set(places.flatMap(p=>p.parts.map(a=>a.id)))
const copies=cells.flatMap(c=>read(layer+c.file).rows.filter(r=>parts.has(r.id)))
const rings=new Set(copies.map(r=>JSON.stringify(r.geometry.coordinates)))
if(parts.size!==1||rings.size!==1)throw Error('Review WCI host and seams')
const p=copies[0].geometry.coordinates[0].slice(0,-1).map(([x,z])=>[x/100,z/100])
const area=p.reduce((n,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return n+x*b-z*a},0)
const plan=read('campus.json')
const surfaces=grounds.filter(g=>g.id.startsWith('waterloo-collegiate-'))
const radius=([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1])
const lot=plan.areas.find(a=>a.lot===133952418)
const approach=[890,-886]
console.log({revision,dependents:load().filter(i=>i.deps.includes(id)).map(i=>i.id),
  places:places.length,parts:[...parts],copies:copies.length,vertices:p.length,
  areaM2:(Math.abs(area)/2).toFixed(4),insideVertices:p.filter(([x,z])=>insideWorld(x,z)).length,
  blocks:plan.blocks.filter(b=>b.id===43250597).length,grounds:surfaces.length,
  inLot:inRing(...approach,lot.p),inWorld:insideWorld(...approach)})
for(const [x,z] of [approach,[905,-1011],p[0],...surfaces.map(g=>[g.place.x,g.place.z])]){
  console.log([x,z],radius([x,z]).toFixed(3),edgeRadius(x,z).toFixed(3),insideWorld(x,z))
}

// Approximate comparison only. A0.4 and A0.5 rendered at 1536 by 1024,
// y down. Fit four extreme corners and test the south-east gym corner.
const controls=[[315,265,42],[315,374,40],[1138,224,1],[425,843,32]]
const mean=controls.map(([u,v,i])=>[u,v,...p[i]])
  .reduce((m,r)=>m.map((n,i)=>n+r[i]/controls.length),[0,0,0,0])
let dot=0,cross=0,d=0
for(const [u,v,i] of controls){
  const x=u-mean[0],y=v-mean[1],a=p[i][0]-mean[2],b=p[i][1]-mean[3]
  dot+=x*a+y*b
  cross+=x*b-y*a
  d+=x*x+y*y
}
function fit(u,v){
  const x=u-mean[0],y=v-mean[1]
  return [mean[2]+(dot*x-cross*y)/d,mean[3]+(cross*x+dot*y)/d]
}
for(const [u,v,i] of [...controls,[808,763,25]]){
  const [x,z]=fit(u,v)
  console.log('corner',i,'residual m',Math.hypot(x-p[i][0],z-p[i][1]).toFixed(3))
}
console.log('estimated foyer',fit(506,598),'library curve',fit(511,198))
