import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys} from './world.mjs'
import {Walker} from '../src/physics.ts'
import {curb} from '../src/streets.ts'
import {distSq,segments} from '../src/geo.ts'
import {reconstruct} from '../tools/streets.mjs'

// First and last triangle centroids on the registered spring 2026 image,
// 10 px/m with island centre at (750,750). Last pair points upstream.
const rows=[
  ['north entry',409,270,452,257,6,-.3,-.95],
  ['north exit',667,334,701,292,7,.78,.63],
  ['east entry',1231,433,1238,469,5,.98,-.19],
  ['east exit',1166,653,1211,682,7,-.54,.84],
  ['south entry',1050,1251,1093,1237,6,.3,.95],
  ['south exit',805,1221,840,1179,7,-.77,-.64],
  ['west entry',259,1039,265,1075,5,-.99,.16],
  ['west exit',293,823,338,854,7,.57,-.82]
]
const rebuilt=reconstruct({streets:[],props:[]}).streetPlan
const near=([x,z])=>Math.hypot(x+640.35,z+1110.24)<65
const edges=data.streetPlan.curbs.filter(p=>p.some(near)).flatMap(p=>[...segments(p)])
for(const [name,plan] of [['stored',data.streetPlan],['rebuilt',rebuilt]]){
  const marks=plan.paint.filter(l=>l.kind==='yield'&&near(l.p[0]))
  for(const [leg,a,b,c,d,n,u,v] of rows)test(name+' Graham '+leg,()=>{
    const points=marks.map(({p})=>p.slice(0,3)).map(p=>{
      const [x,z]=[0,1].map(k=>p.reduce((s,q)=>s+q[k],0)/3)
      return {p,x:750+10*(x+640.35),y:750+10*(z+1110.24)}
    }).filter(({x,y})=>Math.hypot(x-(a+c)/2,y-(b+d)/2)<34)
    assert.equal(points.length,n)
    const along=({x,y})=>x*(c-a)+y*(d-b)
    points.sort((p,q)=>along(p)-along(q))
    for(const [i,{p,x,y}] of points.entries()){
      const t=i/(n-1)
      assert.ok(Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<(leg==='east exit'?7:2))
      const [tip,l,r]=p
      assert.ok((tip[0]-(l[0]+r[0])/2)*u+(tip[1]-(l[1]+r[1])/2)*v>.7)
      for(const q of p){
        assert.equal(ground.surface(...q),5,'Off asphalt '+q)
        assert.ok(!edges.some(([a,b])=>distSq(...q,a,b)<.36**2),'Gutter '+q)
      }
    }
    const first=points[0],last=points.at(-1)
    assert.ok(Math.abs(Math.atan2(last.y-first.y,last.x-first.x)-Math.atan2(d-b,c-a))<.04)
  })
}

test('Graham east exit is flush between raised shoulders and walkable both ways',()=>{
  const centre=[-589.57,-1122.80]
  const line=data.streetPlan.curbs.find(p=>p.some(([x,z])=>Math.hypot(x-centre[0],z-centre[1])<.2))
  const heights=[]
  curb({plan:{terrain:ground},add(x,z,draw){
    draw({quad(...args){for(const [x,y,z] of args.slice(0,4))
      heights.push([Math.hypot(x-centre[0],z-centre[1]),y-ground.at(x,z)])}})
  }},line)
  const peak=(a,b)=>Math.max(...heights.filter(([r])=>r>=a&&r<b).map(q=>q[1]))
  assert.ok(peak(0,1.6)>.005&&peak(0,1.6)<.018)
  assert.ok(peak(3.5,4)>.14)
  const w=new Walker(),start=[-595,-1126.75]
  w.teleport(start[0],phys.height(...start),start[1],0)
  for(const [x,z] of [[-587,-1121],start]){
    const distance=()=>Math.hypot(w.x-x,w.z-z)
    for(let i=0;i<440&&distance()>.06;i++){
      w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-x,w.z-z),phys)
      assert.ok(w.grounded&&Math.abs(w.y-ground.at(w.x,w.z))<.015)
    }
    assert.ok(distance()<.06)
  }
})

test('south lane divider keeps a clear gap before the yield tips',()=>{
  for(const plan of [data.streetPlan,rebuilt]){
    const divider=plan.paint.find(l=>l.w===.121&&l.p.some(([x,z])=>Math.hypot(x+607,z+1057.1)<.1))
    const [x,z]=divider.p.at(-1)
    assert.ok(Math.hypot(x+607,z+1057.1)<.1)
  }
})
