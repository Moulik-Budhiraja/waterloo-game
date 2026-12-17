import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadImage} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Scene,Group,Box3,Raycaster,Vector3} from 'three'
import {installNotices} from '../src/campus-notices.ts'
import {unionOrigin,unionGrade,gridAngle,upper,lower,unionWorld} from '../src/union-plan.ts'

test('SLC prints share one atlas, track room lifetime and fit the bulletin faces',async t=>{
  const bytes=await readFile(new URL('../public/assets/campus-notices.glb',import.meta.url))
  assert.ok(bytes.length<800000)
  const scene=new Scene(),rooms=new Group()
  scene.add(rooms)
  const floor=dy=>{
    const room=new Group()
    room.position.set(unionOrigin[0],unionGrade+.025+dy,unionOrigin[1])
    room.rotation.y=gridAngle
    rooms.add(room)
    return room
  }
  const ground=floor(0)
  const oldSelf=globalThis.self,oldBitmap=globalThis.createImageBitmap
  globalThis.self=globalThis
  globalThis.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()))
  t.after(()=>{globalThis.self=oldSelf;globalThis.createImageBitmap=oldBitmap})
  const load=t.mock.method(GLTFLoader.prototype,'loadAsync',async function(url){
    assert.equal(url,'/assets/campus-notices.glb')
    return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  })
  await Promise.all([installNotices(scene),installNotices(scene)])
  assert.equal(load.mock.callCount(),1)
  const gallery=floor(upper),basement=floor(lower)
  assert.deepEqual([ground,gallery,basement,floor(8.081)].map(r=>r.children.length),[2,4,1,0])
  const meshes=[...ground.children,...gallery.children,...basement.children]
  assert.equal(new Set(meshes.map(m=>m.material)).size,1)
  assert.equal(new Set(meshes.map(m=>m.geometry)).size,4)
  assert.equal(meshes[0].material.map.image.width,1536)
  for(const [i,m] of meshes.entries()){
    assert.ok(m.userData.shared)
    assert.equal(m.geometry.groups.length,0)
    assert.ok(m.geometry.index.count/3<1100)
    const box=new Box3().setFromBufferAttribute(m.geometry.attributes.position)
    assert.ok(Math.abs((box.max.x-box.min.x)*m.scale.x+.081-[4.524,5.217,4.61,4.61,4.61,4.61,3.975][i])<1e-5)
    assert.ok(box.min.y>=-.641&&box.max.y<=.641&&box.min.z===0&&box.max.z<.03)
  }
  scene.updateMatrixWorld()
  const eye=(v)=>{const [x,z]=unionWorld(-53.738,v);return new Vector3(x,4.778,z)}
  const from=eye(-12.1),target=eye(-14.781)
  const hit=new Raycaster(from,target.clone().sub(from).normalize()).intersectObjects(meshes)[0]
  assert.equal(hit.object,ground.children[0])
  assert.ok(hit.point.distanceTo(target)<.03)
  rooms.remove(ground)
  assert.equal(floor(0).children[0].geometry,meshes[0].geometry)
  const other=new Scene(),newRooms=new Group()
  other.add(newRooms)
  await installNotices(other,newRooms)
  newRooms.add(ground)
  assert.equal(ground.children.length,2)
})
