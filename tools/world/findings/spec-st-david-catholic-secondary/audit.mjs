// Node 24, from source. The optional argument is the City layer 3 JSON
// response linked in the spec. No network, writes or live scene changes.
// walk.csv is a trace of © OpenStreetMap contributors, ODbL 1.0,
// https://www.openstreetmap.org/copyright, retrieved 2026-12-26.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {insideWorld,inRing} from '../../../../src/geo.ts'
import {key} from '../../../../src/things/world-streaming/index.ts'
import {Ground} from '../../../../src/height.ts'
import {load} from '../../wishlist.mjs'

const json=file=>JSON.parse(readFileSync(file,'utf8'))
const base='public/assets/things/landmark-register/'
const {revision}=json(base+'placements/sites/manifest.json')
const {records}=json(base+revision+'.json')
const id='st-david-catholic-secondary'
const sites=records.filter(r=>r.mentions.some(m=>m.item===id))
const entrance=sites[0].parts[0].entrances[0].point
const campus=json('public/assets/campus.json')
const catalogue=json('tools/things/landmark-register/city.json')
const project=([lon,lat])=>[Math.round((lon+80.542)*8092000)/100,Math.round((43.47-lat)*11111000)/100]
const outline=id=>catalogue.rows.find(r=>r.id===id).geometry.coordinates[0].map(project)
const grounds=outline(id),mall=outline('conestoga-mall')
const area=p=>Math.abs(p.slice(1).reduce((s,[x,z],i)=>s+p[i][0]*z-p[i][1]*x,0))/2
const path=readFileSync(new URL('./walk.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1).map(row=>{
  const [node,x,z,way,,,crossing]=row.split(',')
  return {node,point:[+x,+z],way,crossing}
})
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const data=readFileSync('public/assets/ground.bin')
const ground=new Ground(data.buffer.slice(data.byteOffset,data.byteOffset+data.length))
const round=n=>Number(n.toFixed(4))
let metres=0
for(const [i,p] of path.entries()){
  if(i)metres+=distance(path[i-1].point,p.point)
  if(i<=7||i===path.length-1)console.log(p.node,p.point,'distance',round(metres),'height',
    p.point.every(x=>Math.abs(x)<=2*ground.half)?round(ground.raw(...p.point)):null)
}
assert(inRing(...path[0].point,grounds))
assert(inRing(...path.at(-1).point,mall))
assert.equal(new Set(path.map(p=>p.node)).size,path.length)
console.log('places, parts, grounds vertices without closure, area',sites.length,sites[0].parts.length,grounds.length-1,round(area(grounds)))
console.log('consumers',load().filter(x=>x.deps.includes(id)).map(x=>x.id))
console.log('campus blocks with vertex in grounds',campus.blocks.filter(b=>b.p.some(q=>inRing(...q,grounds))).length)
console.log('inferred entrance separation',round(distance(entrance,path[0].point)))
console.log('nodes, legs, ways, crossings, signals, playable nodes',path.length,path.length-1,new Set(path.slice(1).map(p=>p.way)).size,
  path.filter(p=>p.crossing).length,path.filter(p=>p.crossing==='traffic_signals').length,path.filter(p=>insideWorld(...p.point)).length)
console.log('pages',Array.from(new Set(path.map(p=>key(...p.point)))))
console.log('one way seconds at 1.33 m/s',round(metres/1.33))
if(process.argv[2]){
  const f=json(process.argv[2]).features.find(f=>f.attributes.OBJECTID===31822)
  const r=f.geometry.rings[0].map(project)
  console.log('city date, ring points, native and projected areas',new Date(f.attributes.UPDATE_DATE).toISOString(),r.length,f.attributes['SHAPE.AREA'],round(area(r)))
}
