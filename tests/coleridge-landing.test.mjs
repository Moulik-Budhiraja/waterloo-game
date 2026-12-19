import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {coleridgeLanding} from '../src/amos-entrance.ts'
import {curb} from '../src/streets.ts'

test('Coleridge north landing keeps a continuous low gutter across both painted edges',()=>{
  const matches=data.streetPlan.curbs.map(coleridgeLanding).filter(Boolean)
  assert.equal(matches.length,1)
  const {before,flush,after}=matches[0]
  assert.deepEqual(before.at(-1),flush[0])
  assert.deepEqual(after[0],flush.at(-1))
  const [x,z]=flush[0],[u,v]=flush.at(-1)
  assert.ok(Math.abs(Math.hypot(x-u,z-v)-3.02)<.01)
  const profile=(line,level,radius=Infinity)=>{
    let high=0
    const mesh={quad(...args){
      for(const [a,y,b] of args.slice(0,4))if(Math.hypot(a+697.822,b-1066.652)<radius)
        high=Math.max(high,y-plan.terrain.at(a,b))
    }}
    curb({plan,add:(a,b,draw)=>draw(mesh)},line,level)
    return high
  }
  const original=data.streetPlan.curbs.find(coleridgeLanding)
  assert.ok(Math.abs(profile(original,1,1.25)-.145)<1e-6)
  assert.ok(profile(before,1)>.13&&profile(after,1)>.13)
  assert.ok(Math.abs(profile(flush,0)-.011)<1e-6)
  const edges=data.streetPlan.paint.filter(({p:[[a,b]],w})=>w===.154&&Math.hypot(a+697.76,b-1066.73)<2)
  assert.equal(edges.length,2)
  for(const {p:[[a,b]]} of edges){
    const along=((a-x)*(u-x)+(b-z)*(v-z))/Math.hypot(x-u,z-v)
    assert.ok(along>.1&&along<2.92)
  }
})

test('walk Amos to Coleridge and across to the next sidewalk in both directions',t=>{
  for(const [a,b,n] of [
    [[-798.47,940.99],[-697.822,1066.652],645],
    [[-697.822,1066.652],[-691.52,1074.66],43],
    [[-691.52,1074.66],[-682,1086.57],63],
    [[-685.34,1056.8],[-677.83,1066.2],50]
  ])for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start,max=0
    for(let i=1;i<n;i++){
      const [u,v]=start.map((q,j)=>q+(end[j]-q)*i/(n-1))
      const y=plan.floor(x,z)
      const moved=phys.move(x,z,y,u-x,v-z)
      x=moved[0];z=moved[1]
      assert.ok(Math.hypot(x-u,z-v)<.005&&!phys.wet(x,z)&&!phys.blocked(x,y+.14,z))
      max=Math.max(max,Math.abs(plan.floor(x,z)-y))
    }
    t.diagnostic(start+' to '+end+' peak mm '+Math.ceil(max*1000))
    assert.ok(max<=(n===645?.023:.05))
  }
})
