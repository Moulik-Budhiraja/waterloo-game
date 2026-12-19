import test from 'node:test'
import assert from 'node:assert/strict'
import {data,phys,plan} from './world.mjs'
import {dunbarLine} from '../src/streets.ts'
import {intervals} from '../src/streets-paint.ts'

test('Dunbar South centreline runs from the stop bar down the middle of the road',()=>{
  const bar=data.streetPlan.paint.find(({p})=>p[0][0]===905.89&&p[0][1]===907.92)
  const [line]=[...intervals(dunbarLine)]
  assert.equal(dunbarLine.kind,'yellow')
  assert.equal(dunbarLine.w,.12)
  assert.deepEqual(line.parts.length,1)
  assert.ok(Math.abs(line.parts[0][1]-15)<.03)
  assert.ok(Math.abs(Math.hypot(line.a[0]-bar.p[0][0],line.a[1]-bar.p[0][1])-bar.w/2)<.01)
  const road=data.streets.find(s=>s.name==='Dunbar Road South')
  const [[u,v],[x,z]]=road.p.slice(-2)
  for(const [a,b] of [line.a,line.b]){
    assert.ok(Math.abs((a-x)*(v-z)-(b-z)*(u-x))/Math.hypot(u-x,v-z)<.06)
    assert.ok(Math.hypot(a-913.27,b-899.638)<25)
  }
})

test('Erb approach and adjoining Dunbar crossing remain open both ways',t=>{
  for(const [start,end,n] of [
    [[974.926,862.455],[913.27,899.638],288],
    [[910.85,902.36],[898.28,909.87],59]
  ]){
    const points=Array.from({length:n+1},(_,i)=>start.map((a,j)=>a+(end[j]-a)*i/n))
    for(const route of [points,points.toReversed()]){
      let max=0
      for(let i=1;i<route.length;i++){
        const [x,z]=route[i-1],[a,b]=route[i],y=plan.floor(x,z)
        const [u,v]=phys.move(x,z,y,a-x,b-z)
        assert.ok(Math.hypot(u-a,v-b)<.005&&!phys.wet(u,v)&&!phys.blocked(u,y+.14,v),route[i].join())
        max=Math.max(max,Math.abs(plan.floor(u,v)-y))
      }
      t.diagnostic(route.length+' points, maximum step '+Math.round(max*1000)+' mm')
      assert.ok(max<.025)
    }
  }
})
