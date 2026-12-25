import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {phys,ground,plan,venues,interior} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {caps,classes,rejected} from '../../../src/things/ledge-grab-and-mantle/caps.ts'
import {identity,sides} from '../../../src/things/ledge-grab-and-mantle/bounds.ts'
import {city} from '../../../src/things/traversal-markup/city.ts'
import {TraversalService} from '../../../src/things/traversal-markup/service.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {placements} from '../../../src/things/traversal-markup/bridge.ts'
import {external} from '../traversal-markup/marks.mjs'

const out=external(process.argv[2]),rows=[],keys=new Set(),totals={},levels=[]
const exclusions={}
const counts=Object.fromEntries(classes.map(k=>[k,0]))
function scan(bounds,level,name){
  const all=new Map(),extra=new Set()
  for(const b of new Set([...bounds.grid.cells.values()].flat())){
    const negative=rejected.get(b)
    if(negative){
      const key=negative.kind+' / '+negative.reason
      exclusions[key]=(exclusions[key]??0)+1
    }
    if(b.ledge)all.set(b.ledge,b)
    else if(caps.has(b))extra.add(caps.get(b))
  }
  for(const d of extra)all.set(d.roof,d.walls[0])
  for(const [r,b] of all){
    const def=caps.get(b),roof=def?.roof??r
    const kind=r.coping?'low flat roof':def?.kind
    const parts=kind?sides(roof):null
    const reason=def?def.kind:r.w===11&&r.d===2.4?'inferred deck planter rim':placements.has(b)?'separate site markup':b.traffic?'traffic':
      r.w===3.14&&r.d===1.35?'rack envelope (inferred)':'unverified enclosure'
    for(let i=0;i<4;i++){
      const id=identity(roof,level)+'/'+i
      const why=!kind?reason:b.breached?'breached':def&&!def.sides.includes(i)?'bevel or ramp':
        !parts[i].marks[0]?.stand?'no stand':kind
      if(why===kind){
        assert(!keys.has(id),'duplicate '+id);keys.add(id)
        assert(roof.w>=.6&&roof.d>=.6&&Number.isFinite(roof.top))
        counts[kind]++
      }
      totals[why]=(totals[why]??0)+1
      rows.push([name,id,why])
    }
  }
  return {legacy:all.size-extra.size,extra:extra.size}
}
const outdoor=scan(phys.outdoor,0,'outdoor'),walls=scan(phys.walls,0,'walls')
const solver=new PhysicsService(),s=new TraversalService(solver),rooms={live:new Map()}
city(s,{physics:phys,ground,plan,rooms,city:{life:{}}})
const installed=s.inventory(),bindings={}
for(const item of installed)bindings[item.owner]=(bindings[item.owner]??0)+1
for(const l of venues)for(const level of storeys(l)){
  const key=l.b.id+'/'+level,r=interior(l,level)
  rooms.live.set(l,r)
  const furniture=s.inventory().filter(e=>e.owner==='furniture')
  const raw=[...r.items.entries.values()].reduce((n,a)=>n+a.length,0)
  const bounds=scan(r.barriers,level,key)
  levels.push({key,raw,bounds,bindings:furniture.length})
  rooms.live.clear()
}
assert(!s.inventory().some(e=>e.owner==='furniture'))
s.stop();solver.dispose()
const summary={outdoor,walls,counts,totals,exclusions,bindings,levels:levels.length,
  props:levels.reduce((n,r)=>n+r.raw,0),roomBindings:levels.reduce((n,r)=>n+r.bindings,0),sides:rows.length}
assert.equal(rows.length,Object.values(totals).reduce((a,b)=>a+b,0))
writeFileSync(out+'/coverage.json',JSON.stringify({summary,levels,rows}))
console.log(summary)
