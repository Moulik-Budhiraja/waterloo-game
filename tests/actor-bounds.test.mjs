import test from 'node:test'
import assert from 'node:assert/strict'
import {Bone,Box3,BufferGeometry,Float32BufferAttribute,Frustum,Matrix4,MeshBasicMaterial,
  OrthographicCamera,PerspectiveCamera,Skeleton,SkinnedMesh,Uint16BufferAttribute,Vector3} from 'three'
import {skinBounds} from '../src/things/level-of-detail/moving.ts'
import {actorSurface,outsidePose} from '../src/things/level-of-detail/skin.ts'

test('joint culling matches all eight transformed corners in eye and shadow views',()=>{
  const g=new BufferGeometry(),mesh=new SkinnedMesh(g,new MeshBasicMaterial())
  const p=new Float32BufferAttribute([-.4,-.7,-.3,.2,.1,.35,.1,.3,-.2],3)
  g.setAttribute('position',p)
  g.setAttribute('skinIndex',new Uint16BufferAttribute(Array(3).fill([0,1,0,0]).flat(),4))
  g.setAttribute('skinWeight',new Float32BufferAttribute(Array(3).fill([.625,.375,0,0]).flat(),4))
  mesh.bind(new Skeleton([new Bone(),new Bone()]),new Matrix4())
  actorSurface(mesh.material)
  const local=new Box3().setFromBufferAttribute(p).expandByScalar(.05)
  const eye=new PerspectiveCamera(57,1.7,.1,150),sun=new OrthographicCamera(-4,4,4,-4,.1,80)
  sun.position.set(-4,12,8);sun.lookAt(0,0,-5);sun.updateMatrixWorld()
  const cameraSpace=new Matrix4(),frustum=new Frustum(),corner=new Vector3()
  const palette=mesh.skeleton.boneMatrices
  let excluded=0
  for(let i=0;i<240;i++){
    const t=i*.07
    mesh.matrixWorld.makeRotationZ(t*.45).setPosition(Math.sin(t)*12,Math.cos(t)*3,-7)
    mesh.bindMatrix.makeRotationY(t)
    for(let j=0;j<2;j++){
      const m=new Matrix4().makeRotationX(t+j).scale(new Vector3(j?1.5:-1,.7,1.2))
      m.setPosition(j?1:-1,.1,-.4)
      if(i%19===0)m.elements[3]=.1
      if(i%23===0)m.elements[15]=-1
      if(i%47===0)m.elements[5]=NaN
      m.toArray(palette,16*j)
    }
    const boxes=[0,16].map(offset=>local.clone().applyMatrix4(mesh.matrixWorld.clone()
      .multiply(mesh.bindMatrixInverse).multiply(new Matrix4().fromArray(palette,offset)).multiply(mesh.bindMatrix)))
    for(const camera of [eye,sun]){
      frustum.setFromProjectionMatrix(cameraSpace.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      const outside=frustum.planes.some(plane=>boxes.every(({min,max})=>{
        const {x,y,z}=plane.normal
        corner.set(x<0?min.x:max.x,y<0?min.y:max.y,z<0?min.z:max.z)
        return plane.distanceToPoint(corner)<-.05
      }))
      if(outside)excluded++
      assert.equal(outsidePose(mesh,camera),outside)
    }
  }
  assert.ok(excluded>0&&excluded<480)
})

test('moving bounds keep every used joint under reflections, shear and a changed pose',()=>{
  const g=new BufferGeometry(),mesh=new SkinnedMesh(g,new MeshBasicMaterial())
  const p=new Float32BufferAttribute([-.4,-.7,-.3,.2,.1,.35,.1,.3,-.2],3)
  g.setAttribute('position',p)
  g.setAttribute('skinIndex',new Uint16BufferAttribute(Array(3).fill([0,2,0,0]).flat(),4))
  g.setAttribute('skinWeight',new Float32BufferAttribute(Array(3).fill([.625,.375,0,0]).flat(),4))
  const bones=[new Bone(),new Bone(),new Bone()]
  mesh.bind(new Skeleton(bones),new Matrix4())
  const bounds=skinBounds(mesh),box=new Box3(),local=new Box3().setFromBufferAttribute(p)
  bones[1].matrixWorld.makeTranslation(1000,1000,1000)
  for(let i=0;i<20;i++){
    bones[0].matrixWorld.makeShear(.1,i*.1,-.25,0,.3,0).scale(new Vector3(1.5,-1,1)).setPosition(-i,2,4)
    bones[2].matrixWorld.makeRotationZ(i*.3).setPosition(0,i,5)
    const expected=local.clone().applyMatrix4(bones[0].matrixWorld)
      .union(local.clone().applyMatrix4(bones[2].matrixWorld)).expandByScalar(.25)
    assert.ok(bounds(box))
    assert.deepEqual(box,expected)
  }
  p.needsUpdate=true
  assert.equal(bounds(box),false)
})
