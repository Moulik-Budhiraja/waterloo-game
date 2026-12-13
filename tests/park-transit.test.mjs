import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {plan,phys,site} from './world.mjs'
import {Physics} from '../src/physics.ts'
import {crossings,platforms,wireSupports} from '../src/rail-line.ts'
import {anchors} from '../src/rail-bed.ts'
import {gatePositions} from '../src/park-crossings.ts'
import {Lrv,positionAt,Transit} from '../src/transit.ts'
import {local} from '../src/geo.ts'

test('shared catenary poles stay between the paired tracks, outside the swept train bodies',()=>{
  assert.ok(wireSupports.length>=45)
  for(const track of site.tracks){
    let previous
    for(const {x,z,d} of anchors(track)){
      if(previous!==undefined)assert.ok(d>previous+9&&d<previous+69,'Missing wire span at '+[x,z])
      const q=track.sample(d)
      const gap=Math.hypot(q.x-x,q.z-z)
      assert.ok(gap>=1.54&&gap<4.33,'Unsafe wire anchor placement at '+[x,z])
      assert.equal(phys.outdoor.blocked(x,plan.floor(x,z)+1,z,.1,.189),true)
      previous=d
    }
  }
})

test('all marked crossings have clear centre lines and their signals face the right track',()=>{
  const tracks=site.tracks
  for(const [i,c] of crossings.entries()){
    const gates=gatePositions(phys,tracks,i)
    assert.deepEqual(gates,gatePositions(phys,[...tracks].reverse(),i))
    assert.equal(gates.length,c.oneSide?1:2)
    for(const g of gates){
      const nearest=Math.min(...tracks.map(t=>{
        const q=t.sample(t.nearest(g.x,g.z))
        return Math.hypot(g.x-q.x,g.z-q.z)
      }))
      assert.ok(nearest>3.38&&nearest<4.11,'Misaligned signal at '+c.name)
    }
    if(Math.hypot(c.x+21.24,c.z-30.51)>1000)continue
    const q=tracks[0].sample(tracks[0].nearest(c.x,c.z))
    for(let v=c.oneSide?1.29:-5.6;v<5.6;v+=.126){
      const [x,z]=local(c.x,c.z,q.a,v*c.skew,v)
      assert.ok(!phys.blocked(x,plan.floor(x,z)+.3,z,.28,1.341),c.name+' path blocked at '+[x,z])
    }
  }
})

test('crossing arms remain down while each train passes, including acceleration out of each stop',()=>{
  const transit=new Transit(new Physics(plan),site.tracks,{walls:new MeshBasicMaterial()})
  for(const track of site.tracks){
    const train=new Lrv(track,0)
    const last=crossings.map(()=>false),cycles=last.map(()=>0)
    for(let time=0;time<train.schedule.duration;time+=.1){
      train.state=positionAt(train.schedule,time)
      for(const [i,c] of crossings.entries()){
        const live=train.approaching(i)
        const occupied=Math.abs(train.state.d-train.signals[i])<=16.74+c.width*.5
        if(occupied&&!(c.oneSide&&!track.south))assert.equal(live,true,c.name+' signal opened early')
        if(live&&!last[i])cycles[i]++
        last[i]=live
      }
    }
    for(const [i,c] of crossings.entries())assert.equal(cycles[i],c.oneSide&&!track.south?0:1,c.name+' extra gate movement')
  }
  for(const [i,signal] of transit.lights.entries()){
    signal.update(0,transit.gfx,false,false)
    assert.equal(transit.closed(i),false)
    for(let k=0;k<30;k++)signal.update(.102,transit.gfx,true,true)
    assert.equal(transit.closed(i),true)
    assert.equal(signal.progress,1)
    assert.ok(signal.joints.every(arm=>Math.abs(arm.rotation.z)<.001))
    assert.equal(signal.lights.filter(a=>a.visible).length,1)
    for(let k=0;k<30;k++)signal.update(.102,transit.gfx,false,true)
    assert.equal(transit.closed(i),false)
    assert.ok(signal.joints.every(arm=>arm.rotation.z< -1.5))
    assert.equal(signal.lights.some(a=>a.visible),false)
  }
})

test('platform seats and predicted departures agree with both train schedules',()=>{
  const seats=[...new Set([...site.points.cells.values()].flat())].filter(p=>p.seat!==undefined)
  for(const [i,s] of platforms.entries()){
    const onPlatform=seats.filter(p=>{
      const [u,v]=s.uv(p.x,p.z)
      return Math.abs(u)<s.half&&Math.abs(v)<1&&Math.abs(s.deck(u)-p.y)<.021
    })
    assert.equal(onPlatform.length,9)
    for(const track of site.tracks){
      const train=new Lrv(track,0)
      const run=train.schedule.runs.find(r=>r.stop===i)
      for(const cycle of [0,1,10]){
        train.time=cycle*train.schedule.duration+run.end-3.81
        train.state=positionAt(train.schedule,train.time)
        assert.ok(Math.abs(train.arrival(i)-3.81)<.001)
        train.time+=13.88
        train.state=positionAt(train.schedule,train.time)
        assert.equal(train.arrival(i),0)
      }
    }
  }
})
