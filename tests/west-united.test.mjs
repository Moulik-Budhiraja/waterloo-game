import test from 'node:test'
import assert from 'node:assert/strict'
import {where,plan,labels,site,ground,navigation,phys,data} from './world.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {local,segments} from '../src/geo.ts'
import {westLevels} from '../src/west-plan.ts'
import {united,graduate,uLocal} from '../src/west-united-plan.ts'

const l=where(united),levels=westLevels(united),rooms=levels.map(n=>floor(l,n))
for(const room of rooms)room.layers=rooms
const exterior=world=>{world.outdoor=phys.outdoor}

test('United College has a west main entrance, lower glass lobby, east landing and creek level',()=>{
  assert.deepEqual(levels,[0,1,2])
  assert.equal(l.b.ref,'UTD')
  assert.equal(data.blocks.find(b=>b.id===graduate)?.levels,6)
  assert.equal(data.blocks.filter(b=>b.id===423464593).length,0)
  assert.equal(l.doors.length,3)
  assert.equal(l.outlets.length,4)
  // Positions from the spring regional aerial. Ground elevations sampled
  // on the approach side in the 2018 point cloud, outside the canopy.
  for(const [x,z,n,y] of [[-362.19,270.7,2,9.54],[-358.63,303.55,2,9.53],[-389.79,235.38,2,9.52],
    [-353.17,223.41,1,5.74],[-346.5,236.96,1,5.81],[-333.43,260.57,1,6.89],[-303.12,236.48,0,1.81]]){
    const e=[...l.doors,...l.outlets].find(q=>Math.hypot(x-q.x,z-q.z)<.16)
    assert.ok(e,x+' '+z)
    assert.equal(e.level??2,n)
    assert.ok(Math.abs(phys.height(e.x,e.z)-y)<.178)
    assert.ok(Math.abs(ground.at(...local(e.x,e.z,e.yaw,0,.834))-y)<.213)
    const mark=t=>[...rooms[n].toRoom(local(e.x,e.z,e.yaw,0,t)),...(t<0?['UTD',n]:[])]
    walk([mark(2.324),mark(e.edge===80?-4.793:-2.259),mark(2.324)],n,exterior)
  }
})

test('the courtyard concrete stair connects the upper walk to the lecture hall in both directions',()=>{
  const a=uLocal(-360.961,215.866),b=uLocal(-355.031,215.866)
  const p=[a,b,[32.121,24.978],[28.717,24.865]]
  walk([...p,[28.517,16.951,'UTD',1],...p.toReversed()],1,exterior)
  const chairs=[...new Set([...site.points.cells.values()].flat())].filter(q=>{
    const [u,v]=uLocal(q.x,q.z)
    return q.seat!==undefined&&u>17&&u<33&&v>20&&v<29
  })
  assert.ok(chairs.length>=9)
  for(const q of chairs){
    const p=local(q.x,q.z,q.seat,0,1.073)
    assert.equal(plan.at(...p),undefined)
    assert.ok(!phys.blocked(p[0],q.y+.173,p[1]))
  }
})

test('United College approaches follow the hill without steps outside the stair flights',()=>{
  let length=0
  for(const path of data.streets){
    if(!['foot','approach'].includes(path.type)||path.bridge||path.sky)continue
    for(const [p,,d,a] of segments(path.p))for(let t=.145;t<d;t+=.371){
      const at=s=>local(...p,a,t+s,0)
      const [x,z]=at(0),[u,v]=uLocal(x,z)
      if(u< -47||u>51||v< -32||v>56)continue
      assert.ok(!phys.blocked(x,phys.height(x,z)+.134,z,.289,1.644),[x,z].join())
      assert.ok(Math.abs(ground.at(...at(.643))-ground.at(...at(-.643)))<.274,[x,z].join())
      length+=.371
    }
  }
  assert.ok(length>160)
})

test('United College retains a 250-place lecture hall, 120-place alumni hall and reachable activities',()=>{
  assert.equal(rooms[1].items.entries.get('chair-utd').length,250)
  assert.equal(rooms[2].items.entries.get('chair-grey').length,120)
  for(const room of rooms){
    const nav=navigation(room,.184)
    assert.deepEqual(clearFloor(room,nav),[])
    assert.ok(nav.components[nav.main]>[185,1100,1080][room.level])
    for(const p of [...nav.targets,...room.elevators.map(e=>room.toRoom([e.x,e.z]))]){
      assert.equal(nav.component(p,.36),nav.main)
    }
    const points=actions(room)
    assert.ok(points.filter(a=>a.seat!==undefined).length>=[4,171,117][room.level])
    for(const q of rowRoutes(room,points,.205))assert.ok(q.positions.length,q.point.label+' '+q.centre)
  }
  const labels=actions(rooms[1]).map(q=>q.label)
  for(const label of ['Order lunch','Order coffee','Get a sandwich','Take a fruit bowl','Play piano','Break the rack',
    'Serve at table tennis','Start presentation'])assert.ok(labels.includes(label))
})

test('UTD 105 follows the tour overhead with curved worktops and a wider central rear aisle',()=>{
  const r=rooms[1],rows=new Map()
  for(const m of r.items.entries.get('chair-utd')){
    const [x,y,z]=m.elements.slice(12,15)
    const n=Math.round(y*10/3.863)
    const seats=rows.get(n)??[]
    rows.set(n,seats)
    seats.push([x,z,m.elements[8],m.elements[10]])
  }
  assert.equal(rows.size,11)
  for(const [i,seats] of rows){
    for(const s of [-1,1]){
      const bank=seats.filter(([x])=>(x-32.524)*s>0).sort(([a],[b])=>s*(a-b))
      const [x,z]=bank[0],[u,v]=bank.at(-1)
      assert.equal(bank.length,[10,11,12,12,12,12,12,12,12,12,8][i])
      assert.ok(Math.abs(x-32.524)>(i===10?1.9:.78))
      assert.ok(z-v>(i===10?.86:1))
      assert.ok((u-x)*s>5)
      for(const [X,Z,dx,dz] of bank){
        assert.ok(dx*s<0&&dz<-.7)
        assert.ok(Math.abs(X-32.524)<7.48)
      }
    }
  }
  assert.equal(r.screens.filter(q=>q.z<-8.5&&q.x>23).length,2)
  walk([[22.935,-7.647],[24.471,-7.647],[24.648,-8.027],[27.457,-8.027],[29.138,-8.151],[30.839,-8.146],[31.224,-6.446],[32.524,-6.446]]
    .map(([x,z])=>[x,z,'UTD',1]))
})

test('both stair towers and all three theatre aisles are walkable both ways',()=>{
  const run=route=>walk(route.map(([x,z,n])=>[x,z,'UTD',n]))
  for(const x of [24.419,32.524,40.629]){
    const entry=[[32.521,10.76,2],[32.521,8.186,2],[x,8.186,2]]
    run([...entry,[x,-7.741,1],...entry.toReversed()])
  }
  run([[1.405,26.36,0],[1.405,20.521,0],[3.097,20.521,0],[3.097,26.367,1],
    [3.097,20.521,1],[1.405,20.521,1],[1.405,26.367,0]])
  run([[-7.804,8.744,1],[-7.804,2.024,1],[-5.692,2.024,1],[-5.692,8.922,2],
    [-5.692,2.024,2],[-7.804,2.024,2],[-7.804,8.75,1]])
})

test('both elevators serve the correct half of United College',()=>{
  for(const n of [0,2]){
    const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),cam=new Chase()
    const r=rooms[n],{x,z,name}=r.lift
    scene.enter(r);p.teleport(x,r.y,z,0)
    scene.choose(2-n,p,cam)
    assert.equal(scene.active,r)
    for(const level of [1,n]){
      scene.choose(level,p,cam)
      assert.equal(scene.active,rooms[level])
      assert.equal(scene.liftAt(p).name,name)
      assert.ok(!world.blocked(p.x,p.y+.134,p.z))
      assert.ok(Math.abs(world.height(p.x,p.z)-p.y)<.045)
    }
  }
})
