import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {dietzCurb,dietzSurface,dropped} from '../src/dietz-corner.ts'
import {intervals} from '../src/streets-paint.ts'
import {distSq} from '../src/geo.ts'
import {landing} from '../src/travel.ts'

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

test('Dietz North and the adjoining Erb walk remain open in both directions',()=>{
  const a=[642.4,1030.497],b=[650.518,1044.574]
  assert.deepEqual([walk(a,b,66),walk(b,a,66)],[11,11])
  assert.equal(landing(phys,...b)?.offset,0)
  for(const [p,q] of [[[645,1037.43],[654.17,1031.98]],[[654.17,1031.98],[670,1022.56]],[[650.29,1027.52],[654.17,1031.98]]]){
    assert.ok(Math.max(walk(p,q,80),walk(q,p,80))<100)
  }
})

test('both crossing lines terminate at the flush arc between the two raised curbs',()=>{
  const plan=data.streetPlan
  const ends=plan.curbs.map(dietzCurb).filter(Boolean)
  assert.equal(ends.length,2)
  assert.ok(ends.some(l=>l.at(-1)===dropped[0]))
  assert.ok(ends.some(l=>l[0]===dropped.at(-1)))
  const bars=plan.paint.filter(q=>q.w===.154&&Math.hypot(q.p[0][0]-649,q.p[0][1]-1035)<2)
  assert.equal(bars.length,2)
  for(const line of bars){
    const [{a,b}]=[...intervals(line)]
    const gap=Math.sqrt(Math.min(...dropped.slice(1).map((p,i)=>distSq(...a,dropped[i],p))))
    assert.ok(gap>.28&&gap<.55,String(gap))
    assert.equal(dietzSurface(...a),'asphalt')
    assert.deepEqual(b,line.p[1])
  }
  for(const p of [[652.3,1031],[654,1032],[656,1031.4]])assert.equal(dietzSurface(...p),'concrete')
  assert.equal(dietzSurface(654,1027),undefined)
})
