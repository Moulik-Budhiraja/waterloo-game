import test from 'node:test'
import assert from 'node:assert/strict'
import {where,interior,phys} from '../../../tests/world.mjs'
import {buildRooms,support,sweep,floorData} from '../../../src/things/navigation/rooms.ts'
import {search} from '../../../src/things/navigation/search.ts'
import {detour} from '../../../src/things/navigation/floor.ts'
import {porterPoint as P} from '../../../src/porter-plan.ts'

const library=where('LIB'),entry=interior(library,2),upper=interior(library,3)
const rooms=new Map([entry,upper].map(r=>[support(r),r]))
const pose=([x,z],support='ground')=>({x,z,support})
function route(request){
 let edges=buildRooms(rooms,phys,request,[])
 while(edges.length){
  const trip=search(edges,request)
  if(!trip)return
  const bad=trip.sections.find(e=>e.room&&e.kind!=='lift'&&!sweep(phys,rooms.get(e.room),e,e.a,e.b,request.profile,false))
  if(!bad)return trip
  edges=edges.filter(e=>e.id!==bad.id)
  if(bad.kind==='floor'&&!bad.id.includes(':bend:'))edges.push(...detour(floorData(rooms.get(bad.room),phys,bad,request.profile)))
 }
}
test('library entrance through the furnished lobby to the next floor, with and without the lift',()=>{
 const request={start:pose(P(1.499,30.999)),goal:{...upper.lift,support:support(upper)},profile:{mode:'walk'},departure:0}
 const direct=route(request)
 assert.equal(direct.sections.filter(e=>e.kind==='lift').length,1)
 assert(direct.sections.some(e=>e.kind==='floor'&&e.id.includes(':bend:')))
 const stairs=route({...request,bank:'unavailable'})
 assert(stairs.metres>direct.metres)
 assert.equal(stairs.sections.filter(e=>e.kind==='steps'&&e.room).length,2)
 assert(stairs.sections.some(e=>e.kind==='landing'&&e.support.startsWith('landing:')))
 assert.equal(stairs.sections.at(-1).to,support(upper))
 assert(!route({...request,bank:'unavailable',profile:{mode:'walk',stepFree:true}}))
})
