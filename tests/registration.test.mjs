import {test} from 'node:test'
import assert from 'node:assert/strict'
import {basis} from '../tools/survey/register.mjs'
import {compareCores} from '../tools/survey/core-fit.mjs'
import {spread,spanning,propagate} from '../tools/survey/stack-fit.mjs'

test('Repeated risers cannot outvote an unrelated core on the other side of a building',()=>{
  const reference={stairs:[[0,0,0,1.12,.286],[0,1.208,0,1.12,.286],[23,20,1,1.12,.286]],
    doors:[[12.26,1,1],[22.4,21,0]],lifts:[[14,6]]}
  const candidate={stairs:[[.931,.014,0,1.134,.287],[.93,.02,0,1.114,.286],[0,1.186,0,1.123,.286],[23.021,20.23,1,1.113,.281]],
    doors:[[12.27,1.04,0],[22.4,21,0]],lifts:[[14.02,6.08]]}
  const correct=compareCores(reference,candidate)
  assert.deepEqual([correct.flights,correct.cores,correct.lifts,correct.doors],[3,2,1,1])
  const misleading=compareCores(reference,{...candidate,stairs:candidate.stairs.slice(0,3)})
  assert.equal(misleading.cores,1)
  assert.ok(correct.confidence>misleading.confidence+3)
})
test('Registration across several quarter turns preserves common world coordinates',()=>{
  for(let a=-1;a<=2;a++)for(let b=-1;b<=2;b++)for(let c=-1;c<=2;c++){
    const A=[10,120,401,a],B=[5,271,500,b],anchor=[15,60,177,c],aligned=propagate(A,B,anchor)
    for(const [x,z] of [[5,7],[0,1],[-7,19]]){
      const onPage=([s,u,v,k])=>basis([1/s,0,0,-k])(x,z).map((p,i)=>p+(i?v:u))
      const p=basis(anchor)(...onPage(A)),q=basis(aligned)(...onPage(B))
      assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-6)
    }
  }
})
test('A partial teaching wing can reject the upside-down match to its ground floor',()=>{
  const a=[10,130,412,1],b=[10,130,412,1],c=[10,129,414,1],bad=[5,129,414,-1]
  const edges=[{i:'1',j:'2',a,b,weight:230},{i:'3',j:'2',a:c,b,weight:184},{i:'1',j:'3',a,b:bad,weight:12}]
  const result=spanning('1',a,edges)
  assert.deepEqual(result.params[3],c)
  assert.equal(result.check.length,1)
  assert.equal(result.check[0].rotation,2)
  assert.equal(spread(c,bad).scale,.5)
  assert.throws(()=>spanning('0',a,edges),/No tie/)
})
