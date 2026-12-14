import test from 'node:test'
import assert from 'node:assert/strict'
import {where,navigation} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {storeys} from '../src/levels.ts'
import {local,inRing} from '../src/geo.ts'
import {insideDistance} from '../src/layout.ts'

for(const ref of ['SLC','PAC','DC','CIM','MC','QNC']){
  const l=where(ref)
  for(const n of storeys(l)){
    const r=floor(l,n),name=ref+' '+n
    test(name+' has intact atrium edges and keeps furniture inside the facade',()=>{
      for(const p of r.holes.flat())assert.ok(inRing(...p,r.outer),'Hole outside footprint '+p)
      const pos=r.m.positions
      for(let i=0;i<pos.length;i+=3){
        const x=pos[i],z=pos[i+2]
        if(!inRing(x,z,r.outer))assert.ok(insideDistance(x,z,r.outer)<.309,'Geometry overhang at '+[x,z])
      }
    })
    test(name+' connects lift landings, stairs and entrance doors',()=>{
      const nav=navigation(r,.211)
      assert.ok(nav.main>0)
      const clear=p=>assert.equal(nav.component(p),nav.main,name+' blocked at '+p)
      for(const e of r.elevators){
        clear(r.toRoom([e.x,e.z]))
        clear(r.toRoom(local(e.x,e.z,e.angle,0,1.59)))
      }
      for(const p of nav.doors)clear(p)
      for(const s of r.stairs){
        // The level runs of surveyed switchbacks are walkable platforms,
        // not separate flights. Their full turns are checked as a unit.
        if(s.level!==undefined||!s.rise)continue
        const yaw=Math.atan2(s.top[0]-s.bottom[0],s.top[1]-s.bottom[1])
        clear(r.toRoom(local(...(s.lower===n?s.bottom:s.top),yaw,0,s.lower===n?-1.083:1.083)))
      }
    })
    for(const [i,s] of r.stairs.entries()){
      if(n!==s.lower||s.level!==undefined||!s.rise)continue
      test(name+' climb and descend stair '+(i+1)+' with the third-person camera',()=>{
        const yaw=Math.atan2(s.top[0]-s.bottom[0],s.top[1]-s.bottom[1])
        const route=[
          [...r.toRoom(local(...s.bottom,yaw,0,-1.083)),ref,n],
          [...r.toRoom(local(...s.top,yaw,0,1.083)),ref,n+1]
        ]
        walk(route)
        walk(route.reverse())
      })
    }
  }
}
for(const level of [1,2]){
  test('SLC '+level+' and PAC '+(level+1)+' meet at the public gallery',()=>{
    const a=floor(where('SLC'),level),b=floor(where('PAC'),level+1)
    const route=[32.113,29.431].map((z,i)=>[...a.toRoom(b.world(9.718,z)),i?'PAC':'SLC',level+i])
    walk(route)
    walk(route.reverse().map(([x,z,k,n])=>[...b.toRoom(a.world(x,z)),k,n]))
  })
}

import {pacSteps,redSouth,redWest,redLower,redReturn,redPoint,redGrade,east} from '../src/union-plan.ts'
import {plan,phys} from './world.mjs'
import {Walker} from '../src/physics.ts'
for(const [i,s] of pacSteps.entries()){
  const title=['Red South','southeast','Ring Road','west','Ring Road return'][i]
  test('PAC '+title+' steps connect the full landing and pavement in both directions',()=>{
    const side=s===redSouth||s===redWest?2.051:s===redLower?8.231:s===redReturn?5.622:.797
    const end=s.platform+s.tread*s.count
    const front=end+1.127,back=s===redLower||s===redReturn?-1.096:.653
    for(const u of [-side,0,side])for(const dir of [-1,1]){
      const [start,finish]=dir>0?[back,front]:[front,back]
      const p=new Walker()
      const [x,z]=redPoint(u,start,s)
      p.teleport(x,plan.floor(x,z),z,s.yaw)
      const label=title+' lane '+u+', dir '+dir
      const travel=Math.abs(finish-start)
      for(let j=0;j<172&&Math.hypot(p.x-x,p.z-z)<travel;j++){
        const last=p.y
        p.tick(1/90,{right:0,forward:-dir,run:true,jump:false},s.yaw,phys)
        const t=start+dir*Math.hypot(p.x-x,p.z-z)
        assert.ok(Math.abs(last-p.y)<.056,label+' floor jump at '+t)
        assert.ok(!phys.blocked(p.x,p.y+.17,p.z),label+' blocked at '+t)
        if(t>=0&&t<=end){
          assert.ok(Math.abs(redGrade(t,s)-p.y)<.016,label+' missed tread at '+t)
          assert.ok(plan.terrain.at(p.x,p.z)<p.y+.037,label+' soil above tread at '+t)
        }
      }
      const target=redPoint(u,finish,s)
      assert.ok(Math.hypot(p.x-target[0],p.z-target[1])<.07,label+' failed to reach landing')
    }
  })
}
test('the pool deck, court entrances, climbing wall, offices and lounge are reachable from the public lifts',()=>{
  const entries=[
    ['PAC',1,[[26.082,4.973],[27.352,-9.268],[-17.103,-6.981],[-47.113,-5.118],[-33.422,34.91],[-26.705,34.91],[-20.34,34.91],[-14.37,34.91]]],
    ['PAC',2,[[10.168,-10.792],[12.846,-18.552],[26.437,8.534],[-14.329,19.493]]],
    ['PAC',3,[[-14.233,-32.016],[-14.338,23.612]]],
    ['SLC',1,[east(-10.17,-45.22),east(-18.739,-10.824),[-56.073,3.047]]],
    ['SLC',3,[east(-10.491,-21.541),east(-3.148,28.118),east(-29.367,50.375)]]
  ]
  for(const [ref,n,points] of entries){
    const nav=navigation(floor(where(ref),n),.187)
    for(const p of points)assert.equal(nav.component(p,.57),nav.main,ref+' inaccessible '+p)
  }
})
