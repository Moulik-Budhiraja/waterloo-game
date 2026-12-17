import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,plan,ground} from './world.mjs'
import {landing} from '../src/travel.ts'
import {insideWorld,nearLine} from '../src/geo.ts'
import {lawnAt} from '../src/grass.ts'
import {busway} from '../src/rail-line.ts'

test('pins choose open ground across the playable footprint, including the park extension',()=>{
  assert.equal(landing(phys,1800,0),undefined)
  assert.equal(landing(phys,NaN,NaN),undefined)
  let exact=0,moved=0,water=0,building=0
  for(let x=-1200;x<1500;x+=83)for(let z=-1190;z<1200;z+=89){
    if(!insideWorld(x,z))continue
    const q=landing(phys,x,z)
    assert.ok(q,'missing landing at '+[x,z])
    assert.ok(insideWorld(q.x,q.z,.65))
    assert.ok(!plan.at(q.x,q.z)&&!phys.wet(q.x,q.z))
    assert.ok(!phys.blocked(q.x,plan.floor(q.x,q.z)+.14,q.z,.48,1.72))
    assert.ok(Math.abs(Math.hypot(x-q.x,z-q.z)-q.offset)<1e-6)
    if(q.offset)moved++
    else exact++
    if(phys.wet(x,z))water++
    if(plan.at(x,z))building++
  }
  assert.ok(exact>300&&moved>25&&water>1&&building>10)
  assert.ok(landing(phys,1219.8,505.07).x>1200)
})
test('grass tufts keep off the terminal, paving and banks',()=>{
  let count=0
  for(let u=-53;u<=100;u+=1.5)for(let v=-8;v<27;v+=1.5)assert.equal(lawnAt(phys,...busway.world(u,v)),false)
  for(let x=12;x<=95;x+=.75)for(let z=20;z<95;z+=.75){
    if(!lawnAt(phys,x,z))continue
    count++
    assert.equal(ground.surface(x,z),1)
    assert.ok(!phys.wet(x,z)&&!plan.at(x,z))
  }
  assert.ok(count>200)
})

test('rail pins move to a clear pedestrian approach on either side of the ION fence',()=>{
  // First point is the Arts Quad map click (1054,533) at 1376 by 872.
  for(const [x,z] of [[885.7606876,411.9616815],[881.6533,415.292],[883,414],[910.8,446.9],[979.7,509.7]]){
    const q=landing(phys,x,z)
    assert.ok(q&&q.offset>0&&q.offset<20)
    for(const t of phys.tracks){
      const a=t.sample(t.nearest(q.x,q.z))
      assert.ok(Math.hypot(q.x-a.x,q.z-a.z)>4.5)
    }
    assert.ok(plan.roads.at(q.x,q.z).some(l=>
      ['foot','bike'].includes(l.type)&&nearLine(q.x,q.z,l.p,l.w/2-.48)))
    assert.equal(landing(phys,q.x,q.z).offset,0)
  }
})

test('Barrel Yards has one street name and a continuous grade across Merchant Avenue',()=>{
  const roads=plan.data.streets.filter(s=>s.name?.startsWith('Barrel Yards')&&s.type==='road')
  assert.ok(roads.length>=2)
  assert.ok(roads.every(s=>s.name==='Barrel Yards Boulevard'))
  for(const side of [-5,0,5]){
    const height=d=>plan.floor(1010.12+.5357*d+.8444*side,691.43+.8444*d-.5357*side)
    for(let d=-40;d<50;d++)assert.ok(Math.abs(height(d+1)-height(d))<.08,'grade at '+[d,side])
  }
  for(const side of [-4,0,4]){
    const height=d=>plan.floor(1010.12+.866*d+.5*side,691.43-.5*d+.866*side)
    for(let d=-58;d<58;d++)assert.ok(Math.abs(height(d+1)-height(d))<.09,'Merchant grade at '+[d,side])
  }
})

test('the park loop beside Merchant stays walkable around the bend and rejoins the surveyed bank',()=>{
  const loop=plan.data.streets.find(s=>s.type==='foot'&&s.p.some(([x,z])=>Math.hypot(x-1019.2,z-660.01)<1))
  assert.ok(loop)
  for(let i=1;i<loop.p.length;i++){
    const [x,z]=loop.p[i-1],[a,b]=loop.p[i]
    const d=Math.hypot(a-x,b-z),n=Math.ceil(d*4)
    let y=plan.floor(x,z)
    for(let j=1;j<=n;j++){
      const h=plan.floor(x+(a-x)*j/n,z+(b-z)*j/n)
      assert.ok(Math.abs(h-y)<.09*d/n)
      y=h
    }
  }
  assert.ok(Math.abs(plan.floor(1019.2,660.01)-ground.raw(1019.2,660.01))<.45)
})
