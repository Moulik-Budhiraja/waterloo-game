import assert from 'node:assert/strict'
import test from 'node:test'
import {sightlines} from '../tools/survey/sight.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {lectureCounts} from '../src/psychology-teaching.ts'
import {deskY} from '../src/psychology-section.ts'
import {walkReturns} from '../tools/survey/walk.mjs'
import {westWingRoute} from '../tools/survey/egress.mjs'
import {where,navigation,phys} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {armPoint,lowerArms,upperArms,star} from '../src/psychology-stairs.ts'
import {hall,stage,lowHeight} from '../src/psychology-section.ts'
import {local} from '../src/geo.ts'

const pas=where('PAS')
const outdoors=world=>world.outdoor=phys.outdoor
const pt=(p,n)=>[...p,'PAS',n]
const both=route=>{
  walk(route,undefined,outdoors)
  walk(route.toReversed(),undefined,outdoors)
}

test('Five PAS stair enclosures clear the player and camera on both sides of a landing',()=>{
  for(const offset of [-.178,0,.178]){
    const results=walkReturns('PAS',.56,offset)
    assert.equal(results.length,26)
    assert.deepEqual(results.filter(q=>q.error),[])
  }
})

test('PAS street entrances connect to the lobby or through stair D to the west wing',()=>{
  const lower=floor(pas,1),nav=navigation(lower,.176)
  assert.equal(pas.doors.length,5)
  for(const d of pas.doors){
    const p=t=>lower.toRoom(local(d.x,d.z,d.yaw,0,t))
    if(p(0)[0]<-56){
      both([p(2.075),...westWingRoute()])
    }else{
      assert.equal(nav.component(p(-1.37),.2),nav.main)
      both([p(2.041),pt(p(-1.37),1)])
    }
  }
})

test('All combinations of lower and upper flights at the PAS star connect in both directions',()=>{
  for(const a of lowerArms)for(const b of upperArms){
    both([pt(armPoint(a,3.94),1),pt(star,1),pt(armPoint(b,3.575),2)])
  }
})

test('Street level, the central landing, both red doors and the upper classroom corridor share a continuous route',()=>{
  const lo=floor(pas,1),hi=floor(pas,2)
  assert.equal(lowerArms.length,3)
  assert.equal(upperArms.length,4)
  assert.ok(Math.abs(hi.y-lo.y-stage-1.026)<.001&&stage-lowHeight>1.2)
  for(const s of [-1,1]){
    for(const offset of [-.091,.11]){
      const path=[[s*(4+offset),3.9],[s*(4+offset),.01],[s*3.76,-2.004],[s*(2.32+offset),-3.233],[s*(2.32+offset),-6.633]]
      both(path.map(p=>pt(hall(...p),2)))
    }
  }
})

test('Both courtyard stairs reach the lower seating terraces and return to the indoor passages',()=>{
  for(const route of [
    [[10.927,14.631],[16.23,14.631],[16.23,8.551],[20.12,8.551]],
    [[38.57,-13.865],[38.57,-8.238],[33.281,-8.238],[33.281,-4.942]]
  ])both(route.map(p=>pt(p,3)))
})


test('PAS 2083 has ten real terraces, 126 seats and a clear projection surface from each chair',()=>{
  const hall=sightlines('PAS').find(d=>d.owner==='PAS 2083')
  assert.equal(hall.seats,126)
  assert.equal(hall.obscured,0,JSON.stringify(hall.blocked))
  const r=floor(pas,2)
  const chairs=['pas-black','pas-gold'].flatMap(id=>r.items.entries.get(id))
  assert.deepEqual(lectureCounts.map((_,i)=>chairs.filter(m=>Math.abs(m.elements[13]-deskY(i))<.002).length),lectureCounts)
})

test('The fixed PAS lecture seats can be reached from both aisles, used and left again',()=>{
  const r=floor(pas,2)
  const offer=actions(r).filter(q=>q.seat!==undefined||q.label==='Start presentation')
  const routes=rowRoutes(r,offer)
  assert.ok(routes.length>90)
  assert.deepEqual(routes.filter(r=>!r.positions.length).map(q=>q.centre),[])
})


test('All six rooms meet the published count and every seat can see a full display',()=>{
  const views=sightlines('PAS')
  for(const [id,n] of Object.entries({1229:42,1241:42,2083:126,2084:15,2085:15,2086:30})){
    const matched=views.filter(v=>v.owner==='PAS '+id)
    assert.ok(matched.length>0,id)
    for(const q of matched)assert.equal(q.seats,n,id)
    // A column can hide one panel in the flexible classrooms. Check
    // each student against the complete set showing the same projection.
    const obstructed=matched[0].bySeat.flatMap((_,i)=>matched.every(q=>q.bySeat[i]>0)?[i]:[])
    assert.deepEqual(obstructed,[],id)
  }
})

test('Flexible seating clears the columns, blackboards and exits in both floor-one classrooms',()=>{
  const r=floor(pas,1)
  const places=[],mats=[...r.items.entries.values()].flat().filter(q=>r.chairOwners.get(q))
  assert.equal(mats.length,84)
  for(const {elements:e} of mats){
    const x=e[12],z=e[14],[X,Z]=r.world(x,z)
    assert.ok(places.every(([i,j])=>Math.hypot(x-i,z-j)>.493))
    assert.ok(!r.barriers.blocked(X,r.y+.155,Z,.21,.43),x+', '+z)
    places.push([x,z])
  }
  const routes=rowRoutes(r,actions(r).filter(t=>t.seat!==undefined||t.label==='Start presentation'))
  assert.ok(routes.length>60)
  assert.deepEqual(routes.filter(q=>!q.positions.length).map(q=>q.centre),[])
})
