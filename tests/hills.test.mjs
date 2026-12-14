import assert from 'node:assert/strict'
import test from 'node:test'
import controls from './vertical-controls.json' with {type:'json'}
import {local,CENTER} from '../src/geo.ts'
import {Physics,Walker} from '../src/physics.ts'
import {deckFrame} from '../src/terrace.ts'
import {deckY} from '../src/links.ts'
import {floor,SimulatedRooms,walk} from './routes.mjs'
import {where,navigation,phys,plan,labels} from './world.mjs'

const outdoors=world=>world.outdoor=phys.outdoor
const hill=[['DWE',119.77,22.65,5.36],['OPT',-329.109,-598.727,11.87],['PAS',-8.341,275.136,6.18],['PAS',1.987,324.772,6.18],['ML',-49.719,107.62,5.15]]
test('entrances above the lower courtyard open onto the corresponding teaching floor',()=>{
  for(const [ref,x,z,datum] of hill){
    const l=where(ref)
    const gate=l.outlets?.find(g=>Math.hypot(g.x-x,g.z-z)<.54)
    assert.ok(gate,ref+' missing from upper approaches')
    assert.equal(gate.level,2)
    assert.ok(!l.doors.some(g=>Math.hypot(g.x-x,g.z-z)<4.9),'Duplicate door below '+ref)
    const r=floor(l,gate.level)
    assert.ok(Math.abs(gate.y-r.y)<.002)
    assert.ok(Math.abs(r.y-datum)<.386)
    const nav=navigation(r,.22)
    for(const u of [-.19,0,.19]){
      const p=d=>r.toRoom(local(gate.x,gate.z,gate.yaw,u,d))
      const a=[...p(-2.35),ref,2],b=p(4.57)
      // The small diagonal entrance in PAS joins the middle of stair F.
      // Walk down to the half-landing and back up to the lobby.
      const route=[b,a]
      if(ref==='PAS'&&x<0){
        for(const [s,t] of [[0,-3.45],[.635,-3.45],[.635,.719]]){
          route.push([...local(-3.715,-28.461,Math.PI/4,s,t),ref,2])
        }
      }
      assert.equal(nav.component(route.at(-1),.17),nav.main,ref+' door separated from circulation')
      walk(route,2,outdoors)
      walk(route.toReversed(),2,outdoors)
    }
  }
})

test('the PAS lower path, upper terrace and side walk are simultaneously passable',()=>{
  const t=plan.terrace
  assert.equal(t?.ends[0].level,2)
  assert.equal(t.ends[1].level,2)
  const f=deckFrame(t)
  for(const [d,y] of [[1.5,6.18],[7,5.92],[13,5.58],[20,5.27],[25,5.09]])
    assert.ok(Math.abs(deckY(t,d)-y)<.13)
  const side=[f.world(-12.3,20.8),f.world(-4.04,21.01),f.world(.015,21.01)]
  for(const dir of [0,1]){
    const e=t.ends[dir],q=local(e.x,e.z,e.yaw,0,-1.591)
    const on=[f.world(0,dir?t.length-1.972:2.088),q]
    for(const leave of [false,true]){
      const world=new Physics(plan),scene=new SimulatedRooms(world,labels)
      outdoors(world)
      const route=side.concat(on)
      if(leave){scene.enter(floor(e.owner,2));route.reverse()}
      const p=new Walker(),[x0,z0]=route[0]
      p.teleport(x0,world.height(x0,z0),z0,0)
      let crossed=false
      for(const [x,z] of route.slice(1)){
        for(let i=0;i<950&&Math.hypot(x-p.x,z-p.z)>.05;i++){
          const y=p.y
          p.tick(1/90,{forward:1,right:0,jump:false,run:true},Math.atan2(p.x-x,p.z-z),world)
          scene.scan(p)
          if(world.passage===t)crossed=true
          assert.ok(Math.abs(y-p.y)<.086,'Step at fork '+[p.x,y,p.z,p.y])
        }
        p.vx=p.vz=0
        assert.ok(Math.hypot(x-p.x,z-p.z)<.09,'Fork blocked at '+[p.x,p.y,p.z]+' to '+[x,z])
      }
      assert.ok(crossed)
      assert.equal(scene.active?.l.b.ref,leave?undefined:e.owner.b.ref)
      assert.equal(scene.active?.level,leave?undefined:2)
      assert.equal(world.passage,undefined)
    }
  }
  for(let u=-7;u<=8;u+=.16){
    const [x,z]=f.world(u,2.7),y=plan.floor(x,z)
    assert.ok(!phys.blocked(x,y+.16,z,.29,1.69),'Obstruction below terrace at '+u)
    if(Math.abs(u)<3)assert.ok(y<2.94)
  }
})

test('the second laser flight bounds path height errors in each 200 m ring',t=>{
  const rings=Array.from({length:8},()=>[])
  for(let i=0;i<controls.length;i+=3){
    const x=controls[i]/10,z=controls[i+1]/10,y=controls[i+2]/100
    if(plan.at(x,z))continue
    const r=Math.hypot(x-CENTER[0],z-CENTER[1])
    rings[Math.floor(r/200)].push(Math.abs(plan.floor(x,z)-y))
  }
  const percentile=(values,f)=>values[Math.floor(f*values.length)]
  const high=values=>values.filter(n=>n>.45).length
  for(const [i,a] of rings.entries()){
    a.sort((x,y)=>x-y)
    const area=(i*200)+'–'+((i+1)*200)+' m'
    t.diagnostic(area+' · '+a.length+' controls · 90th percentile '+Math.round(100*percentile(a,.9))+' cm')
    assert.ok(a.length>(i===7?300:900)&&percentile(a,.9)<.207&&high(a)<a.length*.031,area)
  }
  const all=rings.flat().sort((a,b)=>a-b)
  assert.ok(all.length>24500)
  assert.ok(percentile(all,.5)<.05&&percentile(all,.9)<.161&&percentile(all,.98)<.446)
  assert.ok(high(all)<all.length*.019)
})
