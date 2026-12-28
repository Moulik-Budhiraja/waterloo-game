import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Matrix3,Mesh,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {batchCycleTrim} from '../src/cycle-trim.ts'

async function model(){
  const file=readFileSync('public/cycles.glb')
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
  const find=name=>scene.getObjectByName(name)
  scene.traverse(o=>{if(o instanceof Mesh)o.castShadow=o.receiveShadow=true})
  return {scene,find}
}

test('cycle tubes keep their triangles, lighting normals and UVs on the same pivots',async()=>{
  const {scene,find}=await model()
  find('bike').rotation.set(.14,1.89,-.36,'YXZ')
  find('bikeRear').rotation.x=1.31
  find('bikeFront').rotation.x=-1.48
  find('bikeFront').rotation.y=.5
  find('moto').rotation.set(-.14,.93,.21,'YXZ')
  find('motoFront').rotation.set(.85,-.42,0,'YXZ')
  find('motoRear').rotation.x=.73
  scene.updateMatrixWorld(true)
  const originals=[]
  scene.traverse(o=>{if(o instanceof Mesh)originals.push({part:o,parent:o.parent})})
  const originalMeshes=new Set(originals.map(({part})=>part))
  batchCycleTrim(scene)
  scene.updateMatrixWorld(true)
  const merged=[]
  let total=0
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    total++
    if(!originalMeshes.has(o))merged.push(o)
  })
  assert.ok(total<originals.length*.4)
  const retired=originals.filter(({part})=>part.parent===null)
  const kept=new Set()
  const previous=new Vector3(),current=new Vector3()
  for(const mesh of merged){
    assert.ok(mesh.castShadow&&mesh.receiveShadow)
    const {position,normal,uv}=mesh.geometry.attributes
    const transformed=new Matrix3().getNormalMatrix(mesh.matrixWorld)
    let start=0,offset=0
    for(const {part,parent} of retired){
      if(parent!==mesh.parent||part.material!==mesh.material)continue
      assert.ok(!kept.has(part))
      kept.add(part)
      const {geometry,material,matrixWorld}=part
      assert.equal(material,mesh.material)
      const basis=new Matrix3().getNormalMatrix(matrixWorld)
      const p=geometry.attributes.position
      for(let i=0;i<p.count;i++){
        previous.fromBufferAttribute(p,i).applyMatrix4(matrixWorld)
        current.fromBufferAttribute(position,start+i).applyMatrix4(mesh.matrixWorld)
        assert.ok(current.distanceTo(previous)<2e-7)
        previous.fromBufferAttribute(geometry.attributes.normal,i).applyNormalMatrix(basis)
        current.fromBufferAttribute(normal,start+i).applyNormalMatrix(transformed)
        assert.ok(current.distanceTo(previous)<2e-7)
        assert.equal(uv.getX(start+i),geometry.attributes.uv.getX(i))
        assert.equal(uv.getY(start+i),geometry.attributes.uv.getY(i))
      }
      for(const index of geometry.index.array)assert.equal(mesh.geometry.index.array[offset++],start+index)
      start+=p.count
    }
    assert.equal(position.count,start)
    assert.equal(mesh.geometry.index.count,offset)
  }
  assert.equal(kept.size,retired.length)
  for(const {part,parent} of originals){
    if(kept.has(part))assert.match(part.name,/^(Cylinder|Torus|Sphere|Cube)\d*$/)
    else assert.equal(part.parent,parent)
  }
  assert.equal(find('bikeFront').parent,find('bike'))
  assert.equal(find('bikeLight').parent,find('bike'))
  assert.equal(find('bikeBag').parent,find('bike'))
  for(const name of ['PedalRight','CrankLeft','bikeBrake','motoLight','motoBrake','motoStand',
    'RiderPalm','PassengerPegL','GuestBootR','WaitingHelmet','PlayerHelmet','Nozzle','IgnitionKey'])assert.ok(find(name))
})
