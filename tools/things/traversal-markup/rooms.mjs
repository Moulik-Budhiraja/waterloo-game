import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {venues,interior,phys,ground,plan} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {city} from '../../../src/things/traversal-markup/city.ts'
import {TraversalService} from '../../../src/things/traversal-markup/service.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {external} from './marks.mjs'

// Exercise each realised interior independently, including basements and
// non-contiguous floors. Do not infer a seat from a room or prop count.
export function roomInventory(dir){
  const out=external(dir),solver=new PhysicsService(),service=new TraversalService(solver)
  const rooms={live:new Map()},records=[],keys=new Set(),variants=new Set()
  let instances=0,bindings=0,seats=0
  try{
    city(service,{physics:phys,ground,plan,rooms,city:{life:{}}})
    for(const l of venues)for(const level of storeys(l)){
      const key=l.b.id+'/'+level
      assert(!keys.has(key),'duplicate level '+key)
      keys.add(key)
      const r=interior(l,level)
      rooms.live.set(l,r)
      const bound=service.inventory().filter(e=>e.owner==='furniture')
      assert(bound.every(e=>e.level===level&&e.id.startsWith('room/'+l.b.id+',')))
      const sources=[...r.items.entries].map(([name,items])=>{
        variants.add(name)
        instances+=items.length
        return [name,items.length,bound.filter(e=>e.variant===name).length]
      })
      const points=[...new Set([...r.activity.points.cells.values()].flat())].filter(p=>p.seat!==undefined)
      seats+=points.length
      bindings+=bound.length
      records.push({key,sources,seats:points.length,bound:bound.map(e=>e.id).sort()})
      rooms.live.clear()
    }
    assert(!service.inventory().some(e=>e.owner==='furniture'))
    const summary={venues:venues.length,levels:records.length,variants:variants.size,instances,seats,bindings}
    writeFileSync(out+'/rooms.json',JSON.stringify({summary,records})+'\n')
    console.log(summary)
  }finally{service.stop();solver.dispose()}
}
if(import.meta.main)roomInventory(process.argv[2])
