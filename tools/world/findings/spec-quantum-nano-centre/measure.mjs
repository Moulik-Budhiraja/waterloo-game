// Run with Node 24 from the source root. Read-only survey of the existing game.
import {readFileSync,readdirSync} from 'node:fs'
import {plan,where,labels,data} from '../../../../tests/world.mjs'
import {floor} from '../../../../tests/routes.mjs'
import {qLocal,qStops} from '../../../../src/quantum-plan.ts'
import {Batch} from '../../../../src/mesh.ts'
import {quantumSkin} from '../../../../src/quantum-skin.ts'
import {builtDesks,surveys} from '../../../survey/desk-lines.mjs'

const q=where('QNC')
const log=(...a)=>console.log(JSON.stringify(a,(k,v)=>typeof v==='number'?+v.toFixed(5):v))
log('layout',q.b.id,q.b.base,q.b.h,q.doors.map(({x,z,w})=>[...qLocal(x,z),w]))
for(const p of plan.paths.filter(p=>p.line.name.includes('QNC'))){
  log(p.line.name,p.width,p.length,p.ends.map(({x,z,w,y,level})=>[x,y,z,w,level]))
}
for(const near of [true,false]){
  const m=new Batch(),g=new Batch()
  quantumSkin(m,g,q,labels,near)
  log('shell',near,m.indices.length/3,g.indices.length/3)
}
for(const n of qStops){
  const r=floor(q,n),[walls,doors]=data.assembly['QNC-'+n]
  log('floor',n,r.y,walls.length/4,doors.length/5,r.m.indices.length/3,r.holes.length)
  log('chairs',n,[...r.items.entries].filter(([k])=>/chair|auditorium/.test(k)).map(([k,v])=>[k,v.length]))
  for(const s of surveys.filter(s=>s.ref==='QNC'&&s.level===n))log(s.id,builtDesks(r,s))
}
const load=name=>JSON.parse(readFileSync(name,'utf8'))
const places=load('tools/things/campus-building-registry/placements/places/campus.json')
const rows=places.map(r=>r.properties.attributes).filter(r=>r.code==='QNC')
log('places',rows.length,rows.map(r=>[r.id,r.entranceIds.length]))
const items=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>load('design/wishlist/'+f))
log('consumers',items.filter(i=>i.deps?.includes('quantum-nano-centre')).map(i=>i.id))
