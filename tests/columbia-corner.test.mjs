import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'
import {lakeCurb} from '../src/columbia-corner.ts'
import {curb} from '../src/streets.ts'

test('lake corner has concrete behind the curb, asphalt ahead and two lowered ends',()=>{
  const sections=[]
  curb({plan,add(x,z,draw){
    draw({quad(a,b,c,d){sections.push([a,b,c,d])}})
  }},lakeCurb)
  const rise=([x,y,z])=>y-ground.at(x,z)
  assert.ok(rise(sections[2][0])<.015)
  assert.ok(rise(sections.at(-3)[1])<.015)
  assert.ok(Math.abs(rise(sections[32][0])-.145)<.001)
  for(const [x,z] of lakeCurb.slice(1,-1)){
    assert.equal(ground.surface(x,z-.8),3)
    assert.equal(ground.surface(x,z+.8),5)
  }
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

test('Columbia approach and adjacent Westmount turn remain open both ways',t=>{
  const start=[-1208.037,-118.573],end=[-1291.561,-77.109]
  const steps=[walk(start,end,374),walk(end,start,374)]
  t.diagnostic('374 points each way, maximum step in mm '+steps.join(', '))
  assert.ok(Math.max(...steps)<=9)
  const bend=[end,[-1296.61,-74.83],[-1300.01,-74.59],[-1303.06,-76.67],[-1305.64,-75.31]]
  for(let i=1;i<bend.length;i++){
    const a=bend[i-1],b=bend[i]
    assert.ok(Math.max(walk(a,b,32),walk(b,a,32))<100)
  }
})

test('the Columbia ladder joins the southeast paths clear of the signal',()=>{
  const start=[-1270.57,-54.11],end=[-1291.05,-75.74]
  for(const offset of [-.75,0,.75]){
    const shift=([x,z])=>[x+.726*offset,z-.687*offset]
    const a=shift(start),b=shift(end)
    for(let i=0;i<=300;i++){
      const [x,z]=a.map((v,j)=>v+(b[j]-v)*i/300)
      assert.notEqual(ground.surface(x,z),1,`grass at ${x},${z}`)
    }
    assert.ok(Math.max(walk(a,b,301),walk(b,a,301))<100)
  }
  assert.equal(ground.surface(-1272.4,-56),3)
  const [x,z]=[-1273.36,-59.74]
  assert.ok(phys.blocked(x,plan.floor(x,z)+.14,z))
  for(const next of [[-1265.8,-60.63],[-1268.28,-47.47]]){
    walk(start,next,81)
    walk(next,start,81)
  }
})
