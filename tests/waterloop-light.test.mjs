import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Air} from '../src/horizon.ts'
import {distSq,segments} from '../src/geo.ts'
import {Physics} from '../src/physics.ts'
import {CampusProps} from '../src/site.ts'
import {data,labels,phys,plan,site} from './world.mjs'

test('Waterloop light 1074 stands and shines on the rail side of the bend',()=>{
  const x=-267.07,z=-1168.35
  const blocked=(a,b)=>phys.outdoor.blocked(a,plan.floor(a,b)+.14,b,.05,1.7)
  assert.ok(blocked(x,z))
  assert.ok(!blocked(-272.325,-1165.172))
  assert.ok(!site.lamps.some(q=>Math.hypot(q.x-x,q.z-z)<10))
  const air=new Air()
  new CampusProps(new Physics(plan),{...labels,air},new Group())
  assert.ok(air.illumination(-269.90,-1167.88)>.54)
  for(const r of data.streets)if(r.name==='Waterloop'||r.type==='rail'){
    const clearance=r.type==='rail'?15:.65
    for(const [a,b] of segments(r.p))
      assert.ok(distSq(x,z,a,b)>(r.w/2+.309+clearance)**2)
  }
})

function walk(a,b,n){
  let [x,z]=a,step=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((q,j)=>q+(b[j]-q)*i/(n-1))
    const y=plan.floor(x,z)
    ;[x,z]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(x-u,z-v)<.005&&!phys.wet(x,z)&&!phys.blocked(x,y+.14,z))
    step=Math.max(step,Math.abs(plan.floor(x,z)-y))
  }
  return Math.ceil(step*1000)
}

test('the 67-point approach and both edges past the footing stay open in both directions',()=>{
  const a=[-264.404,-1140.603],b=[-268.036,-1156.698]
  assert.ok(Math.max(walk(a,b,67),walk(b,a,67))<=9)
  for(const offset of [-1.45,0,1.45]){
    const c=[-268.05+offset,-1156.76],d=[-276.59+offset,-1208.02]
    assert.ok(Math.max(walk(c,d,210),walk(d,c,210))<=100)
  }
})
