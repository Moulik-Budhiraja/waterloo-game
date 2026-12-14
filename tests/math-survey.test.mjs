import test from 'node:test'
import assert from 'node:assert/strict'
import {where,plan} from './world.mjs'
import {floor} from './routes.mjs'
import {actions} from './activity.mjs'
import {mathRegister} from '../tools/survey/math-roof.mjs'
import {constants} from '../src/math-constants.ts'
import {mcOrigin,mcYaw} from '../src/math-plan.ts'
import {walkReturns} from '../tools/survey/walk.mjs'
import {review} from '../tools/survey/classroom-audit.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {deckSteps} from '../tools/survey/deck-steps.mjs'
import {walk} from './routes.mjs'
import {pathClearance} from '../tools/survey/path-clearance.mjs'
import {mathApproach,stairLocal} from '../src/math-plan.ts'
const aisleRoutes=[]
for(const [door,aisle] of [[-9.758,-10.559],[-2.815,-2.029],[8.645,7.804],[15.61,16.334]]){
  aisleRoutes.push([[door,22.38],[door,26.997],[aisle,26.997],[aisle,38.241],[3.795,38.241],[3.795,28.797],[2.921,27.614],[2.921,22.54]].map(p=>[...p,'MC',2]))
}
const outsideRoutes=mathApproach.map((s,i)=>{
  const d=-(s.offset??0),x=i===0?.92:0
  return [[x,s.run+s.top+2.4],[x,s.top*.69],[d,s.top*.49],[d,-1.6]].map(([u,v])=>v<0?[...stairLocal(s,u,v),'MC',s.n]:stairLocal(s,u,v))
})
outsideRoutes.push([[-33.16,37.82],[-15.581,37.82],[-15.581,33.5,'MC',1]])

const school=where('MC')
test('Four roof blocks fix the grid used by all six MC sheets',()=>{
  const fit=mathRegister()
  assert.ok(fit.rms<.05&&fit.checkRMS<.23&&Math.max(...fit.held)<.36)
  assert.ok(Math.abs(fit.yaw-mcYaw)<.00001)
  assert.ok(fit.origin.every((x,i)=>Math.abs(x-mcOrigin[i])<.001))
  assert.ok(Math.abs(fit.scale-.96051)<.0001)
})

test('All five street doors and the lower ramp connect in both directions',()=>{
  assert.equal(outsideRoutes.length,6)
  for(const route of outsideRoutes){
    const level=route.at(-1)[3]
    walk(route,level)
    walk(route.toReversed(),level)
  }
})
test('The four rear aisles return from the lower stage via 2085, below the stairs up to the C&D',()=>{
  for(const path of aisleRoutes){walk(path);walk(path.toReversed())}
  assert.deepEqual(pathClearance('MC',[...aisleRoutes,...outsideRoutes]),[])
})

test('All 23 MC stair pairs can be negotiated both ways at the centre and on both sides',()=>{
  for(let shift of [0,-.26,.26]){
    const trips=walkReturns('MC',.536,shift)
    assert.equal(trips.length,46)
    assert.deepEqual(trips.filter(t=>t.error),[])
  }
})
test('No abrupt step in any connected part of the six plates, including the sunken service floor',()=>{
  for(let i=1;i<=6;i++)assert.deepEqual(deckSteps(floor(school,i),{step:.166}).hits,[])
})
test('MC has 584 traced swivel seats and two nine-tier theatres. Keep the different 4021 inventory in view',()=>{
  const banks=plan.data.assembly['MC-4'][8]
  assert.equal(Object.values(banks).flat().length,584)
  assert.equal(banks[4021].length,112)
  const rooms=review(['MC'])
  assert.equal(rooms.length,22)
  assert.deepEqual(rooms.filter(r=>r.loss).map(r=>[r.id,r.actual,r.expected]),[['4021',112,124]])
  assert.ok(rooms.every(r=>r.projectors===1))
  for(const id of ['2065','2066']){
    const r=rooms.find(q=>q.id===id)
    assert.equal(r.actual,191)
    assert.equal(r.terraces,9)
  }
})
test('Every one of the 2,182 lecture places can see nine points on its own screen',()=>{
  const screens=sightlines('MC')
  assert.equal(screens.length,22)
  assert.equal(screens.reduce((k,q)=>k+q.rays,0),19638)
  assert.deepEqual(screens.filter(q=>q.obscured),[])
})
test('All student actions have an approach, including the number line on the stair beside the north lift',()=>{
  const plaques=[]
  for(let n=1;n<=6;n++){
    const r=floor(school,n)
    assert.deepEqual(publicUse(r).misses,[])
    for(const p of actions(r).filter(p=>p.inspect&&/ plaque$/.test(p.label))){
      const [x,z]=r.toRoom([p.x,p.z])
      assert.ok(x>21&&x<29&&z< -33&&z> -39)
      plaques.push(p.label)
    }
  }
  assert.equal(constants.length,19)
  assert.deepEqual(plaques.sort(),constants.map(([_,s])=>'Read '+s+' plaque').sort())
})

import {facadeFits} from '../tools/survey/photos/math.mjs'
import {mathFacade} from '../src/math-skin.ts'
test('Three reconstructed MC cameras locate the overhang, ribbons of glazing and hanging tie',()=>{
  const views=facadeFits()
  for(const [i,{pose}] of views.entries()){
    assert.ok(pose.rms<2.7)
    assert.ok(pose.heldRms<(i?3:4.1),String(pose.heldRms))
  }
  const [left,right,a,b,tip]=views[0].measured
  const [,top,z]=mathFacade.tie
  assert.ok(Math.abs((left[2]+right[2])/2-z)<.085)
  assert.ok(Math.abs((left[1]+right[1])/2-top)<.056)
  assert.ok(Math.abs(b[2]-a[2]-3.056)<.038)
  assert.ok(Math.abs(top-tip[1]-12.192)<.078)
})

import {approachSurfaces,approachJoints} from '../tools/survey/math-grade.mjs'
import {pavementConstraints} from '../tools/survey/pavement.mjs'
test('At all five MC stairheads and the ramp the earth stays below the drawn treads and meets the apron',()=>{
  const {terrain}=plan,at=(x,z)=>(z+terrain.half)*terrain.width+x+terrain.half
  const depths=triangles=>pavementConstraints(triangles,at,0).map(({at:[x,z,y]})=>y-terrain.at(x,z))
  const tread=depths(approachSurfaces())
  assert.ok(tread.length>4000)
  assert.ok(Math.min(...tread)>.011)
  const joins=depths(approachJoints().map(([a,b])=>[a,b,b]))
  assert.ok(joins.length>100)
  assert.ok(Math.max(...joins)<.063)
})
