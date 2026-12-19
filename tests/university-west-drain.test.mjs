import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {universityDrain} from '../src/streets-data.ts'
import {local} from '../src/geo.ts'

test('one single grate follows the west curb without touching the rising lip',()=>{
  const posts=universityDrain(data.streetPlan.posts)
  assert.equal(universityDrain(posts),posts)
  const drains=posts.filter(([x,z,,kind])=>kind==='drain'&&Math.hypot(x-176,z-1230)<2)
  assert.equal(drains.length,1)
  const [x,z,a,,label]=drains[0]
  assert.notEqual(label,'double')
  const line=data.streetPlan.curbs.find(l=>l.some(([u,v])=>u===175.04&&v===1228.02))
  const i=line.findIndex(([u,v])=>u===175.04&&v===1228.02)
  const [u,v]=line[i],[endX,endZ]=line[i+1]
  const angle=Math.atan2(v-endZ,endX-u)
  assert.ok(Math.abs(angle-a)<.001)
  for(const along of [-.328,.328])for(const across of [-.266,.266]){
    const [X,Z]=local(x,z,a,along,across)
    const offset=-(X-u)*Math.sin(angle)-(Z-v)*Math.cos(angle)
    assert.ok(offset>.042&&offset<.60)
  }
  assert.ok(posts.some(([x,z,,kind])=>kind==='drain'&&x===193.58&&z===1225.18))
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

test('University west approach, continuation and gutter stay open both ways',t=>{
  for(const [a,b,n,limit] of [
    [[169.03,1215.23],[171.776,1227.937],53,4],
    [[171.79,1228],[177.55,1258.18],124,15],
    [[175.38,1228.06],[176.40,1231.92],17,15]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(steps.join('/')+' mm')
    assert.ok(Math.max(...steps)<=limit)
  }
})
