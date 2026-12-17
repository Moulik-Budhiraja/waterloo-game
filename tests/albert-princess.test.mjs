import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {distSq} from '../src/geo.ts'
import {princessCrossing,princessLanding,princessSurface} from '../src/albert-princess.ts'

test('Princess crossing connects the two lowered curbs without painting over the grate',()=>{
  const landings=data.streetPlan.curbs.map(princessLanding).filter(Boolean)
  assert.equal(landings.length,2)
  for(const {raised,flush} of landings){
    assert.ok(raised.at(-1)===flush[0]||raised[0]===flush.at(-1))
    for(const {p} of princessCrossing){
      const gap=Math.sqrt(Math.min(...p.map(pt=>distSq(...pt,...flush))))
      assert.ok(gap>1.30&&gap<1.50)
    }
  }
  const [a,b]=princessCrossing
  for(const pt of b.p)assert.ok(Math.abs(Math.sqrt(distSq(...pt,...a.p))-2.1)<.02)
  const [x,z]=data.streetPlan.posts.find(([x,z,,kind])=>kind==='drain'&&Math.hypot(x-1412,z-378)<1)
  for(const {p,w} of princessCrossing)assert.ok(Math.sqrt(distSq(x,z,...p))>.43+w/2)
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

test('Albert approach, Princess crossing and west approach remain open both ways',t=>{
  for(const [a,b,n] of [
    [[1376.506,321.042],[1410.767,372.416],248],
    [[1405.62,370.35],[1412.77,381.26],64],
    [[1397.76,383.66],[1409,376],60]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(a+' to '+b+' max mm '+steps)
    assert.ok(Math.max(...steps)<=16)
  }
})

test('both square landings meet the asphalt across the width of the walk',()=>{
  for(const side of [-1,1])for(const offset of [-1,0,1]){
    for(const distance of [2.42,2.70,3.75]){
      const x=1409.005+side*distance*.5667+offset*.824
      const z=376.06+side*distance*.824-offset*.5667
      assert.equal(princessSurface(x,z),distance<2.56?'asphalt':'concrete')
      assert.equal(floorType(plan.terrain,x,z),distance<2.56?'asphalt':'paving')
      assert.equal(lawnAt(phys,x,z),false)
    }
  }
  assert.equal(princessSurface(1411,372),undefined)
})
