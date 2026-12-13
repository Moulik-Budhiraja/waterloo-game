import {universityFront} from '../src/city-university-front.ts'
import {courtTenants,courtPoint,gols,lettings,printShop,ye} from '../src/city-court-plan.ts'
import {arcade,universityTenants} from '../src/city-university-plan.ts'
import {walk} from './routes.mjs'
import {COURT,LINDEN} from '../src/city-linden-plan.ts'
import {SAGE_FIVE,lesterId,lesterUnit,lesterTenants} from '../src/city-lester-plan.ts'
import {streetReturn,streetReturnGlass} from '../src/city-lester-front.ts'
import {squareTenants,MYUNG,PARCEL,KEN,TAHINI,HEYTEA,HOOLAND,BLAIR,ELORA} from '../src/city-square-plan.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Ray,Vector3,Matrix4} from 'three'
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

test('Phillip Square leases are below the surveyed first band and face the sidewalk',()=>{
  const titles=new Districts(plan,[])
  const centres=new Map([[MYUNG,-14.78],[PARCEL,-2.52],[KEN,12.2],[TAHINI,15.4],[HEYTEA,5.31]])
  for(const id of [BLAIR,ELORA]){
    const tower=plan.layouts.find(l=>l.b.id===id).b
    assert.equal(tower.city.retail.length,3)
    const level=tower.city.stores,row=level.rows[0]
    assert.ok(Math.abs(level.h+.202-4.52)<.076)
    assert.ok(Math.abs(row.w-39.83)<.132)
    for(const suite of tower.city.retail){
      const l=where(suite),e=l.edges[0],t=streetTenants.find(t=>t.id===suite)
      const m=new Batch(),poster=legible(),name=l.b.name
      assert.ok(Math.abs(l.b.base+l.b.h-tower.base-level.h)<.018,name)
      m.frame(e.x,l.b.base,e.z,e.yaw,()=>streetFront(m,new Batch(),l,e,poster,t))
      assert.ok(poster.labels.some(q=>q.text===t.sign),name)
      poster.verify()
      const d=l.doors[0]
      const [u]=local(0,0,-row.yaw,d.x-row.x,d.z-row.z)
      if(centres.has(suite))assert.ok(Math.abs(u-centres.get(suite))<.69,name)
      for(let v=.32;v<3.53;v+=.28){
        const [x,z]=local(d.x,d.z,d.yaw,0,v)
        assert.equal(titles.title(x,z),name)
        assert.notEqual(ground.surface(x,z),1,name+' enters from lawn')
        assert.ok(!phys.blocked(x,ground.at(x,z)+.12,z,.27),name+' blocked by a column')
      }
    }
  }
  assert.ok(Math.abs(winding(where(HOOLAND).b.p)+1528*.09290304)<.061)
})

test('the Phillip Square dining rooms and parcel counter have clear aisles',()=>{
  for(const {id,name} of squareTenants){
    const l=where(id),r=interior(l)
    for(const m of [r.m,r.glass])assert.ok(m.positions.every(x=>Math.abs(x)<14),name)
    assert.deepEqual(surveyRoom(l,plan).outside,[])
    const options=approaches(r)
    assert.equal(options.length,id===PARCEL?1:2,name)
    for(const option of options)assert.ok(option.positions.length>=20,option.point.label)
    const seats=actions(r).filter(a=>a.seat!==undefined)
    if(id!==PARCEL)assert.ok(seats.length>=10,name)
    for(const q of approaches(r,seats,.18))assert.ok(q.positions.length,name+' at '+q.centre)
    if(id!==PARCEL)continue
    const label=r.group.getObjectByName('Shipping label')
    const point=options[0].point
    for(let i=0;i<2;i++){
      const notes=[]
      point.run((...q)=>notes.push(q))
      assert.equal(notes.length,3)
      r.activity.tick(.62,{})
      assert.ok(label.scale.z>.9)
      r.activity.tick(1,{})
      assert.ok(label.scale.z<.04)
    }
    new Interiors(phys,labels).unload(r)
    assert.equal(label.parent,null)
  }
})

test('the Lester corner podium has level balconies above the sloping clinic and cafe entrances',()=>{
  const b=plan.layouts.find(l=>l.b.id===SAGE_FIVE).b
  const {rings,h,rows}=b.city.stores
  assert.equal(b.city.retail.length,14)
  assert.equal(rows.length,2)
  assert.equal(rings.length,1)
  assert.ok(where(lesterId(101)).b.base-where(lesterId(109)).b.base>1.88)
  let area=-winding(rings[0])
  const published=new Map([[111,810],[115,1550],[103,1200]])
  const titles=new Districts(plan,[])
  for(const t of lesterTenants){
    const l=where(t.id),e=l.edges[0],n=lesterUnit(t.id),d=e.door
    const size=-winding(l.b.p)
    area+=size
    if(published.has(n))assert.ok(Math.abs(size-published.get(n)*.09290304)<.393,t.name)
    assert.ok(Math.abs(l.b.base+l.b.h-b.base-h)<.012,t.name)
    const m=new Batch(),poster=legible()
    m.frame(e.x,l.b.base,e.z,e.yaw,()=>streetFront(m,new Batch(),l,e,poster,t))
    if(n===111){
      const q=l.edges[1]
      assert.ok(streetReturn(t.id,1))
      m.frame(q.x,l.b.base,q.z,q.yaw,()=>streetReturnGlass(m,new Batch(),l,q,poster))
    }
    poster.verify()
    assert.ok(poster.labels.find(s=>s.text===t.sign),t.name)
    for(let v=.32;v<3.13;v+=.239){
      const [x,z]=local(d.x,d.z,d.yaw,0,v),y=ground.at(x,z)
      assert.equal(titles.title(x,z),t.name)
      assert.notEqual(ground.surface(x,z),1,t.name)
      assert.ok(!phys.blocked(x,y+.117,z,.284),t.name)
      assert.ok(Math.abs(y-ground.at(...local(d.x,d.z,d.yaw,0,v+.15)))<.018,t.name)
    }
  }
  assert.ok(Math.abs(area+winding(b.p))<.048,'Party walls must leave neither gaps nor double coverage')
})

test('the shops on Lester and Hickory have clear service, dining and waiting areas',()=>{
  for(const t of lesterTenants){
    const l=where(t.id),r=interior(l),n=lesterUnit(t.id)
    assert.deepEqual(surveyRoom(l,plan).outside,[])
    for(const m of [r.m,r.glass])assert.ok(m.positions.every(x=>Math.abs(x)<16),t.name)
    const service=approaches(r)
    assert.equal(service.length,[101,103,108,109,114].includes(n)?1:2,t.name)
    for(const q of service)assert.ok(q.positions.length>=20,q.point.label)
    const seats=actions(r).filter(q=>q.seat!==undefined)
    if(![113,114,115].includes(n))assert.ok(seats.length,t.name)
    for(const q of approaches(r,seats,.18))assert.ok(q.positions.length>=3,t.name+' seat '+q.centre)
    const item={101:'Vanity lights',103:'Ringing phone',109:'Ticket',114:'Carousel music box'}[n]
    if(!item)continue
    const model=r.group.getObjectByName(item)
    assert.ok(model,t.name)
    const notes=[],before=JSON.stringify([model.visible,model.position,model.rotation])
    service[0].point.run((...args)=>notes.push(args))
    r.activity.tick(.227,{})
    assert.ok(notes.length>0)
    assert.notEqual(JSON.stringify([model.visible,model.position,model.rotation]),before)
    new Interiors(phys,labels).unload(r)
    assert.equal(model.parent,null)
  }
})

test('Linden Square shares two public floors, a continuous stair and separate street doors',()=>{
  const l=where(COURT),tower=plan.layouts.find(q=>q.b.id===LINDEN)
  assert.equal(l.b.publicLevels,2)
  assert.deepEqual(l.doors.map(d=>d.edge),[0,4])
  const area=tower.b.city.stores.rings.reduce((n,p)=>n+winding(p),0)+winding(l.b.p)
  assert.ok(Math.abs(area-winding(tower.b.p))<.001)
  const first=interior(l)
  for(const d of l.doors){
    const line=[-2.51,-.97,1.34].map((v,i)=>{
      const p=first.toRoom(local(d.x,d.z,d.yaw,0,v))
      return i===2?p:[...p,COURT,1]
    })
    walk(line,1)
    walk(line.reverse(),1)
  }
  const stair=[[-6.733,10.561,1],[-5.583,9.646,1],[-5.207,5.699,1],[-3.612,5.388,1],
    [-3.628,4.022,1],[-8.818,4.022,1],[-8.818,-1.971,2],[-2.654,-1.997,2],[2.875,-2.173,2],
    [3.614,7.686,2],[4.879,10.665,2],[8.698,10.518,2]].map(([x,z,n])=>[x,z,COURT,n])
  walk(stair)
  walk(stair.reverse())
  for(const r of [first,interior(l,2)]){
    assert.deepEqual(r.lift.stops,[1,2])
    const seats=actions(r).filter(p=>p.seat!==undefined)
    const points=approaches(r)
    assert.equal(points.length,r.ground?6:4)
    assert.ok(seats.length>32)
    for(const {point,positions} of points)assert.ok(positions.length>=22,point.label)
    for(const {centre,positions} of approaches(r,seats))assert.ok(positions.length>=3,'chair '+centre)
  }
})

test('the seven 140 University units connect their street doors to every public seat and counter',()=>{
  for(const [i,t] of universityTenants.entries()){
    const l=where(t.id),r=interior(l)
    assert.equal(l.b.shop,t.name)
    assert.equal(l.doors.length,t.doors.length)
    for(const d of l.doors){
      const path=[-2.267,-1.031,1.274].map((s,j)=>[...r.toRoom(local(d.x,d.z,d.yaw,0,s)),...j===2?[]:[t.id,1]])
      walk(path,1)
      walk(path.reverse(),1)
    }
    assert.deepEqual(surveyRoom(l,plan).outside,[])
    const seats=actions(r).filter(p=>p.seat!==undefined)
    assert.ok(seats.length>=[17,50,25,0,13,0,150][i],t.name)
    for(const {centre,positions} of approaches(r,seats))assert.ok(positions.length>=3,t.name+' chair '+centre)
    const points=approaches(r)
    assert.equal(points.length,[3,2,2,6,2,52,4][i])
    for(const {point,positions} of points)assert.ok(positions.length>=16,t.name+' '+point.label)
  }
})

test('each claw can miss, lift a prize, drop it into the hatch and return to idle',()=>{
  const r=interior(where(arcade)),points=approaches(r),seen=new Set()
  const rails=r.group.getObjectByName('Crane rail'),toys=r.group.getObjectByName('Gold plush')
  function position(mesh,i){
    const m=new Matrix4()
    mesh.getMatrixAt(i,m)
    return new Vector3().setFromMatrixPosition(m)
  }
  for(const {point,positions,centre} of points){
    const [u,v]=positions[Math.floor(positions.length/2)],[x,z]=r.world(u,v)
    const notes=[],press=()=>point.run((...args)=>notes.push(args)),tick=t=>r.activity.tick(t,{x,z})
    const i=Array.from({length:rails.count},(_,k)=>k).find(k=>{
      const p=position(rails,k)
      return Math.hypot(p.x-centre[0],p.z-centre[1])<.46
    })
    assert.ok(Number.isInteger(i)&&!seen.has(i))
    seen.add(i)
    for(const grab of [false,true]){
      press()
      for(let j=0;j<180;j++){
        tick(.021)
        if((point.label==='Drop now')===grab)break
      }
      assert.equal(point.label,grab?'Drop now':'Drop the claw')
      press()
      tick(1.397)
      assert.equal(position(toys,i).y>1.49,grab)
      tick(1.117)
      assert.equal(point.label,grab?'Prize won!':'Missed it')
      assert.ok(Math.abs(position(toys,i).y-(grab?.239:.953))<.004)
      tick(.661)
      assert.equal(point.label,'Start the claw')
      assert.ok(Math.abs(position(toys,i).y-.953)<.004)
    }
    assert.ok(notes.length>=8)
    press()
    r.activity.tick(.029,{x:x+5,z})
    assert.equal(point.label,'Start the claw')
  }
  assert.equal(seen.size,52)
})

test('all 150 University doors open onto the covered walk with usable counters and seats',()=>{
  for(const [i,t] of courtTenants.entries()){
    const l=where(t.id),r=interior(l)
    assert.equal(l.b.shop,t.name)
    assert.equal(l.doors.length,t.doors.length)
    for(const d of l.doors){
      const path=[-2.214,-1.089,1.389].map((s,j)=>[...r.toRoom(local(d.x,d.z,d.yaw,0,s)),...j===2?[]:[t.id,1]])
      walk(path,1)
      walk(path.reverse(),1)
      for(const v of [.429,.91,1.41,1.991]){
        const [x,z]=local(d.x,d.z,d.yaw,0,v)
        assert.ok(!phys.blocked(x,ground.at(x,z)+.177,z,.29),t.name+' exterior')
        assert.ok([2,3,4,5,8].includes(ground.surface(x,z)),t.name+' paving')
      }
    }
    assert.deepEqual(surveyRoom(l,plan).outside,[])
    const seats=actions(r).filter(p=>p.seat!==undefined)
    assert.ok(seats.length>=[21,3,38,23,0,55,25,24,40,20,20,22,2][i],t.name)
    for(const {centre,positions} of approaches(r,seats))assert.ok(positions.length>=3,t.name+' chair '+centre)
    const points=approaches(r)
    assert.equal(points.length,[3,1,2,2,2,5,3,3,2,2,2,2,2][i],t.name)
    for(const {point,positions} of points)assert.ok(positions.length>=15,t.name+' '+point.label)
  }
})

test('the two exits at Gol’s connect through the noodle bar both ways',()=>{
  const r=interior(where(gols)),[west,east]=r.entrances
  const path=[[west[0],west[1]+1.663],[west[0],9.316,gols,1],[-.907,7.212,gols,1],
    [-.906,-6.917,gols,1],[east[0],-8.932,gols,1],[east[0],east[1]-1.617]]
  walk(path,1)
  walk(path.reverse(),1)
})

test('the print counter, steamer and apartment model animate and reset for another visit',()=>{
  const exercise=(id,label,names,observe)=>{
    const r=interior(where(id)),p=actions(r).find(p=>p.label===label)
    assert.ok(p?.run)
    const parts=names.map(name=>r.group.getObjectByName(name))
    assert.ok(parts.every(Boolean))
    const notes=[],tick=t=>r.activity.tick(t,{x:p.x,z:p.z})
    for(let j=0;j<2;j++){
      p.run((...args)=>notes.push(args))
      observe(parts,tick,j)
      tick(5)
    }
    assert.ok(notes.length>=4)
  }
  exercise(printShop,'Print a test page',['Scanner beam','Printed page'],([lamp,sheet],tick)=>{
    tick(.39)
    assert.ok(lamp.visible&&!sheet.visible)
    tick(1.21)
    assert.ok(!lamp.visible&&sheet.visible&&sheet.position.z>0)
    tick(1.711)
    assert.ok(!sheet.visible)
  })
  exercise(printShop,'Weigh a parcel',['Parcel on scale','Scale readout'],([box,dial],tick)=>{
    tick(.571)
    assert.ok(box.position.y>1.64&&!dial.visible)
    tick(.954)
    assert.ok(box.position.y<1.38&&dial.visible)
  })
  exercise(ye,'Lift the steamer lid',['Steamer lid','Steam'],([lid,steam],tick)=>{
    tick(.631)
    assert.ok(lid.rotation.x< -1&&steam.visible)
    tick(1.634)
    assert.ok(!lid.rotation.x&&!steam.visible)
  })
  exercise(lettings,'Turn the building model',['Leasing office model'],([tower],tick,j)=>{
    tick(.975)
    assert.equal(tower.rotation.y,(j+1)*Math.PI/2)
  })
})

test('the 150 University frontage has two bus shelters, an unobstructed sidewalk and cycle stands',()=>{
  const dist=(p,u,v)=>{const [x,z]=courtPoint(u,v);return Math.hypot(p[0]-x,p[1]-z)}
  for(const u of [-53.251,-40.746])assert.ok(data.streetPlan.posts.some(p=>p[3]==='shelter'&&dist(p,u,28.166)<.393))
  for(const u of [-76.07,-72.66])assert.ok(data.props.some(p=>p[2]==='rack'&&dist(p,u,23.2)<.55))
  for(let u=-81;u<-27;u+=.618){
    const [x,z]=courtPoint(u,26.472)
    assert.ok(!phys.blocked(x,ground.at(x,z)+.227,z,.283),'sidewalk '+u)
    assert.ok([2,3,4].includes(ground.surface(x,z)),'paving '+u)
    assert.ok(!data.trees.some(t=>t[2]>5.1&&dist(t,u,26.472)<3.991),'removed tree row '+u)
  }
})

test('Campus Court door openings and sign centres follow the photographed lease bays',()=>{
  // Door jambs and wordmark midpoints, in photo pixels. Resolve each
  // against its own bay, so the references need no shared scale.
  // BK extends beyond the right edge. Its two-metre entrance gives scale.
  for(const [k,bay,door,text,x0,x1] of [
    // https://s9.localdatacdn.com/on/waterloo/6630176/original/a1uTbNTqzw.jpg
    [11,[62,735],[370,488],264,0,780],
    // https://s7.localdatacdn.com/on/waterloo/5254028/original/9M6UWHtvYW.jpg
    [10,[14,582],[211,269],492,-20,638],
    // https://cdn7.localdatacdn.com/on/waterloo/6495272/original/DjdXvXn8md.jpg
    [3,[0,630],[381,478],312,0,654],
    // https://s7.localdatacdn.com/on/waterloo/5248234/original/lMjB1HwNZ6.jpg
    [5,[270,1027],[347,396],390,270,1027]
  ]){
    const t=courtTenants[k],l=where(t.id),e=l.edges.find(q=>q.door)
    const [a,b]=bay,span=b-a
    for(const [i,j] of [[-1,0],[1,1]]){
      const actual=(e.door.t+i*e.door.w/2)/e.length
      assert.ok(Math.abs(actual-(door[j]-a)/span)<.045,t.name+' jamb')
    }
    let centre
    universityFront(new Batch(),new Batch(),l,e,{sign(_m,word,x){if(word===t.sign)centre=x/e.length+.5}})
    assert.ok(Math.abs(centre-(text-x0)/(x1-x0))<.065,t.name+' sign')
  }
})
