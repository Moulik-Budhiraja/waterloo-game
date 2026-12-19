import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'

// Metres southeast along Albert, then northeast toward 392.
const point=(s,t)=>[443.585+.465*s+.885*t,-1179.168+.885*s-.465*t]

function both(t,a,b,n,limit){
  const steps=[]
  for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start,max=0
    for(let i=1;i<n;i++){
      const [u,v]=start.map((p,j)=>p+(end[j]-p)*i/(n-1))
      const y=plan.floor(x,z)
      const [r,s]=phys.move(x,z,y,u-x,v-z)
      assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
      max=Math.max(max,Math.abs(plan.floor(r,s)-y))
      x=r;z=s
    }
    steps.push(Math.ceil(1000*max))
  }
  t.diagnostic(n+' points each way, max steps (mm) '+steps.join(', '))
  assert.ok(Math.max(...steps)<=limit)
}

test('Albert sidewalk and adjoining stretch toward Cardill stay open',t=>{
  both(t,[518.172,-1037.052],point(0,0),643,15)
  both(t,point(0,0),point(-4,0),17,30)
})

test('392 Albert south walk joins the sidewalk and turns behind the planting bed',t=>{
  for(const s of [9.5,10.25,11.2]){
    for(let d=0;d<=5.5;d+=.125)assert.equal(ground.surface(...point(s,d)),3,'concrete at '+[s,d])
  }
  for(let s=1;s<=10;s+=.125)assert.equal(ground.surface(...point(s,4)),3)
  for(const s of [5,8,12.3])assert.equal(ground.surface(...point(s,2)),1)
  both(t,point(10.25,0),point(10.25,5.5),23,30)
  both(t,point(10.25,4),point(1,4),38,30)
})

test('Cardill crossing meets the full Albert walk without a grass break',t=>{
  const approach=(d,u=0)=>[432.31-.449*d+.894*u,-1200.65-.894*d-.449*u]
  for(const u of [-.55,0,.55]){
    for(let d=-.5;d<=2.75;d+=.0625)assert.equal(ground.surface(...approach(d,u)),3)
    assert.equal(ground.surface(...approach(3.5,u)),5)
    both(t,approach(-4,u),approach(11.7,u),81,30)
  }
  for(const u of [-1.6,1.6])assert.equal(ground.surface(...approach(1.85,u)),1)
})

test('392 Albert has paired glazing at sidewalk grade beneath a projecting canopy',async()=>{
  const {citySkin}=await import('../src/city-skin.ts')
  const {Batch,GLASS}=await import('../src/mesh.ts')
  const {local}=await import('../src/geo.ts')
  const layout=plan.layouts.find(l=>l.b.id===309809145)
  const e=layout.edges[0]
  const [x,z]=local(e.x,e.z,e.yaw,5.65,.45)
  const grade=plan.floor(x,z)
  for(const near of [false,true]){
    const m=new Batch()
    citySkin(m,layout,plan,{},near)
    const vertices=[]
    for(let i=0;i<m.kinds.length;i++){
      const [a,y,b]=m.positions.slice(3*i,3*i+3)
      const [u,v]=local(0,0,-e.yaw,a-x,b-z)
      vertices.push({u,v,h:y-grade,kind:m.kinds[i]})
    }
    for(const side of [-1,1]){
      assert.ok(vertices.some(p=>p.kind===GLASS&&Math.abs(p.u-side)<.1&&p.h>0&&p.h<.3&&p.v>-.45))
      assert.ok(vertices.some(p=>Math.abs(p.u)<16&&p.u*side>3&&p.h>2.6&&p.h<3.2&&p.v>1.2))
    }
  }
})
