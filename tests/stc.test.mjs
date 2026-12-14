import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {local} from '../src/geo.ts'
import {labels,phys,site,where} from './world.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {actions} from './activity.mjs'
import {geometry,sightlines} from '../tools/survey/sight.mjs'
import {project} from '../tools/survey/pose.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'
import {scienceExitRoutes} from '../tools/survey/egress.mjs'
import {doorSteps} from '../tools/survey/door-steps.mjs'
import {pathClearance} from '../tools/survey/path-clearance.mjs'
import {deckSteps} from '../tools/survey/deck-steps.mjs'
import {timeline} from '../tools/stc-posters.mjs'

test('STC 1012 centre aisle joins both angled entrances to the upper concourse',()=>{
  for(const offset of [-.12,0,.12])for(const dir of [-1,1]){
    const p=(x,z=0,n=1)=>[x,130.917+dir*z+offset,'STC',n]
    const route=[p(-195,5.523),p(-192.594,7.044),p(-191.448,7.341),p(-190.012,6.948),
      p(-188.338,5.131),p(-188.338),p(-186.745),p(-166.39,0,2),p(-163.291,0,2)]
    walk(route)
    walk(route.toReversed())
  }
})

test('Nineteen open desk places have writing surfaces and walkable side approaches',()=>{
  const views=new Map()
  const lower=-34*Math.PI/180,quarter=Math.PI/2
  let places=0
  for(const [turn,c,f,s] of [[lower,-96.649,216.103,-1],[lower,-80.853,216.103,1],[lower,-65.06,216.103,-1],
    [quarter,-146.027,-160.896,1],[quarter,-128.636,-160.896,1],[quarter,-130.917,-186.616,-1],[quarter,-130.917,-186.616,1]]){
    const big=f===-186.616,n=big?1:-1,r=floor(where('STC'),n)
    if(!views.has(n))views.set(n,geometry([r]))
    const trace=views.get(n)
    const p=(u,v)=>[...local(0,0,turn,c+u*s,f+v),'STC',n]
    const desks=big?[5.63,4.751]:[3.78,2.884,1.978]
    for(const u of desks){
      const [x,z]=p(u,-.479),at=y=>new Vector3(x,r.y+y,z)
      const surface=trace(at(1.07),at(.642))
      assert.ok(Math.abs(surface.p.y-r.y-.796)<.009,'Writing surface at '+[x,z])
      const [a,b]=p(u,.211),eye=new Vector3(a,r.y+1.164,b)
      const screen=r.screens.find(q=>Math.hypot(q.x-a,q.z-b)<7.97)
      assert.ok(screen)
      assert.ok(!trace(eye,new Vector3(screen.x,r.y+screen.y,screen.z),.153))
      places++
    }
    const route=big?[p(6.592,-1.927),p(6.592,.113)]:[p(5.109,-1.978),p(5.109,.24)]
    route.push(...desks.map(u=>p(u,.24)))
    walk(route)
    walk(route.toReversed())
  }
  assert.equal(places,19)
})

test('STC 1012 hanging screens register against independent marks in the rear classroom tour',()=>{
  // Pose solved on the lecture desks, not the seven corner marks.
  // The rear teaching-room panorama is sampled here at 1280 by 890.
  const pose={width:1280,height:890,focal:637.04,yaw:1.497,pitch:.052,roll:-.001,eye:[-167.48,6.81,131.31]}
  const panels=floor(where('STC'),1).screens.filter(s=>s.x> -182).sort((a,b)=>b.z-a.z)
  assert.equal(panels.length,4)
  const held=[[1,-1,1,247,363],[1,1,1,485,366],[1,1,-1,486,509],[2,-1,1,749,366],
    [2,1,-1,956,503],[3,-1,1,1006,369],[3,1,-1,1205,499]]
  for(const [i,dx,dy,u,v] of held){
    const s=panels[i]
    const [x,y]=project(pose,[s.x+.026,s.y+s.h*dy/2,s.z-s.w*dx/2])
    assert.ok(Math.hypot(x-u,y-v)<8,`Panel ${i} projects at ${x},${y}, expected ${u},${v}`)
  }
})

test('Each of the 1,203 measured STC chairs faces at least one completely visible presentation',()=>{
  const screens=sightlines('STC')
  for(const [id,n] of [['0010',150],['0020',152],['0040',152],['0050',152],['0060',149]]){
    const pair=screens.filter(s=>s.owner==='STC '+id)
    assert.equal(pair.length,2)
    for(const s of pair){
      assert.equal(s.bySeat.length,n)
      assert.equal(s.obscured,0)
    }
  }
  const upper=screens.filter(s=>s.owner==='STC 1012')
  assert.equal(upper.length,6)
  const seats=floor(where('STC'),1).items.entries.get('dc-swivel-stc')
  assert.equal(seats.length,448)
  for(const [i,mat] of seats.entries()){
    // Exclude a suspended projector surface behind the viewer.
    assert.ok(upper.some(s=>mat.elements[12]>s.x+.6&&s.bySeat[i]===0),'Seat '+i)
  }
})

test('STC activities can be approached from the public concourses',()=>{
  for(const level of [-1,0,1,2]){
    const result=publicUse(floor(where('STC'),level))
    assert.deepEqual(result.misses,[])
  }
})

test('The 0060 foyer and the ten MB study places share an open stair',()=>{
  const mezz=floor(where('STC'),0)
  const seats=mezz.items.entries.get('chair-blue').map(m=>m.elements)
    .filter(e=>Math.abs(e[14]-111.519)<.02)
  assert.equal(seats.length,10)
  const p=(x,z,n=-1)=>[x,z,'STC',n]
  for(const d of [-.32,0,.32]){
    const route=[p(-168.271,124.591),p(-170.613,121.437),p(-171.195,116.114),p(-175.052,115.429),
      p(-177.85,115.084+d),p(-183.845,115.084+d,0),p(-185.327,115.084+d,0),
      p(-185.301,113.14,0),p(-169.281,113.14,0)]
    walk(route)
    walk(route.toReversed())
  }
})

test('Timeline spans the periodic table and the three demonstration cases light and reset independently',()=>{
  assert.deepEqual(timeline.flat().sort((a,b)=>a-b),Array.from({length:118},(_,i)=>i+1))
  const r=floor(where('STC'),-1)
  const view=label=>actions(r).find(q=>q.label===label).run(()=>{})
  const lit=name=>r.group.children.filter(g=>g.name===name&&g.visible).length
  const step=dt=>r.activity.tick(dt,{x:0,z:0})
  for(const name of ['copper','silver','sulfur']){
    view('Touch '+name)
    assert.equal(lit('Native element '+name),1)
  }
  view('Test the voltaic pile')
  step(.089)
  assert.equal(lit('Voltaic cell'),2)
  step(.47)
  assert.equal(lit('Voltaic cell'),7)
  view('View hydrogen spectrum')
  assert.equal(lit('H line'),4)
  view('View helium spectrum')
  assert.equal(lit('He line'),5)
  assert.equal(lit('H line'),0)
  for(let i=0;i<220;i++)step(.1)
  for(const name of ['He line','H line','Voltaic cell','Native element sulfur'])
    assert.equal(lit(name),0)
})

test('Mural interactions frame the display in landscape and portrait, then release on motion or turn',()=>{
  const r=floor(where('STC'),-1),world=Object.create(phys),rooms=new SimulatedRooms(world,labels)
  rooms.enter(r)
  for(const aspect of [1080/648,390/844])for(const z of [124.592,128.147,132.924]){
    const cam=new Chase(),p=new Walker(),life=new Life(),angle=r.yaw-Math.PI/2
    const [x,v]=r.world(-168.254,z)
    cam.camera.aspect=aspect
    cam.camera.updateProjectionMatrix()
    p.teleport(x,world.height(x,v),v,angle)
    cam.place(angle,.07)
    cam.tick(0,p,world,true)
    const home=cam.camera.position.clone()
    const tick=()=>{for(let i=0;i<30;i++)cam.tick(1/60,p,world)}
    const item=actions(r).find(q=>q.inspect&&Math.hypot(q.x-x,q.z-v)<1.75).inspect
    life.act(p,cam,rooms,site,{selected:[]},{})
    tick()
    assert.equal(cam.detail.blend,1)
    for(const u of [-1,1])for(const v of [-1,1]){
      const edge=new Vector3(item.x+u*item.width*.5*Math.cos(item.yaw),item.y+v*item.height*.5,
        item.z-u*item.width*.5*Math.sin(item.yaw)).project(cam.camera)
      assert.ok(Math.abs(edge.x)<.92&&Math.abs(edge.y)<.82&&edge.z<1,'Display cut off')
    }
    if(aspect>1)cam.rotate(30,0)
    else for(let i=0;i<24;i++)p.tick(1/90,{right:1,forward:0,jump:false,run:false},angle,world)
    tick()
    assert.equal(cam.detail.blend,0)
    assert.ok(cam.camera.position.distanceTo(home)<1.8)
  }
})

test('STC rear doors and ramps meet the two basement aisles and the MB corridor',()=>{
  const paths=[
    [[-162.2,155.073],[-150.782,155.073],[-150.784,152.483],[-150.755,151.112],[-162.412,151.112]],
    [[-162,133.722],[-155.824,133.722],[-155.793,134.603],[-156.291,136.213],[-156.322,137.311],
      [-151.529,137.328],[-151.418,137.604],[-150.714,137.62],[-149.052,137.514],[-149.052,155.023],[-151.418,155.04]],
    [[-158.86,119.381],[-151.253,119.381,0],[-149.069,119.364,0],[-149.069,128.932],[-149.069,155.067],[-160.764,155.068]],
    [[-166.029,113.06,0],[-158.376,115.533,0],[-149.221,115.684,0],[-149.074,119.452,0],
      [-149.061,126.106,0],[-149.05,134.095]],
    [[-158.649,115.502],[-158.773,115.492],[-158.779,119.421],[-149.059,119.421,0],[-149.059,115.71,0],[-156.485,115.7,0]]
  ]
  const routes=paths.map(path=>path.map(([x,z,n=-1])=>[x,z,'STC',n]))
  for(const route of routes){
    walk(route)
    walk(route.toReversed())
  }
  for(const level of [-1,0,1,2]){
    const r=floor(where('STC'),level)
    assert.deepEqual(doorSteps(r).hits,[])
    assert.deepEqual(deckSteps(r,{area:[-161,114,-148,166]}).hits,[])
  }
  const lower=floor(where('STC'),-1)
  assert.notEqual(lower.at(...lower.world(-167.11,145.03)),'STC 0040')
  assert.deepEqual(pathClearance('STC',[...routes,...scienceExitRoutes()]),[])
})

test('The three adjacent west doors serve separate flights, two down to B1 and one up to level 2',()=>{
  for(const route of scienceExitRoutes()){
    const outside=[-161.805,route[0][1]]
    walk([outside,...route],1)
    walk([...route.toReversed(),outside])
  }
})
