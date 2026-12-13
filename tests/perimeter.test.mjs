import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {Vector3} from 'three'
import {places} from '../src/hud.ts'
import {Districts} from '../src/districts.ts'
import {local} from '../src/geo.ts'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {talk,orbitalHeading,lensPair} from '../src/public-lecture.ts'
import {plot,pixel,piBase,piRise,piStair,piCourt,deckCentre,upperWalk} from '../src/perimeter-plan.ts'
import {stepPoint} from '../src/site-stairs.ts'
import {where,plan,phys} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions,rowRoutes} from './activity.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {sweep} from '../tools/survey/cameras.mjs'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {headroom} from '../tools/survey/clearance.mjs'

const l=where('PI')
test('lake arrivals match the map names, building thresholds and the three public approaches',()=>{
  const districts=new Districts(plan,places)
  for(const q of places)assert.equal(districts.title(q.x,q.z,q.yaw),q.label)
  assert.equal(l.doors.length,3)
  assert.equal(l.outlets.length,1)
  // Walk the path from the waterfront, over the lower reflecting pool to the bistro.
  for(let v=104;v<159.7;v+=.29){
    const [x,z]=plot(389,v)
    assert.equal(phys.wet(x,z),false)
    assert.equal(phys.blocked(x,plan.floor(x,z)+.1,z,.3,1.72),false)
  }
  for(let u=389;u<440.47;u+=.23){
    const [x,z]=plot(u,159.6)
    assert.equal(phys.wet(x,z),false)
    assert.ok(Math.abs(plan.floor(x,z)-piBase)<.09)
  }
  assert.ok(phys.wet(...plot(303,163)))
  const from=floor(l,1)
  for(const d of l.doors.concat(l.outlets)){
    const level=d.level||1,room=level===1?from:floor(l,level)
    const inner=[...room.toRoom(local(d.x,d.z,d.yaw,0,-1.73)),'PI',level]
    const outer=room.toRoom(local(d.x,d.z,d.yaw,0,level===1?1.38:2.37))
    for(const path of [[inner,outer],[outer,inner]])walk(path,level,w=>{w.outdoor=phys.outdoor})
  }
  assert.ok(Math.abs(pixel(l.outlets[0].x,l.outlets[0].z)[1]-piCourt[1])<.1)
})
test('the garden bridge goes across the top of a real drop, with no step at either end',()=>{
  const h=[]
  for(let v=piStair.run+piStair.landing;v>=0;v-=.113)h.push(plan.floor(...stepPoint(piStair,0,v)))
  for(let i=44;i<285;i+=.6)h.push(plan.floor(...plot(i,deckCentre)))
  assert.ok(h.at(-1)-h[0]>4.21)
  assert.ok(Math.abs(h.at(-1)-upperWalk)<.035)
  for(let i=1;i<h.length;i++)assert.ok(Math.abs(h[i]-h[i-1])<.18)
  assert.ok(plan.floor(...plot(77,deckCentre))-plan.floor(...plot(77,269))>3.5)
})
test('all four internal routes support walking both ways under the enclosing shell',()=>{
  assert.ok(Math.abs(floor(l,2).y-floor(l,1).y-piRise)<.001)
  for(const d of [-.133,0,.133]){
    const trips=[...walkFlights('PI',.541,d),...walkReturns('PI',.541,d)]
    assert.equal(trips.length,10)
    for(const p of trips)assert.equal(p.error,undefined,p.name)
  }
  assert.deepEqual(headroom('PI').hits,[])
  assert.deepEqual(slabAudit(['PI']).errors,[])
  for(const s of sweep('PI'))assert.deepEqual(s.issues,[])
})
test('the 205 places in the auditorium see the stage, and the café and library seats are reachable',()=>{
  const [screen]=sightlines('PI')
  assert.equal(screen.seats,205)
  assert.equal(screen.rays,1845)
  assert.equal(screen.obscured,0)
  let seats=0,visited=0
  for(const level of [1,2]){
    const r=floor(l,level)
    for(const q of rowRoutes(r,actions(r))){
      assert.ok(q.positions.length,[level,q.point.label,q.centre].join('/'))
      if(q.point.seat!==undefined)seats++
      if(q.point.run||q.point.product)visited++
    }
  }
  assert.equal(seats,357)
  assert.equal(visited,2)
})
test('the lectern cycles three animated lessons and each projection moves',()=>{
  const c=createCanvas(1024,544),g=c.getContext('2d')
  const button=actions(floor(l,1)).find(a=>a.label==='Start presentation')
  for(const name of ['Next slide','Next slide','End presentation','Start presentation']){
    button.run(()=>{})
    assert.equal(button.label,name)
  }
  for(let n=0;n<3;n++){
    talk(g,n,2)
    const a=c.toBuffer('image/png')
    talk(g,n,3.25)
    assert.notDeepEqual(c.toBuffer('image/png'),a)
  }
  for(let t=0;t<6;t+=.055){
    const u=orbitalHeading(t),[a,b]=lensPair(t)
    assert.ok(Math.abs(u-.62*Math.sin(u)-t)<1e-9)
    assert.ok(Math.abs(a*b+1)<1e-9)
  }
})

test('a seat beside a wall keeps the camera on the room as the arm retracts',()=>{
  const p=new Walker(),cam=new Chase(),d=new Vector3()
  p.teleport(1230,-3,616,.17)
  for(const aspect of [.46,1.7])for(const cut of [.12,.21,.45,.61,.81,1,1.3,1.6,1.9,2.18]){
    for(const cast of [false,true]){
      const w={current:{doors:[]},stairs:[],cameraLimit:(x,y,z,i,j,k,m)=>cast?m:Math.min(cut,m),
        viewCast:()=>cast?Math.min(1,(cut+.116)/cam.arm):1}
      cam.camera.aspect=aspect;cam.place(.17,.138)
      cam.tick(0,p,w,true,true)
      cam.camera.getWorldDirection(d)
      assert.ok(d.y<.048&&d.y>-.494,[cut,d.y])
    }
  }
})
