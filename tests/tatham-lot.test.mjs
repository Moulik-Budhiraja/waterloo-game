import {pavingMasks} from '../src/paving-rings.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {aisle,dividers,flush,kerbs,lotAt,lotGround,lotMask,lotUv,parkedCars,plates,posts,replaces,symbols} from '../src/tatham-lot.ts'
import {kerbs as drive} from '../src/tatham-drive.ts'
import {lawnAt} from '../src/grass.ts'
import {floorType} from '../src/sound.ts'
import {Walker} from '../src/physics.ts'
import {data,phys,plan,site} from './world.mjs'

// Corners from the university's 2025 stall survey, in game metres.
const official=[[[85.82,129.72],[89.07,128.12]],[[90.51,127.41],[93.76,125.81]],[[93.77,125.8],[96.4,124.52]],[[96.4,124.52],[99.13,123.16]]]
const go=(a,b,seconds)=>{
  const w=new Walker(),yaw=Math.atan2(a[0]-b[0],a[1]-b[1]),l=Math.hypot(b[0]-a[0],b[1]-a[1])
  w.teleport(a[0],phys.height(...a),a[1],yaw)
  let side=0,far=0
  for(let i=0;i<seconds*60;i++){
    w.tick(1/60,{forward:1,right:0,jump:false,run:false},yaw,phys)
    far=((w.x-a[0])*(b[0]-a[0])+(w.z-a[1])*(b[1]-a[1]))/l
    side=Math.max(side,Math.abs((w.x-a[0])*(b[1]-a[1])-(w.z-a[1])*(b[0]-a[0]))/l)
    if(far>=l)break
  }
  return {passed:far>=l,side}
}

test('two accessible bays share a marked aisle that matches the stall survey',()=>{
  const widths=official.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1]))
  const mine=[aisle.left,8.5-aisle.right,11.58-8.5,14.72-11.58]
  for(const [i,w] of widths.entries())assert.ok(Math.abs(w-mine[i])<.25,`bay ${i}: ${mine[i]} against ${w}`)
  const gap=Math.hypot(official[1][0][0]-official[0][1][0],official[1][0][1]-official[0][1][1])
  assert.ok(Math.abs(gap-(aisle.right-aisle.left))<.12,'aisle')
  assert.ok(symbols[0][0]<aisle.left&&symbols[1][0]>aisle.right&&symbols[1][0]<8.5)
  // The first plate meets the head of the aisle. The others face each other.
  const [u,v,w,d]=plates[0]
  assert.ok(u-w/2>=aisle.left-.2&&u+w/2<=aisle.right&&v+d/2<0&&v+d/2>-.2)
  assert.ok(Math.abs(plates[1][1]-plates[2][1])<.2)
  for(const [u,a,b] of dividers)for(const v of [a+.1,b-.1])assert.equal(lotGround(...lotAt(u,v)),'asphalt')
})

test('the kerb is flush at the aisle and at both ends of the crossing',()=>{
  const all=[...kerbs,...drive],raised=(u,v)=>all.some(k=>k.some((b,i)=>{
    if(!i)return false
    const a=k[i-1],t=Math.max(0,Math.min(1,((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2)))
    return Math.hypot(a[0]+t*(b[0]-a[0])-u,a[1]+t*(b[1]-a[1])-v)<.05
  }))
  for(const u of [aisle.left,4.2,aisle.right])assert.ok(!raised(u,0),'kerb across the aisle at '+u)
  for(const v of [26.75,27.3,27.9])assert.ok(!raised(0,v)&&!raised(6.6,v),'kerb across the walk at '+v)
  for(const u of [1.5,7,10,14])assert.ok(raised(u,0))
  // Each flush run joins the two raised ones beside it.
  for(const run of flush)for(const p of [run[0],run.at(-1)])assert.ok(all.some(k=>[k[0],k.at(-1)].some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01)))
  assert.equal(data.streetPlan.curbs.filter(replaces).length,2)
})

test('a walker keeps a straight line through the aisle and over the crossing, both ways',()=>{
  const routes=[
    [[4.16,9],[4.16,-2.1]],[[3.75,9],[3.75,-2.1]],[[4.6,9],[4.6,-2.1]], // the aisle, centre and both sides
    [[-2,27.3],[14,27.3]],       // plate to plate and along the south walk
    [[-1.3,32],[-1.3,-1.5]],     // west walk to the pavers
    [[3.2,-1.1],[13.5,-1.1]],    // past the posts beside the bays
    [[5.6,9],[5.6,-1.2]]         // through the accessible bay, which stays empty
  ]
  for(const [a,b] of routes)for(const [p,q] of [[a,b],[b,a]]){
    const r=go(lotAt(...p),lotAt(...q),40)
    assert.ok(r.passed&&r.side<.02,`${p} to ${q}: ${JSON.stringify(r)}`)
  }
  // A parked car still stops someone who walks into it.
  assert.equal(go(lotAt(10.04,8),lotAt(10.04,-1),9).passed,false)
})

test('cars stand only in the two chosen service stalls',()=>{
  const inside=site.cars.map(c=>lotUv(c.x,c.z)).filter(([u,v])=>u>-1&&u<17&&v>-1&&v<30)
  assert.equal(inside.length,parkedCars.length)
  for(const [u,v] of parkedCars)assert.ok(inside.some(q=>Math.hypot(q[0]-u,q[1]-v)<.01))
  for(const [u] of inside)assert.ok(u-1.2>8.5-.2)
  assert.ok(posts.every(([u,v])=>phys.blocked(...[lotAt(u,v)].flatMap(([x,z])=>[x,phys.height(x,z)+.04,z]),.05,1.6)))
})

test('surfaces match the aerial and stop at the survey edge',()=>{
  assert.equal(lotGround(...lotAt(3,27.3)),'asphalt')
  assert.equal(lotGround(...lotAt(10,27.3)),'concrete')
  assert.equal(lotGround(...lotAt(-1.3,10)),'concrete')
  assert.equal(floorType(plan.terrain,...lotAt(8,12)),'asphalt')
  assert.equal(floorType(plan.terrain,...lotAt(-1.3,10)),'paving')
  for(const p of [[16.5,2],[18,9],[10,30],[3,12]])assert.equal(lawnAt(phys,...lotAt(...p)),false)
  for(const p of [[4,-3],[-8,10],[8,60],[30,10]])assert.equal(lotGround(...lotAt(...p),plan.terrain),undefined)
  // The bed beside the loop walk runs on to the walk. It used to stop at x=112.
  for(const p of [[112.4,152.5],[113.4,150.3]])assert.equal(lotGround(...p,plan.terrain),'bed')
  assert.doesNotMatch(pavingMasks(lotMask).body,/NaN|undefined|--\d/)
})

test('the lot recognises the mapped bed without crossing the concrete loop',()=>{
  for(const z of [150.3,152.5]){
    const walk=[115.25,z]
    assert.equal(plan.terrain.surface(...walk),3)
    assert.equal(lotGround(...walk,plan.terrain),undefined)
    assert.equal(floorType(plan.terrain,...walk),'paving')
  }
  for(const p of [[112.4,152.5],[113.4,150.3]]){
    assert.equal(plan.terrain.surface(...p),2)
    assert.equal(lotGround(...p,{surface:()=>1}),'bed')
    assert.equal(lotGround(...p,{surface:()=>3}),undefined)
    assert.equal(floorType(plan.terrain,...p),'grass')
    assert.equal(lawnAt(phys,...p),false)
  }
})
