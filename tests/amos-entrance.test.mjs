import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {amosApron,amosEntrance} from '../src/amos-entrance.ts'
import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'

test('one 8.5 m lowered opening follows the Amos curb and meets the sidewalk',()=>{
  const matches=data.streetPlan.curbs.map(amosEntrance).filter(Boolean)
  assert.equal(matches.length,1)
  const {before,flush,after}=matches[0]
  assert.deepEqual(before.at(-1),flush[0])
  assert.deepEqual(after[0],flush.at(-1))
  const [x,z]=flush[0],[u,v]=flush.at(-1)
  assert.ok(Math.abs(Math.hypot(u-x,v-z)-8.5)<.1)
  for(const along of [-3,0,3])for(const across of [.25,1.5,2.8]){
    const a=-739.65+.625*along-.781*across,b=1008.64+.781*along+.625*across
    assert.ok(amosApron(a,b))
    assert.equal(floorType(plan.terrain,a,b),'paving')
    assert.equal(lawnAt(phys,a,b),false)
  }
  for(const p of [[-736.63,1006.17],[-742.47,1010.89],[-733.5,1018.93]])assert.ok(!amosApron(...p))
})

function walk(a,b,n){
  let [x,z]=a,step=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((c,j)=>c+(b[j]-c)*i/(n-1))
    const y=plan.floor(x,z),[X,Z]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(X-u,Z-v)<.005&&!phys.wet(X,Z)&&!phys.blocked(X,y+.14,Z),[u,v].join())
    step=Math.max(step,Math.abs(plan.floor(X,Z)-y))
    x=X;z=Z
  }
  return Math.ceil(step*1000)
}

test('Amos, the parking drive and the adjoining sidewalk stay open both ways',t=>{
  for(const [a,b,n,limit] of [
    [[-769,966],[-762.53,973.68],42,10],
    [[-762.53,973.68],[-736.661,1006.131],167,9],
    [[-736.661,1006.131],[-687.46,1065.61],310,15],
    [[-687.46,1065.61],[-681,1073],41,15],
    [[-736.63,1006.17],[-748.31,1015.61],76,20],
    [[-750,1001.5],[-735,1020.23],121,20]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(n+' points each way, maximum steps in mm '+steps.join(', '))
    assert.ok(steps.every(s=>s<=limit))
  }
})
