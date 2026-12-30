// Node 24, from the source root. Use the manifest, never the first cached file.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'

const item='button-factory-arts'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const base='public/assets/things/landmark-register/'
const layer=base+'placements/sites/'
const {revision,cells}=read(layer+'manifest.json')
const {records}=read(base+revision+'.json')
const places=records.filter(p=>p.mentions.some(m=>m.item===item))
const parts=new Set(places.flatMap(p=>p.parts.map(a=>a.id)))
const {rows}=read(layer+cells.find(c=>c.x===6&&c.z===2).file)
const hosts=rows.filter(r=>parts.has(r.id))
const ring=row=>row.geometry.coordinates[0].slice(0,-1).map(([x,z])=>[x/100,z/100])
const p=ring(hosts[0])
const hall=ring(rows.find(r=>r.attributes.places.includes('waterloo-city-hall')))
const length=([x,z],[a,b])=>Math.hypot(a-x,b-z)
const pairs=p.map((a,i)=>[a,p[(i+1)%p.length]])
const area=Math.abs(pairs.reduce((sum,[[x,z],[a,b]])=>sum+x*b-a*z,0))/2
const lengths=pairs.map(([a,b])=>length(a,b))
const {blocks}=read('public/assets/campus.json')
const consumers=load().filter(i=>i.deps.includes(item)).map(i=>i.id).sort()
console.log({revision,places:places.length,parts:parts.size,rows:hosts.length,
  waterloo:places.filter(p=>p.city==='Waterloo').length,kitchener:places.filter(p=>p.city==='Kitchener').length,
  matchingBlocks:blocks.filter(b=>b.id===149976270).length,
  insideVertices:p.filter(([x,z])=>insideWorld(x,z)).length,consumers})
console.log({p,lengths,area,perimeter:lengths.reduce((a,b)=>a+b,0),
  nearestHallVertexPair:Math.min(...p.flatMap(a=>hall.map(b=>length(a,b)))),
  radius:length(CENTER,[1678,631]),limit:edgeRadius(1678,631)})
// Spring 2026 municipal imagery, EPSG:26917, 50 m by 28 m at 1400 by 784 px.
console.log({roofSouth:length([272,719],[1224,535])/28,roofEast:length([1153,159],[1224,535])/28,
  brightCap:length([367,352],[421,342])/28,capDepth:length([421,342],[437,439])/28})
