// Run from source. Check the approach, both sides of the seat and the return walk.
import {load} from '../../wishlist.mjs'
import {interior,where,phys,labels} from '../../../../tests/world.mjs'
import {SimulatedRooms} from '../../../../tests/routes.mjs'
import assert from 'node:assert/strict'

console.log('consumers',load().filter(i=>i.deps.includes('job-hairdresser')).map(i=>i.id))
for(const [id,level,u,v,dx,dz] of [
  [2100330008,1,2.629,-.276,0,1],
  [2100203001,2,4.118,-15.197,1,0]
]){
  const r=interior(where(id),level)
  const rooms=new SimulatedRooms(Object.create(phys),labels)
  rooms.live.set(r.l,r)
  rooms.enter(r)
  for(const sign of [-1,1]){
    const point=d=>r.world(u+dx*sign*d,v+dz*sign*d)
    let blocked=0
    for(let mm=720;mm<=1050;mm++){
      const [x,z]=point(mm/1000)
      if(rooms.phys.blocked(x,r.y+.14,z,.30,1.74))blocked++
    }
    console.log({id,level,sign,stance:point(.72),end:point(1.05),blocked})
    assert.equal(blocked,0)
  }
}
