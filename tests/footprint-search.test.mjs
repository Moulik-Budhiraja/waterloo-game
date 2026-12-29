import assert from 'node:assert/strict'
import test from 'node:test'
import {Plan,footprint} from '../src/layout.ts'
import {Grid,bounds,local} from '../src/geo.ts'
import {plan} from './world.mjs'

test('the floor search keeps the same building at corners, shared edges, courtyards and entrances',()=>{
  function check(x,z){
    const expected=plan.blocks.at(x,z)?.find(l=>!l.b.lifted&&footprint(l.b,x,z))
    if(plan.at(x,z)!==expected)assert.fail('Building mismatch at '+x+', '+z)
  }
  for(const {b,doors} of plan.layouts){
    for(const p of [b.p,...b.holes??[]]){
      for(let i=0;i<p.length;i++){
        const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
        check(x,z)
        check((x+u)*.5,(z+v)*.5)
      }
    }
    for(const e of doors)for(const d of [-.55,0,.55])check(...local(e.x,e.z,e.yaw,0,d))
  }
})

test('a replaced outline or manually registered building still uses its current shape',()=>{
  const g=new Grid(25),world={blocks:g}
  const ring=[[1,1],[1,3],[3,3],[3,1]],rect=bounds(ring)
  const next=[[4,1],[4,3],[7,3],[7,1]]
  const first={b:{p:ring},footprintBox:{ring,rect}},other={b:{p:next}}
  g.addBox(first,rect)
  g.addBox(other,bounds(next))
  const at=()=>Plan.prototype.at.call(world,6,2)
  assert.equal(at(),other)
  first.b.p=next
  assert.equal(at(),first)
  first.b.lifted=true
  assert.equal(at(),other)
})
