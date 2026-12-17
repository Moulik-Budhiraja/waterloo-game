import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,DoubleSide,MeshLambertMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BikeCage,cage,cageAsset,cageGrade,cageId,cageLocal,cagePoint} from '../src/bike-cage.ts'
import {Architecture} from '../src/buildings.ts'
import {envLocal} from '../src/environment-plan.ts'
import {floorType} from '../src/sound.ts'
import {Walker} from '../src/physics.ts'
import {data,ground,phys,plan,site,where} from './world.mjs'
import {walk} from './routes.mjs'

const raw=readFileSync(new URL('../public/assets/'+cageAsset,import.meta.url))
const asset=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const material=new MeshLambertMaterial({side:DoubleSide})
const layout=plan.layouts.find(l=>l.b.id===cageId)
const model=new BikeCage(site,material);model.adopt(asset.scene)
const part=name=>model.group.children.find(o=>o.name===name)

test('one low timber enclosure stands in place of the brick block',()=>{
  assert.equal(data.blocks.filter(b=>b.id===cageId).length,1)
  assert.equal(layout.b.h,3.5);assert.equal(layout.b.levels,1);assert.equal(layout.doors.length,0)
  const shell=new Architecture(plan,{walls:material,poster:{sign(){}}})
  for(const near of [true,false])assert.equal(shell.make(layout,near).group.children.length,0)
  for(const [name,budget] of [['Cage_near',9000],['Cage_far',3800],['Gate',400]]){
    const g=part(name).geometry,b=new Box3().setFromBufferAttribute(g.attributes.position)
    assert.ok(g.index.count/3<budget,name+' '+g.index.count/3)
    if(name==='Gate')continue
    assert.ok(Math.abs(b.max.x-b.min.x-7.1)<.01&&Math.abs(b.max.z-b.min.z-9.68)<.01,name)
    assert.ok(b.max.y>3.4&&b.max.y<=cage.height,name+' '+b.max.y)
  }
  // Exactly one model shows at any distance.
  for(const d of [0,20,41,43,120,400]){
    model.update(cage.x+d,cage.z)
    assert.equal(part('Cage_near').visible+part('Cage_far').visible,1,'at '+d)
  }
})

test('the locked gate and all four walls stop a walker without an entry',()=>{
  const approach=(u,v,yaw)=>{
    const p=new Walker(),[x,z]=cagePoint(u,v)
    p.teleport(x,phys.height(x,z),z,yaw)
    for(let i=0;i<270;i++)p.tick(1/90,{forward:1,right:0,jump:false,run:false},yaw,phys)
    return cageLocal(p.x,p.z)
  }
  for(const u of [-.38,0,.38])assert.ok(approach(u,6.4,cage.yaw)[1]>cage.wall[1]+.3,'gate '+u)
  assert.ok(approach(1,-6.4,cage.yaw+Math.PI)[1]<-cage.wall[1]-.3)
  assert.ok(approach(-5.6,1,cage.yaw-Math.PI/2)[0]<-cage.wall[0]-.3)
  assert.ok(approach(5.2,1,cage.yaw+Math.PI/2)[0]>cage.wall[0]+.3)
  assert.ok(!plan.nearEntrance(...cagePoint(0,5)))
})

test('the camera clears the old tower and still meets the cage',()=>{
  const ray=y=>phys.cameraLimit(-99.28,y,166.18,-Math.sin(cage.yaw),0,-Math.cos(cage.yaw),7)
  for(const y of [6,12,13.182,17])assert.equal(ray(y),7,'height '+y)
  assert.ok(ray(2.85)<4.7)
})

test('the slab lies above the lawn, the spur is flush and the lane keeps its ground',()=>{
  for(let u=-3.5;u<=3.5;u+=.5)for(let v=-4.3;v<=4.3;v+=.5){
    const gap=cage.level-ground.at(...cagePoint(u,v))
    assert.ok(gap>.01&&gap<.11,[u,v,gap].join(' '))
  }
  assert.ok(cage.level-ground.at(...cagePoint(0,4.34))<.02)
  // The edge of the 5.6 m service lane, and the junction with the through path
  for(const [x,z] of [[-100.98,149.53],[-94.64,163.66],[-99.28,166.18]]){
    assert.equal(ground.at(x,z),ground.raw(x,z))
    assert.equal(cageGrade.at(x,z,1),1)
  }
  const type=v=>floorType(ground,...cagePoint(0,v))
  assert.equal(type(5.2),'paving');assert.equal(type(6),'paving');assert.equal(type(8),'asphalt')
  const spur=data.streets.filter(s=>s.p.some(p=>p[0]===-99.28&&p[1]===166.18))
  assert.equal(spur.length,1);assert.equal(spur[0].surface,'concrete');assert.equal(spur[0].w,1.2)
})

test('bicycles stand inside the walls and leave the aisle from the gate open',()=>{
  const inside=[...site.parking.bikes.values(),...(site.parking.update(cage.x,cage.z),site.parking.bikes.values())]
    .map(b=>[b,cageLocal(b.x,b.z)]).filter(([,[u,v]])=>Math.abs(u)<3.4&&Math.abs(v)<4.2)
  assert.ok(inside.length)
  for(const [,[u]] of inside)assert.ok(Math.abs(u)-.95>.2&&Math.abs(u)+.95<cage.wall[0]-.1,'bike at '+u)
})

test('the three surveyed routes still reach EV3 in both directions',()=>{
  const {routes}=JSON.parse(readFileSync(new URL('../tools/world/findings/sector--1_1/evidence.json',import.meta.url)))
  // The first route started against the old face, where the rafters now overhang.
  for(const points of routes){
    const route=points.map((p,i)=>[...envLocal(...p),...(i===points.length-1?['EV3',1]:[])])
    for(const path of [route,route.toReversed()])walk(path,1,w=>{w.outdoor=phys.outdoor})
  }
  assert.ok(where('EV3').doors.length)
})
