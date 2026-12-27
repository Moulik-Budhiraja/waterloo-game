import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {Matrix3,Mesh,ShaderLib,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {batchCycleTrim} from '../src/cycle-trim.ts'
import {fork} from '../src/things/bicycle-riding/frame.ts'
import {SurfaceStage,weatherCoordinates} from '../src/things/surface-weather-layer/shader.ts'

async function model(){
  const file=readFileSync('public/cycles.glb')
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
  const find=name=>scene.getObjectByName(name)
  const bars=fork(find('bike'))
  scene.traverse(o=>{if(o instanceof Mesh)o.castShadow=o.receiveShadow=true})
  return {scene,find,bars}
}

test('cycle tubes keep their triangles, lighting normals and weather coordinates on the same pivots',async()=>{
  const {scene,find,bars}=await model()
  find('bike').rotation.set(.14,1.89,-.36,'YXZ')
  find('bikeRear').rotation.x=1.31
  find('bikeFront').rotation.x=-1.48
  bars.rotation.y=.5
  find('moto').rotation.set(-.14,.93,.21,'YXZ')
  find('motoFront').rotation.set(.85,-.42,0,'YXZ')
  find('motoRear').rotation.x=.73
  scene.updateMatrixWorld(true)
  const originals=[]
  scene.traverse(o=>{if(o instanceof Mesh)originals.push({part:o,parent:o.parent})})
  batchCycleTrim(scene,bars)
  scene.updateMatrixWorld(true)
  const merged=[]
  let total=0
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    total++
    if(weatherCoordinates.has(o.material))merged.push(o)
  })
  assert.ok(total<originals.length*.4)
  const retired=originals.filter(({part})=>part.parent===null)
  const kept=new Set()
  const previous=new Vector3(),current=new Vector3(),axis=new Vector3()
  for(const mesh of merged){
    assert.ok(mesh.castShadow&&mesh.receiveShadow)
    const {position,normal,uv}=mesh.geometry.attributes
    const transformed=new Matrix3().getNormalMatrix(mesh.matrixWorld)
    let start=0,offset=0
    for(const {part,parent} of retired){
      if(parent!==mesh.parent||part.material.name!==mesh.material.name)continue
      assert.ok(!kept.has(part))
      kept.add(part)
      const {geometry,material,matrixWorld}=part
      assert.ok(material.color.equals(mesh.material.color))
      assert.equal(material.metalness,mesh.material.metalness)
      assert.equal(material.roughness,mesh.material.roughness)
      const basis=new Matrix3().getNormalMatrix(matrixWorld)
      const x=axis.setFromMatrixColumn(matrixWorld,0).length()
      const z=axis.setFromMatrixColumn(matrixWorld,2).length()
      const p=geometry.attributes.position
      for(let i=0;i<p.count;i++){
        previous.fromBufferAttribute(p,i).applyMatrix4(matrixWorld)
        current.fromBufferAttribute(position,start+i).applyMatrix4(mesh.matrixWorld)
        assert.ok(current.distanceTo(previous)<2e-7)
        previous.fromBufferAttribute(geometry.attributes.normal,i).applyNormalMatrix(basis)
        current.fromBufferAttribute(normal,start+i).applyNormalMatrix(transformed)
        assert.ok(current.distanceTo(previous)<2e-7)
        assert.ok(Math.abs(uv.getX(start+i)-p.getX(i)*x)<1e-7)
        assert.ok(Math.abs(uv.getY(start+i)-p.getZ(i)*z)<1e-7)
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
  assert.equal(find('bikeFront').parent,bars)
  assert.equal(find('bikeLight').parent,bars)
  assert.equal(find('bikeBag').parent,bars)
  for(const name of ['PedalRight','CrankLeft','bikeBrake','motoLight','motoBrake','motoStand',
    'RiderPalm','PassengerPegL','GuestBootR','WaitingHelmet','PlayerHelmet','Nozzle','IgnitionKey'])assert.ok(find(name))
})

test('weather uses the original chart only for merged finishes and shares their shader with ordinary parts',async()=>{
  const {scene,bars}=await model()
  batchCycleTrim(scene,bars)
  const stage=new SurfaceStage()
  stage.set({report:assert.fail})
  stage.discover(scene)
  const sources=new Map()
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    const m=o.material,shader={...ShaderLib.standard,uniforms:{}}
    m.onBeforeCompile(shader,{})
    const metric=weatherCoordinates.has(m),key=stage.role(m)
    assert.equal(shader.uniforms.swMetricUV.value,metric)
    assert.match(shader.vertexShader,/if\(swMetricUV\)swRest=uv;/)
    if(!sources.has(key))sources.set(key,{program:shader.vertexShader,charts:new Set()})
    const entry=sources.get(key)
    assert.equal(shader.vertexShader,entry.program)
    entry.charts.add(metric)
  })
  for(const key of ['generic','metal'])assert.deepEqual(sources.get(key).charts,new Set([true,false]))
  stage.release()
})
