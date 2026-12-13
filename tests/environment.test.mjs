import assert from 'node:assert/strict'
import {test} from 'node:test'
import {walk,floor} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {where,phys,navigation,data,plan} from './world.mjs'
import {local} from '../src/geo.ts'
import {Districts} from '../src/districts.ts'
import {envPoint,envYaw,envSteps,envLandings,envOne} from '../src/environment-plan.ts'
import {theatreHeight} from '../src/environment-hall.ts'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {storeys} from '../src/levels.ts'

const all=['EV1','EV2','EV3']
const at=(x,z,n=1)=>[x,z,'EV3',n]

test('Both sets of yellow steps reach the upper EV1 doors without a jump or a ground-floor switch',()=>{
  for(const [i,[x,z]] of envLandings.entries()){
    const s=envSteps[i],v=Math.sign(z)
    for(const d of [-.305,0,.305]){
      const line=[[x+d,z+v*(s.landing+s.run+.77)],[x+d,z-v*1.487,'EV1',2]]
      walk(line,2,w=>w.outdoor=phys.outdoor)
      walk(line.reverse(),2,w=>w.outdoor=phys.outdoor)
    }
  }
})
test('EV2 connects to both lift lobbies via the first and second floors, and the EV3 terrace is walkable',()=>{
  for(const d of [-.181,0,.181]){
    for(const n of [1,2]){
      const z=-2.958+d,u=(n===1?-11.145:-12.358)+d
      const line=[[29,z,'EV2',n],[32.812,z,'EV1',n]]
      walk(line)
      walk(line.reverse().map(([x,z,...args])=>[x-envOne[0],z-envOne[1],...args]))
      const rear=[[u,-19.869,'EV2',n],at(u,-22.469,n)]
      walk(rear)
      walk(rear.reverse())
    }
    const terrace=[at(-13.799,13.052+d,3),at(-17.054,13.052+d,3)]
    walk(terrace)
    walk(terrace.reverse())
  }
})
test('Walk all stair cores and open flights including the two different turns on the EV2 stair',()=>{
  for(const d of [-.181,0,.181]){
    const report=all.flatMap(k=>[...walkReturns(k,.541,d),...walkFlights(k,.541,d)])
    assert.equal(report.length,28)
    assert.deepEqual(report.filter(row=>row.error),[])
  }
})
test('EV3 1408 has ten curved tiers, two clear screens, a level rear entrance and a recessed teaching floor',()=>{
  const hall=data.assembly['EV3-1'][3][0]
  assert.deepEqual(hall.map(row=>row.length),[13,15,15,15,15,15,15,15,15,11])
  for(const [j,row] of hall.entries())for(const [x,z] of row)assert.ok(Math.abs(theatreHeight(x,z)+.153*j)<.024)
  const report=sightlines('EV3').filter(q=>q.level===1)
  assert.equal(report.length,2)
  for(const q of report){
    assert.equal(q.seats,144)
    assert.equal(q.rays,1296)
    assert.equal(q.obscured,0)
  }
  for(const d of [-.135,0,.135]){
    const north=[at(5.335,-37.293),at(5.335,-42.727+d),at(18.05,-42.727+d),at(18.03,-39.021),at(17.137,-37.327)]
    walk(north)
    walk(north.reverse())
  }
  // The three transfer positions terminate the short aisle at the back.
  for(const d of [-.06,0,.06]){
    const south=[at(7.84,-31.811+d),at(18.05,-31.811+d)]
    walk(south)
    walk(south.reverse())
  }
})
test('Every named space has an accessible interior, even with the recessed door to 3317',()=>{
  let spaces=0
  for(const k of all)for(const n of storeys(where(k))){
    const r=floor(where(k),n),nav=navigation(r,.16)
    for(const {name,p,a,w,d} of r.zones){
      let reached=0
      for(let i=.35-w/2;i<w/2-.25;i+=.16)for(let j=.35-d/2;j<d/2-.25;j+=.16){
        if(nav.component(local(...p,a,i,j))===nav.main)reached++
      }
      assert.ok(reached>=9,name+' disconnected from the main path')
      spaces++
    }
    for(const {point,positions} of approaches(r))assert.ok(positions.length,point.label+' inaccessible')
  }
  assert.ok(spaces>=200)
})
test('The planning studio model can show paths, grow the tree canopy and reset',()=>{
  const r=floor(where('EV3'),2)
  const p=actions(r).find(q=>q.label==='Map paths on the model')
  const [trees,paths]=r.group.children.slice(-2)
  const note=()=>{}
  assert.ok(!trees.visible&&!paths.visible)
  p.run(note)
  assert.ok(paths.visible&&!trees.visible)
  p.run(note)
  assert.ok(trees.visible&&trees.scale.y<.05)
  r.activity.tick(.1,{elapsed:1})
  assert.ok(trees.scale.y>.5)
  p.run(note)
  assert.ok(!trees.visible&&!paths.visible)
})

test('Looking down the EV3 approach names its entrance despite a closer blank wall on EV1',()=>{
  const labels=new Districts(plan,[])
  for(const x of [27.738,24,21,17,15]){
    assert.equal(labels.title(...envPoint(x,-25.89),envYaw+1.607),'Environment 3')
  }
  assert.equal(labels.title(...envPoint(27.738,-25.89),envYaw-1.57),'Environment 1')
})
