import assert from 'node:assert/strict'
import test from 'node:test'
import {site,phys,where,interior,data,plan,labels,navigation} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {SimulatedRooms} from './routes.mjs'
import {Chase} from '../src/camera.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {landing} from '../src/travel.ts'
import {CENTER,RADIUS,local,inRing} from '../src/geo.ts'
import {stadiumHall} from '../src/park-club-plan.ts'
import {seagram as s,seagramSides,seagramUV,seagramGrade,standLevel,stepRise,basketOffset,turf} from '../src/park-plan.ts'
import {fieldKick,kickYaw,scoringTime,tee} from '../src/park-stadium.ts'

const controls=[...new Set([...site.points.cells.values()].flat())]
const quiet={selected:[]}
const inWorld=(x,z)=>Math.hypot(x-CENTER[0],z-CENTER[1])<RADIUS-.36
const club=where(stadiumHall)

test('the current University Stadium pitch, light banks and field house replace the old track and overlapping stands',()=>{
  const field=data.areas.find(a=>a.name==='Knight-Newbrough Field')
  assert.equal(field.sport,'canadian_football')
  assert.equal(field.p.length,8)
  assert.ok(!data.areas.some(a=>a.sport==='running'&&inRing(957,-9,a.p)))
  assert.ok(!data.blocks.some(b=>b.id===147781149))
  assert.equal(club.doors.length,2)
  assert.ok(club.doors.every(d=>d.official))
  // Corner cuts, dome perimeter and tower centres from the spring 2026
  // aerial. These positions also catch a yaw or origin sign reversal.
  for(const [x,z] of [[877,-10.7],[1037.8,-11.9]])assert.ok(field.p.some(([a,b])=>Math.hypot(a-x,b-z)<.4))
  for(const [x,z] of [[881.52,-21.04],[994.31,-78.06],[920.54,56.81],[1034.04,-.1]]){
    const walls=phys.outdoor.grid.at(x,z)
    assert.ok(walls?.some(({a,top})=>Math.hypot(a[0]-x,a[1]-z)<.7&&top>26))
  }
  for(let u=-67;u<67;u+=2.97)for(let v=-36;v<36;v+=2.974){
    const [x,z]=turf.at(u,v)
    assert.ok(inRing(x,z,field.p))
    assert.ok(Math.abs(phys.height(x,z)-seagramGrade)<.009)
  }
  assert.ok(!data.trees.some(([x,z])=>inRing(x,z,field.p)))
})

test('every on-map aisle is climbable and the seated view clears the row behind in both orientations',()=>{
  const p=new Walker(),cam=new Chase()
  for(const {aisles,front,sign,rows,pitch} of seagramSides){
    for(const a of aisles){
      const [x,z]=s.at(a,front-sign*1.187)
      if(!inWorld(x,z))continue
      const yaw=s.yaw+(sign>0?Math.PI:0)
      p.teleport(x,phys.height(x,z),z,yaw)
      let reached=0
      for(let j=0;j<320;j++){
        const [x,z]=s.at(a,front+sign*(reached+.491))
        if(!inWorld(x,z)||reached>pitch*(rows-.626))break
        const prev=p.y
        p.tick(1/60,{right:0,forward:1,run:true,jump:false},yaw,phys)
        const [u,v]=seagramUV(p.x,p.z)
        assert.ok(Math.abs(u-a)<.043&&Math.abs(p.y-prev)<stepRise+.027)
        reached=(v-front)*sign
      }
      const [X,Z]=s.at(a,front+sign*pitch*rows)
      if(inWorld(X,Z))assert.ok(reached>pitch*(rows-.718),'Aisle at '+a+' stopped at '+reached)
    }
  }
  let checked=0
  for(const q of controls){
    const rise=standLevel(q.x,q.z)
    if(!rise||q.seat===undefined)continue
    assert.ok(inWorld(q.x,q.z))
    assert.ok(Math.abs(q.y-rise-seagramGrade)<.001)
    p.teleport(q.x,q.y,q.z,q.seat+Math.PI)
    cam.place(p.heading,.036)
    for(const aspect of [.55,1.777]){
      cam.camera.aspect=aspect
      cam.tick(.016,p,phys,true,true)
      const eye=cam.camera.position
      assert.ok(cam.arm>1.72)
      assert.ok(eye.y-phys.height(eye.x,eye.z)>1.057)
      assert.ok(!phys.blocked(eye.x,eye.y-.047,eye.z,.097,.095,true))
    }
    checked++
  }
  assert.ok(checked>670)
})

test('a field goal clears the crossbar before the scoreboard adds three points exactly once',()=>{
  const [x,z]=local(...tee,kickYaw,0,-1.22)
  const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys}
  p.teleport(x,phys.height(x,z),z,kickYaw+Math.PI)
  cam.place(p.heading,.086)
  const board=site.group.getObjectByName('Laurier practice score')
  const ball=site.group.getObjectByName('Canadian football')
  const control=life.offer(p,cam,rooms,site,quiet)?.point
  assert.equal(control?.label,'Kick a field goal')
  life.act(p,cam,rooms,site,quiet,{})
  assert.equal(life.motion,'kick')
  assert.ok(Math.hypot(p.x-tee[0],p.z-tee[1])<.002)
  const mark=ball.position.clone()
  site.tick(.25,p)
  assert.ok(mark.distanceTo(ball.position)<.001)
  site.tick(scoringTime-.251,p)
  assert.equal(board.userData.score,0)
  site.tick(.0011,p)
  const [u,v]=seagramUV(ball.position.x,ball.position.z)
  assert.ok(Math.abs(u+48.897)<.021&&Math.abs(v+1.912)<.01)
  assert.ok(ball.position.y>seagramGrade+3.201&&ball.position.y<seagramGrade+12.04)
  assert.equal(board.userData.score,3)
  for(let t=.25;t<5.52;t+=.02){
    const point=fieldKick(t)
    assert.ok(point.y>phys.height(point.x,point.z)+.084)
  }
  site.tick(6.6,p)
  assert.equal(board.userData.score,3)
  assert.ok(ball.position.distanceTo(mark)<.001)
  control.run()
  site.tick(4.7,p)
  assert.equal(board.userData.score,6)
})

test('the field goal board still counts after the 33rd goal, and keeps two digits below a hundred',()=>{
  const board=site.group.getObjectByName('Laurier practice score')
  const control=controls.find(q=>q.label==='Kick a field goal')
  const figures=[63,6,91,79,102,109,125,7,127,111]
  const parts=[[0,1.019],[.514,.507],[.514,-.508],[0,-1.019],[-.514,-.508],[-.514,.507],[0,0]]
  /** The home digits, left to right. Each is seven segments, lit or dark. */
  const read=()=>{
    const {position,color}=board.geometry.attributes,segments=[]
    for(let i=0;i<position.count;i+=4)segments.push({
      x:(position.getX(i)+position.getX(i+2))/2,y:(position.getY(i)+position.getY(i+2))/2-7.28,
      left:Math.min(position.getX(i),position.getX(i+2)),right:Math.max(position.getX(i),position.getX(i+2)),lit:color.getX(i)>.5
    })
    const home=segments.filter(s=>s.x<0),digits=[]
    assert.equal(home.length%7,0)
    for(let i=0;i<home.length;i+=7){
      const set=home.slice(i,i+7),middle=set[0].x
      set.forEach((s,k)=>assert.ok(Math.abs(s.x-middle-parts[k][0])<1e-4&&Math.abs(s.y-parts[k][1])<1e-4))
      digits.push({n:figures.indexOf(set.reduce((m,s,k)=>m|(s.lit?1<<k:0),0)),left:Math.min(...set.map(s=>s.left)),right:Math.max(...set.map(s=>s.right)),middle})
    }
    // Inside the face, clear of the divider and of each other.
    assert.ok(digits[0].left>-8.084&&digits.at(-1).right<-3.266)
    digits.slice(1).forEach((d,i)=>assert.ok(d.left>digits[i].right+.2))
    return digits
  }
  const total=()=>board.userData.score
  while(total()<99){control.run();site.tick(6,{});assert.equal(Number(read().map(d=>d.n).join('')),total())}
  assert.deepEqual(read().map(d=>[d.n,+d.middle.toFixed(3)]),[[9,-6.409],[9,-4.769]])
  for(const text of ['102','105']){
    control.run();site.tick(6,{})
    assert.equal(read().map(d=>d.n).join(''),text)
  }
})

test('travel back to the tee preserves a pending field goal and permits replay after scoring',()=>{
  const pin=landing(phys,...local(...tee,kickYaw,0,-1.22))
  assert.equal(pin?.offset,0)
  const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys}
  const wait={forward:0,right:0,run:false,jump:false}
  const board=site.group.getObjectByName('Laurier practice score')
  const ball=site.group.getObjectByName('Canadian football')
  const before=board.userData.score
  function arrive(yaw){
    p.teleport(pin.x,phys.height(pin.x,pin.z),pin.z,yaw)
    cam.place(yaw,.16);cam.tick(0,p,phys,true);site.tick(0,p)
  }
  function advance(frames){
    for(let i=0;i<frames;i++){
      life.step(1/60,p,wait,cam,phys);site.tick(1/60,p);cam.tick(1/60,p,phys)
    }
  }
  const offer=()=>life.offer(p,cam,rooms,site,quiet)?.point
  const act=()=>life.act(p,cam,rooms,site,quiet,{})
  arrive(kickYaw+Math.PI)
  const point=offer()
  assert.equal(point?.motion,'kick')
  act();advance(63)
  const airborne=ball.position.clone()
  life.reset();arrive(cam.yaw)
  assert.notEqual(offer(),point)
  act();assert.notEqual(life.motion,'kick')
  point.run(()=>assert.fail('pending kick scheduled another sound'))
  assert.ok(ball.position.distanceTo(airborne)<.001)
  const scoringFrame=Math.ceil(scoringTime*60)
  advance(scoringFrame-63-1)
  assert.equal(board.userData.score,before)
  assert.notEqual(offer(),point)
  advance(1)
  assert.equal(board.userData.score,before+3)
  assert.equal(offer(),point)
  act();assert.equal(life.motion,'kick')
  advance(scoringFrame-1)
  assert.equal(board.userData.score,before+3)
  advance(1)
  assert.equal(board.userData.score,before+6)
  site.tick(6,p)
  assert.equal(board.userData.score,before+6)
})

test('the Seagram entrance opens to a playable gym, team rooms and the field exit',()=>{
  const r=interior(club,1),graph=navigation(r,.233)
  assert.ok(graph.components[graph.main]>1250)
  for(const s of r.zones)assert.equal(graph.component(s.p,.61),graph.main,s.name)
  for(const q of actions(r))assert.ok(inWorld(q.x,q.z))
  for(const a of approaches(r))assert.ok(a.positions.length>5)
  assert.equal(actions(r).filter(q=>q.motion==='throw').length,2)
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const p=new Walker(),cam=new Chase(),life=new Life()
  const [x,z]=r.world(-29.411,14.086)
  p.teleport(x,world.height(x,z),z,0)
  assert.ok(!plan.at(x,z))
  for(const goal of [[-21.262,14.086],[-12.407,13.99],[-12.412,6.99],[-5.988,1.314],
    [-12.416,6.431],[-12.411,14.172],[6.276,14.157],[6.276,27.72],[6.276,32.775]]){
    const [X,Z]=r.world(...goal)
    for(let j=0;j<411;j++){
      const d=Math.hypot(X-p.x,Z-p.z)
      if(d<.061)break
      p.tick(1/90,{right:0,forward:1,run:d>1.15,jump:false},Math.atan2(p.x-X,p.z-Z),world)
      rooms.scan(p)
    }
    assert.ok(Math.hypot(X-p.x,Z-p.z)<.078,'Stuck near '+r.toRoom([p.x,p.z]))
    assert.equal(rooms.active?.l,goal[1]>29.423?undefined:club)
    p.vx=p.vz=0
  }
  rooms.enter(r)
  for(const q of actions(r).filter(q=>q.run)){
    const [x,z]=local(q.x,q.z,q.yaw,0,-1.31)
    p.teleport(x,r.y,z,q.yaw+Math.PI)
    cam.place(p.heading,.154)
    life.reset()
    life.act(p,cam,rooms,site,quiet,{})
    assert.equal(life.motion,'throw')
    r.activity.tick(1.332,p)
    const sign=Math.sign(r.toRoom([q.x,q.z])[0])
    const b=r.group.children.find(b=>b.name==='basketball ball'&&Math.sign(b.position.x)===sign)
    assert.ok(Math.abs(b.position.x-sign*basketOffset)<.001&&Math.abs(b.position.y-3.05)<.001)
    assert.ok(Math.abs(b.position.z)<.003)
    r.activity.tick(5,p)
  }
})
