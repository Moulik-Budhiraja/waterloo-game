import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {venues,site,interior} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {descriptions,cityOwner} from '../../../src/things/smart-object-actions/city.ts'
import {keyOf} from '../../../src/things/smart-object-actions/index.ts'
import {classify} from '../../../src/things/sitting-leaning-lying-poses/city.ts'
const rows=new Map(),counts={},physical=new Map()
for(const source of ['furniture','southTables'])for(const f of site[source].items)
  f.seats.forEach((q,i)=>physical.set(q,[source,f.id,i]))
let floors=0,shop=0
function scan(grid,room){
  const seats=descriptions(grid,room)
  let i=0
  for(const q of new Set([...grid.points.cells.values()].flat())){
    if(q.seat===undefined)continue
    const row=seats.get(q),piece=physical.get(q)
    const key=piece?JSON.stringify(piece):row?keyOf(cityOwner,row):JSON.stringify(['controller',room?.l.b.id,room?.level,i])
    assert(!rows.has(key),key)
    const {source,profile}=piece?{source:'MultipliCITY',profile:2}:classify(q)
    assert([q.x,q.y,q.z,q.seat].every(Number.isFinite))
    assert(profile||source==='controller')
    assert(row||piece||q.slide||q.aisle)
    rows.set(key,{source,profile,frame:[q.x,q.y,q.z,q.seat],proof:piece?'owner surface, needs live grant':source==='inferred'?'no bearing or sweep':'requires live owner validation'})
    counts[source]=(counts[source]??0)+1
    if(room?.l.b.shop)shop++
    i++
  }
  return i
}
const exterior=scan(site)
for(const l of venues)for(const level of storeys(l)){
  const room=interior(l,level)
  scan(room.activity,room);floors++
}
console.log({exterior,inside:rows.size-exterior,total:rows.size,floors,shop,counts})
writeFileSync(process.argv[2],JSON.stringify(Object.fromEntries(rows)))
assert.equal(rows.size,35340)
