import {parametric} from '../tools/streets-drives.mjs'
import {distSq} from '../src/geo.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,phys,plan} from './world.mjs'
import {cornerBars,cornerDrop,lakeCurb,southeastCurb} from '../src/columbia-corner.ts'
import {curb} from '../src/streets.ts'

test('lake corner has concrete behind the curb, asphalt ahead and two lowered ends',()=>{
  const sections=[]
  curb({plan,add(x,z,draw){
    draw({quad(a,b,c,d){sections.push([a,b,c,d])}})
  }},lakeCurb)
  const rise=([x,y,z])=>y-ground.at(x,z)
  assert.ok(rise(sections[2][0])<.015)
  assert.ok(rise(sections.at(-3)[1])<.015)
  assert.ok(Math.abs(rise(sections[32][0])-.145)<.001)
  for(const [x,z] of lakeCurb.slice(1,-1)){
    assert.equal(ground.surface(x,z-.8),3)
    assert.equal(ground.surface(x,z+.8),5)
  }
})

function walk(a,b,n){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((k,j)=>k+(b[j]-k)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    max=Math.max(max,Math.abs(plan.floor(r,s)-y))
    x=r;z=s
  }
  return Math.ceil(max*1000)
}

test('Columbia approach and adjacent Westmount turn remain open both ways',t=>{
  const start=[-1208.037,-118.573],end=[-1291.561,-77.109]
  const steps=[walk(start,end,374),walk(end,start,374)]
  t.diagnostic('374 points each way, maximum step in mm '+steps.join(', '))
  assert.ok(Math.max(...steps)<=9)
  const bend=[end,[-1296.61,-74.83],[-1300.01,-74.59],[-1303.06,-76.67],[-1305.64,-75.31]]
  for(let i=1;i<bend.length;i++){
    const a=bend[i-1],b=bend[i]
    assert.ok(Math.max(walk(a,b,32),walk(b,a,32))<100)
  }
})

test('the Columbia ladder joins the southeast paths clear of the signal',()=>{
  const start=[-1270.57,-54.11],end=[-1291.05,-75.74]
  for(const offset of [-.75,0,.75]){
    const shift=([x,z])=>[x+.726*offset,z-.687*offset]
    const a=shift(start),b=shift(end)
    for(let i=0;i<=300;i++){
      const [x,z]=a.map((v,j)=>v+(b[j]-v)*i/300)
      assert.notEqual(ground.surface(x,z),1,`grass at ${x},${z}`)
    }
    assert.ok(Math.max(walk(a,b,301),walk(b,a,301))<100)
  }
  assert.equal(ground.surface(-1272.4,-56),5)
  const [x,z]=[-1268.35,-55.35]
  assert.ok(phys.blocked(x,plan.floor(x,z)+.14,z))
  for(const next of [[-1265.8,-60.63],[-1268.28,-47.47]]){
    walk(start,next,81)
    walk(next,start,81)
  }
})

test('both southeast ladders start on asphalt at the shared dropped curb',()=>{
  const lines=plan.data.streetPlan.curbs.map(southeastCurb).filter(Boolean)
  assert.equal(lines.filter(l=>!l.length).length,1)
  assert.ok(lines.some(l=>l.at(-1)===cornerDrop[0]))
  assert.ok(lines.some(l=>l[0]===cornerDrop.at(-1)))
  assert.equal(ground.surface(-1275.6,-59.21),5)
  assert.equal(ground.surface(-1269.8,-52.5),3)
  const centers=cornerBars.map(({p:[[x,z],[u,v]]})=>{
    for(let i=0;i<=20;i++)assert.equal(ground.surface(x+(u-x)*i/20,z+(v-z)*i/20),5)
    return [(x+u)/2,(z+v)/2]
  })
  for(const [x,z] of [[-1272,-54.9],[-1272.35,-52.2]]){
    assert.ok(centers.some(([u,v])=>Math.hypot(x-u,z-v)<.45))
  }
})

test('Westmount has no grass gap between the southeast landing and the opposite approach',()=>{
  for(const offset of [-.75,0,.75]){
    const shift=([x,z])=>[x+.495*offset,z+.869*offset]
    const a=shift([-1270.90,-52.33]),b=shift([-1292.59,-39.97])
    for(let i=0;i<=500;i++){
      const [x,z]=a.map((v,j)=>v+(b[j]-v)*i/500)
      assert.ok([3,5].includes(ground.surface(x,z)),[x,z].join(','))
    }
    assert.ok(Math.max(walk(a,b,501),walk(b,a,501))<100)
  }
})

test('the last Westmount stripe leads onto the southwest concrete path',()=>{
  for(const offset of [0,-.75,.75]){
    const shift=([x,z])=>[x+.393*offset,z+.919*offset]
    const a=shift([-1292.59,-39.97]),b=shift([-1298.2,-37.57])
    for(let i=0;i<=250;i++){
      const [x,z]=a.map((v,j)=>v+(b[j]-v)*i/250)
      assert.ok([3,5].includes(ground.surface(x,z)),[x,z].join(','))
    }
    assert.equal(ground.surface(...shift([-1297,-38.08])),3)
    assert.ok(Math.max(walk(a,b,251),walk(b,a,251))<100)
  }
  const last=plan.data.streetPlan.paint.find(({p})=>p[0][0]===-1294.49&&p[0][1]===-38.6)
  for(const offset of [-last.w/2,0,last.w/2]){
    for(let i=0;i<=50;i++){
      const [x,z]=last.p[0].map((v,j)=>v+(last.p[1][j]-v)*i/50)
      assert.equal(ground.surface(x+.85*offset,z-.527*offset),5)
    }
  }
  const next=[-1301.92,-38.7]
  walk([-1298.2,-37.57],next,60)
  walk(next,[-1298.2,-37.57],60)
})

test('the Westmount stop bar and lane ends stay clear of the ladder',()=>{
  const paint=plan.data.streetPlan.paint
  const [a,b]=paint.find(({p})=>p[0][0]===-1285.56&&p[0][1]===-41.34).p
  let lanes=0
  for(const drive of plan.data.drives){
    if(drive.name!=='Westmount Road North')continue
    const route=parametric(drive.p)
    for(const [s] of drive.stops){
      const point=route.at(s)
      if(Math.hypot(point[0]+1281,point[1]+44)>8)continue
      assert.ok(distSq(...point,a,b)<.035**2)
      lanes++
    }
  }
  assert.equal(lanes,2)
  const ends=paint.filter(({p,kind})=>['white','cycle'].includes(kind)&&
    p.length>2&&Math.hypot(p[0][0]+1280,p[0][1]+44)<5)
  assert.equal(ends.length,3)
  for(const {p} of ends)assert.ok(distSq(...p[0],a,b)<.01)
  for(const bar of [...paint,...cornerBars]){
    if(bar.kind!=='cross'||!bar.p.some(([x,z])=>Math.hypot(x+1281,z+46)<8))continue
    for(const point of bar.p)assert.ok(distSq(...point,a,b)>1.4**2)
  }
})
