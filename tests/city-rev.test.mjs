import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,where,ground,interior,navigation} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {walk} from './routes.mjs'
import {revWorld,revDeck,revHeight,revLocal,revWalk,revRise} from '../src/city-rev-plan.ts'
import {atPoint} from '../tools/city-verify.mjs'
import {inRing,local} from '../src/geo.ts'

test('REV follows the service wing, kitchen, dining and office roof plates measured by laser',()=>{
  const b=where('REV').b
  for(const [u,v,y] of [[-24,-25,6.42],[-15,-25,6.42],[-18,-10,7.18],[-9,-10,7.21],
    [-12,5,11.87],[-6,5,11.83],[-3,5,11.84],[15,15,10.22],[21,15,10.2],[24,15,10.23]]){
    const p=revWorld(u,v)
    assert.ok(inRing(...p,b.p))
    assert.ok(Math.abs(b.base+atPoint(b,...p)[0]-y)<.08,'Roof at '+[u,v])
  }
})

test('both floors leave the open lobby above the front desk clear of diagonal triangles',()=>{
  for(const level of [1,2]){
    const r=interior(where('REV'),level),m=r.m
    const height=level===1?r.h:0
    for(let i=0;i<m.indices.length;i+=3){
      const p=m.indices.slice(i,i+3).map(q=>m.positions.slice(3*q,3*q+3))
      if(p.some(([,y])=>Math.abs(y-height)>.005))continue
      const tri=p.map(([x,,z])=>[x,z])
      for(let x=9.5;x<17.5;x+=.592)for(let z=18.6;z<26.3;z+=.571){
        assert.ok(!inRing(x,z,tri),'Floor crosses reception at '+[level,x,z])
      }
    }
  }
})

test('the covered bridge carries pedestrians over Laurel Creek and joins the paths on both sides',()=>{
  for(const u of [-.962,0,.962])for(let v=.45;v<revWalk.end-.43;v+=.171){
    const [x,z]=revDeck(u,v),y=revHeight(v)
    assert.ok(Math.abs(phys.height(x,z)-y)<.09&&ground.at(x,z)<y+.002,'Bridge step at '+[u,v])
    assert.ok(!phys.wet(x,z)&&!phys.blocked(x,y+.15,z,.298),'Bridge obstruction at '+[u,v])
  }
})

test('all four entrances and both stair directions connect the public levels of REV',()=>{
  const l=where('REV'),r=interior(l),upper=interior(l,2)
  assert.equal(l.doors.length,4)
  assert.ok(Math.abs(upper.y-r.y-revRise)<.01)
  const outside=world=>{world.outdoor=phys.outdoor;world.vehicles=phys.vehicles}
  const g=(s,v)=>revLocal(...revDeck(s,v))
  const paths=[
    [g(0,67),g(0,2),g(0,-1.2)], [g(-4,revWalk.south),g(0,revWalk.south),g(0,-1.12)],
    [g(-5.2,revWalk.side),g(4.6,revWalk.side),g(0,revWalk.side),g(0,-1.37)],
    [[24.99,38.931],[20.443,34.118],[15.062,29.14],[15.518,26.014],[12.339,22.972]],
    [[12.946,42.23],[12.946,35.04],[14.92,31.429],[14.851,26.491],[13.047,24.335]],
    [[22.88,-6.32],[12.423,-6.477],[11.515,7.582]]
  ]
  for(const d of l.doors)paths.push([-2.267,-.719,.812,2.31].map(v=>r.toRoom(local(d.x,d.z,d.yaw,0,v))))
  for(const path of paths){
    const route=path.map(([u,v])=>[u,v,...r.inside(u,v)?[l.b.id,1]:[]])
    walk(route,1,outside)
    walk(route.reverse(),1,outside)
  }
  const flight=[[20.014,12.666],[16.207,12.666],[11.73,12.666],[9.467,12.666],[9.471,15.31],[4.168,15.31]]
    .map(([u,v])=>[u,v,l.b.id,u<14.59?2:1])
  walk(flight,1,outside)
  walk(flight.reverse(),2,outside)
})

test('REV dining, activities and seating are reachable from the public circulation on both floors',()=>{
  for(const level of [1,2]){
    const r=interior(where('REV'),level),nav=navigation(r,.174),list=actions(r)
    assert.ok(nav.targets.every(p=>nav.component(p,.364)===nav.main))
    assert.ok(nav.components[nav.main]>(level===1?1180:500))
    assert.ok(list.filter(p=>p.seat!==undefined).length>=(level===1?94:114))
    if(level===1){
      assert.equal(list.filter(p=>p.label==='Start the dryer').length,2)
      assert.equal(list.filter(p=>p.label==='Serve at table tennis').length,2)
      assert.equal(list.filter(p=>p.seat===undefined).length,16)
    }
    for(const {point:p,positions} of approaches(r,list,.176)){
      assert.ok(positions.length>=(p.seat===undefined?20:4),p.label)
      if(p.motion)assert.ok(!r.barriers.blocked(p.x,p.y+.111,p.z,.29,1.742),p.label)
    }
  }
})
