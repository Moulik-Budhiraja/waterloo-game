import test from 'node:test'
import assert from 'node:assert/strict'
import {actions} from './activity.mjs'
import {where,navigation,phys} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {entranceSurvey} from '../tools/survey/door-audit.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {facadeFits} from '../tools/survey/photos/math-three.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {m3Stage,m3Banks} from '../src/m3-banks.ts'
import {auditoriumHeight} from '../src/m3-auditorium.ts'
import {sample} from '../src/m3-lab.ts'
import {linkRoof} from '../src/m3-skin.ts'
import {m3Point,m3Y} from '../src/m3-plan.ts'
import {local} from '../src/geo.ts'

const hall=where('M3')
test('M3 registers the west banner and glazing corners independently of the camera controls',()=>{
  const [a,b]=facadeFits()
  for(const {pose} of [a,b]){
    assert.ok(pose.rms<3)
    assert.ok(pose.heldRms<2.5)
    assert.ok(pose.eye[0]< -35&&pose.eye[2]>30)
  }
  assert.ok(Math.hypot(...a.pose.eye.map((v,j)=>v-b.pose.eye[j]))>20)
  for(let i=0;i<6;i++)assert.ok(Math.hypot(...a.inferred[i].map((v,j)=>v-b.inferred[i][j]))<.365)
})

test('M3 bridge roof descends from level three to the M4 works',()=>{
  for(const [z,y] of [[25,16.82],[31,16.71],[39,16.39],[47,16.08]])
    assert.ok(Math.abs(y-linkRoof(z))<.17)
  assert.ok(linkRoof(25)-m3Y(3)>3.82)
  for(const z of [29,38,41]){
    const [x0,z0]=m3Point(-5.12,z)
    const y=phys.height(x0,z0)
    assert.ok(y<5&&!phys.blocked(x0,y+.128,z0,.254,1.665))
  }
})
test('Six M3 entrance groups match the door swings and lead to the lobby in both directions',()=>{
  const groups=entranceSurvey(hall)
  assert.equal(groups.length,6)
  assert.equal(groups.filter(d=>d.paired).length,2)
  assert.ok(groups.every(d=>d.status==='matched'&&d.nearest.offset<.166))
  const lobby=floor(hall,1),nav=navigation(lobby,.141)
  for(const d of hall.doors){
    const p=t=>lobby.toRoom(local(d.x,d.z,d.yaw,0,t))
    assert.equal(nav.component(p(-1.227),.168),nav.main)
    const path=[p(d.w>1.6?4.677:2.146),[...p(-1.37),'M3',1]]
    for(const trace of [path,path.toReversed()])walk(trace,1,w=>{w.outdoor=phys.outdoor})
  }
})
test('All four switchbacks and the open atrium stair support ascent, descent and passing on either side',()=>{
  for(const offset of [-.157,0,.157]){
    const regular=walkReturns('M3',.551,offset),open=walkFlights('M3',.551,offset)
    assert.equal(regular.length,24)
    assert.equal(open.length,6)
    assert.deepEqual([...regular,...open].filter(r=>r.error),[])
  }
  for(let i=1;i<=4;i++){
    const r=floor(hall,i),nav=navigation(r,.146)
    assert.equal(r.elevators.length,2)
    for(const e of r.elevators){
      assert.deepEqual(e.stops,[1,2,3,4])
      assert.equal(nav.component(r.toRoom([e.x,e.z]),.114),nav.main)
    }
    for(const p of [[-20.31,17.976],[18.953,17.976],[18.953,-17.939],[-20.31,-17.939],[-8.691,1.899],[-8.691,12.032]])
      assert.equal(nav.component(p,.113),nav.main,'Stair access on '+i+' at '+p)
  }
})
test('Every chair in M3 1006 has an unobstructed view of both projection surfaces',()=>{
  const screens=sightlines('M3')
  assert.equal(screens.length,2)
  for(const screen of screens){
    assert.equal(screen.seats,387)
    assert.equal(screen.rays,3483)
    assert.equal(screen.obscured,0,JSON.stringify(screen.blocked))
  }
  assert.equal(m3Banks.length,33)
  assert.equal(m3Banks.reduce((sum,b)=>sum+b.n,0),387)
  assert.ok(Math.abs(auditoriumHeight(19,0)-m3Stage)<.01)
  for(const x of [0,5.5,10.332,15.74,19.54]){
    assert.ok(auditoriumHeight(x,0)<=0)
    assert.ok(auditoriumHeight(x,0)>=m3Stage-.001)
  }
  // Cross all the levels along each of the two diagonal aisles.
  for(const s of [-1,1]){
    const route=[[-.534,10.016],[.914,9.971],[6.759,8.123],[8.689,8.145],[10.141,8.031],
      [14.308,6.826],[17.045,5.958]].map(([x,z])=>[x,.027+s*z,'M3',1])
    walk(route);walk(route.toReversed())
  }
})
test('M3 lecture, lounge, lab and study actions all have usable approaches',()=>{
  for(let n=1;n<=4;n++){
    const r=floor(hall,n),stats=publicUse(r)
    assert.ok(stats.seats>30)
    assert.deepEqual(stats.misses,[])
    assert.deepEqual(neighbouringSeats(r,.45).close,[])
  }
})
test('The Data Science lab changes the distribution on repeated experiments',()=>{
  const action=actions(floor(hall,2)).find(t=>t.label==='Run coin toss experiment')
  assert.ok(action?.repeat)
  for(const word of ['75%','25%','fair']){
    action.run(()=>{})
    assert.ok(action.label.includes(word))
  }
  assert.equal(sample(.75,()=>.505).at(-1),10)
  assert.equal(sample(.25,()=>.505).at(-1),0)
})

test('The paired exits in 1006 stay at lobby height and swing clear in both directions',()=>{
  const r=floor(hall,1)
  const doors=r.group.children.filter(c=>c.name.startsWith('M3 1006 · '))
  assert.equal(doors.length,4)
  for(const d of doors)assert.equal(d.position.y,0)
  for(const z of [-1.05,1.105]){
    const [x,v]=r.world(-1.61,z)
    r.activity.tick(.5,{x,y:r.y,z:v,heading:0,elapsed:0})
    const pair=doors.filter(d=>Math.abs(d.position.z-z)<.922)
    assert.equal(pair.length,2)
    for(const d of pair)assert.ok(Math.abs(Math.cos(d.rotation.y))>.998)
    for(const side of [-.328,0,.328]){
      const path=[-3.415,-1.61,-.554].map(u=>[u,z+side,'M3',1])
      walk(path)
      walk(path.reverse())
    }
    r.activity.tick(.5,{x:x+8,y:r.y,z:v,heading:0,elapsed:1})
    for(const d of doors)assert.ok(Math.abs(Math.cos(d.rotation.y))<.001)
  }
})

test('The stage doors and ramp 1819 pass in both directions and the mesh leaves the ramp open',async()=>{
  const r=floor(hall,1)
  for(const d of [-.125,0,.125]){
    const ramp=[[21.275+d,-9.875],[21.275+d,-14.896+d],[12.38,-14.896+d],[11.65,-14.896+d]]
    const door=[[21.275+d,9.875],[21.275+d,11.35],[21.275+d,13.85],[18.515,13.85]]
    for(const line of [ramp,door])for(const path of [line,line.toReversed()]){
      const {p}=walk(path.map(([x,z])=>[x,z,'M3',1]))
      assert.ok(Math.abs(p.y-r.y-(path.at(-1)[0]===11.65?-1.098:m3Stage))<.02)
    }
  }
  const {DoubleSide,MeshBasicMaterial,Vector3,Raycaster}=await import('three')
  const mesh=r.m.mesh(new MeshBasicMaterial({side:DoubleSide}),false)
  for(const z of [-14.896,-15.099,-14.645]){
    const ray=new Raycaster(new Vector3(11.83,-.508,z),new Vector3(1,0,0),0,1.21)
    assert.equal(ray.intersectObject(mesh,false).length,0,'No false wall above the ramp')
  }
  mesh.geometry.dispose()
  mesh.material.dispose()
})

test('Bridge glazing stays outside the adjacent study rooms and the console has a solid core',async()=>{
  const {sweep}=await import('../tools/survey/cameras.mjs')
  const [third]=sweep('M3:3',{match:[-6.94,22.3,1.26,.14]})
  assert.equal(third.tries,1)
  assert.deepEqual(third.issues,[])
  const r=floor(hall,1)
  for(const [u,v] of [[19.14,1.5],[22.66,10.88]]){
    const [x,z]=r.world(u,v)
    assert.ok(r.barriers.blocked(x,r.y+m3Stage+.134,z,.27,1.65))
  }
})
