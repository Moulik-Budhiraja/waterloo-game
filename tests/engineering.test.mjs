import test from 'node:test'
import assert from 'node:assert/strict'
import {Interiors} from '../src/interiors.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,interior,navigation,plan,labels} from './world.mjs'
import {entranceLevel} from '../src/room.ts'

import {SimulatedRooms,walk,floor} from './routes.mjs'
const axis=where('PSE')
test('E5 and E7 share level heights and a continuous crossing on each linked floor',()=>{
  const five=where('E5')
  assert.equal(five.adjoins,axis)
  assert.equal(entranceLevel(five),2)
  assert.equal(entranceLevel(axis),1)
  for(let n=1;n<=6;n++){
    const a=floor(five,n),b=floor(axis,n)
    assert.ok(Math.abs(a.y-b.y)<1e-4)
    const x=n===1?-3.116:.4
    const path=[[x,36.72,'PSE',n],[x,39.64,'E5',n]]
    walk(path)
    walk(path.reverse())
  }
})
test('all six red stair flights work in both directions, including half-landings',()=>{
  const route=[
    [-18.497,34.091,1],[-4.194,34.091,2],[-4.194,31.714,2],
    [-10.739,31.714,2],[-10.739,34.091,3],[1.417,34.091,3],
    [9.215,34.091,3],[9.215,31.714,4],[1.432,31.714,4],[1.432,34.091,4],
    [-6.533,34.091,4],[-6.533,31.714,5],[1.358,31.714,5],[1.358,34.091,5],
    [9.221,34.091,5],[9.221,31.714,6],[1.326,31.714,6],[1.326,27.642,6],
    [9.217,27.642,6],[9.217,25.265,7],[1.31,25.265,7],[1.31,22.662,7]
  ].map(([x,z,n])=>[x,z,'PSE',n])
  walk(route)
  walk(route.reverse())
})
test('Engineering 5 staircase connects the west entrance to its upper galleries',()=>{
  const route=[
    [-1.67,63.417,2],[-1.67,60.787,2],[-.194,60.787,2],[-.194,58.51,2],[1.193,58.51,2],
    [1.193,47.53,3],[-1.163,47.53,3],[-1.163,58.79,4],[1.193,58.79,4],
    [1.193,47.53,5],[-1.163,47.53,5],[-1.163,58.79,6]
  ].map(([x,z,n])=>[x,z,'E5',n])
  walk(route)
  walk(route.reverse())
})

test('Engineering lifts reach the atrium route on every shared floor',()=>{
  for(let level=1;level<=6;level++){
    const x=level===1?-3.116:.4
    for(const l of [axis,where('E5')]){
      const room=floor(l,level),nav=navigation(room,.22)
      assert.equal(nav.component([x,l===axis?36.717:39.661]),nav.main,l.b.ref+' L'+level+' link')
      assert.ok(nav.components[nav.main]>1150,l.b.ref+' L'+level+' insufficient connected space')
    }
  }
  const r=floor(axis,1),n=navigation(r,.2)
  for(const pos of [[18.266,22.831],[-11.435,25.659],[20.825,30.073],[-18.966,34.062]]){
    assert.equal(n.component(pos,.57),n.main,'Unreachable E7 public space '+pos)
  }
})

import {local,sampleLine,segments} from '../src/geo.ts'
import {deckY} from '../src/links.ts'
import {phys} from './world.mjs'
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
      assert.equal(nav.component(room.toRoom(first),.25),nav.main,'No entrance to bridge from '+room.l.b.name)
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
    for(let d=margin;d<path.length-margin;d+=.5){
      const [x,z]=sampleLine(path.points,d)
      if(!plan.at(x,z)&&!phys.blocked(x,plan.floor(x,z)+.15,z,.245,1.62))free++
      assert.ok(deckY(path,d)-plan.terrain.at(x,z)>3.04,'Ground obstructs skyway')
      n++
    }
    assert.ok(free>n*.76,'Impassable ground below '+path.line.name+' '+free+'/'+n)
  }
})
