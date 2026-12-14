import assert from 'node:assert/strict'
import test from 'node:test'
import {local,inRing} from '../src/geo.ts'
import {healthWorld,healthLocal,hallman,office,expHeights,hallHeights,healthFloor} from '../src/health-plan.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,plan,phys,labels,navigation} from './world.mjs'
import {SimulatedRooms,floor,walk} from './routes.mjs'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {sightlines} from '../tools/survey/sight.mjs'

test('The paired short offices on the 43.5° grid open to the BMH third-floor corridor',()=>{
  const r=floor(where('BMH'),3)
  for(const [door,desk] of [[-37.61,-38.571],[-36.47,-35.433]]){
    const [x,z]=r.world(...office(103.76,desk))
    const chair=actions(r).find(t=>Math.hypot(t.x-x,t.z-z)<.03)
    assert.ok(chair)
    // At coarse resolution a cardinal grid misses one of the two
    // diagonal, 79 cm openings. Walk the actual sill in both directions.
    assert.ok(approaches(r,[chair],.105)[0].positions.length)
    const p=(u,v)=>[...office(u,v),'BMH',3]
    for(const offset of [-.05,0,.05]){
      const path=[p(106.755,door+offset),p(105.01,door+offset),p(104.862,desk)]
      walk(path)
      walk(path.toReversed())
    }
  }
})

// Follow surveyed points in a common grid, even when a walk starts on
// the outdoor path or on a stair above the room's nominal floor height.
function traverse(route){
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),cam=new Chase()
  world.outdoor=phys.outdoor
  const p=new Walker(),[x,z,ref,n]=route[0]
  const [u,v]=healthWorld(x,z)
  if(ref)scene.enter(floor(where(ref),n))
  p.teleport(u,world.height(u,v),v,0)
  scene.scan(p)
  const state=()=>healthLocal(p.x,p.z).map(v=>v.toFixed(2)).join(',')+' '+(scene.active?.l.b.ref??'outdoors')+' '+p.y.toFixed(2)
  for(const [x,z,ref,n] of route){
    const [u,v]=healthWorld(x,z)
    cam.place(Math.atan2(p.x-u,p.z-v),.117)
    cam.tick(.016,p,world,true)
    const length=Math.hypot(p.x-u,p.z-v)
    for(let i=0;i<(length+1.7)*53;i++){
      const d=Math.hypot(p.x-u,p.z-v)
      if(d<.04)break
      const y=p.y
      p.tick(1/90,{right:0,forward:1,run:d>1.04,jump:false},Math.atan2(p.x-u,p.z-v),world)
      scene.scan(p)
      cam.tick(1/90,p,world)
      if(Math.abs(p.y-y)>.081)assert.fail('Discontinuity at '+state()+' from '+y)
      if(cam.arm<=.2)assert.fail('Camera trapped at '+state())
    }
    p.vx=p.vz=0
    assert.ok(Math.hypot(p.x-u,p.z-v)<.066,'Stopped at '+state()+' heading to '+[x,z])
    if(ref!==undefined)assert.equal(scene.active?.l.b.ref??null,ref,state())
    if(n!==undefined)assert.equal(scene.active?.level,n,state())
  }
}
function both(path){
  traverse(path)
  traverse(path.toReversed())
}
const o=(x,z,n=1)=>[...office(x,z),'BMH',n]
const h=(x,z,n=1)=>[...hallman(x,z),'BMH',n]

test('Health · fine, oblique and glass partitions recorded on Expansion sheets',()=>{
  // Check the obstacles at eye level where chairs and tables cannot
  // accidentally stand in for a room divider.
  for(const [n,x,z,dx,dz] of [
    [1,32.51,.836,0,6.487], // east wall of 1682
    [2,32.603,.617,0,6.434], // east wall of 2692
    [2,.944,30.427,26.123,.034], // upper south wall of 1689
    [4,6.93,.51,0,1.649],[4,23.905,.51,0,1.649],
    [4,6.93,5.58,0,1.516],[4,23.905,5.58,0,1.516]
  ]){
    const room=floor(where('HLTH'),n)
    for(let i=0;i<=15;i++){
      const [u,v]=healthWorld(x+dx*i/15,z+dz*i/15)
      assert.ok(room.barriers.blocked(u,room.y+1.786,v,.064,.078),'Missing partition at '+[n,x,z,i])
    }
  }
})

test('Health · the camera stays in front of the speakers in both seminar rooms',()=>{
  for(const n of [1,2]){
    const r=floor(where('BMH'),n)
    for(const side of [-1,1]){
      const [x,z]=r.world(...hallman(72.768+side*1.507,n===1?9.493:8.399))
      assert.ok(r.sight.blocked(x,r.y+1.345,z,.18,.17,true))
    }
  }
})

test('Health · Ring Road to the walk under Hallman via stairs in both directions',()=>{
  both([[34.48,-7,null],[34.48,3.3,'HLTH',1],[33.99,8.94],[35.44,17.13],[36.79,30.01],[36.79,38.92],
    [34.63,47.89],[34.67,52.54],[34.22,54.17],[34.25,59.41,null],[34.84,83.79],[35.12,89.91,null]])
})

test('Health · Ring Road to the walk under Hallman via all three ramps in both directions',()=>{
  both([[36.85,-4.32,null],[36.85,3.2],[38.38,5.33],[38.38,14.975],[36.24,14.975],[36.19,17.09],
    [33.32,32.04],[33.32,43.02],[36.53,50.71],[36.58,52.44],[31.74,54.42],[31.69,56.16],[24.4,56.16],
    [24.41,57.35],[33.41,57.35],[34.25,57.52],[34.25,61.53,null]])
})

test('Health · north link to Hallman in both directions',()=>{
  both([[38.36,10.51,'HLTH',1],[44.46,10.51,'BMH',1],[44.48,7.16],[63.93,6.73],[77.11,6.24],[77.89,9.85],
    [82.31,10.21]])
})

test('Health · south link to Matthews in both directions',()=>{
  both([[38.19,44.36,'HLTH',1],[42.18,44.28],[45.55,46.81],[51.29,52.27,'BMH',1],[64.02,52.89],
    [84.73,52.09],[89.53,52.08],[89.58,56.63,null]])
})

test('Health · west café door in both directions',()=>{
  both([[17.53,54.65,null],[23.47,54.65,'HLTH',1],[31.35,54.41],[34.53,53.89],[34.65,50.45,'HLTH',1]])
})

test('Health · EXP to the south wing and Hallman Walkway in both directions',()=>{
  both([[22.31,54.55,'HLTH',1],[22.31,60.37,'LHI',1],[23.11,63.36],[28.07,64.17],[28.89,76.51],[29.64,85.3],
    [40.77,85.06,'BMH',1]])
})

test('Health · courtyard steps in both directions',()=>{
  // The three guards divide the four south-facing treads into two ways.
  for(const u of [40.663,42.173])
    both([[33.71,30.89,'HLTH',1],[u,30.89,null],[u,34.84,null],[42.33,36.15,null]])
})

test('Health · the inclined east court walk follows the filmed approach both ways',()=>{
  both([[66.01,25.19,null],[62.36,24.62,null],[57.1,23.52,null],[53.69,23.5,null],
    [50.37,24.2,null],[47.33,25.36,null],[44.34,27.17,null],[43.19,28.34,null],
    [41.37,29.68,null],[40.867,30.89,null],[36.39,30.89,'HLTH',1]])
})

test('Health · 1689 north aisle in both directions',()=>{
  both([[26.54,10.69,'HLTH',1],[3.14,10.69],[3.5,15.528],[24.436,15.528],[24.436,10.662],
    [29.18,10.7,'HLTH',2]])
})

test('Health · 1689 south aisle in both directions',()=>{
  both([[26.54,29.38,'HLTH',1],[3.14,29.38],[3.5,24.434],[24.436,24.434],[24.436,29.34],
    [29.18,29.34,'HLTH',2]])
})

test('Health · empty lecture seats can be used and vacated from their actual aisle',()=>{
  const hall=where('HLTH'),low=floor(hall,1),high=floor(hall,2)
  // Rendering keeps the open theatre on both levels. The service rooms
  // below the upper tiers have their own walls and cannot serve as aisles.
  const saved=[low.layers,high.layers]
  try{
    low.layers=high.layers=[low,high]
    for(const room of [low,high]){
      const seats=actions(room).filter(q=>{
        const [x,z]=low.toRoom([q.x,q.z])
        return q.seat!==undefined&&x<23.9&&z>9.56&&z<30.51
      })
      assert.ok(seats.length>90)
      for(const q of rowRoutes(room,seats,.149))assert.ok(q.positions.length,'Inaccessible '+q.centre)
    }
  }finally{
    low.layers=saved[0]
    high.layers=saved[1]
  }
  for(const [name,venue,n] of [['EXP 1689','HLTH',340],['LHS 1621','BMH',93]]){
    const screen=sightlines(venue).find(s=>s.owner?.startsWith(name))
    assert.equal(screen.seats,n)
    assert.equal(screen.obscured,0)
  }
})

test('Health · 1621 descending and ascending aisles in both directions',()=>{
  both([[53.04,68.53,'BMH',1],[49.896,68.528],[49.896,78.41],[56.733,78.24],[56.733,68.52,'BMH',1]])
})

test('Health · all vacant seats are connected to a real entrance, lift or aisle',()=>{
  for(const [ref,levels] of [['HLTH',4],['BMH',3],['LHI',1]])for(let n=1;n<=levels;n++){
    const r=floor(where(ref),n)
    const seats=actions(r).filter(q=>{
      if(q.seat===undefined)return false
      const [x,z]=r.toRoom([q.x,q.z])
      // The theatre has separate routes above and below the crossover.
      return ref!=='HLTH'||n!==1||x>=23.9||z<=9.56||z>=30.51
    })
    assert.ok(seats.length)
    for(const q of rowRoutes(r,seats,ref==='BMH'&&n===3?.119:.18)){
      assert.ok(q.positions.length,'Inaccessible '+ref+' '+n+' '+q.centre)
    }
  }
})

test('Health · 1034 has a usable print station with a moving campus map',()=>{
  const r=floor(where('BMH'),1),point=actions(r).find(q=>q.label==='Print a Matthews Hall map')
  assert.ok(approaches(r,[point],.154)[0].positions.length>10)
  const page=r.group.getObjectByName('Community centre printout')
  for(let i=0;i<2;i++){
    point.run(()=>{})
    r.activity.tick(.5,{})
    const start=page.position.clone()
    r.activity.tick(1.2,{})
    assert.ok(page.visible&&page.position.distanceTo(start)>.284)
    r.activity.tick(2,{})
    assert.ok(!page.visible)
  }
})

test('Health · glazed stair to lower study gallery and Matthews level two in both directions',()=>{
  both([[38.18,28.17,'HLTH',1],[38.18,14.18,'HLTH',2],[34.83,13.6],[31.52,14.14],[31.44,32.65],
    [31.45,37.08],[31.48,40.45],[38.56,41.24],[45.51,46.78],[48.47,49.91,'BMH',2]])
})

test('Health · café checkout aisle in both directions',()=>{
  both([[32.32,44.822,'HLTH',1],[30.874,44.826],[28.576,45.226],[26.304,45.273],[22.763,45.382,'HLTH',1]])
})

test('Health · Matthews from BMH Green to the northeast door in both directions',()=>{
  both([[89.55,56.789,null],[89.611,52.665,'BMH',1],o(100.928,-27.965),o(100.955,-42.26),o(101.117,-47.932),
    o(88.182,-47.896),o(83.675,-47.738),o(77.896,-47.738),[86.699,18.382],[84.564,20.751,null]])
})

test('Health · student lounge door in both directions',()=>{
  both([o(101.148,-42.084),o(103.48,-41.344),o(107.452,-41.334),o(111.386,-41.334)])
})

test('Health · 1005 to the front of the classroom in both directions',()=>{
  both([o(101.241,-33.113),o(98.839,-33.046),o(96.372,-33.024),o(90.612,-32.574),o(90.613,-29.439),
    o(90.619,-27.752)])
})

test('Health · 1016 to the front of the classroom in both directions',()=>{
  both([o(100.797,-34.177),o(97.879,-34.128),o(91.267,-34.159)])
})

test('Health · 1048 through the glass return in both directions',()=>{
  both([o(118.621,-35.326),o(121.512,-35.326),o(122.904,-34.496),o(122.904,-33.624)])
})

test('Health · 2116 seminar room in both directions',()=>{
  both([o(88.546,-43.678,2),o(89.748,-43.672,2),o(91.025,-43.626,2)])
})

test('Health · 3023 prayer room in both directions',()=>{
  both([o(116.809,-49.168,3),o(116.925,-49.953,3),o(116.911,-51.679,3)])
})

test('Health · the lift landing connects to the third-floor hall through 3502',()=>{
  both([o(103.403,-47.372,3),o(103.017,-47.829,3),o(103.017,-50.828,3),o(103.001,-52.726,3)])
})

test('Health · 1405 biomechanics bay and double doors in both directions',()=>{
  both([h(57.042,54.533),h(57.051,56.683),h(56.916,59.094),h(56.953,62.483),h(63.991,62.541)])
})

test('Health · UW Fitness in both directions',()=>{
  both([[22.31,54.55,'HLTH',1],[22.31,60.37,'LHI',1],[23.11,63.36],[28.07,64.17],[27.886,69.787],
    [24.701,69.59],[20.414,69.554,'LHI',1]])
})

test('Health · 1686 graduate seminar in both directions',()=>{
  both([[12.552,8.745,'HLTH',1],[5.044,8.641],[5.027,4.788,'HLTH',1]])
})

test('Health · 2677 lower gallery door in both directions',()=>{
  both([[31.421,37.454,'HLTH',2],[31.469,39.612],[29.068,39.581],[26.841,39.759,'HLTH',2]])
})

test('Health · all ten external doors meet their paths at walking height',()=>{
  const entrances={
    HLTH:[[36.845,-1.26],[34.484,-1.26],[20.81,54.663],[34.25,58.24],[39.65,30.895]],
    BMH:[[90.24,16.68],[85.724,19.44],[89.57,53.65],[47.562,45.934]],
    LHI:[[16.96,57.075]]
  }
  for(const [ref,points] of Object.entries(entrances)){
    const {doors}=where(ref)
    assert.equal(doors.length,points.length)
    for(const [x,z] of points){
      const [u,v]=healthWorld(x,z)
      const d=doors.find(q=>Math.hypot(u-q.x,v-q.z)<.058)
      assert.ok(d,'Missing door at '+[x,z])
      const at=(offset,r)=>[...healthLocal(...local(d.x,d.z,d.yaw,0,offset)),r,r?1:undefined]
      both([at(2.091,null),at(-1.566,ref)])
    }
  }
})

test('Health · all eight stair cores work through each landing to their highest floor',()=>{
  const extend=(a,b,dist)=>{
    const [x,z]=healthLocal(...a),[u,v]=healthLocal(...b),d=Math.hypot(u-x,v-z)
    return [x+(u-x)*dist/d,z+(v-z)*dist/d]
  }
  for(const [ref,heights] of [['HLTH',[4,2,4]],['BMH',[3,3,3,3,3]]]){
    const room=floor(where(ref),1)
    for(const [i,top] of heights.entries()){
      const lower=room.stairs[3*i],upper=room.stairs[3*i+1]
      const a=extend(lower.bottom,lower.top,-.627),b=extend(lower.top,lower.bottom,-.561)
      const c=extend(upper.bottom,upper.top,-.561),d=extend(upper.top,upper.bottom,-.627)
      for(let level=1;level<top;level++)both([[...a,ref,level],b,c,[...d,ref,level+1]])
    }
  }
})

test('Health · no terrain intrudes into the sloping auditoriums, lower café or upper entrance',()=>{
  for(const ref of ['HLTH','BMH','LHI']){
    const l=where(ref)
    for(let z=-4.2;z<97.4;z+=.187)for(let x=-16.8;x<130;x+=.187){
      const p=healthWorld(x,z)
      if(!inRing(...p,l.b.p))continue
      const sunLife=ref==='BMH'&&x>49.13&&x<57.61&&z>68.88&&z<80.77
      const rise=sunLife?Math.min(1,Math.max(0,(z-68.97)/8.724))*1.693:0
      const gap=healthFloor(l,...p)-rise-plan.terrain.at(...p)
      if(gap<-.002)assert.fail(ref+' terrain at '+[x,z]+' penetrates '+(-gap))
    }
  }
})

// Current room bookings supplement the older CAD furniture symbols.
// https://uwaterloo.ca/health/faculty-staff/room-booking-procedures
test('Health · booked capacity and access in every published classroom and meeting room',()=>{
  const schedule={
    HLTH:[{1686:50},{2677:18}],
    BMH:[{1005:50,1016:60,1019:4,1020:4,1021:12,1023:6,1034:8,1037:1,1048:12,1621:93,1633:20,1701:10,1703:24},
      {2116:20,2216:10,2217:4,2219:4,2402:24,2420:10,2703:30},{3048:4,3119:24,3725:6}]
  }
  for(const [ref,levels] of Object.entries(schedule))for(const [i,capacity] of levels.entries()){
    const r=floor(where(ref),i+1),nav=navigation(r,.118)
    const seats=[...r.items.entries].filter(([id])=>id.startsWith('chair-')||['stool','workstation','auditorium'].includes(id))
      .flatMap(([,mats])=>mats.map(m=>[m.elements[12],m.elements[14]]))
    for(const [id,count] of Object.entries(capacity)){
      const zone=r.zones.find(q=>q.name.split(' ')[1]===id)
      assert.ok(zone,'No room '+id)
      const {p,w,d,a}=zone
      const chairs=seats.filter(([x,z])=>{
        const [u,v]=local(0,0,-a,x-p[0],z-p[1])
        return Math.abs(u)<w/2&&Math.abs(v)<d/2
      })
      assert.equal(chairs.length,count,zone.name)
      // At least one walkable position must exist inside the room,
      // clear of the walls and linked to an actual entry or lift.
      let reachable=false
      for(let x=.248-w/2;x<w/2-.248&&!reachable;x+=.126)for(let z=.248-d/2;z<d/2-.248;z+=.126){
        if(nav.component(local(...p,a,x,z))===nav.main){reachable=true;break}
      }
      assert.ok(reachable,zone.name+' is isolated')
    }
  }
  const room=floor(where('HLTH'),1)
  const hall=room.items.entries.get('chair-cream').filter(m=>room.chairOwners.get(m)?.startsWith('EXP 1689'))
  assert.equal(hall.length,340)
  const rows=new Map()
  for(const m of hall){
    const y=Number(m.elements[13].toFixed(3))
    rows.set(y,(rows.get(y)||0)+1)
  }
  assert.equal(rows.size,11)
  assert.equal(rows.get(Math.min(...rows.keys())),103)
})

test('Health · upper floors stop above the two-storey public spaces',()=>{
  for(const [ref,levels] of [['HLTH',expHeights],['BMH',hallHeights]]){
    for(let n=1;n<levels.length-1;n++){
      const r=floor(where(ref),n)
      assert.ok(Math.abs(r.y-r.l.b.base-.025-levels[n])<.001,ref+' '+n)
      assert.ok(r.elevators.some(e=>e.stops.includes(n)))
    }
  }
  const [base,second,third,fourth]=[1,2,3,4].map(n=>floor(where('HLTH'),n))
  for(const p of [[35.372,26.139],[27.067,47.321],[34.432,1.589]]){
    assert.ok(base.inside(...p))
    for(const r of [second,third,fourth])assert.ok(!r.inside(...p))
  }
  assert.ok(second.inside(35.84,6.617))
  assert.ok(second.inside(31.464,39.61))
  assert.ok(third.inside(12.143,18.49)&&fourth.inside(12.143,3.13))
})

test('Health · café, snack shop, vending and all six bottle stations are reachable',()=>{
  const points=[]
  for(const [ref,n] of [['HLTH',4],['BMH',3],['LHI',1]])for(let i=1;i<=n;i++){
    const room=floor(where(ref),i)
    for(const {point,positions} of approaches(room)){
      assert.ok(positions.length,point.label+' unavailable on '+ref+' '+i)
      points.push(point)
    }
  }
  assert.equal(points.filter(q=>q.label==='Fill water bottle').length,6)
  for(const word of ['Starbucks','Rolltation','AHSUM','Vending'])assert.ok(points.some(q=>q.label.includes(word)))
  const piano=actions(floor(where('HLTH'),1)).find(q=>q.motion==='piano')
  const play=()=>{
    const notes=[]
    piano.run((hz,vol,duration,time)=>notes.push([hz,vol,duration,time]))
    return notes
  }
  const first=play()
  assert.equal(first.length,12)
  assert.notDeepEqual(first,play())
  assert.ok(first.every(note=>note.every(Number.isFinite)))
})

test('Health · 1502 and 1801 use the photographed return, posts and door centres',()=>{
  // White doors at both ends of the vestibule align with one another.
  // The former pair on BMH-01 is 67 centimetres north of this route.
  both([o(89.55,-47.57),o(84.365,-47.57),o(79.757,-47.594),o(73.382,-47.572),o(72.126,-47.57)])
  both([o(76.97,-48.66),o(76.97,-47.524),o(75.47,-47.512),o(75.47,-45.923)])
  const r=floor(where('BMH'),1),upper=floor(where('BMH'),2)
  for(const [x,z]of [[79.756,-47.064],[79.756,-49.405]]){
    const [u,v]=healthWorld(...office(x,z))
    assert.ok(r.barriers.blocked(u,r.y+1.12,v,.078,.09))
  }
  for(const p of [[100.914,-37.546],[99.211,-46.268]]){
    assert.ok(r.headroom(...office(...p))>6.5)
  }
  for(const p of [[102.357,-37.546],[99.211,-47.918],[101.209,-46.913]]){
    const [x,z]=healthWorld(...office(...p))
    assert.ok(upper.barriers.blocked(x,upper.y+2.05,z,.081,.12))
  }
})

test('Health · the three lobby pairs and AHSUM open from both sides and clear the camera on departure',()=>{
  const room=floor(where('BMH'),1)
  for(const [name,X,Z]of [['BMH Green',101.014,-29.927],['AHSUM',104.171,-41.331],
     ['Hallman vestibule',84.365,-47.573],['Hallman North',73.389,-47.57]]){
    const left=room.group.getObjectByName(name+' · left'),right=room.group.getObjectByName(name+' · right')
    assert.ok(left&&right,name)
    const closed=left.rotation.y
    const [x,z]=healthWorld(...office(X,Z)),a=room.yaw+closed
    const p=new Walker()
    const enter=(v,dt,s=1)=>{
      const [u,t]=local(x,z,a,0,v)
      p.teleport(u,room.y,t,s>0?a:a+Math.PI)
      room.activity.tick(dt,p)
    }
    for(const s of [-1,1]){
      enter(5*s,1,s)
      assert.equal(left.rotation.y,closed)
      enter(2.4*s,.081,s)
      const swing=Math.abs(left.rotation.y-closed)
      assert.ok(swing>.01&&swing<1.5,name)
      enter(.7*s,.34,s)
      assert.ok(Math.abs(left.rotation.y-closed)>1.53)
      assert.ok(Math.abs(left.rotation.y+right.rotation.y-2*closed)<.001)
      assert.ok(!room.barriers.blocked(x,room.y+.08,z,.292,1.743),name)
      enter(-3.5*s,.26,s)
      assert.ok(Math.abs(left.rotation.y-closed)>1.53)
      enter(-5*s,.33,s)
      assert.equal(right.rotation.y,closed)
    }
  }
})

test('Health · 3701 has a closed entry and no public seats through the glazing',()=>{
  const r=floor(where('BMH'),3),[x,z]=healthWorld(...hallman(81.27,19.24))
  assert.ok(r.barriers.blocked(x,r.y+.26,z,.082,.53))
  assert.ok(!actions(r).some(q=>r.at(q.x,q.z)?.includes('3701')))
})

test('Health · the photographed ramp and open stair reach both vestibules',()=>{
  both([[29.194,31.348,'HLTH',1],[31.72,31.448],[32.31,31.53],[33.368,32.843],
    [33.351,35.01],[33.278,40.949],[33.434,42.434],[34.401,46.413],[34.594,49.784],
    [34.594,51.71],[34.602,53.774,'HLTH',1]])
  both([[37.69,38.264,'HLTH',1],[36.646,37.245],[36.483,35.668],[37.087,30.846],[38.158,24.45],
    [38.158,15.167,'HLTH',2],[37.659,14.25],[34.899,14.313,'HLTH',2]])
  const room=floor(where('HLTH'),1),places=actions(room)
  const stools=places.filter(q=>{
    const [x,z]=room.toRoom([q.x,q.z])
    return q.seat!==undefined&&Math.abs(x-38.971)<.037&&z>25&&z<36
  })
  assert.equal(stools.length,8)
  for(const t of stools)assert.ok(Math.abs(t.y-room.y-.894)<.005)
  for(const prefix of ['Hallman vestibule','Ring Road vestibule']){
    const doors=room.group.children.filter(o=>o.name.startsWith(prefix+' · '))
    assert.equal(doors.length,4)
    for(const door of doors){
      const player=new Walker(),{x,y,z}=door.position
      const [X,Z]=room.world(x,z)
      player.teleport(X,room.y+y,Z,room.yaw)
      room.activity.tick(.2,player)
      assert.ok(Math.abs(door.rotation.y)>1.54)
      player.teleport(X+9,room.y+y,Z+9,room.yaw)
      room.activity.tick(.5,player)
      assert.ok(Math.abs(door.rotation.y)<.001)
    }
  }
})

test('Health · the open study court and two arms of the glazed gallery meet the surveyed roof profile',async()=>{
  both([h(42.866,62.694),h(41.913,62.743),h(41.874,64.025),h(38.74,64.008),h(38.738,66.974),h(36.907,66.988)])
  const {Architecture}=await import('../src/buildings.ts')
  const {DoubleSide,MeshBasicMaterial,Vector3,Raycaster}=await import('three')
  const walls=new MeshBasicMaterial({side:DoubleSide})
  const arch=new Architecture(plan,{walls,glass:walls,windows:walls,poster:{sign(){}}})
  const check=(name,points)=>{
    for(const near of [false,true]){
      const {group}=arch.make(where(name),near)
      group.updateMatrixWorld(true)
      group.traverse(o=>{if(o.isMesh)o.material=walls})
      for(const [[u,v],target] of points){
        const [x,z]=healthWorld(u,v)
        const ray=new Raycaster(new Vector3(x,65,z),new Vector3(0,-1,0))
        const y=ray.intersectObject(group,true)[0]?.point.y
        if(target===null)assert.equal(y,undefined)
        else assert.ok(Math.abs(y-target)<.258,name+' '+[u,v]+' '+y+' expected '+target)
      }
      group.traverse(o=>o.geometry?.dispose())
    }
  }
  check('BMH',[[hallman(37.643,67.132),null],[hallman(42.591,63.735),12.25],
    [office(94,-46),17.26],[office(94,-50),20.64],[office(102,-38),17.98],[office(105,-38),20.41],
    [[117.03,37.185],21.2],[hallman(51.944,72.158),13.27],[hallman(80.034,3.615),21.5]])
  check('LHI',[[[-12.589,58.34],16.11],[hallman(29.81,75.624),11.32]])
  check('HLTH',[[[18.64,14.3],27.72],[[35.712,11.429],17.8]])
  walls.dispose()
})
