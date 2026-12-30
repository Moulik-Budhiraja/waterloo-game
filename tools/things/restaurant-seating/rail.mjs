import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {interior,where} from '../../../tests/world.mjs'
import {actions} from '../../../tests/activity.mjs'
const r=interior(where(39606059),1)
const mesh=new Mesh(r.m.geometry(),new MeshBasicMaterial({side:DoubleSide}))
const bank=actions(r).filter(p=>p.seat!==undefined&&Math.abs(p.y-r.y-.224)<.001)
assert.equal(bank.length,14)
for(const p of bank){
  const [x,z]=r.toRoom([p.x,p.z])
  const ray=new Raycaster(new Vector3(x,.81,z),new Vector3(0,-1,0),0,.2)
  const top=ray.intersectObject(mesh,false)[0].point.y
  assert.ok(Math.abs(top-.685)<.0001)
}
const point=(x,y,z)=>new Vector3(x,y,z)
const at=point(1.132,1.112,3.696)
const [x,z]=r.toRoom([276.92539768569395,-269.8830633054185])
const origins=[point(x,10.855627077540387-r.y,z),point(2.35,1.374,4.36)]
function blocked(origin,y){
  const delta=at.clone().setY(y).sub(origin)
  return new Raycaster(origin,delta.clone().normalize(),0,delta.length()).intersectObject(mesh,false).length>0
}
console.log('Bank heights, lens and shoulder',bank.length,origins.map(p=>[blocked(p,.84),blocked(p,1.112)]))
for(const p of origins)assert.ok(!blocked(p,1.112))
mesh.geometry.dispose()
mesh.material.dispose()
// FurnitureInteractions ends its standing approach .732 m short of the
// hip. The full backrest bounding rectangle can pinch this diagonal.
const distance=Math.hypot(2.35-1.132,4.36-3.696)
for(let i=0;i<=100;i++){
  const f=i/100*(distance-.732)/distance
  const [x,z]=r.world(2.35+(1.132-2.35)*f,4.36+(3.696-4.36)*f)
  assert.ok(!r.barriers.blocked(x,r.y+.11,z,.29,1.74))
}
