import test from 'node:test'
import assert from 'node:assert/strict'
import {data,labels,navigation,phys,plan,site,where} from './world.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {walkReturns} from '../tools/survey/walk.mjs'
import {renisonSurvey,compareRoof,roofHeight} from '../tools/west-roofs.mjs'
import {distSq,inRing,local,segments} from '../src/geo.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {westLevels} from '../src/west-plan.ts'
import {renison,renLocal,renWorld} from '../src/west-renison-plan.ts'
import {Batch} from '../src/mesh.ts'
import {linkSurvey} from '../tools/west-renison-survey.mjs'
import {renSkin} from '../src/west-renison-skin.ts'

const l=where(renison),rooms=westLevels(renison).map(n=>floor(l,n))
const withSite=world=>{world.outdoor=phys.outdoor}
test('Four shots over the south court align on the Link, St. Jerome’s and the parking directory',()=>{
  const frames=linkSurvey()
  assert.equal(frames.length,4)
  let last=Infinity
  for(const {ms,points,heldOut,camera} of frames){
    assert.ok(points.length>=9&&heldOut.length>=4)
    assert.ok(camera.rms<7.56&&camera.heldRms<7.99,[ms,camera.rms,camera.heldRms].join())
    assert.ok(camera.eye[2]<last)
    last=camera.eye[2]
  }
})
test('Renison roof ridges, gables, flat connectors and chapel match the survey with no open cells',()=>{
  const rows=compareRoof(renisonSurvey)
  assert.equal(rows.length,32)
  for(const {x,z,abs} of rows)assert.ok(abs<.189,[x,z,abs].join())
  const {outline}=renisonSurvey,sides=Array.from(segments(outline,true))
  const skin={...renisonSurvey,build:(m,near)=>renSkin(m,new Batch(),l,labels,near)}
  for(const near of [true,false]){
    const cast=roofHeight(renisonSurvey,near)
    // Screen tops sampled separately from the roof and fans behind them.
    for(const [x,y,z] of [[.31,18.82,33.06],[7.652,18.81,33.06],[19.61,18.78,33.17],[26.2,18.85,33.17]])
      assert.ok(Math.abs(cast(x,z)-y)<.074,[x,z].join())
    const roof=roofHeight(skin,near)
    for(const r of rooms){
      const p=r.m.positions
      for(let i=0;i<p.length;i+=3){
        const x=p[i],z=p[i+2],y=p[i+1]+r.y
        if(y>roof(x,z)+.057&&inRing(x,z,r.outer))assert.fail([r.level,x,z,y,roof(x,z)].join())
      }
    }
    for(let x=-67.75;x<69.37;x+=.5)for(let z=-60.25;z<61.56;z+=.5){
      if(!inRing(x,z,outline)||sides.some(([a,b])=>distSq(x,z,a,b)<.3**2))continue
      assert.ok(cast(x,z)>8,[x,z].join())
    }
  }
})

function bothWays(path){
  for(const line of [path,path.toReversed()]){
    const start=line[0][2]??1
    const route=line.map(([x,z,n])=>n===undefined?[x,z]:[x,z,'REN',n==='landing'?start:n])
    walk(route,start,withSite)
  }
}

test('the atrium, academic ramp, courtyard, east walkway and upper landings reach ten usable doors',()=>{
  assert.deepEqual(rooms.map(r=>r.level),[0,1,2,3])
  assert.equal(l.doors.length,8)
  assert.equal(l.outlets.length,2)
  // Reference positions digitized on the regional orthophoto. The
  // entrance below the tower and the next opening share a building level
  // but the glass lobby is more than a metre below the academic hall.
  for(const [x,z,n,y] of [[-434.11,79.11,1,5.08],[-433.12,90.54,1,6.64],[-423.01,120.81,1,6.64],
    [-437.54,122.19,1,6.64],[-416.97,146.53,1,6.61],[-408.75,150.07,1,6.6],
    [-427.82,157.29,1,6.65],[-371.23,161.41,1,6.6],[-447.66,158.5,2,9.62],[-409.27,187.55,2,9.62]]){
    const d=[...l.doors,...l.outlets].find(q=>Math.hypot(x-q.x,z-q.z)<.124)
    assert.ok(d,[x,z].join())
    assert.equal(d.level??1,n)
    assert.ok(Math.abs(phys.height(d.x,d.z)-y)<.134)
    const at=t=>renLocal(...local(d.x,d.z,d.yaw,0,t))
    walk([at(1.31),[...at(-1.323),'REN',n],at(1.31)],n,withSite)
  }
})

test('the drop-off faces the atrium and the north curb stays out of the door',()=>{
  const d=l.doors.find(p=>Math.hypot(p.x+434.11,p.z-79.11)<.124)
  const [u,v]=renLocal(...local(d.x,d.z,d.yaw,0,1))
  assert.ok(Math.abs(u+6.956)<.071&&v< -41.791)
  for(const p of data.streetPlan.curbs)for(const [a,b] of segments(p)){
    assert.ok(distSq(d.x,d.z,a,b)>1.8**2,[a,b].join())
  }
  for(const q of [-.68,0,.68])
    bothWays([[5.591,-36.984],[.565,-37.293],[-.613,-41.697],[-4.214,-42.367],
      [-6.956+q,-42.393],[-6.956+q,-38.442,1],[-8.419,-35.419,1]])
})

test('the college paths are clear and only stairs have a steep grade',()=>{
  let length=0,steps=0
  for(const r of data.streets){
    if(!['foot','steps','approach','service','aisle'].includes(r.type))continue
    for(const [a,,d,angle] of segments(r.p))for(let t=.048;t<d;t+=.216){
      const at=q=>local(...a,angle,t+q,0)
      const [x,z]=at(0),[u,v]=renLocal(x,z)
      if(u< -73||u>73||v< -62||v>65||u>31&&v< -23)continue
      length+=.216
      assert.ok(!phys.blocked(x,phys.height(x,z)+.149,z,.295,1.683),[x,z].join())
      if(r.type==='steps')continue
      if(t>.58&&t+.58<d)assert.ok(Math.abs(phys.height(...at(.58))-phys.height(...at(-.58)))<.236,[x,z].join())
    }
  }
  assert.ok(length>510)
  // Both distinct drops are also visible in the 2018 point cloud.
  for(const [x,y] of [[73.63,5.42],[77.38,5.21],[81.88,4.9],[84.13,4.06],[87.88,3.83],[90.88,3.58]])
    assert.ok(Math.abs(phys.height(...renWorld(x,29.12))-y)<.095)
  for(const r of data.streets.filter(s=>s.type==='steps')){
    const [u,v]=renLocal(...r.p[0])
    if(u>71&&u<84&&Math.abs(v-29.1)<.25)steps++
  }
  assert.equal(steps,2)
  bothWays([[30.456,22.811],[30.456,28.523,1],[60.427,28.563,1],[68.492,29.223,1],
    [72.291,29.112],[91.093,29.118]])
})

test('the step-free switchback, direct atrium steps, dining hall and chapel stair work both ways',()=>{
  bothWays([[-6.956,-43.293],[-6.956,-37.293,1],[-11.648,-37.293,1],[-13.963,-39.649,1],[-19.451,-39.649,1],
    [-19.451,-29.218,1],[-21.894,-29.218,1],[-21.894,-41.896,1],[-24.871,-42.657,1]])
  bothWays([[-2.276,-29.764],[-5.438,-29.764,1],[-7.623,-27.994,1],[-7.623,-3.369,1],
    [11.276,-3.369,1],[11.276,-.16]])
  bothWays([[-6.956,-43.293],[-6.956,-39.482,1],[-8.379,-37.293,1],[-8.377,-29.196,1],[-7.467,-27.643,1],
    [-7.465,1.641,1],[-6.641,3.508,1],[-6.64,23.259,1],[-11.607,23.443,1],
    [-11.607,27.326,'landing'],[-12.931,27.326,'landing'],[-12.927,23.381,2],
    [-5.99,23.673,2],[-5.911,29.876,2],[-8.188,29.922,2],[-8.187,32.612,2]])
  assert.deepEqual(slabAudit(['REN']).errors,[])
  for(const side of [0,.167,-.167]){
    const rows=walkReturns('REN',.54,side)
    assert.equal(rows.length,20)
    assert.deepEqual(rows.filter(q=>q.error),[])
  }
})

test('both the switchbacks and stairs behind the Link reach the parking court',()=>{
  const from=[[12.941,28.874,1],[12.941,32.665,1],[12.941,37.698]]
  const to=[[18.978,43.742],[18.978,45.674],[19.163,48.441],[16.633,50.305],[4.972,50.305],[2.343,49.414]]
  for(const k of [0,.158,-.158]){
    bothWays([...from,[19.057+k,37.723],[19.057+k,43.657],...to])
    bothWays([...from,[6.429+k,37.613],[6.429+k,39.253+k],[16.751+k,39.253+k],
      [16.751+k,40.822+k],[6.423+k,40.822+k],[6.423+k,42.356+k],
      [16.681+k,42.356+k],[16.681+k,43.719+k],...to])
  }
  for(const [x,z,y] of [[12,39.25,6.81],[12,40.75,7.48],[12,42.25,8.25],[19,44.25,8.59]]){
    const measured=phys.height(...renWorld(x,z))
    assert.ok(Math.abs(measured-y)<.112,[x,z,measured].join())
  }
})

test('all six lifts return to the right wing, including the separate east basement',()=>{
  const r=rooms[1],cam=new Chase()
  assert.equal(r.elevators.length,6)
  for(const lift of r.elevators){
    const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker()
    scene.enter(r)
    p.teleport(lift.x,r.y,lift.z,0)
    for(const n of [...lift.stops,1]){
      scene.choose(n,p,cam)
      assert.equal(scene.active,rooms[n])
      assert.equal(scene.liftAt(p)?.name,lift.name)
      assert.ok(!world.blocked(p.x,p.y+.134,p.z))
      assert.ok(Math.abs(world.height(p.x,p.z)-p.y)<.045)
    }
  }
  bothWays([[91.086,29.162],[76.42,29.162],[68.222,29.162,1],[60.427,29.122,1],
    [60.309,3.054,1],[61.399,2.395,1],[61.399,-2.434,'landing'],[60.054,-2.432,'landing'],
    [60.056,1.996,0],[60.348,32.816,0]])
  bothWays([[-3.347,-17.464,0],[-8.121,-17.464,0],[-8.121,-23.382,0],[-17.861,-23.382,0],
    [-17.861,-25.818,0],[-21.986,-25.818,0],[-21.986,-42.887,0],[-26.561,-46.973,0],
    [-33.144,-46.973,0],[-33.144,-45.041,0]])
})

test('the Great Hall seats 200 plus its extension, and all 17 language classrooms and student activities work',()=>{
  const chairs=rooms[1].items.entries.get('chair-renison')
  assert.equal(chairs.filter(t=>t.elements[12]< -3).length,200)
  assert.equal(chairs.length,236)
  assert.equal(rooms.flatMap(r=>r.zones).filter(q=>q.name==='ELI classroom').length,17)
  assert.equal(actions(rooms[1]).filter(q=>q.book!==undefined).length,44)
  const offered=[]
  for(const r of rooms){
    const nav=navigation(r,.174)
    const served=new Set([nav.main])
    for(const e of r.elevators){
      const component=nav.component(r.toRoom([e.x,e.z]),.21)
      if(r.level===0&&e.name==='East Side'){
        assert.notEqual(component,nav.main)
        assert.ok(nav.components[component]>79)
        served.add(component)
      }else assert.equal(component,nav.main)
    }
    for(const main of served)assert.deepEqual(clearFloor(r,{...nav,main}),[])
    for(const z of r.zones){
      let accessible=0
      for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
        if(served.has(nav.component(local(...z.p,z.a,i*z.w/19,j*z.d/19))))accessible++
      }
      assert.ok(accessible>=35,z.name)
    }
    const targets=actions(r)
    const seats=targets.filter(a=>a.seat!==undefined)
    const others=targets.filter(a=>a.seat===undefined)
    assert.ok(seats.length>=[185,493,217,57][r.level])
    for(const q of [...approaches(r,seats,.21),...approaches(r,others,.18)]){
      assert.ok(q.positions.length,q.point.label+' '+q.centre)
      offered.push(q.point.label)
    }
  }
  for(const label of ['Serve at table tennis','Shoot at foosball','Break the rack','Start the microwave',
    'Make a salad','Get lunch','Play piano','Start the dryer','Pour tea','Pour coffee','Start presentation']){
    assert.ok(offered.includes(label),label)
  }
})

test('both microwave buttons light on contact, heat one bowl and stop independently',()=>{
  const r=rooms[1]
  const buttons=actions(r).filter(a=>a.label==='Start the microwave')
  const bowls=r.group.children.filter(c=>c.name==='My Pantry turntable')
  assert.equal(buttons.length,2)
  assert.equal(bowls.length,2)
  for(const {point,centre,positions} of approaches(r,buttons)){
    const world=new Physics(plan),scene=new SimulatedRooms(world,labels)
    const p=new Walker(),cam=new Chase(),life=new Life()
    const notes=[],[u,v,yaw]=positions[Math.floor(positions.length*.5)]
    const [x,z]=r.world(u,v)
    scene.enter(r)
    p.teleport(x,r.y,z,yaw)
    cam.place(yaw,.144)
    life.act(p,cam,scene,site,{selected:[]},{engine:{piano:(...q)=>notes.push(q)}})
    assert.equal(life.motion,'push')
    assert.equal(notes.length,4)
    const [bx,bz]=r.toRoom(local(p.x,p.z,p.heading,.28,-.49))
    const button=r.group.children.find(c=>Math.hypot(c.position.x-bx,c.position.z-bz,c.position.y-1.27)<.021)
    assert.ok(button,point.label+' '+centre)
    const tick=t=>r.activity.tick(t,p)
    const initial=bowls.map(b=>b.rotation.y)
    tick(.229)
    assert.equal(button.visible,false)
    tick(.026)
    assert.equal(button.visible,true)
    tick(.563)
    assert.equal(bowls.filter((b,i)=>b.rotation.y-initial[i]>.16).length,1)
    tick(3.67)
    assert.equal(button.visible,false)
    const ended=bowls.map(b=>b.rotation.y)
    tick(.76)
    assert.deepEqual(bowls.map(b=>b.rotation.y),ended)
  }
})

test('the courtyard, upper lawn and garden offer selectable outdoor seats from clear ground',()=>{
  const life=new Life(),p=new Walker(),cam=new Chase()
  let count=0
  for(const q of new Set([...site.points.cells.values()].flat())){
    if(q.seat===undefined)continue
    const [u,v]=renLocal(q.x,q.z)
    if(Math.abs(u)>70||Math.abs(v)>61||u>30&&v< -23)continue
    let available=false
    for(let j=0;j<36&&!available;j++)for(const d of [.886,.722,1.009,1.296]){
      const yaw=j*Math.PI/18,[x,z]=local(q.x,q.z,yaw,0,d),y=phys.height(x,z)
      if(plan.at(x,z)||phys.blocked(x,y+.098,z,.291,1.641))continue
      p.teleport(x,y,z,yaw)
      cam.place(yaw,.147)
      if(life.offer(p,cam,{phys},site,{selected:[]})?.point===q){available=true;break}
    }
    assert.ok(available,[u,v].join())
    count++
  }
  assert.ok(count>=39)
})

test('The Link parking lanes and all three access bays clear the seven raised islands',()=>{
  const area=data.areas.find(q=>q.lot===137182374)
  const available=(x,z)=>inRing(x,z,area.p)&&!area.holes.some(h=>inRing(x,z,h))
  assert.equal(area.holes.length,7)
  for(const h of area.holes){
    const loop=data.streetPlan.curbs.find(p=>p.length===h.length+1&&h.some(q=>q[0]===p[0][0]&&q[1]===p[0][1]))
    assert.ok(loop)
    assert.deepEqual(loop.at(-1),loop[0])
  }
  let count=0,access=0,hatched=0
  for(const q of data.parking.filter(q=>q.lot===area.lot)){
    assert.equal(q.color,'yellow')
    for(let i=0;i<q.n;i++)for(const k of q.paired?[-1,1]:[0]){
      const p=local(...q.p,q.a,(i+.5)*q.w,k*q.d*.5)
      assert.ok(available(...p),p.join())
      if(q.access?.includes(i))access++
      if(q.hatch?.includes(i))hatched++
      count++
    }
  }
  assert.deepEqual([count,access,hatched],[115,3,1])
  for(const {x,z} of site.cars)if(inRing(x,z,area.p))assert.ok(available(x,z),[x,z].join())
})
