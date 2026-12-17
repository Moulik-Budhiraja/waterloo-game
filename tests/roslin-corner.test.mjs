import test from 'node:test'
import assert from 'node:assert/strict'
import {data,phys,plan,site} from './world.mjs'
import {roslinCurb,roslinDrop,roslinSurface} from '../src/roslin-corner.ts'
import {intervals} from '../src/streets-paint.ts'
import {nearLine} from '../src/geo.ts'

test('Roslin North has a continuous lowered return between both raised ends',()=>{
  const {curbs,paint}=data.streetPlan
  const ends=curbs.map(roslinCurb).filter(Boolean)
  assert.equal(ends.length,2)
  assert.ok(ends.some(line=>line.at(-1)===roslinDrop[0]))
  const north=ends.find(line=>line[0]===roslinDrop.at(-1))
  assert.ok(north)
  assert.ok(!site.lamps.some(q=>nearLine(q.x,q.z,roslinDrop,.6)||nearLine(q.x,q.z,north,.6)))
  const stripes=paint.filter(({p})=>[812.8,814.08].includes(p[0][0])&&Math.abs(p[0][1]-937)<2)
  assert.equal(stripes.length,2)
  for(const item of stripes){
    const [{a,b,parts}]=[...intervals(item)]
    assert.deepEqual(b,item.p[1])
    assert.ok(nearLine(...a,roslinDrop,.55)&&!nearLine(...a,roslinDrop,.35))
    assert.equal(roslinSurface(...a),'asphalt')
    assert.ok(parts[0][1]>9.3)
  }
  for(const p of [[813.2,932.7],[815,933.9],[816.7,934.5],[818.3,934.2],[820.4,933.45]])
    assert.equal(roslinSurface(...p),'concrete',p.join())
  assert.equal(roslinSurface(810.5,931.85),'asphalt')
  assert.equal(roslinSurface(818,937),'asphalt')
  assert.equal(roslinSurface(817.74,932.96),undefined)
})

function walk(points){
  let max=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],y=plan.floor(x,z)
    const [u,v]=phys.move(x,z,y,a-x,b-z)
    assert.ok(Math.hypot(u-a,v-b)<.005&&!phys.wet(u,v)&&!phys.blocked(u,y+.14,v),points[i].join())
    max=Math.max(max,Math.abs(plan.floor(u,v)-y))
  }
  return Math.ceil(max*1000)
}

test('approach, crossing to Erb and Roslin sidewalk stay open both ways',t=>{
  for(const [route,limit] of [
    [[[807.873,935.043],[815.269,947.514]],6],
    [[[804.07,942.46],[816.7,935.28],[822,932.13],[826,929.75]],25],
    [[[810.94,927.92],[813.37,932.03],[815.21,933.54],[816.7,934.28]],20]
  ]){
    const points=[route[0]]
    for(const [i,[a,b]] of route.slice(1).entries()){
      const [x,z]=route[i],n=Math.round(Math.hypot(a-x,b-z)*4)
      for(let j=1;j<=n;j++)points.push([x+(a-x)*j/n,z+(b-z)*j/n])
    }
    const steps=[walk(points),walk(points.reverse())]
    t.diagnostic(points.length+' points, maximum steps in mm '+steps.join('/'))
    assert.ok(Math.max(...steps)<=limit)
  }
})
