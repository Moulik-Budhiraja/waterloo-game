import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {distSq,insideWorld} from '../src/geo.ts'
import {intervals} from '../src/streets-paint.ts'
import {princessBike,princessCrossing,princessLanding,princessSurface} from '../src/albert-princess.ts'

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

test('west sidewalk stays open past the old limit to both library paths',()=>{
  const a=[1412.77,381.26],b=[1441.18,423.65]
  for(const offset of [-.55,0,.55]){
    const points=[a,[1416.2,386.4],[1433.39,412.04],b].map(([x,z])=>[x+.831*offset,z-.556*offset])
    for(let j=0;j<=510;j++){
      const x=a[0]+(b[0]-a[0])*j/510+.831*offset,z=a[1]+(b[1]-a[1])*j/510-.556*offset
      assert.equal(floorType(plan.terrain,x,z),'paving')
      assert.ok(insideWorld(x,z,4),'premature boundary warning at '+[x,z])
    }
    for(let i=1;i<points.length;i++){
      const from=points[i-1],to=points[i]
      walk(from,to,140)
      walk(to,from,140)
    }
  }
  // Leave room for the walker at the wall where the second path ends.
  for(const [from,to] of [[[1433.39,412.04],[1414.86,424.25]],[b,[1430,431.34]]]){
    walk(from,to,120)
    walk(to,from,120)
  }
})

test('green bike crossing replaces the solid stripe between aligned three-dash edges',()=>{
  const changes=data.streetPlan.paint.map(princessBike).filter(Boolean)
  assert.equal(changes.length,1)
  const [north,green,outer,inner,south]=changes[0]
  assert.equal(green.kind,'green')
  assert.equal(green.w,1.64)
  assert.deepEqual(outer.dash,inner.dash)
  assert.deepEqual(outer.dash,[1,1,0])
  assert.equal(north.kind,'cycle')
  assert.equal(south.kind,'cycle')
  assert.deepEqual(north.p.at(-1),outer.p[0])
  assert.deepEqual(south.p[0],outer.p[1])
  for(const edge of [outer,inner]){
    const [span]=intervals(edge)
    assert.equal(span.parts.length,3)
    assert.ok(span.parts[2][1]>4.95&&span.parts[2][1]<5)
    for(const pt of edge.p)assert.ok(Math.abs(Math.sqrt(distSq(...pt,...green.p))-green.w/2)<.001)
  }
  for(const pt of inner.p)assert.ok(Math.sqrt(distSq(...pt,...princessCrossing[0].p))>1.2)
})
