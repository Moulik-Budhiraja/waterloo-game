import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hhEntries,hhEntrances,hhPlate,hhPoint,hhLocal,hhOrigin,hhYaw} from '../src/hagey-plan.ts'
import {edgeFrame} from '../src/layout.ts'
import {hageyRegister} from '../tools/survey/hagey-roof.mjs'
import {circleFit} from '../tools/survey/hagey-seats.mjs'
import {reconcileHagey} from '../tools/survey/hagey.mjs'

test('Hagey plan registration predicts each roof without using that wing to fit',()=>{
  const roof=hageyRegister()
  assert.ok(roof.rms<.16)
  assert.equal(roof.omitted.length,5)
  assert.ok(Math.max(...roof.omitted)<.36)
  assert.ok(Math.hypot(...roof.origin.map((a,i)=>a-hhOrigin[i]))<1e-6)
  assert.ok(Math.abs(roof.yaw-hhYaw)<1e-6)
  for(const n of [1,2,3]){
    const ring=hhPlate(n)
    const area=ring.reduce((sum,[x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length]
      return sum+(x*v-z*u)/2
    },0)
    assert.ok(area< -6100&&area> -6400)
    assert.ok(edgeFrame(ring).every(e=>e.length>.2))
    for(const [x,z] of ring){
      const [u,v]=hhLocal(...hhPoint(x,z))
      assert.ok(Math.hypot(x-u,z-v)<1e-8)
    }
  }
})

test('All Hagey doorway groups project onto separate unbroken runs of the lower facade',()=>{
  const l={b:{},doors:[],edges:edgeFrame(hhPlate(1).map(p=>hhPoint(...p)))}
  hhEntries(l,{entries:{add(){}}})
  assert.equal(new Set(l.doors.map(d=>d.edge)).size,18)
  for(const [i,d] of l.doors.entries()){
    const [x,z]=hhPoint(...hhEntrances[i])
    assert.ok(Math.hypot(x-d.x,z-d.z)<.065)
    assert.ok(d.t-d.w/2>.149&&d.t+d.w/2<l.edges[d.edge].length-.149)
  }
})

test('A split lecture hall has one inventory total and an independent count on its upper projection',()=>{
  const text=[{word:'1101'}]
  const [both,missing,extra]=reconcileHagey([{text},{text,seating:{
    1101:[[0,1,0],[2,1,0],[2,0,1]],2104:[[0,1,0]]
  }}],{'1101':[4],'1102':[3]})
  assert.deepEqual(both,{id:'1101',nominal:4,sheets:[1,2],rows:[2,1],drawn:3,delta:-1})
  assert.equal(missing.drawn,null)
  assert.deepEqual(missing.sheets,[])
  assert.equal(extra.nominal,null)
  assert.equal(extra.delta,null)
  const arc=Array.from({length:22},(_,i)=>{
    const a=.077*i+(i>=11?.19:0)
    return [-43+8.1*Math.cos(a),-37+8.1*Math.sin(a)]
  })
  const f=circleFit(arc)
  assert.ok(Math.hypot(f.x+43,f.z+37,f.r-8.1,f.error)<1e-6)
  assert.throws(()=>circleFit([[0,0],[1,1],[2,2]]),/Degenerate/)
})
