import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three'
import {Batch} from '../src/mesh.ts'
import {westPerimeter} from '../src/west-perimeter.ts'
import {geometry} from '../tools/survey/sight.mjs'
import {inRing} from '../src/geo.ts'
import {populate} from '../src/stalls.ts'
import {Walker,Physics} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Interiors} from '../src/interiors.ts'
import {Life} from '../src/life.ts'
import {garagePoint as at,garageLocal,heightsParking,heightsLot,shuttle,heightStep,westStep,openUmbrella,garageCeiling,
  heightsDeck,heightsTower,heightsCentre,heightsRoof,heightsTerrace,heightsBase,loftY} from '../src/west-heights-plan.ts'
import {heightsSurvey} from '../tools/west-heights-survey.mjs'
import {approaches,seats} from '../tools/survey/seat-check.mjs'
import {plan,phys,site,labels} from './world.mjs'

test('the three wings and garage agree with separate south and west photographs',()=>{
  const tower=plan.layouts.find(l=>l.b.id===heightsTower).b
  const deck=plan.layouts.find(l=>l.b.id===heightsDeck).b
  assert.equal(tower.levels,9)
  assert.equal(deck.levels,1)
  assert.equal(deck.city.ground.rings.length,2)
  assert.ok(Math.abs(tower.base+tower.h-heightsRoof)<.015)
  assert.ok(Math.abs(tower.base+tower.lifted-heightsTerrace)<.015)
  assert.ok(Math.abs(deck.base+deck.h-heightsTerrace)<.015)
  const photos=heightsSurvey()
  assert.equal(photos.length,2)
  for(const view of photos){
    assert.ok(view.rms<7.2&&view.heldRms<8.3,view.name)
    assert.ok(view.heldResiduals.length>=3)
    assert.ok(view.heldResiduals.every(p=>Math.hypot(...p)<10.25))
  }
})

function start([u,v],initial=0){
  const p=new Walker(),[x,z]=at(u,v)
  phys.walkY=initial
  p.teleport(x,phys.height(x,z),z,0)
  return p
}

function walk(p,path,run=false){
  for(const point of path){
    const [x,z]=at(...point)
    const margin=run?.235:.065
    const frames=Math.ceil(60*(Math.hypot(x-p.x,z-p.z)*.75+1))
    for(let i=0;i<frames;i++){
      if(Math.hypot(p.x-x,p.z-z)<margin)break
      const yaw=Math.atan2(p.x-x,p.z-z)
      const prev=p.y
      p.tick(1/60,{right:0,forward:1,run,jump:false},yaw,phys)
      assert.ok(Math.abs(prev-p.y)<(run?.148:.111),'Step near '+garageLocal(p.x,p.z))
      assert.ok(phys.roof(p.x,p.z,p.y)>p.y+1.885,'Ceiling near '+garageLocal(p.x,p.z))
    }
    assert.ok(Math.hypot(p.x-x,p.z-z)<margin,'Stopped at '+garageLocal(p.x,p.z)+' heading to '+point)
  }
}

const foyer=[[-39,14.813],[-15.946,14.813],[-15.946,11.245],[-8.112,11.245],
  ...Array.from({length:16},(_,i)=>heightStep(i/15)),[-2.277,5.178]]
const terrace=[[-47.407,-11.924],westStep(0),westStep(1),[-41.464,-14.417],
  [-39.214,-14.439],[-37.442,-16.21],[-23.234,-16.143]]
const drive=[[-45,14.724],[-16.681,14.724],[-16.681,-10.972],[-41.944,-10.972],[-45,-10.221]]

test('walk and run up both staircases, return and cross beneath the terrace',()=>{
  for(const run of [false,true]){
    for(const [points,top] of [[foyer,loftY],[terrace,heightsTerrace],[drive,undefined]]){
      const p=start(points[0])
      walk(p,points.slice(1),run)
      if(top)assert.ok(Math.abs(p.y-top)<.011)
      else assert.ok(p.y<1)
      walk(p,points.toReversed().slice(1),run)
      assert.ok(p.y<1)
    }
  }
})

test('the roof garden and driveway share a footprint with independent clearance and interactions',()=>{
  const pos=[-35.972,-11.852]
  const cam=new Chase(),life=new Life(),rooms=new Interiors(phys,labels),crowd={selected:[]}
  const shade=site.group.getObjectByName('Waterloo Heights parasol')
  const [x,z]=at(...openUmbrella)
  const p=start(pos)
  const yaw=Math.atan2(p.x-x,p.z-z)
  cam.place(yaw,.134)
  assert.ok(Math.abs(p.y-heightsBase)<.032)
  assert.equal(phys.roof(p.x,p.z,p.y),garageCeiling)
  assert.ok(phys.cameraLimit(p.x,p.y+1.53,p.z,0,1,0,4)<1.05)
  for(let i=0;i<=66;i++){
    p.tick(1/60,{right:0,forward:0,run:false,jump:i===0},yaw,phys)
    assert.ok(p.y+1.85<=garageCeiling+.001)
    assert.equal(life.offer(p,cam,rooms,site,crowd),undefined)
  }
  const q=start(terrace[0])
  walk(q,[...terrace.slice(1,6),[-35.972,-16.21],pos])
  assert.equal(q.y,heightsTerrace)
  assert.ok(phys.cameraLimit(q.x,q.y+1.53,q.z,0,1,0,4)>3.9)
  const visit=()=>life.offer(q,cam,rooms,site,crowd)
  for(const label of ['Close parasol','Open parasol']){
    assert.equal(visit()?.label,label)
    const old=shade.scale.x
    life.act(q,cam,rooms,site,crowd,{})
    for(let i=0;i<96;i++){
      q.elapsed+=1/60
      site.tick(1/60,q)
      const {x,y,z}=shade.scale
      assert.ok(Math.abs(x*x+y*y-1)<1e-6&&x===z)
      if(i===30)assert.ok(x>.25&&x<.87)
    }
    assert.ok(Math.abs(shade.scale.x-old)>.79)
  }
  assert.equal(visit()?.label,'Close parasol')
})

test('the automatic glass doors open before the sill, close behind the visitor and leave access to all three pairs of lounge chairs',()=>{
  const leaves=site.group.getObjectByName('Waterloo Heights entrance').children.slice(1)
  const p=start([-16,11.245])
  for(let j=0;j<72;j++)site.tick(1/60,p)
  const approach=v=>walk(p,[[v,11.245]])
  for(const v of [-16,-12,-8,-5,-8,-12,-16]){
    approach(v)
    for(let j=0;j<45;j++)site.tick(1/60,p)
    for(const leaf of leaves){
      const open=Math.abs(leaf.position.x)>1.44
      assert.equal(open,v===-12||v===-8)
    }
  }
  const local=seats.filter(q=>{
    const [u,v]=garageLocal(q.x,q.z)
    return u>=-41&&u<=1&&v>=-18&&v<=16.1
  })
  assert.equal(local.filter(q=>q.y===heightsTerrace).length,4)
  assert.equal(local.length,10)
  const lower=start([-8.108,11.245])
  walk(lower,[[-4.651,10.222],[-4.651,5.801]])
  assert.ok(lower.y<1)
  assert.ok(Math.abs(phys.roof(lower.x,lower.z,lower.y)-(loftY-.211))<.001)
  const before=phys.walkY
  for(const q of approaches(local))assert.ok(q.approach,'No standing room for '+[q.x,q.y,q.z])
  assert.equal(phys.walkY,before)
})

test('the drawn stairs have headroom and a clear view across the two-storey lobby',()=>{
  const m=new Batch()
  for(const l of plan.layouts){
    if(l.b.id===heightsDeck||l.b.id===heightsTower)westPerimeter(m,l,2,labels)
  }
  const [x,z]=heightsCentre
  const cell=site.cells.get(Math.floor(x/56)*256+Math.floor(z/56))
  for(const run of cell.work)run(m)
  const trace=geometry([{m,y:0}])
  const point=(u,v,y)=>{
    const [a,b]=at(u,v)
    return new Vector3(a,y,b)
  }
  for(let i=1;i<=9;i++){
    const u=-1-i*.85
    assert.ok(!trace(point(u,5.437,5.076),point(u,10.735,5.076),.002),'Blocked balcony view at '+u)
  }
  const sample=(u,v,h)=>{
    const top=point(u,v,h+1.89)
    const low=point(u,v,h+.183)
    assert.ok(!trace(low,top,.001),'Headroom at '+[u,h,v])
  }
  for(let i=0;i<=96;i++){
    const t=i/96
    sample(...heightStep(t),.903+(loftY-.903)*t)
    sample(...westStep(t),.669+(heightsTerrace-.669)*t)
    sample(-5.37+3.17*t,5.887,.903)
    sample(-5.37+3.17*t,5.181,loftY)
    sample(-41.7+21.66*t,-10.973,heightsBase)
    sample(-41.3+20.73*t,-16.147,heightsTerrace)
  }
})

test('the surveyed Dietz court, shuttle and covered driveway leave a continuous path',()=>{
  const lot=plan.data.areas.find(q=>q.lot===heightsLot)
  const rows=plan.data.parking.filter(q=>q.lot===heightsLot)
  assert.deepEqual(rows.map(q=>q.n),[12,8,1])
  assert.ok(rows[2].w>4.25)
  const parked=site.cars.filter(q=>inRing(q.x,q.z,lot.p))
  assert.ok(parked.length>=14)
  const [x,z]=heightsParking(shuttle.u,shuttle.v)
  assert.ok(phys.blocked(x,plan.terrain.at(x,z)+.74,z))
  const local=points=>points.map(q=>garageLocal(...heightsParking(...q)))
  const loop=[
    ...local([[-8.222,.419],[5.257,10.211],[5.641,11.867],[8.799,17.31],[16.666,16.666],
      [27.069,16.429],[36.927,16.092],[37.089,20.573],[37.918,22.881],[39.423,25.654]]),
    [-40.123,14.675],[-15.3,14.679],[-15.3,-11.01],[-41.74,-11.01],
    ...local([[54.674,6.716],[48.068,8.729],[43.432,11.232],[36.927,16.092],
      [16.666,16.66],[8.799,17.31],[5.641,11.867],[5.257,10.211],[-8.222,.419]])
  ]
  for(const path of [loop,loop.toReversed()])walk(start(path[0]),path.slice(1),true)
})

test('a revised retirement home forecourt cannot move the Health building’s parked vehicles',()=>{
  const other=133945891
  const lot=plan.data.areas.find(q=>q.lot===other)
  const banks=id=>plan.data.parking.filter(q=>q.lot===id)
  function parked(parking){
    const alt=Object.assign(Object.create(plan),{data:{...plan.data,parking}})
    return populate({plan:alt,physics:new Physics(alt),add(){}})
      .filter(c=>inRing(c.x,c.z,lot.p)).map(c=>[c.x,c.z,c.a,c.body,c.coat])
  }
  const original=parked(banks(other))
  assert.ok(original.length>25)
  assert.deepEqual(parked(banks(heightsLot).concat(banks(other))),original)
})
