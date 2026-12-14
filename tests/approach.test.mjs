import test from 'node:test'
import assert from 'node:assert/strict'
import {actions,approaches} from './activity.mjs'
import {entranceSurvey} from '../tools/survey/door-audit.mjs'
import {ground,plan,phys,where} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {engLocal,engDoors} from '../src/eng-plan.ts'
import {local} from '../src/geo.ts'
import {approach,accessStrips,sectionAt,stairGrade} from '../src/approach.ts'
import {pavementConstraints,stripMesh} from '../tools/survey/pavement.mjs'

const {origin,yaw}=plan.engineering
const world=(x,z)=>local(...origin,yaw,x,z)
const room=(x,z)=>engLocal(...world(x,z))
const equip=world=>world.outdoor=phys.outdoor

test('The ground mesh remains below both sides of every E5 approach, including the switchback',()=>{
  const ix=(x,z)=>x+ground.half+(z+ground.half)*ground.width
  const checks=pavementConstraints(stripMesh(accessStrips,world),ix)
  assert.ok(checks.length>2400)
  for(const {at:[x,z,y]} of checks)assert.ok(ground.at(x,z)<y-.009,'Terrain intersects pavement at '+[x,z])
  for(const route of accessStrips)for(const t of [.26,.5,.74]){
    let last
    for(let u=route[0][0]+.003;u<=route.at(-1)[0];u+=.062){
      const {left,right,y}=sectionAt(route,u)
      const [x,z]=world(u,left+t*(right-left)),floor=plan.floor(x,z)
      assert.ok(Math.abs(y-floor)<.088,'Grade mismatch at '+[x,z,y,floor])
      assert.ok(last===undefined||Math.abs(floor-last)<.078)
      assert.ok(!phys.blocked(x,floor+.118,z,.29,1.731),'Blocked at '+[x,z])
      last=floor
    }
  }
})
test('Both stair flights and the intervening landing agree with laser transects',()=>{
  for(const [v,delta] of [[66,-.04],[68.5,-.08],[69.5,-.39],[70,-.65],[71,-1.19],
    [72,-1.68],[73,-2.24],[74.5,-2.46],[76,-2.49],[76.5,-2.65],[77,-2.91],
    [78,-3.45],[79,-3.98],[80,-4.51],[80.5,-4.75],[81,-4.87],[82,-4.88]]){
    assert.ok(Math.abs(stairGrade(v)-approach.height-delta)<.085,'Profile at '+v)
  }
})
const traverse=route=>{
  walk(route,2,equip)
  walk(route.slice().reverse(),2,equip)
}
const through=(at,x=at)=>[[x,65.224],[at,62.684],[at,61.093,'E5',2]]
test('The stair-free route under the bridge connects the rail crossing and E5 in both directions',()=>{
  const [upper,lower]=accessStrips
  const centre=([u,a,b])=>room(u,(a+b)/2)
  traverse([room(-2.221,113.6),room(-2.221,82.236),...lower.map(centre),room(40.387,70.543),...upper.map(centre).reverse(),room(-.37,67.597),...through(-.71)])
})
test('All three pairs of E5 doors work from the crossing, including the bays beside the column',()=>{
  for(const [edge,at] of engDoors(false)){
    const x=edge===9?.125:edge===7?-4.882:-2.281
    traverse([room(x,112.51),room(x,89.423),room(x,68.026),...through(at)])
  }
})
test('The footpath north of the stair planters feeds into the west entrance',()=>{
  traverse([...accessStrips[3].map(([u,a,b])=>room(u,(a+b)*.5)),room(-4.951,82.836),room(-4.951,67.807),...through(-3.51)])
})

test('The recessed E7 northwest vestibule has two usable doors beside the stair glass',()=>{
  for(const x of [-34.02,-36.34]){
    const route=[[x,-10.277],[x,-7.973],[x,-6.463,'PSE',1],[x,-5.093,'PSE',1],
      [-34.02,-4.425,'PSE',1],[-34.02,5.021,'PSE',1]]
    walk(route,1,equip)
    walk(route.reverse(),1,equip)
  }
})


test('The IDEAs Clinic and the Project Shop connect to the receiving yard without a dead end',()=>{
  const inside=(x,z)=>[x,z,'PSE',1]
  const paths=[
    [[42.88,27.41],[42.88,23.667],inside(42.88,21.46),inside(42.88,16.646),inside(37.434,16.112),inside(34.272,16.112)],
    [[51.29,-4.1],[47.94,-4.1],inside(44.689,-4.1),inside(26.753,-4.1),inside(26.38,-1.21),inside(21.884,-1.21),inside(16.133,-1.21),inside(15.92,4.529)]
  ]
  for(const path of paths)for(const route of [path,path.toReversed()])walk(route,1,equip)
})
test('The ground passage beneath Stair G remains independent of the switchback above',()=>{
  for(const shift of [-.097,0,.097]){
    const x=34.113+shift
    const route=[[x,26.9],[x,23.55],[x,21.12,'PSE',1],[x,19.555,'PSE',1],
      [32.46,19.555,'PSE',1],[28.952,19.555,'PSE',1],[27.357,19.555,'PSE',1]]
    walk(route,1,equip)
    walk(route.reverse(),1,equip)
  }
})


test('Both E7 west vestibules and the E5 passage behind the bleachers stay open',()=>{
  const p=(x,z)=>[x,z,'PSE',1],q=(x,z)=>[x,z,'E5',1]
  const routes=[
    [[-41.715,33.937],p(-38.192,33.942),p(-36.03,33.942),q(-36.03,36.72),q(-36.03,39.594)],
    [[-41.891,23.141],p(-37.413,23.141),p(-36.555,23.122),p(-36.593,19.555),p(-34.184,19.555)],
    [p(24.08,33.968),q(24.08,35.502),q(24.08,36.8),q(25.59,36.8),q(25.59,40.808)],
    ...[33.55,33.86,34.159].map(z=>[q(-34.77,40.042),q(-34.77,35.831),p(-34.77,z),p(-6.702,z),q(-6.702,37.563),q(-6.702,39.984)])
  ]
  for(const steps of routes)for(const route of [steps,steps.toReversed()])walk(route,1,equip)
})


test('Swing arcs independently flag missing and shifted doors, including a paired leaf',()=>{
  const l=where('PSE'),list=entranceSurvey(l)
  assert.equal(list.length,18)
  const unplaced=plan=>entranceSurvey(plan).filter(d=>d.status!=='matched')
  assert.deepEqual(unplaced(l).map(p=>[p.x,p.z]),[[-38.85,31.53]])
  const target=list.find(d=>d.paired&&d.x===-3.8)
  assert.equal(target.status,'matched')
  const r=floor(l,1)
  const door=l.doors.find(g=>Math.abs(r.toRoom([g.x,g.z])[0]-target.x)<.1)
  assert.ok(door)
  const [x,z]=r.world(target.x+.816,target.z)
  const change=extra=>unplaced({...l,doors:[...l.doors.filter(d=>d!==door),...extra]}).find(p=>p===target||p.edge===target.edge)
  assert.equal(change([])?.status,'unmatched')
  assert.equal(change([{...door,x,z}])?.status,'offset')
})

test('The Project Shop truing stand can be reached and spun, then coasts to a stop',()=>{
  const r=floor(where('PSE'),1)
  const wheel=r.group.getObjectByName('Truing stand')
  const spin=actions(r).find(a=>a.label==='Spin the wheel')
  assert.ok(wheel&&spin)
  assert.ok(approaches(r,[spin])[0].positions.length>5)
  const note=[],tick=()=>r.activity.tick(.1,{})
  const angle=wheel.rotation.z
  spin.run((...args)=>note.push(args))
  tick()
  assert.equal(note.length,9)
  assert.ok(wheel.rotation.z<angle-.71)
  for(let n=0;n<100;n++)tick()
  const stop=wheel.rotation.z
  tick()
  assert.ok(stop<angle-12)
  assert.equal(wheel.rotation.z,stop)
})
