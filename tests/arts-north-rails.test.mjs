import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,MeshBasicMaterial,Raycaster,Triangle,Vector3} from 'three'
import {Architecture} from '../src/buildings.ts'
import {Walker} from '../src/physics.ts'
import {plan,labels,where,interior} from './world.mjs'

const hall=where('AL'),door=hall.edges[4].door,mat=new MeshBasicMaterial()
const frame=new Matrix4().makeRotationY(door.yaw).setPosition(door.x,0,door.z).invert()
function triangles(root){
  root.updateWorldMatrix(true,true)
  const out=[]
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry,p=g.attributes.position,m=frame.clone().multiply(mesh.matrixWorld)
    const point=i=>new Vector3().fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(m)
    for(let i=0;i<(g.index?.count??p.count);i+=3)out.push(new Triangle(point(i),point(i+1),point(i+2)))
  })
  return out
}
const bounds=t=>new Box3().setFromPoints([t.a,t.b,t.c])
const room=interior(hall,1),tile=room.m.mesh(mat)
tile.position.set(room.origin[0],room.y,room.origin[1])
tile.rotation.y=room.yaw
for(const near of [true,false])test('AL north rail sweep, near='+near,()=>{
  const arch=new Architecture(plan,{...labels,walls:mat}),item=arch.make(hall,near)
  const d=item.panels.find(p=>p.yaw===door.yaw),shell=item.group.children[0]
  assert.equal(d.width,4.333)
  const south=item.panels.find(p=>p.center[1]>140)
  assert.deepEqual([south.y,south.height],[5.421,2.74])
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const [x,z] of [[6.44825,111.02477],[4.50650,111.98567]]){
    ray.ray.origin.set(x,5.8,z)
    assert.ok(Math.abs(ray.intersectObject(shell,false)[0].point.y-5.447)<.00001)
  }
  const fixed=[...triangles(item.group),...triangles(tile)]
  const sill=new Box3()
  for(const t of fixed){
    const b=bounds(t)
    if(Math.abs(b.min.y-5.447)<.00001&&Math.abs(b.max.y-5.447)<.00001&&Math.abs(b.max.x)<2.23)sill.union(b)
  }
  assert.ok(sill.getSize(new Vector3()).x>4.45)
  const walker=new Walker()
  arch.live.set(hall,item)
  const pose=(distance,dt)=>{
    walker.teleport(door.x+distance,5.446,door.z,0)
    arch.doors(walker,dt,()=>false)
  }
  // Each flat rail or stile underside has two triangles. Compare to the
  // measured steel top so the parked portion never samples a side light.
  const gap=box=>{
    if(box.min.x>=sill.max.x||box.max.x<=sill.min.x||box.min.z>=sill.max.z||box.max.z<=sill.min.z)return false
    const mm=(box.min.y-sill.max.y)*1000
    assert.ok(mm>0&&mm<10,'rail gap '+mm+' mm at '+d.open)
    return true
  }
  pose(9,1)
  assert.ok(item.bank.visible)
  const bank=triangles(item.bank).map(bounds).filter(b=>Math.abs(b.min.x)<2.3&&Math.abs(b.min.z)<.3)
  const low=Math.min(...bank.map(b=>b.min.y))
  pose(5,0)
  assert.ok(!item.bank.visible&&d.parts.every(p=>p.visible))
  const sweep=[]
  for(const direction of [1,-1])for(let i=0;i<=20;i++){
    pose(direction>0?0:5,i?1/78:0)
    assert.ok(Math.abs(d.open-(direction>0?i/20:1-i/20))<1e-6)
    const sides=new Set(),boxes=[]
    for(const part of d.parts){
      const faces=triangles(part).map(bounds)
      const b=faces.reduce((box,face)=>box.union(face),new Box3())
      boxes.push(b)
      const bottom=faces.filter(f=>f.max.y<=b.min.y+.00001)
      const contact=bottom.filter(gap)
      if(contact.length)sides.add(Math.sign(b.min.x+b.max.x))
      if(!i&&direction===1){
        assert.ok(contact.length>0&&Math.abs(b.min.y-low)<.00001)
        for(const f of bottom)assert.ok(bank.some(g=>g.min.distanceTo(f.min)<.00001&&g.max.distanceTo(f.max)<.00001))
      }
      if(d.open===1)assert.ok(Math.min(Math.abs(b.min.x),Math.abs(b.max.x))>=door.w/2)
    }
    if(d.open<.99)assert.equal(sides.size,2)
    for(const [j,b] of boxes.entries()){
      sweep[j]??=new Box3()
      sweep[j].union(b)
      assert.ok(!boxes.slice(j+1).some(other=>b.clone().expandByScalar(-.00001).intersectsBox(other)))
    }
  }
  // Straight tracks keep depth and height fixed, so this also tests the
  // spaces between sampled poses against shell, glazing and lobby triangles.
  for(const b of sweep)assert.ok(!fixed.some(t=>b.intersectsTriangle(t)),'fixed obstruction')
  assert.ok(bank.filter(b=>b.min.y===low&&gap(b)).length>=2)
  pose(9,1)
  assert.ok(item.bank.visible&&d.parts.every(p=>!p.visible))
})
