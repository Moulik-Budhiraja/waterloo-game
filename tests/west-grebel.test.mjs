import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {data,navigation,phys,site,where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {walkReturns} from '../tools/survey/walk.mjs'
import {local,segments} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {westLevels} from '../src/west-plan.ts'
import {grebel,grebelApts,gLocal,gStairPoint} from '../src/west-grebel-plan.ts'

const l=where(grebel),rooms=westLevels(grebel).map(n=>floor(l,n))
const withSite=world=>{world.outdoor=phys.outdoor}

test('Grebel has a low music and Great Hall entrance, four terrace-level doors, and a higher chapel entry',()=>{
  assert.deepEqual(rooms.map(r=>r.level),[1,2,3,4])
  assert.equal(data.blocks.find(b=>b.id===grebelApts)?.visit,false)
  assert.equal(data.blocks.find(b=>b.id===144575020),undefined)
  assert.equal(l.doors.length,4)
  assert.equal(l.outlets.length,3)
  // Targets digitized in game coordinates from the regional orthophoto
  // and the three different landing elevations from the LiDAR survey.
  for(const [x,z,n,y] of [[-230.78,422.34,2,4.1],[-274.59,363.57,2,4.15],[-270.28,366.75,2,4.15],
    [-253.76,378.96,2,4.15],[-251.16,383.15,1,.8],[-211.04,413.33,1,.8],[-288.75,356.25,3,7.34]]){
    const d=[...l.doors,...l.outlets].find(q=>Math.hypot(x-q.x,z-q.z)<.125)
    assert.ok(d,[x,z].join())
    assert.equal(d.level??2,n)
    assert.ok(Math.abs(phys.height(d.x,d.z)-y)<.145)
    const at=t=>gLocal(...local(d.x,d.z,d.yaw,0,t))
    walk([at(1.31),[...at(-1.323),'CGR',n],at(1.31)],n,withSite)
  }
})

test('the lower walk stops below the dining terrace and the upper walk leads around the retaining wall',()=>{
  let length=0,steps=0
  for(const r of data.streets){
    if(!['foot','steps','approach','service','aisle'].includes(r.type))continue
    for(const [a,,d,angle] of segments(r.p))for(let t=.048;t<d;t+=.216){
      const at=q=>local(...a,angle,t+q,0)
      const [x,z]=at(0),[u,v]=gLocal(x,z)
      if(u< -73||u>75.36||v< -67||v>40)continue
      length+=.216
      assert.ok(!phys.blocked(x,phys.height(x,z)+.149,z,.295,1.683),[x,z].join())
      // Sample the grade entirely within the segment. The stair nose
      // would otherwise count towards the slope of the level sidewalk.
      if(r.type==='steps'){steps+=.216;continue}
      if(t>.58&&t+.58<d)assert.ok(Math.abs(phys.height(...at(.58))-phys.height(...at(-.58)))<.236,[x,z].join())
    }
  }
  assert.ok(length>858)
  assert.ok(steps>2.75&&steps<3.23)
  const p=[gStairPoint(4.82,0),gStairPoint(-1.45,0),[52.27,10.63],[45.337,9.665]]
  walk([...p,[40.916,9.574,'CGR',2],...p.toReversed()],2,withSite)
})

test('all outdoor patio chairs can be approached and selected from the raised terrace',()=>{
  const crowd={selected:[]},p=new Walker(),cam=new Chase(),life=new Life()
  let count=0
  for(const q of new Set([...site.points.cells.values()].flat())){
    if(q.seat===undefined)continue
    const [u,v]=gLocal(q.x,q.z)
    if(u< -29.787||u>-.114||v> -11.665||v< -20.494)continue
    let available=false
    for(let i=0;i<40&&!available;i++)for(const d of [.886,.722,1.009,1.296]){
      const yaw=i*Math.PI/20
      const [x,z]=local(q.x,q.z,yaw,0,d),[a,b]=gLocal(x,z)
      if(a< -29.623||a>-.352||b< -20.152||b> -11.926)continue
      const y=phys.height(x,z)
      if(phys.blocked(x,y+.098,z,.291,1.641))continue
      p.teleport(x,y,z,yaw)
      cam.place(yaw,.147)
      if(life.offer(p,cam,{phys},site,crowd)?.point===q){available=true;break}
    }
    assert.ok(available,[u,v].join())
    count++
  }
  assert.equal(count,35)
})

test('the four floors meet over the colonnade and all ten return flights work up and down',()=>{
  assert.deepEqual(slabAudit(['CGR']).errors,[])
  for(const side of [0,.167,-.167]){
    const rows=walkReturns('CGR',.54,side)
    assert.equal(rows.length,20)
    assert.deepEqual(rows.filter(q=>q.error),[])
  }
})

test('Grebel dining and chapel capacities, library, music studios, games and study spaces are usable',()=>{
  assert.equal(rooms[1].items.entries.get('chair-banquet').length,300)
  assert.equal(rooms[2].items.entries.get('chair-chapel').length,120)
  assert.equal(actions(rooms[2]).filter(a=>a.book!==undefined).length,184)
  const offered=[]
  for(const r of rooms){
    const nav=navigation(r,.174)
    assert.deepEqual(clearFloor(r,nav),[])
    for(const z of r.zones){
      // A table can occupy the geometric centre of a study room.
      let accessible=0
      for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
        if(nav.component(local(...z.p,z.a,i*z.w/19,j*z.d/19))===nav.main)accessible++
      }
      assert.ok(accessible>=35,z.name)
    }
    const targets=actions(r)
    const seats=targets.filter(a=>a.seat!==undefined)
    const others=targets.filter(a=>a.seat===undefined)
    assert.ok(seats.length>=[338,351,166,52][r.level-1])
    for(const q of [...approaches(r,seats,.21),...approaches(r,others,.18)]){
      assert.ok(q.positions.length,q.point.label+' '+q.centre)
      offered.push(q.point.label)
    }
  }
  for(const label of ['Serve at table tennis','Shoot at foosball','Break the rack','Heat a snack','Make a salad',
    'Take a dessert','Pick up lunch','Play piano','Start the dryer','Pour coffee','Start presentation']){
    assert.ok(offered.includes(label),label)
  }
})

test('both chapel gables and the vaulted ceiling close above the stained glass',()=>{
  const m=rooms[2].m.mesh(new MeshBasicMaterial())
  const centre=-38.641,o=new Vector3(centre,2.6,-18.428)
  const ray=new Raycaster()
  const solid=(x,y,z)=>{
    ray.set(o,new Vector3(x,y,z).sub(o).normalize())
    const [hit]=ray.intersectObject(m)
    assert.ok(hit&&hit.distance<12.85,[x,y,z].join())
  }
  for(let u=-7.8;u<=7.81;u+=.6){
    const y=6.18-Math.abs(u)*.322
    for(const h of [3.354,(3.354+y)*.5,y]){
      solid(centre+u,h,-26.27+.362*Math.abs(u))
      solid(centre+u,h,-10.59-.293*Math.abs(u))
    }
    solid(centre+u,y+.147,-18.817)
  }
  m.geometry.dispose()
  m.material.dispose()
})
