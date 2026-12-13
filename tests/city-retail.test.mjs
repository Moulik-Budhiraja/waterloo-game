import test from 'node:test'
import assert from 'node:assert/strict'
import {Ray,Vector3} from 'three'
import {data,plan,phys,ground,interior,where,labels} from './world.mjs'
import {approaches,actions} from './activity.mjs'
import {fuelPoint,fuelYaw,gasBars,wash,PHILLIP_WASH,PHILLIP_SHELL,PETRO_TIMS,streetTenants,ICON,iconUnit} from '../src/city-retail-plan.ts'
import {local,distSq,segments,winding,inRing} from '../src/geo.ts'
import {forecourts} from '../src/city-fuel.ts'
import {streetFront} from '../src/city-retail-front.ts'
import {iconPortal,passageFrame} from '../src/city-passages.ts'
import {Districts} from '../src/districts.ts'
import {Interiors} from '../src/interiors.ts'
import {surveyRoom} from '../tools/shops-check.mjs'
import {Batch} from '../src/mesh.ts'
import {vWorld} from '../src/west-plan.ts'

test('both Columbia stations have walk-in tills, marked customer parking and clear vehicle lanes',()=>{
  for(const [id,name,n] of [[PHILLIP_SHELL,'Shell Select',3],[PETRO_TIMS,'Tim Hortons',4]]){
    const l=where(id)
    assert.equal(l.b.shop,name)
    const points=approaches(interior(l))
    assert.equal(points.length,n)
    for(const a of points)assert.ok(a.positions.length>=10,a.point.label)
  }
  const bays=data.parking.filter(b=>b.lot===PHILLIP_SHELL||b.lot===PETRO_TIMS)
  assert.equal(bays.reduce((n,b)=>n+b.n,0),17)
  assert.equal(bays.flatMap(b=>b.hatch||[]).length,1)
  assert.equal(bays.flatMap(b=>b.access||[]).length,2)
  const lane=(x,z,yaw,u,d)=>{
    for(let k=-d;k<=d;k+=.16){
      const [a,b]=local(x,z,yaw,u,k)
      const y=ground.at(a,b)
      assert.ok(!phys.blocked(a,y+.128,b,1.056,2.276),'Obstructed lane at '+[a,b])
      assert.notEqual(ground.surface(a,b),1)
      assert.ok(Math.abs(y-ground.at(...local(x,z,yaw,u,k+.17)))<.17*.097)
    }
  }
  for(const bar of gasBars){
    assert.equal(where(bar.id),undefined)
    const tracks=bar.shop===PHILLIP_SHELL?[-13.913,-4.58,4.622,13.629]:[-5.69,-.231,6.205]
    for(const u of tracks)lane(...fuelPoint(bar.u,bar.v),bar.yaw,u,bar.d*.5+2.38)
  }
  assert.equal(where(PHILLIP_WASH),undefined)
  lane(...fuelPoint(wash.u,wash.v),fuelYaw+Math.PI/2,0,wash.w*.5+2.85)
})

function legible(){
  const labels=[]
  const sign=(m,text,x,y,z,w,h,a=0)=>{
    const origin=new Vector3(...m.world(x,y,z))
    const outward=new Vector3(...m.world(x+Math.sin(a),y,z+Math.cos(a))).sub(origin)
    labels.push({m,text,w,ray:new Ray(origin,outward)})
  }
  const verify=()=>{
    const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
    for(const {m,text,ray} of labels)for(let i=0;i<m.indices.length;i+=3){
      a.fromArray(m.positions,3*m.indices[i])
      b.fromArray(m.positions,3*m.indices[i+1])
      c.fromArray(m.positions,3*m.indices[i+2])
      if(ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<1.056){
        assert.fail('Panel obscured at '+text)
      }
    }
  }
  return {sign,verify,labels}
}

test('a driver can see both station signs from either side of the intersection',()=>{
  const poster=legible()
  forecourts({plan,physics:{outdoor:{box(){}}},gfx:{poster},add(x,z,f){f(new Batch())}})
  for(const text of ['Shell crest','PETRO-CANADA','Drive Thru','Car Wash']){
    assert.equal(poster.labels.filter(l=>l.text===text).length,2)
  }
  poster.verify()
})

test('the coffee and convenience signs fit the photographed west wall at 151 Columbia',()=>{
  const t=streetTenants.find(t=>t.id===PETRO_TIMS)
  const l=where(t.id),poster=legible()
  const e=l.edges[0],west=l.edges[1],m=new Batch()
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>streetFront(m,new Batch(),l,e,poster,t))
  // Ratio of the panel width and centre to the full wall span. Allow
  // for the oblique view of the coffee sign from the vehicle entrance.
  const wall=poster.labels.filter(q=>Math.cos(west.yaw)*q.ray.direction.z+Math.sin(west.yaw)*q.ray.direction.x>.999)
  for(const [text,centre,w] of [['Tim Hortons',285,58],['Convenience Store',349,36]]){
    const mark=wall.find(q=>q.text===text)
    const [u]=local(0,0,-west.yaw,mark.ray.origin.x-west.x,mark.ray.origin.z-west.z)
    assert.ok(Math.abs((centre-238)/173-(u/west.length+.5))<.026)
    assert.ok(Math.abs(w/173-mark.w/west.length)<.026)
  }
  poster.verify()
})

test('Village 1 loading dock has one continuous apron down its ramp',()=>{
  const curbs=data.streetPlan.curbs.flatMap(p=>[...segments(p)]).filter(([a,b])=>distSq(...vWorld(-3.5,-41.5),a,b)<12**2)
  for(let u=-11;u<=4;u+=.5)for(let v=-49;v<=-34;v+=.5){
    const [x,z]=vWorld(u,v)
    assert.ok(!curbs.some(([a,b])=>distSq(x,z,a,b)<.56**2),'Duplicate curb across the ramp at '+[x,z])
  }
})

const iconIds=Array.from({length:9},(_,i)=>iconUnit(i+1))
test('the 330 Phillip units and the passage share one continuous floor plan',()=>{
  const tower=plan.layouts.find(l=>l.b.id===ICON).b
  const q=tower.city.ground,{at}=passageFrame(q.p)
  assert.deepEqual([...tower.city.retail].sort(),iconIds)
  assert.equal(String(tower.city.number),'330')
  const rings=iconIds.map(id=>where(id).b.p)
  // Independent listing areas, in square feet. The unit by the arch has
  // the six-corner footprint of the published commercial office plan.
  for(const [index,sf] of [[1,1332],[3,1220]]){
    assert.ok(Math.abs(Math.abs(winding(rings[index]))-sf*.09290304)<.36)
  }
  assert.equal(rings[5].length,6)
  assert.ok(Math.abs(where(iconUnit(6)).size[1]-(59+8/12)*.3048)<.23)
  // A misaligned return at a tenant change is visible from the arch.
  // The other ten rings are structural piers within the through route.
  const owners=[...rings,...q.rings.slice(0,2)]
  for(let u=-4;u<22;u+=.264)for(let v=-44;v<44;v+=.279){
    if(Math.abs(v)<=iconPortal+.001)continue
    const p=at(u,v)
    const n=owners.reduce((total,r)=>total+Number(inRing(...p,r)),0)
    assert.equal(n,Number(inRing(...p,tower.p)),'Unmatched party wall near '+p)
  }
})

test('street names, door locations and signs follow the stepped Phillip storefronts',()=>{
  const districts=new Districts(plan,[])
  for(const id of iconIds){
    const l=where(id),e=l.edges[0],t=streetTenants.find(t=>t.id===id)
    assert.equal(l.b.shop,t.name)
    const m=new Batch(),poster=legible()
    m.frame(e.x,l.b.base,e.z,e.yaw,()=>streetFront(m,new Batch(),l,e,poster,t))
    const sign=poster.labels.find(s=>s.text===t.sign)
    assert.ok(sign&&sign.w/e.length>.38,t.name)
    assert.ok(Math.abs(e.door.t/e.length-t.doors[0][0])<.009,t.name)
    for(const f of [-.28,0,.28])for(const d of [1.49,4.87,8.5,11.2]){
      const p=local(e.x,e.z,e.yaw,e.length*f,d)
      assert.equal(districts.title(...p),t.name,t.name+' at '+p)
    }
    poster.verify()
  }
})

test('each Phillip counter, waiting chair and cafe seat is accessible from the street',()=>{
  for(const id of iconIds){
    const l=where(id),r=interior(l)
    const options=approaches(r)
    assert.ok(options.length>0,l.b.name)
    for(const q of options)assert.ok(q.positions.length>=20,q.point.label)
    const seats=actions(r).filter(a=>a.seat!==undefined)
    assert.ok(seats.length>0,l.b.name)
    for(const q of approaches(r,seats,.18))assert.ok(q.positions.length,l.b.name+' seat '+q.centre)
    const {outside}=surveyRoom(l,plan)
    assert.deepEqual(outside,[])
    for(const m of [r.m,r.glass]){
      // Camera collision indexes opaque and glass faces in local metres.
      assert.ok(m.positions.every(x=>Math.abs(x)<22),l.b.name)
    }
  }
})

test('eyewear display, bell and barber pole respond repeatedly and release when leaving',()=>{
  const rooms=new Interiors(phys,labels)
  for(const [n,name] of [[1,'Rotating eyewear stand'],[6,'Reception bell'],[8,'Counter barber pole']]){
    const r=interior(where(iconUnit(n))),item=r.group.getObjectByName(name)
    const activate=actions(r).find(p=>p.run)
    const state=()=>n===6?item.position.y:item.rotation.y
    const notes=[]
    for(let i=0;i<2;i++){
      const before=state()
      activate.run((...args)=>notes.push(args))
      r.activity.tick(.107,{})
      assert.equal(before!==state(),n!==8||i===0,name)
      for(let j=0;j<45;j++)r.activity.tick(1/60,{})
    }
    assert.ok(notes.length>=2&&notes.every(([hz,vol,d])=>hz>50&&vol>0&&vol<.1&&d>0),name)
    const released=[]
    for(const object of [item.geometry,item.material])object.addEventListener('dispose',()=>released.push(object))
    rooms.unload(r)
    assert.equal(released.length,2,name)
    assert.equal(item.parent,null,name)
  }
})
