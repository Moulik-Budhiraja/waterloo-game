import assert from 'node:assert/strict'
import test from 'node:test'
import {where,interior,site,labels,plan} from './world.mjs'
import {walk,SimulatedRooms} from './routes.mjs'
import {approaches} from './activity.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {walkFlights} from '../tools/survey/walk.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {storeys} from '../src/levels.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'

const al=where('AL')
test('Arts connects the upper and lower vestibules and both storeys at the main stair',()=>{
  assert.equal(al.doors.length,3)
  assert.deepEqual(storeys(al),[0,1,2])
  const x=-.239,z=2.312
  for(const path of [
    [[-12,z],[-1.125,z],[x,6.656],[x,12.7],[x,18.911]],
    [[-15,z],[-7.881,z],[-7.881,-4.413],[-13.545,-4.413],[-13.545,-5.97]],
    [[-2.524,3.1,1],[-2.524,13.683,2]],
    [[-2.578,12.935,1],[-2.578,5.438,0]]
  ]){
    const route=path.map(([x,z,f])=>[x,z,'AL',f??1])
    walk(route);walk(route.reverse())
  }
  for(const side of [-.17,0,.17]){
    const results=walkFlights('AL',.541,side)
    assert.equal(results.length,20)
    assert.deepEqual(results.filter(q=>q.error),[])
  }
})
test('The two doors sharing one jamb open into separate tutorial rooms, and all four long aisles have clearance',()=>{
  for(const s of [-1,1]){
    const at=(x,z)=>[.179+s*x,z,'AL',2]
    for(const path of [
      [at(.677,13.718),at(.677,15.965),at(2.746,15.965),at(2.746,19.471)],
      ...[13.13,17.423].map(z=>[at(2.11,14.26),at(7.749,14.26),at(7.749,z),at(17.714,z)])
    ]){
      walk(path);walk(path.reverse())
    }
  }
})
test('The sightline from each seat reaches all nine samples on its projection without crossing a wall or floor',()=>{
  for(const [key,capacities] of [['AL',[89,89,222,357]],['QNC',[42,48,48,48,123,123,220]],['HLTH',[340]],['BMH',[93]]]){
    const report=sightlines(key)
    const seats=report.map(q=>q.seats).sort((a,b)=>a-b)
    for(const count of capacities)assert.ok(seats.includes(count),key+' has '+count+' usable seat positions')
    if(key!=='BMH')assert.deepEqual(seats,capacities)
    for(const q of report){
      assert.ok(q.seats>0&&q.rays===9*q.seats)
      assert.equal(q.obscured,0,key+' '+q.level+' '+JSON.stringify(q.blocked))
    }
  }
})
test('The lecterns have standing room and cycle through all slides',()=>{
  let n=0
  for(const key of ['AL','QNC','HLTH','BMH','RCH']){
    const l=where(key),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
    for(const level of storeys(l)){
      const r=interior(l,level)
      if(!r.screens.length)continue
      rooms.enter(r)
      for(const {point,positions} of approaches(r).filter(q=>q.point.label==='Start presentation')){
        assert.ok(positions.length>=12,key+' '+level+' has too few spots to present from')
        n++
        const [a,b,yaw]=positions[0]
        const [x,z]=r.world(a,b)
        const p=new Walker(),cam=new Chase(),life=new Life()
        p.teleport(x,point.y,z,yaw)
        cam.place(yaw,.18)
        for(const label of ['Next slide','Next slide','End presentation','Start presentation']){
          life.act(p,cam,rooms,site,{selected:[]},{})
          assert.equal(point.label,label)
          p.elapsed+=2
        }
      }
    }
  }
  assert.equal(n,40)
})
test('Cutouts in all walkable floor plates and ceilings conserve projected area',()=>{
  const report=slabAudit()
  assert.ok(report.count>700&&report.areas.length>=80)
  assert.deepEqual(report.errors,[])
})
