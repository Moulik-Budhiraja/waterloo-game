import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,MeshBasicMaterial,Vector3} from 'three'
import {Interiors} from '../src/interiors.ts'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {phys,where,plan,labels,site} from './world.mjs'
import {actions,approaches,look,rowRoutes} from './activity.mjs'
import {walk as walking,loop,bowl,trackPosition,track,lap} from '../src/city-wmrc-curve.ts'
import {wmrcDoors,wpavDoors,wmrcDeck} from '../src/city-wmrc-plan.ts'
import {bleachers} from '../src/city-wmrc-bowl.ts'
import {ice,scoreboard} from '../src/city-wmrc-arena.ts'
import {Activity} from '../src/actions.ts'
import {Batch} from '../src/mesh.ts'
import {Shot,direction} from '../src/city-wmrc-puck.ts'
import {release,swing} from '../src/city-wmrc-stick.ts'
import {wmrcTop,coverage} from '../tools/city-wmrc-verify.mjs'
import {local,wrap} from '../src/geo.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'

const M='WMRC',P='WPAV'
const main=where(M),annex=where(P)
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<=t,a+' vs '+b)
function both(trip,building=M,level=1){
  const path=trip.map(([x,z,ref=building,n=level])=>ref?[x,z,ref,n]:[x,z])
  walk([...path,...path.slice(0,-1).reverse()],level,w=>w.outdoor=phys.outdoor)
}

test('the original arena and pool vaults match laser samples and both additions are roofed',()=>{
  // Medians in 59 cm discs from the 2018 spring survey.
  const top=wmrcTop(main)
  for(const [x,z,y] of [
    [67,45,6.62],[89,45,9.01],[100,45,9.08],[110,45,4.56],[62,61,10.97],[89,61,10.96],
    [110,61,4.56],[48,80,8.74],[68,80,13.3],[92,80,13.26],[51,90,6.19],[64,90,15.03],
    [99,90,15.08],[103,90,6.23],[111,90,4.06],[48,104,4.81],[55,104,8.24],[100,104,9.91],
    [109,104,7.35],[51,131,7.11],[63,131,10.39],[80,131,12.2],[93,131,11.22],
    [105,131,8.51],[49,170,7.03],[80,170,12.18],[110,170,7.12]
  ])near(top(x,z),y,.428)
  for(const building of [main,annex])for(const detail of [true,false]){
    const {total,gaps}=coverage(building,detail)
    assert.ok(total>14000)
    assert.equal(gaps.length,0,building.b.ref+' roof at '+gaps[0])
  }
})

test('all seven door pairs, both halves of the grand stair and the Promenade work in either direction',()=>{
  const positions=[[789.14,616.63],[787.39,613.67],[790.92,619.65],[729.18,652.16],[731.14,655.48],[822.32,671.3],[695.47,688.16]]
  assert.equal(main.doors.length+annex.doors.length,positions.length)
  for(const [x,z] of positions)assert.ok([...main.doors,...annex.doors].some(d=>Math.hypot(d.x-x,d.z-z)<.094))
  for(const [id,doors] of [[M,wmrcDoors],[P,wpavDoors]])for(const {x,z,code}of doors){
    const a=p=>code==='D'?[x,z+p]:[x+(code==='A'?p:-p),z]
    both([[...a(3.646),null],[...a(.714),null],a(-.579),a(-2.494)],id)
  }
  for(const u of [-1.25,1.25]){
    const a=-Math.atan2(7.435,6.635)
    const pt=d=>local(108.9745,94.6965,a,u,-d)
    both([pt(10.861),pt(8.691),[...pt(.506),M,2],[...pt(-1.92),M,2]])
  }
  for(const l of [main,annex])near(floor(l,2).y,wmrcDeck+.025)
  both([[10.746,87.021],[22.173,87.021],[53.564,86.978,M,2],[56.611,86.978,M,2]],P,2)
})

test('the lobby links the rink tunnel, café, courts, Swimplex tower and Community Pavilion games',()=>{
  both([[120.018,82.206],[113,82.206],[79.62,82.206],[53.661,82.206]])
  both([[79.62,82.206],[79.62,100.72],[79.62,107.424],[77.662,109.37],[77.662,115.733],[79.64,119.827],[79.64,154.496]])
  both([[119.244,81.983],[119.243,91.372],[123.032,95.103],[123.035,144.459]])
  both([[123.069,99.18],[120.317,99.069]])
  both([[123.032,119.853],[129.803,119.853],[134.523,115.3]])
  both([[79.637,82.273],[79.637,73.772],[79.637,65.785],[85.119,66.114],[89.107,69.291],[102.814,69.292],[103.22,52.057]])
  both([[103.238,52.057],[102.062,52.057],[95.866,52.057],[95.03,52.057],[95.03,51.249],[95.03,48.153],[95.03,47.627]])
  both([[93.28,35.993],[91.684,36.362],[90.956,36.505],[90.961,40.389],[81.11,40.389],[63.207,40.389],[57.089,40.409],[57.071,42.937]])
  both([[6.701,96.091],[9.826,96.103],[9.812,90.031],[9.623,81.228],[9.122,70.834],[2.872,70.825]],P)
  both([[9.242,78.724],[13.947,78.724],[15.383,77.93]],P)
  both([[10.723,88.872],[10.819,86.836],[5.182,86.45],[1.312,86.324]],P,2)
  both([[10.723,88.872],[8.391,87.224],[8.391,69.502],[12.166,69.502],[12.166,64.931],[21.397,64.931]],P,2)
})

test('all six lanes are continuous in either direction and match the published laps per kilometre',()=>{
  assert.equal(bleachers.reduce((n,b)=>n+b.seats,0),3400)
  for(const [band,lanes,lengths] of [[bowl,track,[4.3,4.2,4,3.9]],[loop,walking,[10.7,10]]]){
    assert.equal(lanes.lanes,lengths.length)
    for(const [k,n] of lengths.entries()){
      const radius=lanes.centre+k*lanes.lane
      near(1000/lap(band,radius),n,.057)
      const route=[]
      for(let s=0;s<8;s++)for(let i=0;i<(s%2?11:1);i++)route.push(trackPosition(band,radius,s,i/11).p)
      route.push(route[0])
      both(route,M,2)
    }
  }
})

test('each press box row and presentation chair has a playable route from the upper lobby',()=>{
  for(const l of [main,annex]){
    const r=floor(l,2),points=actions(r).filter(p=>p.seat!==undefined)
    assert.ok(points.length>=(l===main?3400:37))
    // The low rows behind the boards compete with the bank above them.
    // Use the same finer aisle sampling as the all-venues access audit.
    for(const {centre,positions} of rowRoutes(r,points,.105))assert.ok(positions.length,[l.b.ref,...centre].join())
  }
})

test('look down the three lower east banks, slide through all 54 seats and return to the aisle',()=>{
  const r=floor(main,2),world=Object.create(phys),rooms=new SimulatedRooms(world,labels)
  const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  rooms.live.set(main,r)
  rooms.enter(r)
  const still={right:0,forward:0,run:false,jump:false}
  for(const z of [125.605,136.905,148.205]){
    const [x0,z0]=r.world(98.49,z),y0=world.height(x0,z0)
    assert.ok(!world.blocked(x0,y0+.11,z0))
    p.teleport(x0,y0,z0,r.yaw)
    cam.place(r.yaw,.73)
    cam.tick(0,p,world,true)
    life.act(p,cam,rooms,site,crowd,{})
    for(let i=0;i<18;i++){
      const q=life.seat?.point
      assert.ok(q)
      const [u,v]=r.toRoom([q.x,q.z])
      near(u,98.464,.002)
      near(v,z-.954-i*.5524,.01)
      near(p.x,q.x);near(p.y,q.y);near(p.z,q.z)
      if(i===17)break
      const left=q.left&&r.toRoom([q.left.x,q.left.z])[1]<v
      life.step(1/75,p,{...still,right:left?-1:1},cam,world)
      for(let j=0;j<25;j++)life.step(1/75,p,still,cam,world)
    }
    life.act(p,cam,rooms,site,crowd,{})
    assert.ok(!life.seat)
    near(p.x,x0);near(p.y,y0);near(p.z,z0)
  }
})

test('all recreation activities have an unobstructed prompt and a reachable deck',()=>{
  const places=new Map()
  for(const building of [main,annex])for(const level of [1,2]){
    const r=floor(building,level)
    const points=actions(r).filter(a=>a.seat===undefined)
    for(const {point:p,positions} of approaches(r,points,.18)){
      places.set(p.label,(places.get(p.label)??0)+1)
      assert.ok(positions.length,p.label)
      if(!p.run)continue
      assert.ok(!r.barriers.blocked(p.x,p.y+(p.motion==='piano'?.541:.119),p.z,.28,1.654),p.label)
    }
  }
  for(const key of ['Ride the waterslide','Break the rack','Sink the yellow','Play keyboard','Order coffee','Get a muffin'])assert.equal(places.get(key),1,key)
  for(const key of ['Take a slapshot','Serve at table tennis','Shoot a free throw'])assert.equal(places.get(key),2,key)
})

test('the moving slide follows both bends, keeps a clear camera and dismounts facing the open steps',()=>{
  const r=floor(main,1),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const p=new Walker(),cam=new Chase(),life=new Life()
  const point=actions(r).find(q=>q.slide)
  const {slide}=point,input={forward:1,right:0,jump:false,run:false}
  world.outdoor=phys.outdoor
  rooms.enter(r)
  p.teleport(point.x,point.y,point.z,r.yaw)
  // The tower wall is right behind the rider, so the flume mouth is underfoot.
  assert.ok(look(point,r.yaw,{p,cam,life,rooms}))
  life.act(p,cam,rooms,site,{selected:[]},{})
  assert.equal(life.seat?.point,point)
  assert.ok(slide.duration>10&&slide.duration<14)
  let distance=0,turn=0,max=0
  for(let i=0;i<Math.ceil(slide.duration*60);i++){
    const prev=[p.x,p.y,p.z,p.heading]
    life.step(1/60,p,input,cam,world)
    rooms.scan(p)
    cam.tick(1/60,p,world,false,!!life.seat)
    const step=Math.hypot(p.x-prev[0],p.z-prev[2])
    assert.ok(step<.129&&Math.abs(p.y-prev[1])<.09)
    distance+=step
    turn+=wrap(prev[3]-p.heading)
    max=Math.max(max,turn)
    assert.ok(cam.arm>.4)
    near(wrap(cam.yaw-p.heading),slide.view,.001)
    assert.ok(!world.blocked(p.x,p.y+.78,p.z,.181,.461))
  }
  assert.ok(max>4.68&&distance>48&&distance<50)
  assert.ok(!life.seat)
  near(p.y,r.y)
  near(wrap(p.heading-r.yaw),Math.PI/2)
  assert.ok(!world.blocked(p.x,p.y+.12,p.z))
  const [x,z]=r.toRoom([p.x,p.z])
  near(x,93.28,.01);near(z,35.995,.01)
})

test('each arena unload disposes both private puck materials exactly once',()=>{
  const rooms=new Interiors(phys,{...labels,material:()=>new MeshBasicMaterial(),
    lights:{acquire:()=>({ready:Promise.resolve(),release(){}})}})
  const disposed=[]
  for(let visit=0;visit<3;visit++){
    const r=rooms.load(main,1)
    for(const name of ['Home puck','Visitors puck']){
      const {material}=r.group.getObjectByName(name)
      const i=disposed.push(0)-1
      material.addEventListener('dispose',()=>disposed[i]++)
    }
    assert.deepEqual(disposed.slice(-2),[0,0])
    rooms.unload(r)
  }
  assert.deepEqual(disposed,[1,1,1,1,1,1])
})

test('a straight slapshot scores, posts and misses rebound, and both nets update all four score faces',()=>{
  const r=floor(main,1),face=r.group.getObjectByName('Arena score and clock')
  const stations=actions(r).filter(q=>q.motion==='slapshot')
  const shot=swing(release)
  near(shot.pitch,0)
  near(shot.z,-.544)
  const line=6.8319
  for(const [yaw,goal,post] of [[0,true,false],[.403,true,false],[.77,false,true],[1.41,false,false]]){
    for(const side of [-1,1]){
      const a=direction(.89,.89+yaw*side),slow=new Shot(line,a),fast=new Shot(line,a)
      for(let i=1;i<=25;i++)slow.advance(i/25)
      for(let i=1;i<=144;i++)fast.advance(i/144)
      assert.deepEqual(fast,slow)
      assert.equal(slow.goal,goal)
      assert.equal(slow.post,post)
      if(!goal&&!post)assert.ok(slow.vz<0)
    }
  }
  const puck=name=>r.group.getObjectByName(name)
  // Only the lower digits show scores. Clock digits above them can
  // change during the shot and have a different number of lit bars.
  const scoreBars=()=>{
    let count=0
    for(let i=0;i<face.count;i++)if(face.instanceMatrix.array[i*16+13]<7.32)count++
    return count
  }
  for(const station of stations){
    const before=scoreBars(),notes=[]
    const body=puck(r.toRoom([station.x,station.z])[1]>136?'Home puck':'Visitors puck')
    const start=body.position.clone()
    station.run((...v)=>notes.push(v),station.yaw+Math.PI)
    for(let i=0;i<31;i++)r.activity.tick(1/60,{})
    assert.ok(body.position.equals(start))
    for(let i=0;i<25;i++)r.activity.tick(1/60,{})
    assert.ok(body.position.z<start.z-line)
    assert.equal(scoreBars(),before-4*4)
    assert.equal(notes.length,3)
    for(let i=0;i<98;i++)r.activity.tick(1/60,{})
    assert.ok(body.position.equals(start))
    near(body.scale.x,1)
  }
})

test('the arena board counts on past nine, on every face, with each score under its name',()=>{
  const r={group:new Group(),m:new Batch(),cleanup:[],activity:new Activity(),label(){}}
  const goal=scoreboard(r),face=r.group.getObjectByName('Arena score and clock')
  const figures=[63,6,91,79,102,109,125,7,127,111],bars=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]]
  /** Reads `n` digits around the middle `X` on one face, and checks that no bar lies outside them. */
  const read=(turn,X,n)=>{
    const masks=Array(n).fill(0),m=new Matrix4(),v=new Vector3()
    for(let i=0;i<face.count;i++){
      face.getMatrixAt(i,m);v.setFromMatrixPosition(m)
      const [u,w]=local(0,0,-turn,v.x-ice.x,v.z-ice.z)
      if(w<1.5||v.y>7.35||Math.sign(u)!==Math.sign(X))continue
      assert.ok(Math.abs(u)<1.49&&Math.abs(u)>.56,'a bar at '+u)
      const j=Math.round((u-X)/.306+(n-1)*.5),a=Math.round((u-X-(j-(n-1)*.5)*.306)/.108),b=Math.round((v.y-7.303+.246)/.108)
      const k=bars.findIndex(([c,d])=>c===a&&d===b)
      assert.ok(masks[j]!==undefined&&k>=0,`a loose bar at ${u}, ${v.y}`)
      masks[j]|=1<<k
    }
    return masks.map(b=>figures.indexOf(b)).join('')
  }
  const shown=(home,guests)=>{
    for(let i=0;i<4;i++){
      assert.equal(read(i*Math.PI/2,-1.022,home.length),home)
      assert.equal(read(i*Math.PI/2,1.022,guests.length),guests)
    }
  }
  shown('0','0')
  for(let n=1;n<=12;n++){goal(1);shown(String(n),'0')}
  for(let n=0;n<108;n++)goal(-1)
  shown('12','108')
  for(let n=0;n<1000;n++){goal(1);goal(-1)}
  shown('999','999')
  assert.ok(face.count<=face.instanceMatrix.count)
})

test('arena parking reproduces the measured cross aisles while the turning circle stays clear',async()=>{
  const {survey}=await import('../tools/streets-parking.mjs')
  const {data}=await import('./world.mjs')
  const {wmrcLocal,wmrcYaw}=await import('../src/city-wmrc-plan.ts')
  const lot=141723095
  const area=data.areas.find(a=>a.lot===lot)
  const rows=await survey('',{...data,areas:[area]})
  assert.equal(rows.length,22)
  assert.equal(rows.reduce((sum,b)=>sum+b.n*(b.paired?2:1),0),226)
  const published=data.parking.filter(b=>b.lot===lot)
  assert.deepEqual(JSON.parse(JSON.stringify(rows)),published)
  const long=rows.find(b=>b.n===20)
  near(wmrcYaw-long.a,.404,.001)
  const south=rows.filter(b=>b.n===14&&b.paired)
  assert.equal(south.length,2)
  for(const row of south)near(row.a,wmrcYaw-Math.PI/2,.001)
  for(const {x,z} of site.cars){
    const [u,v]=wmrcLocal(x,z)
    assert.ok(Math.hypot(u-143.012,v-83.327)>6.211)
  }
  both([[-3.68,104.31,null],[-3.68,97.777,null],[4.303,96.114,null],[6.69,96.096]],P)
})
