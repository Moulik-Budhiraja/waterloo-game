import {fountainLanding,fountainPaint} from '../src/fountain-spring.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {data,plan,phys} from './world.mjs'
import {distSq} from '../src/geo.ts'
import {intervals} from '../src/streets-paint.ts'

test('west Fountain crossing has unequal returns and clears both drains',()=>{
  const {paint,posts,curbs}=data.streetPlan
  const changes=paint.filter(item=>fountainPaint(item)!==item).map(fountainPaint)
  assert.equal(changes.length,3)
  const stop=changes.find(item=>item.w===.60)
  const bars=changes.filter(item=>item.w===.10)
    .flatMap(item=>[...intervals(item)]).sort((a,b)=>a.a[0]-b.a[0])
  assert.equal(bars.length,2)
  const [outer,inner]=bars
  assert.ok(Math.abs(inner.parts[0][1]-10.96)<.04)
  assert.ok(Math.abs(outer.parts[0][1]-6.09)<.04)
  for(const pt of [outer.a,outer.b])assert.ok(Math.abs(Math.sqrt(distSq(...pt,inner.a,inner.b))-2.60)<.01)
  for(const pt of stop.p)assert.ok(Math.abs(Math.sqrt(distSq(...pt,outer.a,outer.b))-1.35)<.02)
  const drains=posts.filter(([x,z,,kind])=>kind==='drain'&&Math.hypot(x-1301,z-113)<5)
  assert.equal(drains.length,2)
  for(const {p:[a,b],w} of changes){
    for(const [x,z] of drains)assert.ok(Math.sqrt(distSq(x,z,a,b))>.43+w/2)
    for(let i=0;i<=100;i++){
      const [x,z]=a.map((c,k)=>c+(b[k]-c)*i/100)
      for(const line of curbs)for(let j=1;j<line.length;j++){
        if(Math.abs(line[j][0]-x)<10&&Math.abs(line[j][1]-z)<10)
          assert.ok(distSq(x,z,line[j-1],line[j])>(.358+w/2)**2,[x,z].join())
      }
    }
  }
})

test('Fountain sidewalk, crossing and opposite walk stay open both ways',t=>{
  for(const [a,b,n,limit=.025] of [
    [[1316.788,186.865],[1303.665,117.852],282],
    [[1303.63,117.67],[1301.76,107.93],51],
    [[1313.31,116.09],[1311.46,106.29],51],
    [[1302.08,118],[1259.52,125.65],175,.026]
  ])for(const [start,end] of [[a,b],[b,a]]){
    let [x,z]=start,max=0
    for(let i=1;i<n;i++){
      const [u,v]=start.map((c,j)=>c+(end[j]-c)*i/(n-1))
      const y=plan.floor(x,z),[X,Z]=phys.move(x,z,y,u-x,v-z)
      assert.ok(Math.hypot(X-u,Z-v)<.005&&!phys.wet(X,Z)&&!phys.blocked(X,y+.14,Z),[u,v].join())
      max=Math.max(max,Math.abs(plan.floor(X,Z)-y))
      x=X;z=Z
    }
    t.diagnostic(start+' to '+end+' max mm '+Math.ceil(max*1000))
    assert.ok(max<=limit)
  }
})

test('both west returns are flush across the sidewalk and join the tapered curbs',()=>{
  const parts=data.streetPlan.curbs.map(fountainLanding).filter(Boolean)
  assert.equal(parts.length,4)
  for(const north of [true,false]){
    const pair=parts.filter(({flush})=>(flush[0][1]<112)===north)
    const {flush,raised}=pair.find(p=>p.raised)
    const turn=pair.find(p=>!p.raised).flush
    assert.deepEqual(north?turn.at(-1):turn[0],north?flush[0]:flush[1])
    assert.deepEqual(north?flush[1]:flush[0],north?raised[0]:raised.at(-1))
    const walkX=north?1301.76:1303.63
    const xs=[...turn,...flush].map(([x])=>x)
    assert.ok(Math.min(...xs)<walkX-.9&&Math.max(...xs)>walkX+.7)
  }
})
