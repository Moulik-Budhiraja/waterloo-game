import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,plan} from './world.mjs'
import {albertPoint,albertSeparator,separatorPaint} from '../src/albert-separator.ts'

test('Albert separator has a narrow tail and raised flared nose inside the paint',()=>{
  const tops=[]
  albertSeparator({plan,physics:{outdoor:{circle(){}}},add(x,z,draw){
    draw({post(){},quad(...points){
      if(points.slice(0,4).every(([x,y,z])=>Math.abs(y-ground.at(x,z)-.145)<.001))tops.push(points.slice(0,4))
    }})
  }})
  const width=([a,,,b])=>Math.hypot(a[0]-b[0],a[2]-b[2])
  assert.ok(width(tops[2])<.36)
  assert.ok(width(tops[10])>1.34)
  const [x,,z]=tops[0][0],[u,,v]=tops.at(-1)[1]
  assert.ok(Math.abs(Math.hypot(x-u,z-v)-8.9)<.1)
  const paint=data.streetPlan.paint.map(separatorPaint).filter(Boolean)
  assert.equal(data.streetPlan.paint.length-paint.length,2)
  assert.ok(paint.some(line=>line.p.some(([x,z])=>Math.hypot(x-461.9,z+1132.58)<.2)))
})

function walk(a,b,n){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((k,j)=>k+(b[j]-k)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    max=Math.max(max,Math.abs(plan.floor(r,s)-y))
    x=r;z=s
  }
  return Math.ceil(max*1000)
}
test('Albert approach, bicycle lane past both tips and parallel sidewalk stay open',t=>{
  for(const [a,b,n,limit] of [
    [[510.714,-1040.815],[467.481,-1122.873],372,9],
    [albertPoint(2.68,16),albertPoint(2.68,-17),133,100],
    [albertPoint(7.35,16),albertPoint(7.35,-17),133,100]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(n+' points each way, maximum step in mm '+steps.join(', '))
    assert.ok(Math.max(...steps)<=limit)
  }
})

test('marker is solid and the island stays clear of Albert vehicle paths',()=>{
  const [x,z]=albertPoint(1.11,3.31)
  assert.ok(phys.blocked(x,plan.floor(x,z)+.14,z))
  const offsets=data.drives.filter(d=>d.name==='Albert Street').flatMap(d=>d.p)
    .filter(([a,b])=>Math.hypot(a-458,b+1136)<9)
    .map(([a,b])=>.881*(a-457.95)-.473*(b+1135.68))
  assert.ok(offsets.length>0&&Math.max(...offsets)<-1.39)
})
