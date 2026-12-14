import test from 'node:test'
import assert from 'node:assert/strict'
import {where,phys,plan,site,ground,labels,navigation} from './world.mjs'
import {floor,SimulatedRooms,walk} from './routes.mjs'
import {actions,rowRoutes,standingY} from './activity.mjs'
import {Chase} from '../src/camera.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {teachingGuide,guides} from '../src/field-guides.ts'
import {ecThreePoint} from '../src/ec-three-plan.ts'
import {ecThreeCast,ecThreeStations} from '../tools/survey/east-campus-check.mjs'
const l=where('EC3')
const main=[[21.706,27.156],[21.706,21.44],[21.706,18.453,1],[20.126,17.443,1],[19.135,16.442,1],[20.626,14.191,1]]
const front=[[20.626,14.191,1],[20.667,11.693,1],[20.667,9.95,1],[23.116,9.029,1]]
const stairs=[[20.126,17.443,1],[19.135,16.442,1],[18.443,16.039,1],[17.827,17.983,1],[15.749,17.937,1],[15.749,13.79,1],[17.026,13.79,1],[17.026,17.864,2],[18.845,17.721,2],[18.872,12.372,2],[20.46,11.551,2],[20.46,9.924,2]]
const south=[[-33.139,18.476],[-27.021,18.476],[-25.392,18.476,1],[-25.19,17.805,1],[-20.564,17.806,1],[-20.261,19.096,1],[-25.036,19.096,1],[-25.039,17.804,2],[-21.094,17.804,2],[-20.31,17.698,2],[-18.912,17.698,2],[-17.104,17.588,2],[-17.104,12.968,2],[-16.722,12.611,2],[5.417,12.385,2],[5.473,9.862,2]]
const upper=[[23.116,9.026,2],[21.31,9.916,2],[20.46,9.924,2],[11.733,9.861,2],[7.682,9.885,2],[7.244,11.962,2],[5.417,12.385,2],[5.473,9.862,2]]
const library=[[5.473,9.862,2],[5.468,-4.862,2],[2.698,-5.262,2],[2.514,-12.811,2],[2.514,-15.625,2],[1.647,-15.648,2]]
const loop=[[20.46,9.924,2],[20.517,6.636,2],[19.424,-3.827,2],[19.24,-4.918,2],[5.468,-4.862,2]]
const routes={main,front,stairs,south,upper,library,loop}

// Each public branch is exercised in both directions, with the compiled
// terrain, parked cars, doorway transitions, stair heights and camera.
test('EC3 stair landing, lift lobbies, cross passages and library connect both entrances',()=>{
  for(const route of Object.values(routes))for(const reverse of [false,true]){
    const path=route.map(([x,z,n])=>n?[x,z,'EC3',n]:[x,z])
    if(reverse){
      // At the front stair the shared landing continues on the floor
      // of arrival. The south landing changes floor at its midpoint.
      if(route===stairs)for(const i of [5,6])path[i][3]=2
      path.reverse()
    }
    walk(path,path.find(p=>p[2])[3],w=>w.outdoor=phys.outdoor)
  }
  for(const [x,z]of [[21.73,20.64],[21.68,23.343],[-26.782,18.48],[-29.227,18.522]])
    assert.equal(ground.surface(...ecThreePoint(x,z)),3)
  const entrance=floor(l,1)
  assert.ok(entrance.headroom(-25.297,17.805,0)>2.025)
  assert.ok(entrance.headroom(-25.297,17.805,0)<2.15)
  const lib=floor(l,2),nav=navigation(lib,.119)
  assert.equal(nav.component([1.738,-16.134]),nav.main)
  // The visible workstations are outside the visitor route.
  for(const p of [[-13.71,6.918],[-5.492,7.05],[.597,7.049],[7.415,-9.396],[16.52,-10.077]])
    assert.notEqual(nav.component(p),nav.main)
})

test('EC3 public lift and reading room activities are usable, including each side of the table',()=>{
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels),p=new Walker(),cam=new Chase()
  const life=new Life(),crowd={selected:[]}
  world.outdoor=phys.outdoor
  const a=floor(l,1),b=floor(l,2)
  rooms.enter(a)
  p.teleport(a.lift.x,a.y,a.lift.z,0)
  for(const n of [2,1,2]){
    assert.ok(rooms.liftAvailable(p))
    rooms.choose(n,p,cam)
    assert.equal(rooms.active.level,n)
    assert.ok(rooms.liftAvailable(p))
  }
  const offer=()=>life.offer(p,cam,rooms,site,crowd)
  const use=()=>{
    life.act(p,cam,rooms,site,crowd,{engine:{piano(){},tone(){}}})
    p.elapsed+=1
  }
  const points=rowRoutes(b,actions(b),.123)
  const go=q=>{
    assert.ok(q.positions.length,q.point.label)
    const [u,v,a]=q.positions[q.positions.length>>1],[x,z]=b.world(u,v)
    p.teleport(x,standingY(b,u,v),z,a)
    cam.place(a,.112)
    assert.equal(offer()?.point,q.point)
  }
  assert.equal(points.filter(q=>q.point.seat!==undefined).length,2)
  assert.equal(points.filter(q=>q.point.book!==undefined).length,6)
  for(const q of points){
    go(q)
    use()
    if(q.point.seat!==undefined){
      assert.ok(life.seat)
      assert.equal(offer()?.label,'Stand up')
      use()
      assert.equal(life.seat,undefined)
      assert.ok(!world.blocked(p.x,p.y+.176,p.z,.25,1.66))
    }else if(q.point.book!==undefined){
      assert.equal(life.reading.id,teachingGuide)
      assert.equal(guides[life.reading.id].title,'Lessons on foot')
      for(let i=0;i<3;i++){
        assert.equal(life.reading.spread,i)
        assert.equal(offer().label,i===2?'Close book':'Turn page')
        use()
      }
      assert.equal(offer().label,'Return book')
      use()
      assert.equal(life.reading,undefined)
    }else assert.equal(q.point.label,'Read the library notice')
  }
})

test('EC3 main roof, lower curtain, sloping link, vestibule and four fan housings match laser returns',()=>{
  // 80th percentile of roof returns in 61.2 cm discs around 18 stations.
  const observed=[15.68,15.67,15.68,15.68,15.66,15.68,15.69,15.68,15.68,15.68,
    9.93,14.11,14.53,16.55,17.63,17.63,17.63,17.64]
  for(const near of [true,false]){
    const cast=ecThreeCast(near)
    for(const [j,p] of ecThreeStations.entries()){
      const h=cast(...p)
      assert.ok(Math.abs(h-observed[j])<.137,p+' roof '+h+' vs '+observed[j])
    }
  }
})
