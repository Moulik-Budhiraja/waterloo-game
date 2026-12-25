import test from 'node:test'
import assert from 'node:assert/strict'
import {Bone,BufferGeometry,Float32BufferAttribute,Group,Skeleton,SkinnedMesh,Uint16BufferAttribute,Vector3} from 'three'
import {receiver} from './skin.ts'

test('contact uses the posed triangle interior before a renderer has touched the skin',()=>{
  const group=new Group(),model=new Group(),bone=new Bone(),geometry=new BufferGeometry()
  group.add(model)
  geometry.setAttribute('position',new Float32BufferAttribute([-.3,1,0,.3,1,0,0,1.6,0],3))
  geometry.setAttribute('skinIndex',new Uint16BufferAttribute(new Array(12).fill(0),4))
  geometry.setAttribute('skinWeight',new Float32BufferAttribute([1,0,0,0,1,0,0,0,1,0,0,0],4))
  geometry.setIndex([0,1,2])
  const mesh=new SkinnedMesh(geometry)
  model.add(mesh);mesh.add(bone);mesh.bind(new Skeleton([bone]))
  group.position.set(32,6,42)
  const patch=[new Vector3(32,7.25,42.002)]
  const probe=()=>receiver({group,model})(patch)
  assert(Math.abs(probe().gap-.002)<1e-8)
  bone.position.z=.05
  assert.equal(probe(),undefined)
  bone.position.z=0;group.position.x+=.7
  assert.equal(probe(),undefined)
  mesh.skeleton.dispose();geometry.dispose();mesh.material.dispose()
})
