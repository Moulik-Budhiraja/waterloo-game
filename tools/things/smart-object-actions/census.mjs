import {site,venues,interior,plan} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {kitchen,stations,descriptions,cityOwner} from '../../../src/things/smart-object-actions/city.ts'
import {keyOf} from '../../../src/things/smart-object-actions/index.ts'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=[],excluded=[],keys=new Set(),bench=new Map()
for(const name of ['furniture','southTables'])for(const f of site[name].items)
  f.seats.forEach((q,i)=>bench.set(q,[name,f.id,i]))
let floors=0,inside=0,outside=0,terminal=0,shop=0,work=0,benches=0
function put(p){
  const k=keyOf(cityOwner,p)
  assert(!keys.has(k),k);keys.add(k);rows.push(p)
}
function count(a,r){
  const data=descriptions(a,r)
  for(const q of new Set([...a.points.cells.values()].flat())){
    if(q.seat===undefined)continue
    if(r){inside++;if(r.l.b.shop)shop++}else outside++
    if(bench.has(q)){benches++;continue}
    if(q.slide||q.aisle){excluded.push([r?.l.b.id,r?.level,q.x,q.z,q.slide?'slide':'aisle']);continue}
    const p=data.get(q)
    assert(p&&p.slots[0].frame.x===q.x&&p.slots[0].frame.z===q.z)
    if(p.tags.includes('terminal'))terminal++
    put(p)
  }
  for(const p of stations((x,z)=>plan.floor(x,z),r)){
    const placed=r?kitchen():stations().find(x=>x.id===p.id)
    for(const k of ['x','y','z','yaw'])assert(Math.abs(placed.slots[0].frame[k]-p.slots[0].frame[k])<.00001)
    put(p);work++
  }
}
count(site)
for(const l of venues)for(const level of storeys(l)){floors++;const r=interior(l,level);count(r.activity,r)}
console.log({floors,inside,outside,shop,benches,terminal,work,excluded})
assert.deepEqual([floors,inside,outside,shop,benches,terminal,work],[346,32145,3195,2479,105,80,5])
assert.equal(keys.size+benches+excluded.length,35345)
writeFileSync(process.argv[2],JSON.stringify({rows,excluded}))
