import test from 'node:test'
import assert from 'node:assert/strict'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,navigation,plan,labels} from './world.mjs'
import {entranceLevel} from '../src/room.ts'

import {SimulatedRooms,walk,floor} from './routes.mjs'
import {coresFor} from '../src/eng-stairs.ts'
import {crossDoors} from '../src/eng-structure.ts'
import {fitTiers} from '../src/eng-tiers.ts'
import {serveAt} from '../src/eng-ping.ts'
import {actions,approaches} from './activity.mjs'
import {conflicts} from '../tools/survey/shell-conflicts.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
const axis=where('PSE')
test('E5 2103 has twelve distinct conference chairs and a usable projector',()=>{
  const room=floor(where('E5'),2)
  const desks=actions(room).filter(s=>s.seat!==undefined&&room.at(s.x,s.z)==='E5 2103')
  assert.equal(desks.length,12)
  assert.deepEqual(neighbouringSeats(room).close,[])
  const controls=actions(room).filter(s=>s.run&&room.at(s.x,s.z)==='E5 2103')
  assert.ok(controls.length)
  for(const q of approaches(room,[...controls,...desks]))assert.ok(q.positions.length,'E5 2103 '+q.centre)
})

test('The E5 entry and PHY lift landing have no wall across the corridor below',()=>{
  for(const [ref,n] of [['E5',1],['EIT',0]])assert.deepEqual(conflicts(floor(where(ref),n),true),[])
})
function bothWays(path){
  walk(path)
  walk(path.slice().reverse())
}
test('The upper study lounges extend above the recessed bridge and the seats remain reachable',()=>{
  assert.equal(floor(axis,5).inside(1.984,-4.495,.12),false)
  for(const n of [6,7]){
    const r=floor(axis,n),nav=navigation(r,.12)
    for(const p of [[-2,-6],[-1.11,-4.42],[1.984,-4.495]])assert.equal(nav.component(p,.12),nav.main)
    bothWays([[1.971,-2.47,'PSE',n],[1.971,-4.504,'PSE',n]])
  }
  const r=floor(axis,7)
  const seats=actions(r).filter(a=>a.seat!==undefined&&r.at(a.x,a.z).startsWith('E7 7301'))
  assert.ok(seats.length)
  for(const q of approaches(r,seats))assert.ok(q.positions.length,'Seat at '+q.centre)
})
test('Engineering 5 and 7 line up on all six shared floors and all twenty-four crossings',()=>{
  const five=where('E5')
  assert.equal(five.adjoins,axis)
  assert.equal(entranceLevel(five),2)
  assert.equal(entranceLevel(axis),1)
  for(let n=1;n<=6;n++){
    const a=floor(five,n),b=floor(axis,n)
    assert.ok(Math.abs(a.y-b.y)<1e-4)
    assert.equal(crossDoors(n).length,n===1?6:n===2?2:4)
    for(const [u,v] of crossDoors(n)){
      const x=(u+v)*.5
      bothWays([[x,33.66,'PSE',n],[x,35.795,'E5',n]])
    }
  }
})
test('all six red stair flights work in both directions, including half-landings',()=>{
  bothWays([
    [-17.796,31.154,1],[-4.45,31.154,2],[-4.45,29.228,2],
    [-10.697,29.228,2],[-10.697,31.091,3],[1.417,31.091,3],
    [8.959,31.091,3],[8.959,29.228,4],[1.432,29.228,4],[1.432,31.091,4],
    [-6.439,31.091,4],[-6.439,29.228,5],[1.358,29.228,5],[1.358,31.091,5],
    [8.959,31.091,5],[8.959,29.228,6],[1.326,29.228,6],[1.326,26.079,6],
    [8.959,26.079,6],[8.959,24.234,7],[-.235,24.234,7],[-.235,20.83,7]
  ].map(([x,z,n])=>[x,z,'PSE',n]))
})
test('Engineering 5 staircase connects the west entrance to each upper gallery',()=>{
  const route=[[-.705,61.389,'E5',2],[-.705,55.069,'E5',2]]
  for(let j=3;j<=6;j++){
    route.push([-.701,41.09,'E5',j])
    if(j<6)route.push([2.899,41.09,'E5',j],[2.899,57.791,'E5',j],[-.701,57.791,'E5',j])
  }
  bothWays(route)
})
test('every return stair is walkable from both ends through the landings',()=>{
  let flights=0
  for(const ref of ['PSE','E5']){
    for(const {x,z,a,w,d,rest,s,top} of coresFor(ref==='PSE',1)){
      for(let level=1;level<top;level++){
        const p=(dx,dz,up=0)=>[...local(x,z,a,dx*w*s*.5,dz),ref,level+up]
        bothWays([p(-1,.816),p(-1,-d-rest*.54),p(1,-d-rest*.54,1),p(1,.816,1)])
        flights++
      }
    }
  }
  assert.equal(flights,43)
})

test('Engineering teaching doors, elevators, stairs and interactive stations join the same public route',()=>{
  const chairs={1427:199,1437:59,2409:115,4417:134}
  let spaces=0,points=0
  for(const l of [axis,where('E5')])for(let n=1;n<=l.b.levels;n++){
    const seven=l===axis,ref=l.b.ref+'-'+n,r=floor(l,n),nav=navigation(r,.194)
    const reached=servedComponents(r,nav)
    const reach=p=>assert.ok(reached.has(nav.component(p,.24)),ref+' cannot reach '+p)
    assert.ok(nav.main>0&&nav.components[nav.main]>390,ref+' insufficient public space')
    for(const p of nav.targets)reach(p)
    for(const e of r.elevators)reach(r.toRoom([e.x,e.z]))
    for(const [u,v] of crossDoors(n))reach([(u+v)*.5,34.775+(seven?-.74:.74)])
    for(const {x,z,a,w} of coresFor(seven,n))for(const s of [-1,1])reach(local(x,z,a,s*w*.5,.681))
    const counts={}
    for(const list of r.items.entries.values())for(const m of list){
      const name=r.chairOwners.get(m)
      if(name)counts[name]=(counts[name]||0)+1
    }
    for(const {id,doors,capacity} of plan.data.assembly[ref][4]){
      const name=(seven?'E7 ':'E5 ')+id
      for(const [x,z] of doors)reach([x,z])
      // The IDEAS drawings show flexible layouts. Capacity differs from
      // physical seats where there are extra desks or open accessible places.
      assert.equal(counts[name],chairs[id]??capacity,name+' seat inventory')
      spaces++
    }
    for(const e of approaches(r)){
      assert.ok(e.positions.length,ref+' cannot interact at '+e.centre)
      points++
    }
  }
  assert.equal(spaces,24)
  assert.ok(points>=29)
})

test('lecture floors match the curved seating and the aisles meet the hall at both ends',()=>{
  let halls=0,aisles=0,seats=0
  for(const n of [3,4,5]){
    const r=floor(axis,n),data=plan.data.assembly['PSE-'+n]
    const chairs=r.items.entries.get('swivel').map(m=>[m.elements[12],m.elements[14]])
    for(const {id,box:[x,z,u,v],layout} of data[4]){
      if(layout!=='FTS')continue
      const rows=data[3].filter(([[[a,b]]])=>a>x&&a<u&&b>z&&b<v)
      const fit=fitTiers(rows)
      assert.ok(fit.error<.01,'E7 '+id+' seating deviates from arc by '+fit.error)
      for(const [line] of rows)for(const [a,b] of line){
        assert.ok(chairs.some(([p,q])=>Math.hypot(p-a,q-b)<.005),'Missing chair in '+id)
        seats++
      }
      halls++
    }
    for(const s of r.stairs){
      if(s.lower!==n||s.level!==n||s.rise>.96)continue
      bothWays([[...r.toRoom(s.bottom),'PSE',n],[...r.toRoom(s.top),'PSE',n]])
      aisles++
    }
  }
  assert.deepEqual([halls,seats,aisles],[7,931,43])
})
test('table tennis serves clear the net after one bounce on each side at all permitted angles',()=>{
  for(let i=0;i<=24;i++){
    const angle=-.037+.382*i/24,contacts=[]
    let cleared=false
    for(let step=251;step<=970;step++){
      const [x,y,z]=serveAt(step*.001,angle)
      if(Math.abs(x)<.004){
        assert.ok(y>.942)
        cleared=true
      }
      if(y<.7864&&Math.abs(x)<1.371){
        assert.ok(Math.abs(z)<.763)
        if(!contacts.length||contacts.at(-1)!==Math.sign(x))contacts.push(Math.sign(x))
      }
    }
    assert.ok(cleared)
    assert.deepEqual(contacts,[1,-1])
  }
})

import {local,sampleLine,segments} from '../src/geo.ts'
import {deckY} from '../src/links.ts'
import {phys} from './world.mjs'
import {servedComponents} from '../tools/survey/egress.mjs'
test('skyways cross above open ground and pass through both ends in either direction',()=>{
  assert.ok(plan.paths.length>=9)
  for(const path of plan.paths){
    for(const dir of [0,1]){
      const world=new Physics(plan),scene=new SimulatedRooms(world,labels)
      world.outdoor=phys.outdoor
      const start=path.ends[dir],end=path.ends[1-dir]
      const p=new Walker(),cam=new Chase()
      const room=floor(start.owner,start.level)
      const first=local(start.x,start.z,start.yaw,0,-1.799)
      const last=local(end.x,end.z,end.yaw,0,-1.521)
      const nav=navigation(room,.23)
      const inside=room.toRoom(first)
      const served=servedComponents(room,{...nav,targets:[...nav.targets,inside]})
      assert.ok(served.has(nav.component(inside,.25)),'No entrance to bridge from '+room.l.b.name)
      scene.enter(room)
      p.teleport(first[0],start.y,first[1],start.yaw+Math.PI)
      cam.place(start.yaw+Math.PI,.116);cam.tick(0,p,world,true)
      let bridge=false
      for(const [x,z] of [...(dir?path.points.slice().reverse():path.points),last]){
        const duration=(Math.hypot(p.x-x,p.z-z)+1)*1.31
        for(let q=0;q<duration*80;q++){
          const yaw=Math.atan2(p.x-x,p.z-z),dest=Math.hypot(p.x-x,p.z-z)
          if(dest<.038)break
          const y=p.y
          p.tick(1/90,{right:0,forward:1,jump:false,run:dest>1.5},yaw,world)
          scene.scan(p)
          if(world.passage===path)bridge=true
          cam.yaw=yaw
          cam.tick(1/90,p,world)
          assert.ok(cam.arm>.12,'Camera clipped on '+path.line.name)
          assert.ok(Math.abs(y-p.y)<.083,'Elevation jump in '+path.line.name+' '+[p.x,p.z,y,p.y])
          assert.ok(!world.blocked(p.x,p.y+.155,p.z,.153,1.6),'Passage blocked at '+[p.x,p.y,p.z])
        }
        p.vx=p.vz=0
        assert.ok(Math.hypot(p.x-x,p.z-z)<.069,'Stuck at '+[p.x,p.y,p.z]+' heading to '+[x,z]+' on '+path.line.name)
      }
      assert.ok(bridge)
      assert.equal(world.passage,undefined)
      assert.equal(scene.active.l.b.id,end.owner.b.id)
      assert.equal(scene.active.level,end.level)
    }
    let free=0,n=0
    const margin=Math.min(4,path.length*.3)
    // PAC link 2509 leaves the building 11.8 m after its lower doors.
    const start=path.line.name==='PAC to SLC'?12:margin
    for(let d=start;d<path.length-margin;d+=.5){
      const [x,z]=sampleLine(path.points,d)
      if(!plan.at(x,z)&&!phys.blocked(x,plan.floor(x,z)+.15,z,.245,1.62))free++
      assert.ok(deckY(path,d)-plan.terrain.at(x,z)>3.04,'Ground obstructs skyway')
      n++
    }
    assert.ok(free>n*.76,'Impassable ground below '+path.line.name+' '+free+'/'+n)
  }
})
