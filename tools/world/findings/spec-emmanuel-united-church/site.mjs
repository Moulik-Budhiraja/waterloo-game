// Run from the source root with Node 24. No network requests or writes.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const item='emmanuel-united-church',way=159676355
const base='public/assets/things/landmark-register/'
const {revision}=read(base+'placements/sites/manifest.json')
const {records}=read(base+revision+'.json')
const sites=records.filter(r=>r.mentions.some(m=>m.item===item)||r.parts.some(p=>p.way===way))
const parts=new Set(sites.flatMap(r=>r.parts.map(p=>p.id)))
const {blocks,date}=read('public/assets/campus.json')
const hits=blocks.filter(b=>b.id===way)
console.log({revision,date,sites:sites.map(r=>[r.id,r.city]),parts:[...parts],blocks:hits.length,
  dependents:load().filter(r=>r.deps.includes(item)).map(r=>r.id)})
const [b]=hits
const p=b.p,[x,z]=p[1],dx=p[2][0]-x,dz=p[2][1]-z
const length=Math.hypot(dx,dz),c=dx/length,s=-dz/length
const local=([X,Z])=>[c*(X-x)-s*(Z-z),-s*(X-x)-c*(Z-z)]
const world=([u,v])=>[x+c*u-s*v,z-s*u-c*v]
const round=n=>Number(n.toFixed(3))
const pairs=pts=>pts.map(q=>q.map(round))
let area=0,perimeter=0
for(const [i,[X,Z]] of p.entries()){
  const [a,d]=p[(i+1)%p.length]
  area+=((X-x)*(d-z)-(Z-z)*(a-x))/2
  perimeter+=Math.hypot(X-a,Z-d)
}
console.log({vertices:p.length,area:round(Math.abs(area)),perimeter:round(perimeter),x,z,c,s,
  angle:Math.atan2(s,c),local:pairs(p.map(local)),front:b.city.front,visit:b.visit??false,
  base:b.base,h:b.h,levels:b.levels})
console.log({poses:pairs([[1394.94,277.1],[1429,270],[1400,226],[1401.5,270.95],[1375,254]].map(local)),
  anchors:pairs([[21,-4],[21,0],[21,3],[21,6],[21,9],[21,12],[15,33]].map(world))})
const probes=[[1394.94,277.1],[1429,270],[1400,226],[1401.5,270.95],[1375,254],
  [1409.308,274.376],[1411,284],[1396.533,235.136]]
const margin=([x,z])=>edgeRadius(x,z)-Math.hypot(x-CENTER[0],z-CENTER[1])
console.log('A–H clearance in metres',probes.map(q=>round(margin(q))))
console.log('inside corners',p.filter(q=>insideWorld(...q)).length)
const envelope=[...p,...probes]
const angles=envelope.map(([x,z])=>Math.atan2(z-CENTER[1],x-CENTER[0]))
console.log('angles and max radius',Math.min(...angles),Math.max(...angles),
  Math.max(...envelope.map(([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1]))))
