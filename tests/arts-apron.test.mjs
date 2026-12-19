import {lawnAt} from '../src/grass.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3,BufferGeometry} from 'three'
import {data,ground,phys,plan,labels,where,interior} from './world.mjs'
import {walk,SimulatedRooms} from './routes.mjs'
import {Architecture} from '../src/buildings.ts'
import {Terrain} from '../src/terrain.ts'
import {Physics} from '../src/physics.ts'
import {alWorld,alLocal} from '../src/arts-plan.ts'
import {floorType} from '../src/sound.ts'

const hall=where('AL'),room=interior(hall,1)
const mat=new MeshBasicMaterial()
const shell=Architecture.prototype.make.call({plan,gfx:{...labels,walls:mat},glazing:mat},hall,true).group.children[0]
const tile=room.m.mesh(mat)
tile.position.set(room.origin[0],room.y,room.origin[1])
tile.rotation.y=room.yaw
tile.updateMatrixWorld()
// Keep actual indexed triangles near foot level, including terrain under the apron.
const meshes=[shell,tile,new Mesh(new Terrain(data,ground,{}).shape(0,0),mat)].map(mesh=>{
  const g=mesh.geometry,p=g.attributes.position,ids=[],v=new Vector3()
  const index=g.index?.array??Array.from({length:p.count},(_,i)=>i)
  for(let i=0;i<index.length;i+=3){
    const tri=index.slice(i,i+3)
    if(tri.some(j=>{
      v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld)
      return v.x>0&&v.x<28&&v.z>104&&v.z<150&&v.y>5&&v.y<6
    }))ids.push(...tri)
  }
  const part=new BufferGeometry()
  part.attributes=g.attributes
  part.setIndex(ids)
  const cut=new Mesh(part,mat)
  cut.matrixWorld.copy(mesh.matrixWorld)
  return cut
})
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function check(points){
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels)
  let last,peak=0,lip=0,grass=0
  for(const [u,v] of points){
    const [x,z]=alWorld(u,v)
    if(u> -17.2&&u<17.55&&!scene.active)scene.enter(room)
    ray.ray.origin.set(x,5.8,z)
    const top=ray.intersectObjects(meshes,false)[0].point.y
    const y=world.height(x,z)
    peak=Math.max(peak,Math.abs(top-y))
    if(last)lip=Math.max(lip,Math.abs(top-last.top),Math.abs(y-last.y))
    const surface=floorType(ground,x,z,scene.active)
    if(surface==='grass')grass++
    else assert.equal(surface,scene.active?'tile':'paving')
    last={top,y}
  }
  assert.equal(grass,0,JSON.stringify({peak,lip,grass}))
  assert.ok(peak<=.01,'contact error '+peak)
  assert.ok(lip<.005,'local rise '+lip)
  console.log({peak,lip,grass})
}
for(const v of [.2,2.28,4.36])test('north apron lane '+v,()=>{
  check(Array.from({length:451},(_,i)=>[-19.7+i/100,v]))
})
test('both flared edges',()=>{
  for(const d of [1.25,1.8])check(Array.from({length:631},(_,i)=>[-17.2-d,2.27+(i-315)/100]))
})
test('step-free path, off-centre approaches and south door in both directions',()=>{
  for(const route of [
    [...[[7.12,86.54],[12.55,95.8],[2.2,100.94],[5.36,107.69]].map(p=>alLocal(...p)),[-19.7,2.28],[-15.3,2.28,'AL',1]],
    ...[1.08,3.48].map(v=>[[-21,v],[-15.3,v,'AL',1]]),
    [[20.6,2.28],[15.8,2.28,'AL',1]]
  ])for(const line of [route,route.toReversed()])walk(line,1,w=>{w.outdoor=phys.outdoor})
})

for(const v of [.2,2.28,4.36])test('south apron lane '+v,()=>{
  check(Array.from({length:451},(_,i)=>[20.05-i/100,v]))
})
test('Path 1 West asphalt meets the paved junction without grass footsteps',()=>{
  for(let i=0;i<=100;i++){
    const x=2.2+3.16*i/100,z=100.94+6.75*i/100
    assert.notEqual(floorType(ground,x,z),'grass')
  }
  assert.equal(floorType(ground,4.185,105.027),'asphalt')
  assert.equal(floorType(ground,0,105.027),'grass')
  assert.equal(floorType(ground,5.36,107.69),'paving')
})
test('south apron flares into the adjoining ground',()=>{
  for(const d of [1.25,1.8])check(Array.from({length:631},(_,i)=>[17.55+d,2.27+(i-315)/100]))
})
test('south stone excludes grass blades but leaves the neighbouring lawn',()=>{
  for(const v of [-.6,2.3,5.2])assert.equal(lawnAt(phys,...alWorld(18.75,v)),false)
  assert.equal(lawnAt(phys,...alWorld(19.45,6.2)),true)
})
