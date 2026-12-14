import test from 'node:test'
import assert from 'node:assert/strict'
import {local} from '../src/geo.ts'
import {storeys} from '../src/levels.ts'
import {earthCores} from '../src/eng-earth-stairs.ts'
import {where,phys,plan,navigation,labels} from './world.mjs'
import {approaches} from './activity.mjs'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {walkFlights} from '../tools/survey/walk.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {headroom} from '../tools/survey/clearance.mjs'

const l=where('EIT')
const room=n=>floor(l,n)
const route=(n,...points)=>points.map(p=>[...p,'EIT',n])
function both(path,level,exterior){
  walk(path,level,exterior)
  walk(path.slice().reverse(),level,exterior)
}

test('Three public entrances and the outside garden stair reach the correct museum levels',()=>{
  assert.deepEqual(storeys(l),[0,1,2,3,4,5])
  assert.equal(l.doors.length,1)
  assert.equal(l.outlets.length,3)
  const gates=[...l.doors,...l.outlets]
  for(const gate of gates){
    const n=gate.level??1,r=room(n),garden=gate.label==='ROOF GARDEN'
    const [x,z]=r.toRoom([gate.x,gate.z])
    const controls=n===1?[[-20.05,55.70]]:[[-47.844,120.18],[-48.4,109.4],[-50.197,108.227]]
    assert.ok(controls.some(([u,v])=>Math.hypot(u-x,v-z)<.031))
    for(const off of [-.183,0,.183]){
      const p=d=>r.toRoom(local(gate.x,gate.z,gate.yaw,off,d))
      const inside=p(garden?-.58:-2.281),outside=p(garden?1.852:3.718)
      if(!garden){
        const nav=navigation(r,.167)
        assert.equal(nav.component(inside,.163),nav.main)
      }
      both([[...inside,'EIT',n],outside],n,w=>{w.outdoor=phys.outdoor})
    }
  }
  both(route(1,[-20.079,56.15],[-20.611,61.744],[-20.621,67.584],[-21.046,73.733]))
})

test('Both atrium stairs, gallery descent, exterior flight and folded stairs have clear landings',()=>{
  const free=walkFlights('EIT')
  assert.ok(free.length>=12)
  assert.deepEqual(free.filter(t=>t.error),[])
  assert.deepEqual(headroom('EIT').hits,[])
  for(const {x,z,a,w,d,rest,s,top,first,well=0} of earthCores){
    for(let n=first;n<top;n++){
      for(const offset of [-.057,.057]){
        const p=(i,j,up=0)=>[...local(x,z,a,(w+well)*.5*i*s+offset,j),'EIT',n+up]
        both([p(-1,.648),p(-1,-d-rest*.54),p(1,-d-rest*.54,1),p(1,.668,1)])
      }
    }
  }
})

test('All plotted swivel chairs in 1015 face a visible screen, with an accessible apron below',()=>{
  const seats=plan.data.assembly['EIT-1'][3]
  assert.equal(seats.reduce((n,[chairs])=>n+chairs.length,0),155)
  const screen=sightlines('EIT').find(s=>s.owner==='EIT 1015')
  assert.equal(screen.seats,155)
  assert.equal(screen.rays,1395)
  assert.equal(screen.obscured,0)
  both(route(0,[-41.1,101.42],[-38.862,102.36],[-36.04,103.637],[-24.236,104.498],[-21.476,104.498],[-21.52,108.691]))
  const nav=navigation(room(1),.148)
  for(const door of [[-45.285,86.138],[-36.941,88.412]])assert.equal(nav.component(door,.167),nav.main)
})

test('The mine, roof garden, third floor CIM bridge, lifts and public service points join real circulation',()=>{
  both(route(1,[-70.69,109.48],[-49.21,109.48],[-48.134,108.719],[-48.129,106.337],[-37.72,106.337]))
  for(const level of storeys(l)){
    const r=room(level),nav=navigation(r,.168)
    const check=p=>assert.equal(nav.component(p,.207),nav.main,'EIT '+level+' '+p)
    for(const shaft of r.elevators)check(r.toRoom([shaft.x,shaft.z]))
    for(const c of earthCores)if(level>=c.first&&level<=c.top)
      for(const s of [-1,1])check(local(c.x,c.z,c.a,((c.w+(c.well??0))*.5*s),.646))
    for(const {point,positions} of approaches(r))assert.ok(positions.length,level+' '+point.label)
    if(level===1)for(const p of [[-55,109.4],[-68,109.4],[-21.52,110.935],[-21.52,108.724]])check(p)
    if(level===3)for(const p of [[-36.5,106.1],[-40,99.3],[-50.19,99.87],[1.47,91.66],[-4.318,91.661]])check(p)
    if(level===4)for(const p of [[-60,113.02],[-54,113.1],[-23.78,113.4]])check(p)
  }
})

test('Museum controls and food service are usable from the public side, and the mineral light resets',()=>{
  const gallery=room(1),cafe=room(2)
  const models=[...approaches(gallery),...approaches(cafe)]
  for(const [label,product] of [['Illuminate minerals'],['Get a snack','snack'],['Get a drink','drink'],['Order a CEIT coffee','coffee'],['Order a panini','meal']]){
    const model=models.find(m=>m.point.label===label)
    assert.ok(model,label)
    assert.equal(model.point.product,product)
    assert.ok(model.positions.length>=8,label)
  }
  const uv=models.find(m=>m.point.label==='Illuminate minerals').point
  const start=gallery.group.children.length
  for(let j=0;j<2;j++){
    const notes=[]
    uv.run((...args)=>notes.push(args))
    assert.equal(notes.length,2)
    assert.equal(gallery.group.children.length,start+1)
    const display=gallery.group.children[start]
    assert.equal(display.visible,false)
    gallery.activity.tick(.45)
    assert.equal(display.visible,true)
    gallery.activity.tick(10)
    assert.equal(display.visible,false)
  }
  both(route(1,[-26.03,73.638],[-26.028,78.778],[-26.438,85.444],[-26.806,94.051]))
  both(route(2,[-30.938,77.114],[-30.791,83.054],[-30.818,85.682],[-30.936,90.714]))
})

test('Field checks keep visitors out of the AV booth, stockroom and staff workspaces',()=>{
  const privateRooms=[
    [[-30.807,101.201]],
    [[-41.37,87.552],[-41.2,81.695],[-41.518,63.702],[-47.342,104.951]],
    [[-31.332,61.826],[-35.02,85.848],[-38.411,86.226]],
    [[-2.78,64.623],[-2.476,58.196],[-1.71,60.852]],
    [[-42.06,68.543],[-17.66,64.519],[-15.946,93.412]],
    [[-44.143,70.812],[-40.982,60.242],[-28.631,70.806],[-22.563,78.481],[-8.123,97.212],[-5.468,72.141],
      [-5.468,78.033],[-5.044,60.235],[-2.025,82.492],[-1.809,67.657]]
  ]
  for(const [n,locations] of privateRooms.entries()){
    const r=room(n),nav=navigation(r,.145)
    for(const p of locations)assert.notEqual(nav.component(p),nav.main,n+' '+p)
    if(n===1)for(const p of [[-30.27,80.38],[-26.07,85.46],[-25.81,93.94],[-68.28,109.54]]){
      assert.equal(nav.component(p,.18),nav.main,n+' '+p)
    }
  }
})

test('Mastodon exhibit can be run again from the public wall panel and both views reset after 30 seconds',()=>{
  const r=room(1)
  const trigger=approaches(r).find(m=>m.point.label==='Watch mastodon fossilization')
  assert.ok(trigger?.positions.length>=8)
  const start=r.group.children.length
  for(let i=0;i<2;i++){
    trigger.point.run(()=>{})
    assert.equal(r.group.children.length,start+2)
    const a=r.group.getObjectByName('Mastodon fossilization')
    const b=r.group.getObjectByName('Mastodon close view')
    assert.ok(a.visible&&b.visible)
    r.activity.tick(5)
    const half=a.children[0].scale.y
    assert.ok(half<.9&&half>.5)
    r.activity.tick(5)
    assert.equal(a.children[0].scale.y,1)
    assert.equal(b.children[0].scale.y,1)
    assert.ok(a.children[2].material.opacity>.99)
    r.activity.tick(12)
    for(const display of [a,b]){
      assert.equal(display.children[2].material.opacity,0)
      assert.ok(display.children[1].material.opacity>.99)
    }
    assert.ok(a.children[1].position.equals(b.children[1].position))
    r.activity.tick(8)
    assert.ok(!a.visible&&!b.visible)
  }
})

test('The timeline landing reaches floor two at the final surveyed tread and supports both shoulders',()=>{
  const upright=[-30.528,102.321],a=Math.atan2(95.767-upright[1],upright[0]+28.544)
  const r=room(1)
  const stairs=r.stairs.find(s=>Math.hypot(...r.toRoom(s.top).map((v,i)=>v-upright[i]))<.04)
  assert.equal(stairs.lower,1)
  assert.ok(Math.abs(stairs.landing-1.227)<.012)
  for(const side of [-.204,.204]){
    const p=(x,z,s,n)=>[...local(x,z,a,s,side),'EIT',n]
    both([p(-28.544,95.767,-.473,1),p(...upright,1.328,2)])
  }
})

test('The ore gallery speaker survives repeated playback, and both leaves work from both buildings',()=>{
  const gallery=room(1),esc=floor(where('ESC'),1)
  const voice=approaches(gallery).find(q=>q.point.label==='Hear the mine')
  assert.ok(voice?.positions.length>7)
  for(let i=0;i<2;i++){
    const sounds=[]
    voice.point.run((...p)=>sounds.push(p))
    const indicator=gallery.group.getObjectByName('Ore gallery speaker')
    assert.ok(indicator.visible)
    assert.ok(sounds.length>=12&&sounds.map(p=>p[3]).some(t=>t>2.8))
    gallery.activity.tick(3.81)
    assert.equal(indicator.visible,false)
  }
  const doors=gallery.group.children.filter(c=>c.name.startsWith('Mine to Earth Sciences and Chemistry'))
  assert.equal(doors.length,2)
  const rooms=new SimulatedRooms(phys,labels)
  rooms.load(gallery.l,1)
  rooms.load(esc.l,1)
  for(const [r,d] of [[esc,-1],[gallery,1]]){
    rooms.enter(r)
    const step=distance=>{
      const [x,z]=gallery.world(-71.92+distance*d,109.461)
      rooms.animate(.36,{x,y:gallery.y,z,heading:r.yaw})
    }
    step(5.32)
    assert.ok(doors.every(q=>Math.abs(q.rotation.y-Math.PI/2)<.01))
    step(.795)
    assert.ok(doors.every(q=>Math.abs(Math.cos(q.rotation.y))>.98))
    step(5.32)
    assert.ok(doors.every(q=>Math.abs(q.rotation.y-Math.PI/2)<.01))
  }
  rooms.enter()
})
