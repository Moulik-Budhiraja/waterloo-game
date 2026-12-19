// Run from the game root. Only print measurements. Failures on diagnostic
// routes are reported, not frozen into the expected behaviour of the game.
import assert from 'node:assert/strict'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {where,ground,plan,phys,data,labels} from '../../../../tests/world.mjs'
import {walk,floor} from '../../../../tests/routes.mjs'
import {local,segments} from '../../../../src/geo.ts'
import {porterPoint as P} from '../../../../src/porter-plan.ts'
import {Architecture} from '../../../../src/buildings.ts'
import {Terrain} from '../../../../src/terrain.ts'
import {entranceLevel} from '../../../../src/levels.ts'

const material=new MeshBasicMaterial({side:DoubleSide})
const arch=new Architecture(plan,{...labels,walls:material})
const terrain=new Terrain(data,ground,{})
const meshes=[]
for(const x of [-256,0])for(const z of [-256,0])meshes.push(new Mesh(terrain.shape(x,z),material))
const door=(d,v,u=0)=>local(d.x,d.z,d.yaw,u,v)
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function surface([x,z]){
  const y=plan.floor(x,z)
  ray.ray.origin.set(x,y+.65,z)
  const hit=ray.intersectObjects(meshes,false).find(h=>Math.abs(h.face.normal.y)>=.6)
  assert.ok(hit,'Missing surface at '+[x,z])
  return {mesh:hit.point.y,walk:y}
}
const mm=x=>Number((x*1000).toFixed(2))
for(const ref of ['LIB','PHY','B1','GH']){
  const layout=where(ref),model=arch.make(layout,true)
  const room=floor(layout,entranceLevel(layout)),mesh=room.m.mesh(material)
  mesh.position.set(room.origin[0],room.y,room.origin[1])
  mesh.rotation.y=room.yaw
  mesh.updateMatrixWorld()
  meshes.push(mesh)
  for(const panel of model.panels){
    arch.moveDoor(panel,model,{x:panel.center[0],z:panel.center[1],y:panel.y},1)
    assert.equal(panel.open,1)
  }
  model.group.updateMatrixWorld()
  model.group.traverse(o=>{
    if(!o.isMesh)return
    const copy=new Mesh(o.geometry,material)
    copy.matrixWorld.copy(o.matrixWorld)
    meshes.push(copy)
  })
  for(const [i,d] of layout.doors.entries()){
    const clear=u=>{
      for(let j=-10;j<=10;j++){
        const [x,z]=door(d,j*.05,u),y=plan.floor(x,z)+.118
        if(phys.blocked(x,y,z,.29,1.731)||room.barriers.blocked(x,y,z,.29,1.731))return false
      }
      return true
    }
    assert.ok(clear(0),ref+' '+i+' center blocked')
    const drift=sign=>{
      let cm=0
      while(cm<50*d.w&&clear(sign*(cm+1)/100))cm++
      return cm
    }
    const a=surface(door(d,.24)),b=surface(door(d,.23))
    console.log(ref,i,{leftCm:drift(-1),rightCm:drift(1),meshMm:mm(b.mesh-a.mesh),walkMm:mm(b.walk-a.walk)})
  }
}
for(const [u,v] of [[13.888,34.65],[13.888,34.62],[13.888,27.038],[8,27.038],[4.22,27.038],[4.2,27.038]]){
  const {mesh,walk}=surface(P(u,v))
  console.log('ramp',u,v,{mesh,walk,offsetMm:mm(mesh-walk)})
}
const paths=[
 ['LIB',1,[[27.34,63.11],[19.2,62.63],[16.68,62.6],[15.31,54.2],[7.99,57.74],P(13.888,36),P(13.888,27.038),P(1.499,27.038)]],
 ['LIB',0,[[3.49,79.25],[-3.34,62.35],[-7.23,63.94],P(-1.499,32),P(-1.499,26)]],
 ['PHY',0,[[30.57,-42.41],[31.87,-47.6],[32.09,-55.48],[30.34,-54.66]]],
 ['B1',2,[[-28.99,-51.78],[-40.58,-73.75],[-62.84,-61.59]]],
 ['GH',1,[[89.95,46.81],[91.04,42.8],[88.82,41.3],[86.04,41.49]]],
 ['GH',0,[[102.19,23.73],[99.44,25.68],[97.44,27.1]]],
 ['B1',0,[[-69.74,-113.63],[-74.31,-121.78],[-76.75,-126.33],[-86.27,-121.38]]],
 ['PHY',2,[[-9.85,-26.99],[-4.17,-37.36]]]
]
paths.push(['PHY',0,[[30.57,-42.41],[31.87,-47.6],[29,-53.5]]],['B1',2,[[-28.99,-51.78],[-40.58,-73.75],[-62.9,-62.9]]],['GH',1,[[89.95,46.81],[91.04,42.8],[86,43],[81,39]]])
paths.push(['B1',0,[[-69.74,-113.63],[-74.31,-121.78],[-76.75,-126.33],[-86,-125.1]]])
function traverse(points,n){
  try{walk(points,n,w=>w.outdoor=phys.outdoor);return 'clear'}
  catch(e){if(e.code!=='ERR_ASSERTION')throw e;return e.message}
}
for(const [ref,i,pts] of paths){
  const l=where(ref),d=l.doors[i],n=entranceLevel(l),room=floor(l,n)
  const path=[...pts,door(d,.85),door(d,-1)]
  const route=path.map(p=>room.toRoom(p))
  route.at(-1).push(ref,n)
  let firstContact
  for(const [a,b,length] of segments(path)){
    const count=Math.ceil(length/.05)
    for(let j=0;j<count;j++){
      const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count
      if(phys.blocked(x,plan.floor(x,z)+.118,z,.29,1.731))firstContact??=[x,z]
    }
  }
  console.log(ref,i,pts.at(-1),traverse(route,n),traverse(route.toReversed(),n),firstContact??'clear line')
}
console.log('Street paint vertices in survey box',data.streetPlan.paint.flatMap(s=>s.p).filter(([x,z])=>Math.abs(x)<115&&Math.abs(z)<130).length)
