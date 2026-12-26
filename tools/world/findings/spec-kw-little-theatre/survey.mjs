// Run with Node 24 from the source root. Read only the active register revision.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {CENTER, edgeRadius, insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {isolated} from '../../../things/landmark-register/world.mjs'

const item='kw-little-theatre', way=150152663
const read=file=>JSON.parse(readFileSync('public/assets/'+file,'utf8'))
const base='things/landmark-register/', layer=base+'placements/sites/'
const {revision,cells}=read(layer+'manifest.json')
const catalogue=read(base+revision+'.json')
assert.equal(catalogue.revision,revision)
const places=catalogue.records.filter(p=>p.mentions.some(m=>m.item===item))
const parts=places.flatMap(p=>p.parts)
const copies=[]
for(const cell of cells){
  const rows=read(layer+cell.file).rows
  for(const row of rows)if(row.attributes.places.includes(item))copies.push({cell:[cell.x,cell.z],row})
}
assert.equal(places.length,1)
assert.ok(copies.length,"Missing theatre placement")
assert.equal(parts.length,1)
assert.equal(parts[0].way,way)
const ring=copies[0].row.geometry.coordinates[0]
for(const {row} of copies)assert.deepEqual(row.geometry.coordinates[0],ring)
assert.deepEqual(ring[0],ring.at(-1))
const corners=ring.slice(0,-1).map(p=>p.map(n=>n/100))
const round=n=>+n.toFixed(5)
const spans=corners.map(([x,z],i)=>{
  const [u,v]=corners[(i+1)%corners.length]
  return round(Math.hypot(u-x,v-z))
})
const area=ring.slice(1).reduce((s,[x,z],i)=>s+ring[i][0]*z-ring[i][1]*x,0)
const [x,z]=[0,1].map(i=>corners.reduce((s,p)=>s+p[i],0)/corners.length)
const campus=read('campus.json')
const street=campus.streets.filter(s=>s.name==='Princess Street East')
const path=campus.streets.filter(s=>s.type==='foot'&&s.p.some(([x,z])=>x===1599.55&&z===347.89))
const deps=load().filter(i=>i.deps.includes(item)).map(i=>i.id).sort()
console.log(JSON.stringify({revision,places:places.map(p=>[p.id,p.city]),parts:parts.map(p=>p.id),
  cells:copies.map(c=>c.cell),corners,spans,area:Math.abs(area)/20000,centre:[x,z].map(round),
  radius:round(Math.hypot(x-CENTER[0],z-CENTER[1])),edge:round(edgeRadius(x,z)),
  playable:insideWorld(x,z),blocks:campus.blocks.filter(b=>b.id===way).length,street,path,deps}))

// Exercise the installed register's real portal rules without writing a save.
const clock=Date.parse('2027-01-31T00:00:00Z')
const world=isolated({},{clock,catalogue,storage:{getItem:()=>null,setItem(){}},
  batch:{people:[],households:[],fleet:[],edges:[]}})
try{
  const r=world.reader
  const ids=places=>places.map(p=>p.id)
  assert.deepEqual(ids(r.forItem(item)),[item])
  assert.deepEqual(ids(r.bySource('way',way)),[item])
  assert.deepEqual(ids(r.search('9 Princess St E','Waterloo')),[item])
  for(const minute of [649,650,1140,1170,1349,1350]){
    const at=world.time.boundary('2027-01-30',minute)
    const {posted,open}=r.availability(item,'theatre',at)
    const admit=credentials=>r.access(item,'entry',{credentials},at,'in').allowed
    console.log(JSON.stringify({minute,posted,open,approaches:r.approaches(item,'theatre',at).length,
      visitor:admit([]),ticket:admit(['ticket']),exit:r.access(item,'entry',{},at,'out').allowed}))
  }
}finally{world.stop()}
