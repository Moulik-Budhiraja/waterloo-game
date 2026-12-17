import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {dietzCurb,dietzSurface,dietzStop,dropped,westDrop} from '../src/dietz-corner.ts'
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
  assert.equal(ends.filter(l=>l.length).length,4)
  assert.ok(ends.some(l=>l.at(-1)===westDrop[0]))
  assert.ok(ends.some(l=>l[0]===westDrop.at(-1)))
  assert.ok(ends.some(l=>l.at(-1)===dropped[0]))
  assert.ok(ends.some(l=>l[0]===dropped.at(-1)))
  const bars=plan.paint.filter(q=>q.w===.154&&Math.hypot(q.p[0][0]-649,q.p[0][1]-1035)<2)
  assert.equal(bars.length,2)
  for(const line of bars){
    const [{a,b}]=[...intervals(line)]
    const gap=Math.sqrt(Math.min(...dropped.slice(1).map((p,i)=>distSq(...a,dropped[i],p))))
    assert.ok(gap>.28&&gap<.55,String(gap))
    assert.equal(dietzSurface(...a),'asphalt')
    const westGap=Math.sqrt(Math.min(...westDrop.slice(1).map((p,i)=>distSq(...b,westDrop[i],p))))
    assert.ok(westGap>.32&&westGap<.55,String(westGap))
    assert.equal(dietzSurface(...b),'asphalt')
    assert.equal(dietzSurface(b[0]-.85,b[1]+.5),'concrete')
  }
  for(const p of [[652.3,1031],[654,1032],[656,1031.4]])assert.equal(dietzSurface(...p),'concrete')
  assert.equal(dietzSurface(654,1027),undefined)
})

test('west landing joins both sidewalks without a raised lip or grass across the crossing',()=>{
  const raised=data.streetPlan.curbs.flatMap(line=>[dietzCurb(line)??line])
  for(const p of [[642.17,1037.58],[643.49,1039.8],[641.16,1038.72],[640.94,1040.61]]){
    for(const line of raised)for(let i=1;i<line.length;i++)
      assert.ok(distSq(...p,line[i-1],line[i])>.85**2,'raised curb at '+p)
  }
  for(let i=0;i<=12;i++){
    const x=639.45+i*.1,z=1039.78-(x-641.06)*.595
    for(const offset of [-1.2,0,1.2])assert.equal(dietzSurface(x,z+offset),'concrete')
  }
  const post=data.streetPlan.posts.find(([x,z,,kind])=>kind==='stop'&&Math.hypot(x-641,z-1037)<1)
  assert.equal(dietzSurface(...dietzStop(...post)),'concrete')
  const p=[639.6,1040.65]
  for(const q of [[654.17,1031.98],[628,1047.53],[639.62,1035.49]])
    assert.ok(Math.max(walk(p,q,100),walk(q,p,100))<80)
})
