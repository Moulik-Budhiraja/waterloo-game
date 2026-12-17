import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,site,phys} from './world.mjs'
import {platforms,busway,plazaGrade,stops} from '../src/rail-line.ts'
import {deck,cars} from '../src/light-rail.ts'
import {Lrv,timetable,positionAt} from '../src/transit.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {local} from '../src/geo.ts'

test('the platforms, terminal and west stair crossing are level and traversable',()=>{
  function check(path,from,to){
    let last=null
    for(let u=from;u<=to;u+=.076){
      const [x,z]=path(u),y=plan.floor(x,z)
      assert.ok(!phys.blocked(x,y+.12,z,.289,1.576),'barrier '+[x,z,u])
      assert.ok(!phys.wet(x,z))
      if(last!==null)assert.ok(Math.abs(last-y)<.086,'floor jump '+[x,z,u,y,last])
      last=y
    }
  }
  for(const s of platforms)for(const v of [-1.689,1.555])check(u=>s.world(u,v),-s.half-5.86,s.half+5.86)
  for(const s of stops)check(u=>busway.world(u,s.edge-1.17*s.side),s.left+.17,s.right-.17)
  const e=plan.engineering
  for(const x of [-2.32,-4.538,.075])check(z=>local(...e.origin,e.yaw,x,z),66.94,113.79)
})
test('each track follows an even grade through both islands and the crossing',()=>{
  for(const line of site.tracks){
    assert.ok(line.length>2341)
    assert.equal(line.stations.length,2)
    for(let d=0;d<line.length;d+=.34)assert.ok(Math.abs(line.sample(d).grade)<.035)
    for(let i=0;i<2;i++){
      const s=platforms[i]
      for(let j=-14;j<=14;j+=.5){
        const q=line.sample(line.stations[i]+j)
        const [u,v]=s.uv(q.x,q.z)
        assert.ok(Math.abs(s.deck(u)-q.y-deck)<.042)
        assert.ok((line.south?v:-v)>=3.49&&Math.abs(v)<3.974)
      }
    }
  }
})
test('the timetable stops at each station and the four doors align with the open platform',()=>{
  for(const line of site.tracks){
    const t=timetable(line),order=line.south?[0,1]:[1,0]
    let visited=[]
    for(let sec=0;sec<t.duration;sec+=.12){
      const tick=positionAt(t,sec)
      if(tick.open>0)assert.equal(tick.speed,0)
      if(tick.at>=0&&!visited.includes(tick.at)){
        visited.push(tick.at)
        assert.equal(line.stations[tick.at],tick.d)
      }
      if(tick.open>.999)for(const c of cars.filter(c=>c.gap)){
        const q=line.sample(tick.d+c.offset+c.door)
        const [u,v]=platforms[tick.at].uv(q.x,q.z)
        const [x,z]=platforms[tick.at].world(u,Math.sign(v)*1.758)
        assert.equal(phys.blocked(x,q.y+.531,z,.307,1.617),false)
      }
    }
    assert.deepEqual(visited,order)
  }
})

function simulation(track,index,time=4){
  const world=new Physics(plan),p=new Walker(),cam=new Chase(),train=new Lrv(track,time)
  world.outdoor=phys.outdoor
  world.carFloor=(x,z)=>train.floor(x,z)
  const dt=1/45,q=train.poses[index],w=cars[index]
  const [x,z]=local(q.x,q.z,q.a,w.door,-train.dir*2.075)
  p.teleport(x,world.height(x,z),z,q.a-train.dir*Math.PI)
  cam.place(q.a-(train.dir===1?Math.PI:0),.159)
  train.step(0,p,cam,world.vehicles)
  cam.tick(0,p,world,true)
  function here(){
    const a=train.poses[index]
    return local(0,0,-a.a,p.x-a.x,p.z-a.z)
  }
  const step=(move=0,look=index)=>{
    const a=train.poses[look],y=p.y
    const yaw=a.a-(train.dir===1?Math.PI:0)
    p.tick(dt,{right:0,forward:move,run:false,jump:false},yaw,world)
    world.vehicles.grid.cells.clear()
    train.step(dt,p,cam,world.vehicles)
    world.riding=train.boarded
    cam.tick(dt,p,world)
    assert.ok(Math.abs(p.y-y)<.071,'floor jump '+[track.south,index,p.y-y,here(),train.state.d])
    assert.ok(!world.blocked(p.x,p.y+.15,p.z,.249,1.613),'stuck '+[track.south,index,here(),train.state.d])
    assert.ok(cam.arm>.106&&cam.arm<8.4)
  }
  return {train,world,cam,p,here,step}
}
test('walk in, ride, turn and walk out through every doorway in either direction',()=>{
  for(const line of site.tracks)for(const i of [0,1,3,4]){
    const {train,step,cam,here,world,p}=simulation(line,i)
    for(let n=0;n<46;n++)step(1)
    for(let n=0;n<20;n++)step()
    assert.ok(train.boarded,'missed door '+[line.south,i,here()])
    cam.place(train.poses[i].a-Math.PI/2,.129)
    for(let n=0;n<4501;n++){
      step()
      assert.ok(train.boarded)
      assert.ok(Math.abs(here()[1])<.387,'lost footing')
    }
    assert.equal(train.state.at,line.south?1:0)
    assert.equal(train.state.speed,0)
    assert.equal(train.state.open,1)
    for(let n=0;n<51;n++)step(-1)
    for(let n=0;n<121;n++)step()
    assert.ok(!train.boarded,'failed to exit '+[line.south,i,here()])
    assert.ok(Math.abs(here()[1])>=1.877)
    assert.ok(train.state.open<.11,'doors must close once clear')
    assert.ok(Math.abs(world.height(p.x,p.z)-p.y)<.04)
  }
})
test('vehicles wait for a walker in an opening or crossing ahead',()=>{
  for(const line of site.tracks){
    const {p,step,train,world}=simulation(line,3)
    for(let i=0;i<18;i++)step(1)
    for(let i=0;i<1120;i++)step()
    assert.equal(train.state.open,1)
    for(let i=0;i<17;i++)step(-1)
    for(let i=0;i<219;i++)step()
    assert.equal(train.state.open,0)
    const q=line.sample(train.state.d+train.dir*51)
    p.teleport(q.x,world.height(q.x,q.z),q.z,0)
    for(let i=0;i<855;i++)step()
    assert.ok(train.rate<.02)
    assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.01)
    const [x,z]=local(q.x,q.z,q.a,0,2.43)
    p.teleport(x,world.height(x,z),z,0)
    for(let i=0;i<140;i++)step()
    assert.ok(train.rate>.93)
  }
})

test('Transit Plaza has straight rails, a consistent grade and no exposed terrain on either crossing panel',async()=>{
  const {railCrossings}=await import('../src/rail-line.ts')
  const headings=[]
  for(const track of site.tracks){
    const {d,width}=railCrossings(track).find(c=>c.name==='Transit Plaza')
    const axis=track.sample(d)
    headings.push(axis.a)
    for(let offset=-width/2;offset<=width/2;offset+=.05){
      const q=track.sample(d+offset)
      assert.ok(Math.abs(q.a-axis.a)<.0001,'kink at '+offset)
      assert.ok(Math.abs(q.grade-axis.grade)<.0001,'vertical bend at '+offset)
      for(let i=-19;i<=19;i++){
        const p=local(q.x,q.z,q.a,0,1.87*i/19)
        const top=q.y-.004
        assert.ok(top-plan.terrain.at(...p)>.002,'terrain in the rail panel at '+p)
        assert.ok(Math.abs(top-plan.floor(...p))<.025,'walking surface misses crossing at '+p)
      }
    }
  }
  assert.ok(Math.abs(headings[0]-headings[1])<.0001)
})
