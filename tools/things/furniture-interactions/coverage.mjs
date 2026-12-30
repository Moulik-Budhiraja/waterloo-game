import {venues,interior,site} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {stations} from '../../../src/things/furniture-interactions/fronts.ts'
import {stance} from '../../../src/things/furniture-interactions/operate.ts'
import {descriptions} from '../../../src/things/smart-object-actions/city.ts'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const inventory=[],keys=new Set()
function survey(activity,room){
  const seats=descriptions(activity,room)
  const row={building:room?.l.b.id??'street',level:room?.level??0,seats:seats.size,specialist:0,blocked:[],roles:{}}
  const points=new Set([...activity.points.cells.values()].flat())
  for(const p of points){
    if(p.seat===undefined)continue
    if(!seats.has(p)){assert(p.slide||p.aisle);row.specialist++;continue}
    const key=row.level+'/'+seats.get(p).id
    assert(!keys.has(key),key);keys.add(key)
  }
  for(const s of stations.get(room)??[]){
    assert(!keys.has(s.key),s.key);keys.add(s.key)
    const role=s.kind+(s.kind==='cooler'||s.kind==='cupboard'?s.side<0?'-L':'-R':'')
    row.roles[role]=(row.roles[role]??0)+1
    const p=stance(s)
    if(room.barriers.blocked(p.x,p.y+.11,p.z,.29,1.74))row.blocked.push(s.key)
  }
  inventory.push(row)
}
survey(site)
for(const l of venues)for(const n of storeys(l)){
  const r=interior(l,n)
  survey(r.activity,r)
}
writeFileSync(process.argv[2],JSON.stringify(inventory,null,2))
console.log({floors:inventory.length-1,keys:keys.size,blocked:inventory.flatMap(r=>r.blocked).length})
