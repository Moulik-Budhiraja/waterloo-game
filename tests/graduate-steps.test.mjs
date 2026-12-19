import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {plan,data,phys,where,ground,labels} from './world.mjs'
import {Architecture} from '../src/buildings.ts'
import {Terrain} from '../src/terrain.ts'
import {Walker} from '../src/physics.ts'
import {local} from '../src/geo.ts'

const house=where('GH')
const point=(edge,u,v)=>{
  const d=house.doors.find(d=>d.edge===edge)
  return local(d.x,d.z,d.yaw,u,v)
}
const front=(v,u=0)=>point(2,u,v)
const rear=(u,v=1.08)=>point(0,u,v)

test('Graduate House treads, sills and boardwalk match the walking surface',()=>{
  const shell=new Architecture(plan,{...labels,walls:new T.MeshBasicMaterial()}).make(house,true).group
  shell.updateMatrixWorld()
  const land=new T.Mesh(new Terrain(data,ground,{}).shape(0,0))
  const ray=new T.Raycaster()
  function check([x,z]){
    const y=phys.height(x,z)
    ray.set(new T.Vector3(x,y+.35,z),new T.Vector3(0,-1,0))
    const surface=ray.intersectObjects([land,shell],true)[0]?.point.y
    assert.ok(Math.abs(surface-y)<.003,`${x},${z} surface ${surface} floor ${y}`)
  }
  for(const u of [-.74,0,.74]){
    for(let i=0;i<249;i++)check(front(.023+i*.05,u))
    for(let i=0;i<150;i++)check(rear(-1.8+i*.05,1.1+u))
    check(rear(u,.07))
  }
  // Probe just downhill of every riser, including the stone nosings.
  for(const v of [1.85,2.18,2.51,2.84,3.17,3.5,7.35,8.27,9.19,10.11,11.03,11.95]){
    check(front(v+.002))
    assert.ok(Math.abs(phys.height(...front(v-.002))-phys.height(...front(v+.002))-.15)<1e-4)
  }
  assert.equal(ground.surface(...rear(0,1.95)),4)
  assert.equal(ground.surface(...front(8,1.19)),4)
  assert.equal(ground.surface(...front(8,1.24)),1)
  const levels=new Set(Array.from({length:124},(_,i)=>phys.height(...front(.05+i*.1)).toFixed(3)))
  assert.equal(levels.size,13)
  assert.ok(Math.abs(phys.height(...front(12.46))-phys.height(...front(12.44)))<.025)
  assert.ok(Math.abs(phys.height(...rear(5.76))-phys.height(...rear(5.74)))<.06)
})

test('Walk through both doors to the junction and rear loop in each direction',()=>{
  const routes=[
    [front(-.8),front(15.55),[111,27.8]],
    [front(15.55),[102.3,10.6]],
    [rear(0,-.8),rear(0),rear(6.2),[88.82,41.3],[91.04,42.8],[89.95,46.81]]
  ]
  for(const route of routes)for(const points of [route,[...route].reverse()]){
    const p=new Walker(),[x,z]=points[0]
    p.teleport(x,phys.height(x,z),z,0)
    for(const [a,b] of points.slice(1)){
      for(let i=0;i<650&&Math.hypot(p.x-a,p.z-b)>.15;i++)
        p.tick(1/60,{right:0,forward:1,run:false,jump:false},Math.atan2(p.x-a,p.z-b),phys)
      assert.ok(Math.hypot(p.x-a,p.z-b)<.16,`stopped at ${p.x},${p.z} toward ${a},${b}`)
    }
  }
  for(const [x,z] of [front(2,1.14),front(2,-1.14),rear(3,2.18),front(3.65,2.46)])
    assert.ok(phys.blocked(x,phys.height(x,z),z))
})
