import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {Walker} from '../src/physics.ts'
import {anchors,add,forward,at,fits,photos,register,mid,sub,norm,road,bend,west,station} from '../tools/world/findings/ring-west-stop-bar-registration/register.mjs'
import {landings,westBars,synthetic,check,measure,proposal,control,drawnNearEdge} from '../tools/world/findings/ring-west-stop-bar-registration/geometry.mjs'

const old=[[1.99,-393.37],[3.66,-390.21]]
const close=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)

test('the southwest landing is independent of the three-point translation',()=>{
  const segment=data.streets.find(s=>s.name==='William Tutte Way'&&s.p[0][0]===road[0])
  assert.deepEqual(segment.p,[road,bend,west])
  assert.equal(segment.w,7.8)
  const [[nw,sw],[ne,se]]=landings()
  for(const [i,p] of [nw,ne,se,sw].entries())assert.ok(norm(sub(p,anchors[i]))<.001)
  for(const [i,photo] of photos.entries()){
    const changed=register({...photo,ties:[...photo.ties.slice(0,3),[0,0]]})
    assert.deepEqual(changed.bar,fits[i].bar)
    assert.ok(changed.residuals[3]>10)
    assert.ok(fits[i].residuals[3]>1&&fits[i].residuals[3]<1.05)
    assert.ok(Math.max(...fits[i].bar.map(station))<Math.min(...fits[i].walk.map(station)))
  }
  for(const j of [0,1])assert.ok(norm(sub(fits[0].bar[j],fits[1].bar[j]))<.06)
})

test('capture the one drawn bar after street filtering and allow a future clear repair',()=>{
  assert.equal(westBars.length,1)
  const live=westBars[0],m=measure(live)
  if(!check(westBars).length){
    if(drawnNearEdge!==null)assert.ok(m.s[1]<drawnNearEdge)
    return
  }
  // Pin the measured defect only while the original is present.
  const original=synthetic(old)
  assert.deepEqual(live,original)
  close(m.area,1.39570,.0001)
  close(m.hidden,.08826,.0001)
  close(m.peak,.10598,.0001)
  assert.ok(m.vehicle.occupied>2.5&&m.vehicle.area>4.7)
  assert.ok(m.setback.occupied>3)
  assert.ok(check([original]).includes('curb'))
  assert.ok(measure(synthetic(fits[0].nominal)).hidden>.08)
  for(const f of fits)assert.ok(measure(synthetic(f.bar)).hidden>.01)
  if(drawnNearEdge!==null)assert.ok(measure(synthetic(proposal)).s[1]<drawnNearEdge)
})

test('a clear stripe beyond the walk fails even without paint overlap',()=>{
  const past=synthetic([at(2.4,-1.25),at(2.4,1.25)])
  assert.equal(measure(past).walkOverlap,0)
  assert.deepEqual(check([past]),['approach'])
  const ok=synthetic(proposal)
  assert.deepEqual(check([ok,ok]),['count'])
  assert.deepEqual(check([]),['count'])
  assert.ok(check([synthetic([at(-3.55,-5),at(-3.55,-2.5)])]).includes('lane'))
  for(const {walk} of fits)for(const path of [walk,walk.toReversed()]){
    const m=measure(ok,path)
    assert.deepEqual(check([ok],path),[])
    assert.ok(m.gutterGap>.24&&m.walkGap>1.61)
    assert.equal(m.vehicle.area,0)
    assert.ok(m.vehicle.advance< -2)
    assert.ok(m.lift[0]>.019&&m.lift[1]<.021)
  }
})

test('allow for the along-road residual while fixing lateral position to the model',()=>{
  const error=Math.max(...fits.flatMap(f=>f.components.map(([a])=>Math.abs(a))))+.20
  for(const f of fits)for(const sign of [-1,1]){
    const shift=p=>add(p,forward,sign*error)
    const m=measure(synthetic(proposal),f.walk.map(shift))
    assert.ok(m.walkGap>.48&&m.vehicle.area===0)
    assert.ok(measure(synthetic(old),f.walk.map(shift)).vehicle.occupied>1.4)
    assert.deepEqual(check([synthetic(proposal.map(shift))],f.walk),[])
  }
})

test('walk the reference footprint both ways and traverse both lanes',()=>{
  const across=[mid(control[0],control[1]),mid(control[2],control[3])]
  const routes=[across,...[0,-3.9].map(v=>[at(-8,v),at(3,v)])]
  for(const route of routes)for(const [[x,z],[u,v]] of [route,route.toReversed()]){
    const p=new Walker(),yaw=Math.atan2(x-u,z-v)
    p.teleport(x,phys.height(x,z),z,yaw)
    for(let i=0;Math.hypot(p.x-u,p.z-v)>.06;i++){
      assert.ok(i<400,'blocked at '+[p.x,p.z])
      const y=p.y
      p.tick(1/60,{right:0,forward:1,run:false,jump:false},yaw,phys)
      assert.ok(Math.abs(p.y-y)<.035)
    }
  }
})
