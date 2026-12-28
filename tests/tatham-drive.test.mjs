import {pavingMasks} from '../src/paving-rings.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {asphalt,box,driveGround,driveMask,east,flush,gap,joined,kerbs,repaint,signAt,stopBars,surveyed,west} from '../src/tatham-drive.ts'
import {lotAt,lotGround,lotUv} from '../src/tatham-lot.ts'
import {yardEdge} from '../src/tatham-fork.ts'
import {inRing} from '../src/geo.ts'
import {lawnAt} from '../src/grass.ts'
import {floorType} from '../src/sound.ts'
import {Walker} from '../src/physics.ts'
import {data,phys,plan,site} from './world.mjs'

const road=['asphalt'],walk=['concrete','pavers']
const at=(u,v)=>driveGround(...lotAt(u,v))
// First and last u of one surface across the drive at v.
const across=(v,kinds,a=-5,b=10)=>{
  const hits=[]
  for(let u=a;u<b;u+=.01)if(kinds.includes(at(u,v)))hits.push(u)
  return [hits[0],hits.at(-1)]
}
const follow=(line,speed=60)=>{
  const w=new Walker(),path=line.map(p=>lotAt(...p))
  w.teleport(path[0][0],phys.height(...path[0]),path[0][1],0)
  let side=0
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    let done=false
    for(let n=0;n<speed*60&&!done;n++){
      w.tick(1/60,{forward:1,right:0,jump:false,run:false},Math.atan2(w.x-b[0],w.z-b[1]),phys)
      side=Math.max(side,Math.abs((w.x-a[0])*(b[1]-a[1])-(w.z-a[1])*(b[0]-a[0]))/l)
      done=Math.hypot(w.x-b[0],w.z-b[1])<.12
    }
    if(!done)return {stuck:lotUv(w.x,w.z),side}
  }
  return {side}
}

test('drive and west walk keep their surveyed widths to the junction',()=>{
  // Edges read from the spring 2026 aerial: walk, west kerb face, east kerb back.
  const aerial={33:[-2.65,0,6.55],38:[-2.6,.1,6.6],44:[-2.5,.2,6.7],48:[-2.4,.3,6.7],58:[-2.25,.4,6.9],66:[-2.1,.6,7.05]}
  for(const [key,[outer,face,back]] of Object.entries(aerial)){
    const v=+key+.001,[a,b]=across(v,road),[c,d]=across(v,walk,-5,2)
    assert.ok(Math.abs(a-face)<.06&&Math.abs(b+.19-back)<.1,`road at ${key}: ${a} to ${b}`)
    assert.ok(Math.abs(c-outer)<.06&&Math.abs(d-a)<.03,`walk at ${key}: ${c} to ${d}`)
    assert.ok(b-a>6.1&&b-a<6.5,`width at ${key}`)
  }
})

test('nothing of the old walk or verge is left in the road',()=>{
  const seen=(u,v)=>at(u,v)??lotGround(...lotAt(u,v))??(plan.terrain.surface(...lotAt(u,v))===5?'asphalt':'other')
  const clear=(u0,u1,v0,v1)=>{
    for(let v=v0;v<=v1;v+=.25)for(let u=u0;u<=u1;u+=.25)assert.equal(seen(u,v),'asphalt',`${u}, ${v}`)
  }
  clear(.75,6.2,30,71)     // the drive
  clear(1.5,8,73,80)      // where the old walk and verge ran on
  clear(-15,0,77,81)      // the bend
  clear(4,14,78,86)       // the mouth, once crossed by the Ring Road walk
  clear(5,16,86,92)       // Ring Road and the way into the south lot
  // The map still has the old walk there, so the survey must be what clears it.
  assert.equal(plan.terrain.surface(...lotAt(-.6,78)),3)
  assert.equal(at(-.6,78),'asphalt')
  for(const p of [[-8,74],[-20,76],[-28,78],[-1,92],[20,71],[23,87]])assert.ok(walk.includes(at(...p)),String(p))
})

test('kerbs run on without a gap through both returns',()=>{
  const ends=[...kerbs,...data.streetPlan.curbs.map(joined).filter(Boolean)].flatMap(k=>[k[0],k.at(-1)])
  // The kerb under the yard's trees runs out at the end of the survey.
  for(const run of flush)for(const p of run===yardEdge?[run[0]]:[run[0],run.at(-1)])
    assert.ok(ends.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01),'loose end at '+p)
  const own=data.streetPlan.curbs.filter(joined)
  assert.equal(own.length,4)
  // The kerb face is the pavement edge all along, with the road on one side.
  for(const k of [west.slice(1),east.slice(0,-1),...kerbs.slice(1,-1)])for(let i=1;i<k.length;i++){
    const [a,b]=[k[i-1],k[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    assert.equal(at(m[0]-n[0]*.15,m[1]-n[1]*.15),'asphalt',`road beside ${m}`)
    assert.notEqual(at(m[0]+n[0]*.15,m[1]+n[1]*.15),'asphalt',`bank beside ${m}`)
  }
})

test('people can turn from the west walk onto the bend and cross the mouth, both ways',()=>{
  const routes=[
    [[-1.2,30],[-1.1,60],[-1,74.6],[-6,74.6],[-14,74.9],[-22,77.2],[-28,78]], // round the corner
    [[-1,73],[.6,78],[.8,84],[1.2,89],[-1.5,92.6],[-5,96]],  // over the bend to the Ring Road walk
    [[-1,73],[5,76.5],[15.4,75.2],[20,71.5],[26,65.7]],      // over the drive to the other end
    [[-22,78],[-22.5,84],[-23.2,87.5]]                      // over the bend to the steps
  ]
  for(const r of routes)for(const line of [r,[...r].reverse()]){
    const {side,stuck}=follow(line)
    assert.ok(!stuck&&side<.1,`${line[0]} to ${line.at(-1)}: ${JSON.stringify({side,stuck})}`)
  }
  for(const p of [[-1.1,45],[-1,74.6],[-14,74.9],[-1.5,92.6],[20,71.5]])
    assert.ok(walk.includes(at(...p)),'walk under '+p)
})

test('paint and signs suit the wider road',()=>{
  const lines=data.streetPlan.paint.flatMap(p=>repaint(p.p).filter(q=>q!==p.p))
  assert.equal(lines.length,2,'Ring Road centre line is open across the mouth')
  assert.ok(lines.every(l=>[l[0],l.at(-1)].some(p=>gap.some(q=>Math.hypot(lotUv(...p)[0]-q[0],lotUv(...p)[1]-q[1])<.1))))
  assert.equal(data.streetPlan.paint.filter(p=>!repaint(p.p).length).length,2)
  for(const [a,b] of stopBars)for(const p of [a,b])assert.equal(at(...p),'asphalt')
  const moved=data.streetPlan.posts.filter(p=>p[3]==='stop'&&Math.hypot(signAt(p[0],p[1])[0]-p[0],signAt(p[0],p[1])[1]-p[1])>.5)
  assert.equal(moved.length,2)
  for(const p of moved){
    assert.equal(at(...lotUv(p[0],p[1])),'asphalt')
    assert.equal(driveGround(...signAt(p[0],p[1])),'lawn')
  }
})

test('lamps, trees and steps stay clear of the new pavement',()=>{
  const near=site.lamps.filter(l=>driveGround(l.x,l.z))
  assert.ok(near.length>=4)
  assert.ok(near.every(l=>['lawn','bed'].includes(driveGround(l.x,l.z))))
  for(const t of data.trees)assert.ok(!['asphalt','concrete','pavers'].includes(driveGround(t[0],t[1])),'tree at '+lotUv(t[0],t[1]))
})

test('the survey stops at its own edge',()=>{
  assert.equal(floorType(plan.terrain,...lotAt(3,50)),'asphalt')
  assert.equal(floorType(plan.terrain,...lotAt(-14,74.9)),'paving')
  assert.equal(lawnAt(phys,...lotAt(3,60)),false)
  assert.equal(lawnAt(phys,...lotAt(1.3,60)),false)
  assert.ok(lawnAt(phys,...lotAt(-6,86)))
  assert.equal(at(12.1,41.5),'concrete')
  // The loop interior, Ring Road and the south lots keep the mapped ground.
  for(const p of [[16,41.5],[26.4,52.2],[30.5,49.4],[-14,60],[-7,98],[30,66],[14,103],[30,95],[-93.4,110.6],[-30,70]])assert.equal(at(...p),undefined,String(p))
  // The south arm is surveyed to the next fork. The mapped road west of that fork is not.
  assert.equal(at(-63.9,109.3),'asphalt')
  assert.equal(plan.terrain.surface(...lotAt(-93.4,110.6)),5)
  for(const p of surveyed.flat()){
    const [x,z]=lotAt(...p)
    assert.ok(x>=box[0]&&z>=box[1]&&x<=box[2]&&z<=box[3])
  }
  assert.doesNotMatch(pavingMasks(driveMask).body,/NaN|undefined|--\d/)
})

test('road meets road at the survey edge without a seam',()=>{
  // Both edges are softened when drawn. Where they coincide, the lawn shows
  // through as a thin line, so the asphalt has to reach past the survey.
  let checked=0
  for(const ring of surveyed)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=[ring[j],ring[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
    for(let t=.3;t<l-.3;t+=.1){
      const p=[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]
      const sides=[-.12,.12].map(d=>[p[0]+n[0]*d,p[1]+n[1]*d])
      if(!sides.some(q=>at(...q)==='asphalt'))continue
      const outside=sides.find(q=>at(...q)===undefined)
      if(!outside||plan.terrain.surface(...lotAt(...outside))!==5)continue
      checked++
      assert.ok(asphalt.some(r=>inRing(...outside,r))||lotGround(...lotAt(...outside))==='asphalt','seam at '+p)
    }
  }
  assert.ok(checked>300,String(checked))
})
