import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4} from 'three'
import {choices} from '../src/things/interaction-arbitration/live.ts'
import {project} from '../src/things/interaction-arbitration/index.ts'
import {clear} from '../src/things/interaction-arbitration/geometry.ts'
import {Life} from '../src/life.ts'
import {Walker,Physics} from '../src/physics.ts'
import {SimulatedRooms} from './routes.mjs'
import {Chase} from '../src/camera.ts'
import {Activity} from '../src/actions.ts'
import {Batch} from '../src/mesh.ts'
import {wrap} from '../src/geo.ts'
import {foosball} from '../src/west-foosball.ts'
import {poolTable} from '../src/west-pool.ts'
import {shootout} from '../src/city-wmrc-puck.ts'
import {plan,interior,labels,venues,where,site} from './world.mjs'
import {approaches,actions} from './activity.mjs'

const quiet={selected:[]}
const wait={forward:0,right:0,run:false,jump:false}
test('Restaurant orders can be reached from a public door, including the full-width display cases',t=>{
  let total=0,stores=0
  for(const l of venues){
    if(!l.b.shop&&!['PSE','HLTH','MC','SLC','DC'].includes(l.b.ref))continue
    const r=interior(l,l.b.ref==='MC'?3:1)
    const options=approaches(r)
    if(options.length&&l.b.shop)stores++
    for(const {point,positions,centre} of options){
      assert.ok(positions.length>=3,[l.b.shop||l.b.ref,point.label,centre].join(' '))
      total++
    }
    if(['Campus Pizza','Indian Sweet Master','Lazeez Shawarma','Williams Fresh Cafe','The Alley'].includes(l.b.shop))assert.ok(options.length)
  }
  assert.ok(stores>=60&&total>=81)
  t.diagnostic(stores+' stores with service, '+total+' action points checked')
})
test('Enter and leave a seat without a collision, play the piano, and carry a drink',()=>{
  const life=new Life(),cam=new Chase(),p=new Walker(),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const r=interior(where('HLTH'),1),all=approaches(r)
  rooms.enter(r)
  const notes=[],sound={engine:{tone(){},piano(...args){notes.push(args)}}}
  const tick=t=>{for(let i=0;i<t*60;i++)life.step(1/60,p,wait,cam,world)}
  const act=()=>life.act(p,cam,rooms,site,quiet,sound)
  const place=({positions})=>{
    const [u,v,a]=positions[Math.floor(positions.length*.5)]
    const [x,z]=r.world(u,v)
    p.teleport(x,r.y,z,a);cam.yaw=a
    return [p.x,p.y,p.z]
  }
  const before=place(all.find(a=>a.point.motion==='piano'))
  act();tick(1)
  assert.equal(life.motion,'piano')
  assert.ok(notes.length>8&&notes.every(([f,g,d])=>f>100&&g>0&&d>.1))
  tick(3)
  assert.ok(life.seat)
  act()
  assert.equal(life.seat,undefined)
  assert.deepEqual([p.x,p.y,p.z],before)
  assert.equal(world.blocked(p.x,p.y+.11,p.z),false)
  const order=all.find(a=>a.point.product==='coffee')
  place(order)
  act();tick(1)
  assert.equal(life.product,'coffee')
  const seats=approaches(r,actions(r).filter(a=>a.seat!==undefined).slice(0,18))
  const seat=seats.find(s=>s.positions.length)
  assert.ok(seat)
  const origin=place(seat)
  act()
  assert.ok(life.seat)
  for(let i=0;i<3;i++){act();act();tick(1.75)}
  assert.equal(life.product,undefined)
  assert.ok(life.seat)
  life.step(.01,p,{...wait,forward:1},cam,world)
  assert.equal(life.seat,undefined)
  assert.ok(Math.hypot(origin[0]-p.x,origin[2]-p.z)<.035)
})
test('Activities respect walls, occupied seats, floor height, and the direction of view',()=>{
  const life=new Life(),p=new Walker(),cam=new Chase(),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const a=new Activity(),crowd={selected:[]}
  p.teleport(0,105,0,0);cam.yaw=0
  const offer=()=>life.offer(p,cam,rooms,a,crowd)?.label
  a.seat(0,109,-.6,0)
  a.serve(0,105,2,'Order','meal')
  assert.equal(offer(),undefined)
  a.seat(0,105,-1.3,0)
  assert.equal(offer(),'Sit down')
  crowd.selected=[{x:0,y:105,z:-1.3}]
  assert.equal(offer(),undefined)
  crowd.selected=[]
  world.walls.line([-1,-.67],[2,-.67],.05,104,108)
  assert.equal(offer(),undefined)
  cam.yaw=Math.PI
  assert.equal(offer(),'Order')
})

test('a game that turns the camera after a shot still shoots straight, and aims wherever the player turns it',()=>{
  const open={blocked:()=>false,height:()=>0,slope:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const room=build=>{
    const r={world:(x,z)=>[x,z],yaw:0,y:0,m:new Batch(),group:new Group(),cleanup:[],activity:new Activity(),block(){}}
    build(r)
    return [actions(r)[0],r.activity,r.group]
  }
  const cricket=motion=>[[...site.points.cells.values()].flat().find(q=>q.motion===motion),site]
  for(const [q,a,group] of [room(r=>foosball(r,0,0)),room(r=>poolTable(r,0,0,0,true)),room(r=>poolTable(r,0,0,0)),
    room(r=>shootout(r,0,0,26.137,()=>{})),cricket('drive'),cricket('deliver')]){
    const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys:open},aims=[],run=q.run,straight=q.yaw+Math.PI
    q.run=(note,aim)=>{aims.push(wrap(aim-straight));run(note,aim)}
    /** Press once the prompt is back, with the camera as it is or turned first. */
    const shoot=turn=>{
      for(let i=0;i<400&&(life.motion||life.delay>p.elapsed||q.available?.()===false);i++){life.step(.05,p,wait,cam,open);a.tick(.05,p)}
      turn?.(cam)
      assert.equal(life.execute(p,cam,rooms,a,quiet,{},{label:q.label,point:q}),undefined)
      return aims.at(-1)
    }
    p.teleport(q.x,q.y,q.z,straight);cam.place(straight,.13)
    for(let n=0;n<4;n++)assert.ok(Math.abs(shoot())<1e-9,`${q.label}, shot ${n+1} with the camera left alone: ${aims.at(-1)}`)
    assert.ok(Math.abs(shoot(c=>{c.yaw=straight}))<1e-9,q.label+' with the camera put straight')
    // A nudge moves the aim by no more than itself.
    for(const by of [-.1,.1])assert.ok(Math.abs(shoot(c=>{c.yaw+=by}))<=.1+1e-9,q.label+' after a nudge')
    for(const look of [-1.2,-.5,-.25,.9,1.5])assert.ok(Math.abs(shoot(c=>{c.yaw=straight+look})-look)<1e-9,`${q.label} looking ${look}: ${aims.at(-1)}`)
    // Nor is the game's own view straight ahead any more once the player has looked elsewhere and chosen it.
    let own
    const back=c=>{own=wrap(c.yaw-straight);c.yaw+=1;life.step(.05,p,wait,c,open);c.yaw-=1;life.step(.05,p,wait,c,open)}
    assert.ok(Math.abs(shoot(back)-own)<1e-9,`${q.label} after looking round: ${aims.at(-1)}`)
    q.run=run
    if(q.motion!=='foosball')continue
    // And the ball goes in every time.
    const ball=group.getObjectByName('Foosball')
    for(let n=0;n<4;n++){
      shoot(n?undefined:c=>{c.yaw=straight});let scored=false
      for(let i=0;i<44;i++){a.tick(.05,p);scored||=!ball.visible}
      assert.ok(scored,'goal '+(n+1))
    }
  }
})
test('a game that turned the camera leaves the next table straight too',()=>{
  const open={blocked:()=>false,height:()=>0,slope:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const r={world:(x,z)=>[x,z],yaw:0,y:0,m:new Batch(),group:new Group(),cleanup:[],activity:new Activity(),block(){}}
  poolTable(r,0,0,Math.PI/2);poolTable(r,6,0,Math.PI/2,true);foosball(r,12,0)
  const tables=actions(r).filter(q=>q.motion==='pool'||q.motion==='foosball'),aims=[],life=new Life(),p=new Walker(),cam=new Chase()
  for(const q of tables){const run=q.run;q.run=(note,aim)=>{aims.push(wrap(aim-q.yaw-Math.PI));run(note,aim)}}
  const pools=tables.filter(q=>q.motion==='pool'),same=pools.filter(q=>q.yaw===pools[0].yaw)
  assert.equal(same.length,2)
  p.teleport(same[0].x,0,same[0].z,same[0].yaw+Math.PI);cam.place(same[0].yaw+Math.PI,.13)
  for(const q of [same[0],same[1],same[1],same[0]]){
    for(let i=0;i<400&&(life.motion||life.delay>p.elapsed||q.available?.()===false);i++){life.step(.05,p,wait,cam,open);r.activity.tick(.05,p)}
    life.execute(p,cam,{phys:open},r.activity,quiet,{},{label:q.label,point:q})
    assert.ok(Math.abs(aims.at(-1))<1e-9,`${aims.length}: ${aims.at(-1)}`)
  }
})
test('the prompt of a table comes back after a shot while the player stands still',()=>{
  const open={blocked:()=>false,height:()=>0,slope:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz],stairs:[],cameraLimit:(x,y,z,dx,dy,dz,limit)=>limit,soffit:()=>Infinity}
  for(const build of [r=>foosball(r,0,0),r=>poolTable(r,0,0,0),r=>poolTable(r,0,0,0,true)])for(const aspect of [1.6,16/9,.5]){
    const r={world:(x,z)=>[x,z],yaw:0,y:0,m:new Batch(),group:new Group(),cleanup:[],activity:new Activity(),block(){}};build(r)
    const q=actions(r)[0],life=new Life(),p=new Walker(),cam=new Chase(),rooms={phys:open,current:undefined},straight=q.yaw+Math.PI
    cam.camera.aspect=aspect;cam.camera.updateProjectionMatrix()
    p.teleport(q.x,q.y,q.z,straight);cam.place(straight,.2);cam.tick(0,p,open,true)
    life.execute(p,cam,rooms,r.activity,quiet,{},{label:q.label,point:q})
    const ready=life.delay-p.elapsed
    const offered=()=>{life.step(.05,p,wait,cam,open);r.activity.tick(.05,p);cam.tick(.05,p,open);return life.offer(p,cam,rooms,r.activity,{selected:[]})?.point===q}
    let t=0
    for(;t<10&&!offered();t+=.05);
    assert.ok(t>ready-.1&&t<ready+.5,`${q.label} at ${aspect}: the prompt is back after ${t.toFixed(2)} s, and could be after ${ready.toFixed(2)}`)
  }
})
test('the table camera keeps each return and the next serve in view in the quad and MKV',()=>{
  for(const [indoor,portrait] of [[false,false],[true,false],[false,true],[true,true]]){
    const life=new Life(),cam=new Chase(),p=new Walker(),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
    world.outdoor=site.physics.outdoor
    const room=indoor&&interior(where('MKV'),1)
    if(room){room.body=room.m.geometry();rooms.enter(room)}
    const a=room?room.activity:site
    const ends=[...new Set([...a.points.cells.values()].flat())].filter(q=>q.volley)
    const q=portrait?ends.at(-1):ends[0],yaw=q.yaw+Math.PI
    cam.camera.aspect=portrait?390/844:1440/900
    cam.camera.updateProjectionMatrix()
    p.teleport(q.x,q.y,q.z,yaw)
    cam.place(yaw,.24);cam.tick(0,p,world,true)
    const offer=()=>life.offer(p,cam,rooms,site,quiet)
    const advance=n=>{
      for(let i=0;i<n;i++){
        life.step(1/60,p,wait,cam,world)
        a.tick(1/60,p)
        cam.tick(1/60,p,world)
      }
    }
    advance(5)
    assert.match(offer()?.label??'',/^Serve/)
    for(const [ticks,label] of [[79,/^Return ball/],[89,/^Return.*1/],[91,/^Return.*2/]]){
      assert.equal(offer().point,q)
      life.act(p,cam,rooms,site,quiet,{})
      advance(ticks)
      assert.match(offer()?.label??'',label)
    }
    advance(80)
    assert.match(offer()?.label??'',/^Serve.*2/)
    assert.equal(life.motion,undefined)
    const c=cam.camera,action=choices()(offer(),false,()=>{},false,false)
    const view={feet:p,lens:c.position,fov:c.fov,yaw:cam.yaw,width:900*c.aspect,height:900,
      matrix:new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).elements,
      clear:(a,b)=>clear(world,a,b)}
    assert.ok(project(view,action))
    // A clear sightline to the net cannot substitute for paddle access.
    world.walls.line([q.x-.05,q.z],[q.x+.05,q.z],.01,q.y+.9,q.y+.95)
    assert.equal(project(view,action),undefined)
  }
})
