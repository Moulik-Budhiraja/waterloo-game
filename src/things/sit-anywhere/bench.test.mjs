import test from 'node:test'
import assert from 'node:assert/strict'
import {site,phys} from '../../../tests/world.mjs'
import {local} from '../../geo.ts'
import {arc,route,boards} from './bench.ts'

const B={x:37.20973231,y:5.593823,z:42.02292283}
const A=site.points.at(B.x,B.z).find(q=>Math.abs(q.x-36.02867085)<.001)
test('Tatham stance, seam, and direct walk use the chosen board',()=>{
  const before={...A}
  const r=route(A,B,phys)
  assert(Math.abs(r.length-.82284947)<1e-6)
  assert.equal(r.hip.y,6.0955)
  assert(Math.abs(Math.hypot(r.hip.x-A.x,r.hip.z-A.z)-.245)<1e-6)
  assert(r.walkable(B,r.stance)&&r.walkable(r.stance,B)&&r.bend())
  assert.deepEqual(A,before)
  assert.equal(arc(Math.PI),-Math.PI)
  assert.equal(route(A,{...B,x:B.x+4},phys),undefined)
})
test('only the selected front proxy yields above the timber',()=>{
  for(const id of [0,26,31]){
    const f=site.furniture.items[id],q=f.seats[1]
    const [x,z]=local(f.x,f.z,f.yaw,0,id===0?.88:1.4)
    const p={x,z,y:phys.height(x,z)},r=route(q,p,phys)
    assert(r.walkable(p,r.stance)&&r.bend(),String(id))
    const {terminal}=boards.get(q)()
    if(id!==26)assert(f.barriers.includes(terminal))
    const [u,v]=local(f.x,f.z,f.yaw,0,-1)
    assert(!r.walkable({x:u,z:v,y:phys.height(u,v)},r.stance))
    const [a,b]=local(f.x,f.z,f.yaw,0,.45)
    const wall=phys.outdoor.circle(a,b,.04,p.y,2)
    try{assert(!r.bend())}finally{wall.breached=true}
    site.furniture.set(id,{timber:false})
    try{assert(!r.valid());assert.equal(route(q,p,phys),undefined)}
    finally{site.furniture.set(id,{timber:true})}
  }
})
