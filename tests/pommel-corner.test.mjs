import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,plan} from './world.mjs'
import {pommelCurb,pommelDrop,pommelPost,pommelSurface} from '../src/pommel-corner.ts'
import {distSq} from '../src/geo.ts'
import {intervals} from '../src/streets-paint.ts'
import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'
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

test('Pommel Gate to Old Post and the adjoining sidewalks remain open both ways',()=>{
  const a=[-1213.257,128.488],b=[-1283.696,245.118],east=[-1273.38,253.62]
  assert.deepEqual([walk(a,b,546),walk(b,a,546)],[13,13])
  assert.equal(landing(phys,...b)?.offset,0)
  for(const [p,q] of [[b,east],[east,[-1225.25,290.27]],[b,[-1301.21,231.16]]]){
    assert.ok(Math.max(walk(p,q,260),walk(q,p,260))<100)
  }
})

test('the west crossing lands on a flush concrete fan with both posts on the verge',()=>{
  const setback=Math.sqrt(Math.min(...pommelDrop.slice(1).map((p,i)=>distSq(-1283.696,245.118,pommelDrop[i],p))))
  assert.ok(Math.abs(setback-1.64)<.1)
  const lines=data.streetPlan.curbs.map(pommelCurb).filter(Boolean)
  assert.equal(lines.length,3)
  assert.ok(lines.some(l=>!l.length))
  assert.ok(lines.some(l=>l.at(-1)===pommelDrop[0]))
  assert.ok(lines.some(l=>l[0]===pommelDrop.at(-1)))
  for(const p of [[-1285,246.6],[-1284,246.5],[-1283,246.4],[-1282.2,246]]){
    assert.equal(pommelSurface(...p),'concrete')
    assert.equal(floorType(ground,...p),'paving')
    assert.equal(lawnAt(phys,...p),false)
  }
  const posts=data.streetPlan.posts.map(([x,z])=>pommelPost(x,z)).filter(Boolean)
  assert.equal(posts.length,2)
  for(const p of posts)assert.equal(pommelSurface(...p),undefined)
  const paint=data.streetPlan.paint.filter(q=>q.w===.154&&Math.hypot(q.p[0][0]+1275,q.p[0][1]-252)<2)
  assert.equal(paint.length,2)
  for(const line of paint){
    const [{a,b}]=[...intervals(line)]
    assert.deepEqual(a,line.p[0])
    assert.ok(b[0]<line.p[1][0]-1)
    assert.equal(pommelSurface(...b),'asphalt')
  }
})
