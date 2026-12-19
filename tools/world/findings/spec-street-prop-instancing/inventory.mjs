// Read-only baseline. Run in its own Node 24 process from the source root.
import {strict as assert} from 'node:assert'
import {CampusProps} from '../../../../src/site.ts'
import {Batch} from '../../../../src/mesh.ts'
import {universityDrain} from '../../../../src/streets-data.ts'
import {insideWorld} from '../../../../src/geo.ts'
import {key,select} from '../../../../src/things/world-streaming/index.ts'
import {load} from '../../wishlist.mjs'
import survey from '../spec-street-furniture-survey/controls.json' with {type:'json'}

const counts=(list,get)=>Object.fromEntries(Object.entries(Object.groupBy(list,get)).map(([k,v])=>[k,v.length]))
const inputs=['W/Water_Distribution_Hydrants','K/Water_Hydrant','W/Sanitary_Sewer_Manholes_Internal_1',
  'K/Sanitary_Manholes','W/Stormwater_Manholes','K/Storm_Manholes','W/Stormwater_Catch_Basins',
  'K/Storm_Catchbasins','W/Water_Distribution_Valves','K/Water_Valve','K/Traffic_Poles']
const municipal=inputs.map(k=>survey.layers[k].count)
console.log({municipal,total:municipal.reduce((a,b)=>a+b,0)})
console.log('consumers',load().filter(t=>t.deps.includes('street-prop-instancing')).map(t=>t.id))

// Observe only the old anonymous functions passed to add. Run the original
// constructor with its normal filters and execute the selected callbacks alone.
const jobs=new Map(),add=CampusProps.prototype.add
CampusProps.prototype.add=function(x,z,draw,...rest){
  if(/\b(hydrant|drain)\(/.test(String(draw))){
    const id=JSON.stringify([x,z])
    const list=jobs.get(id)??[]
    list.push(draw)
    jobs.set(id,list)
  }
  return add.call(this,x,z,draw,...rest)
}
const {data,site,plan,phys}=await import('../../../../tests/world.mjs').finally(()=>{CampusProps.prototype.add=add})
const {posts,signals}=data.streetPlan
console.log({date:data.date,tiles:data.tiles.length,props:data.props.length,posts:posts.length,signals:signals.length,
  kinds:counts(posts,p=>p[3]),signalHeads:signals.filter(s=>s.offset===58).map(s=>s.p),
  approaches:data.drives.filter(r=>r.stops.some(([,g,t])=>g===-2&&t===11)).length,stopFaces:site.stopFaces.length})
const rows=[]
for(const [n,[x,z,,kind,code]] of universityDrain(posts).entries()){
  if(kind!=='hydrant'&&kind!=='drain')continue
  const work=jobs.get(JSON.stringify([x,z]))??[]
  if(!work.length){
    console.log('no callback',{n,x,z,kind,building:!!plan.at(x,z),entrance:!!plan.nearEntrance(x,z,.65),water:!!phys.wet(x,z)})
    continue
  }
  assert.equal(work.length,1)
  const m=new Batch()
  work[0](m)
  const g=m.geometry()
  const bytes=g.index.array.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
  const family=kind==='hydrant'?kind:code==='double'?'double':'single'
  rows.push({n,x,z,family,code,key:key(x,z),triangles:m.indices.length/3,vertices:m.positions.length/3,bytes})
  g.dispose()
}
const group=r=>r.family
console.log({registered:rows.length,groups:counts(rows,group),caps:counts(rows.filter(r=>r.family==='hydrant'),r=>r.code),
  measured:counts(rows,r=>[r.triangles,r.vertices,r.bytes].join('/')),
  triangles:rows.reduce((n,r)=>n+r.triangles,0),bytes:rows.reduce((n,r)=>n+r.bytes,0),
  outside:rows.filter(r=>!insideWorld(r.x,r.z)).length,uncovered:rows.filter(r=>!data.tiles.includes(r.key)).length})
for(const [x,z] of [[1391,588],[-180.8,-19.2],[1349.6,640.77]]){
  const keys=select(x,z).filter(k=>data.tiles.includes(k))
  const window=rows.filter(r=>keys.includes(r.key))
  console.log({x,z,area:key(x,z),pages:keys.length,window:counts(window,group),
    home:counts(window.filter(r=>r.key===key(x,z)),group),triangles:window.reduce((s,r)=>s+r.triangles,0)})
}
console.log('controls',posts[955],posts[215],Math.hypot(1391+180.8,588+19.2))
