// Run offline from source with Node 24. The area calculation uses the centimetre grid.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const root='public/assets/things/landmark-register/'
const sites=root+'placements/sites/'
const {revision,cells}=read(sites+'manifest.json')
const {records}=read(root+revision+'.json')
const places=records.filter(p=>p.mentions.some(m=>m.item==='themuseum'))
const parts=new Set(places.flatMap(p=>p.parts.map(q=>q.id)))
const {rows}=read(sites+cells.find(c=>c.x===16&&c.z===8).file)
const hosts=rows.filter(row=>parts.has(row.id))
const {blocks,tiles}=read('public/assets/campus.json')
const consumers=load().filter(i=>i.deps.includes('themuseum')).map(i=>i.id).sort()
console.log({revision,places:places.length,kitchener:places.filter(p=>p.city==='Kitchener').length,
  waterloo:places.filter(p=>p.city==='Waterloo').length,parts:parts.size,hosts:hosts.length,
  names:records.filter(p=>p.parts.some(part=>parts.has(part.id))).map(p=>p.id).sort(),
  mentions:places.map(p=>p.mentions.map(m=>m.item)),consumers,
  blocks:blocks.filter(b=>b.id===138594028).length,tile:tiles.includes('16_8')})
// City of Kitchener, Building Outlines 2015184, update 2026-01-02 UTC. See spec for query.
// Centimetres after projecting WGS84. Drop closing repeat and the consecutive duplicate at (426806,221063).
const city=[[423710,220741],[426161,222170],[426216,222080],[426646,221338],[426806,221063],
  [427200,220382],[428094,218634],[426589,218014],[425246,217460],[425245,217462],[424086,219938]]
function measure(p){
  let twice=0,perimeter=0
  for(const [i,[x,z]] of p.entries()){
    const [a,b]=p[(i+1)%p.length]
    twice+=x*b-z*a
    perimeter+=Math.hypot(a-x,b-z)
  }
  return {vertices:p.length,area:Math.abs(twice)/20000,perimeter:perimeter/100,
    inside:p.filter(([x,z])=>insideWorld(x/100,z/100)).length}
}
const [x,z]=city[0],[a,b]=city[1]
const t=Math.atan2(b-z,a-x)
console.log({city:measure(city),register:measure(hosts[0].geometry.coordinates[0].slice(0,-1)),
  front:Math.hypot(a-x,b-z)/100,t,cos:Math.cos(t),sin:Math.sin(t),
  radius:Math.hypot(4239.405-CENTER[0],2213.384-CENTER[1]),limit:edgeRadius(4239.405,2213.384)})
// Kitchener 2026 aerial, 80 m square at 1000 px. Approximate outer skylight edges.
console.log({width:Math.hypot(591-529,429-402)*.08,depth:Math.hypot(498-529,473-402)*.08,
  studentsPerFundedBus:1198/41})
