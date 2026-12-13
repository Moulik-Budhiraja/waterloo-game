import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,phys,where,ground,interior,labels,navigation} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {walk} from './routes.mjs'
import {mkvSite} from '../src/city-mkv-site.ts'
import {mkvWorld,mkvLocal,mkvCanopies,mkvHouses} from '../src/city-mkv-plan.ts'
import {Batch} from '../src/mesh.ts'
import {Bounds} from '../src/physics.ts'
import {atPoint} from '../tools/city-verify.mjs'
import {inRing,local,segments} from '../src/geo.ts'

test('the community centre sits under the residence ends with two raised roofs',()=>{
  const hall=where('MKV').b,wing=plan.layouts.find(l=>l.b.id===mkvHouses).b
  assert.ok(hall.visit&&!wing.visit)
  // Median roof samples in two-metre squares from independent locations
  // in laser flight line 5, measured above the 330 m world datum.
  for(const [u,v,y] of [[-46,12,19.39],[-39,3,8.66],[-29,3,9.94],[-18,2,9.95],[-11,1,8.66],
    [-4,3,8.67],[1,4,8.68],[8,1,9.96],[17,4,9.97],[29,4,8.67],[33,-2,19.38],[38,1,19.33],[48,-3,19.39]]){
    const p=mkvWorld(u,v)
    const top=Math.max(...[hall,wing].filter(b=>inRing(...p,b.p)).map(b=>b.base+atPoint(b,...p)[0]))
    assert.ok(Math.abs(top-y)<.089,'Wrong roof at '+[u,v]+' ('+top+')')
  }
  for(const {p} of mkvCanopies)for(const [a,,w,yaw] of segments(p,true)){
    for(let d=0;d<w;d+=.181)assert.ok(inRing(...mkvWorld(...local(...a,yaw,d,0)),hall.p))
  }
})

test('the MKV stair treads are visible and align with the walking surface at both entrances',()=>{
  const m=new Batch()
  mkvSite({plan,physics:{outdoor:new Bounds()},gfx:labels,add(x,z,draw){draw(m)}})
  const tops=[]
  for(let i=0;i<m.indices.length;i+=3){
    const indices=m.indices.slice(i,i+3)
    if(!indices.every(k=>m.normals[3*k+1]>.99))continue
    const p=indices.map(k=>mkvLocal(m.positions[3*k],m.positions[3*k+2]))
    tops.push({p,y:m.positions[3*indices[0]+1]})
  }
  let held=0
  for(const [a,b,u,v] of [[61.13,-.236,72.06,-.236],[61.13,3.16,72.06,3.16],
    [66.436,-.236,66.436,-4.38],[-11.53,-3.34,-11.53,-11.96]]){
    for(let t=.004;t<1;t+=.018){
      const x=a+(u-a)*t,z=b+(v-b)*t,p=mkvWorld(x,z),y=phys.height(...p)
      const actual=tops.filter(q=>inRing(x,z,q.p)).map(q=>q.y)
      assert.ok(actual.some(h=>Math.abs(h-y)<.104),'Invisible step at '+[x,z])
      assert.ok(ground.at(...p)<y+.026,'Earth above step at '+[x,z])
      held++
    }
  }
  assert.ok(held>200)
})

test('both sides of the MKV steps, courtyard flight and cross-building route work in both directions',()=>{
  const l=where('MKV'),r=interior(l)
  assert.equal(l.doors.length,3)
  const exterior=world=>{world.outdoor=phys.outdoor;world.vehicles=phys.vehicles}
  const paths=[
    [[76,-.202],[72,-.202],[66,-.202],[55,-.437],[49,-.43],[46,-.472]],
    [[76,3.08],[72.61,3.08],[65.21,3.08],[58.25,3.08],[55.9,-.384],[45.7,-.392]],
    [[-11.49,-14.384],[-11.49,-8.619],[-11.49,-5.008],[-11.49,1.124]],
    [[-66.186,2.248],[-49.968,1.92]],
    [[52.907,-3.665],[66.469,-3.665],[66.469,-.026],[46.817,-.596]],
    [[58.596,8.417],[58.597,-.367],[46.613,-.514]],
    [[-51.324,1.884],[-33.015,1.841],[-12.361,1.624],[-7.43,.489],
      [4.015,.488],[18.701,1.342],[28.415,1.16],[35.576,-1.736],[46.501,-.942]],
    [[-48.435,1.949],[-48.327,7.821],[-52.227,8.121],[-52.419,11.318],[-44.413,11.677]]
  ]
  for(const path of paths){
    const route=path.map(([u,v])=>[u,v,...r.inside(u,v)?[l.b.id,1]:[]])
    walk(route,1,exterior)
    walk(route.reverse(),1,exterior)
  }
})

test('MKV desks, seating, games and laundry are accessible from all three doors',()=>{
  const r=interior(where('MKV')),nav=navigation(r,.151),list=actions(r)
  assert.equal(new Set(nav.targets.map(p=>nav.component(p,.296))).size,1)
  assert.ok(nav.components[nav.main]>770)
  assert.ok(list.filter(p=>p.seat!==undefined).length>=43)
  assert.equal(list.filter(p=>p.motion==='foosball').length,2)
  assert.equal(list.filter(p=>p.motion==='pool').length,2)
  assert.equal(list.filter(p=>p.label==='Serve at table tennis').length,2)
  assert.equal(list.filter(p=>p.label==='Start the dryer').length,2)
  for(const {point:p,positions} of approaches(r,list,.152)){
    assert.ok(positions.length>=(p.seat===undefined?32:5),p.label)
    if(p.motion)assert.ok(!r.barriers.blocked(p.x,p.y+.111,p.z,.29,1.742),p.label)
  }
  const printer=list.find(p=>p.label==='Print an MKV map'),page=r.group.getObjectByName('Community centre printout')
  for(let j=0;j<2;j++){
    printer.run(()=>{})
    r.activity.tick(.52,{})
    const z=page.position.z
    r.activity.tick(1.173,{})
    assert.ok(page.visible&&page.position.z>z+.19)
    r.activity.tick(2.01,{})
    assert.ok(!page.visible)
  }
})
