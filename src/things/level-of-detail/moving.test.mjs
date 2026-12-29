import test from 'node:test'
import assert from 'node:assert/strict'
import {Bone,Box3,BoxGeometry,Float32BufferAttribute,InstancedMesh,Matrix4,MeshBasicMaterial,PerspectiveCamera,Skeleton,SkinnedMesh,Uint16BufferAttribute,Vector3} from 'three'
import {actorRanges,barkRange,skinBounds} from './moving.ts'
import {eyePlanes} from './ground.ts'

test('the eye trims only a contiguous offscreen bark suffix and restores shadows',()=>{
  const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),3),camera=new PerspectiveCamera(55,1,.1,100)
  for(let i=0;i<3;i++)mesh.setMatrixAt(i,new Matrix4().makeTranslation(i*20,0,-8))
  const original=mesh.onBeforeRender,binding=barkRange(mesh,camera)
  binding.allowed.add(1)
  mesh.onBeforeRender(null,null,camera)
  assert.equal(mesh.count,3)
  mesh.onAfterRender()
  binding.allowed.add(2)
  mesh.onBeforeRender(null,null,camera)
  assert.equal(mesh.count,1)
  mesh.onAfterRender()
  mesh.onBeforeRender(null,null,new PerspectiveCamera())
  assert.equal(mesh.count,3)
  mesh.setMatrixAt(2,new Matrix4().makeTranslation(0,0,-8))
  mesh.onBeforeRender(null,null,camera)
  assert.equal(mesh.count,3)
  mesh.onAfterRender()
  binding.dispose()
  assert.equal(mesh.onBeforeRender,original)
})
test('skin envelope follows two bones and vetoes late movement and unnormalized weights',()=>{
  const g=new BoxGeometry(),n=g.attributes.position.count
  g.clearGroups()
  g.setAttribute('skinIndex',new Uint16BufferAttribute(Array(n).fill([0,1,0,0]).flat(),4))
  g.setAttribute('skinWeight',new Float32BufferAttribute(Array(n).fill([.25,.75,0,0]).flat(),4))
  const body=new SkinnedMesh(g,new MeshBasicMaterial()),bones=[new Bone(),new Bone()]
  body.frustumCulled=false
  body.add(...bones);body.bind(new Skeleton(bones))
  body.position.set(20,0,-10);body.updateMatrixWorld(true)
  const camera=new PerspectiveCamera(55,1,.1,100),box=new Box3(),part={levels:[{level:0,triangles:12}]}
  const binding=actorRanges(body,camera,part)
  binding.update(eyePlanes(camera));part.apply(1)
  assert.equal(part.levels[1].triangles,0)
  body.onBeforeRender(null,null,camera)
  assert.equal(g.drawRange.count,0)
  body.onAfterRender()
  bones[1].position.x=-26
  body.updateMatrixWorld(true)
  assert(skinBounds(body)(box))
  for(let i=0;i<n;i++)assert(box.containsPoint(body.getVertexPosition(i,new Vector3()).applyMatrix4(body.matrixWorld)))
  body.onBeforeRender(null,null,camera)
  assert.equal(g.drawRange.count,Infinity)
  g.attributes.skinWeight.setX(0,1)
  assert.equal(skinBounds(body),undefined)
  binding.dispose()
})
