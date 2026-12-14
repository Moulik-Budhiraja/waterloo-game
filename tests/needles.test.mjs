import test from 'node:test'
import assert from 'node:assert/strict'
import {local} from '../src/geo.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Physics,Walker} from '../src/physics.ts'
import {needlesCores} from '../src/needles.ts'
import {senate} from '../src/needles-plan.ts'
import {labels,navigation,phys,plan,site,where} from './world.mjs'
import {approaches} from './activity.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {publicUse} from '../tools/survey/public-use.mjs'

const hall=where('NH')
test('Needles Hall has a sloping enclosed upper walkway to Science with space to walk underneath',()=>{
  for(const dx of [-.21,0,.21]){
    const p=(x,z,ref='NH')=>[x+dx,z,ref,3]
    const route=[p(...senate(22.752,3)),p(...senate(22.752,.225)),p(-200.591,138.433),
      p(-200.432,136.901),p(-200.461,135.041,'STC'),p(-200.71,132.01,'STC')]
    walk(route)
    walk(route.toReversed())
  }
  const r=floor(hall,1)
  for(const z of [144,145,146])for(let x=-211;x< -198;x+=.125){
    const [u,v]=r.world(x,z),y=phys.height(u,v)
    assert.ok(y<4&&!phys.blocked(u,y+.11,v,.263,1.68),'Underpass at '+[x,z])
  }
})

test('Each of five stair cores reaches the public corridor and the lifts at both ends of its flights',()=>{
  const maps=new Map()
  let stops=0,entrances=0,flights=0
  for(const level of [0,1,2,3]){
    const r=floor(hall,level),nav=navigation(r,.16)
    maps.set(level,nav)
    for(const lift of r.elevators){
      stops++
      for(const v of [0,1.59]){
        const p=r.toRoom(local(lift.x,lift.z,lift.angle,0,v))
        assert.equal(nav.component(p,.211),nav.main,'Lift '+[level,...p])
      }
    }
    for(const p of nav.doors)assert.equal(nav.component(p,.211),nav.main)
    entrances+=r.entrances.length
  }
  assert.equal(stops,7)
  assert.equal(entrances,6)
  for(const {name,x,z,a,d,w,s,rest,well,first,top} of needlesCores){
    const k=-(w+well)*s*.5
    for(let n=first;n<top;n++){
      const p=(u,v,level=n)=>[...local(x,z,a,u,v),'NH',level]
      const path=[p(k,.523),p(k,-d-rest*.5),p(-k,-d-rest*.5,n+1),p(-k,.523,n+1)]
      for(const q of [path[0],path[3]]){
        const m=maps.get(q[3])
        assert.equal(m.component(q,.215),m.main,'Stair '+name+' level '+q[3])
      }
      walk(path)
      walk(path.toReversed())
      flights++
    }
  }
  assert.equal(flights,12)
})

test('The Senate chamber and breakout rooms match the university capacities and have clear projection screens',()=>{
  const report=sightlines('NH')
  for(const [name,count] of [['3407',100],['3308',20],['3318',32]]){
    const screen=report.find(q=>q.owner==='NH '+name)
    assert.equal(screen.seats,count)
    assert.equal(screen.rays,9*count)
    assert.equal(screen.obscured,0,JSON.stringify(screen.blocked))
  }
  for(const level of [1,3])assert.deepEqual(publicUse(floor(hall,level)).misses,[])
})

test('Check-in kiosks share their queue and the presentation controls work from each room',()=>{
  const rooms=new SimulatedRooms(new Physics(plan),labels)
  for(const level of [1,3]){
    const r=floor(hall,level)
    rooms.enter(r)
    const options=approaches(r)
    const counter=r.group.children.find(q=>q.name==='The Centre • serving')
    let n=0
    for(const {point,positions} of options){
      assert.ok(positions.length)
      const [x,z,a]=positions[0],p=new Walker(),cam=new Chase(),life=new Life()
      const [u,v]=r.world(x,z)
      p.teleport(u,point.y,v,a);cam.place(a,.087)
      const use=()=>life.act(p,cam,rooms,site,{selected:[]},{})
      if(level===1){
        assert.equal(point.label,'Check in at The Centre')
        const old=counter.userData.desk
        use()
        assert.equal(counter.userData.desk,old%8+1)
        r.activity.tick(.41,p)
        assert.equal(counter.children[0].visible,true)
        r.activity.tick(4.2,p)
        assert.equal(counter.children[0].visible,true)
      }else{
        for(const label of ['Next slide','Next slide','End presentation','Start presentation']){
          use()
          assert.equal(point.label,label)
          p.elapsed+=2
        }
      }
      n++
    }
    assert.equal(n,level===1?2:3)
  }
})

test('Ground entrances and the lower service lane remain walkable from both sides of the threshold',()=>{
  for(const d of [...hall.doors,...hall.outlets]){
    const n=d.level??1,r=floor(hall,n)
    for(const u of [-.119,0,.119]){
      const p=v=>[...r.toRoom(local(d.x,d.z,d.yaw,u,v)),v<0?'NH':undefined,v<0?n:undefined]
      const path=[p(2.641),p(.433),p(-.521),p(-1.351)]
      walk(path,n)
      walk(path.toReversed(),n)
    }
  }
})
