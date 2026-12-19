import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Scene,PerspectiveCamera} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {adultSize,fitWings,support,gooseFixture} from '../../../src/things/canada-geese/adult.ts'

const data=readFileSync('public/assets/things/canada-geese/adult.glb')
const asset=()=>new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
const close=(actual,target)=>assert.ok(Math.abs(actual-target)<.001,`${actual} != ${target}`)

test('all distance meshes use one articulated skeleton and fit the budgets',async()=>{
  const {scene}=await asset()
  const near=scene.getObjectByName('Adult0')
  for(const [i,max] of [5000,1200,180,32].entries()){
    const mesh=scene.getObjectByName('Adult'+i)
    assert.ok(mesh.isSkinnedMesh)
    assert.ok(mesh.geometry.index.count<=max*3)
    assert.deepEqual(mesh.skeleton.bones,near.skeleton.bones)
    for(const name of ['Neck','Throat','Head','Bill','FootL','FootR','WingL','WingR','WristL','WristR','Tail'])
      assert.ok(mesh.skeleton.getBoneByName(name))
  }
})

test('size boundaries, crown height and deployed wing span in metres',async()=>{
  for(const [draw,length,span,crown] of [[.199999,.88,1.42,.754],[.2,.98,1.56,.84],[.79999,.98,1.56,.84],[.8,1.06,1.68,.909]]){
    const size=adultSize(draw)
    assert.equal(size.length,length)
    assert.equal(size.span,span)
    const {scene}=await asset()
    scene.scale.setScalar(size.scale)
    fitWings(scene,size)
    scene.updateMatrixWorld(true)
    const mesh=scene.getObjectByName('Adult0')
    const bounds=()=>new Box3().setFromObject(mesh,true).getSize(new Vector3())
    close(bounds().x,length)
    close(bounds().y,crown)
    for(const [side,angle] of [['L',-Math.PI/2],['R',Math.PI/2]]){
      const wing=scene.getObjectByName('Wing'+side)
      const axis=new Vector3(0,1,0).transformDirection(wing.parent.matrixWorld.clone().invert())
      wing.rotateOnWorldAxis(axis,angle)
    }
    scene.updateMatrixWorld(true)
    close(bounds().z,span)
  }
})

test('reject wet toes, unsupported ground and excessive cross-slope',()=>{
  const lawn={wet:()=>false,height:(x,z)=>.05*z}
  assert.deepEqual(support(lawn,0,0,1).map(h=>h.toFixed(4)),['-0.0035','0.0035'])
  assert.equal(support({...lawn,wet:(x,z)=>x>.07&&z>0},0,0,1),undefined)
  assert.equal(support({...lawn,height:()=>NaN},0,0,1),undefined)
  assert.equal(support({...lawn,height:(x,z)=>z},0,0,1),undefined)
})

test('detail transitions, wet placement, fraying and interrupted setup',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',asset)
  globalThis.innerHeight=720
  t.after(()=>{delete globalThis.innerHeight})
  const scene=new Scene(),camera=new PerspectiveCamera(56,16/9,.052,1250)
  const ground={wet:()=>false,height:()=>0}
  const fixture=gooseFixture(scene,ground,camera)
  const pending=fixture.adult(.2,.749)
  fixture.stop()
  assert.equal(await pending,false)
  assert.equal(scene.children.length,0)
  assert.ok(await fixture.adult(.2,.75))
  assert.equal(fixture.gooseSnapshot().frayed,true)
  for(const [distance,ids] of [[5,[0]],[11,[0,1]],[12,[1]],[44,[1,2]],[45,[2]],[150,[2,3]],[160,[3]],[750,[]]]){
    camera.position.set(-233,0,-39+distance)
    fixture.update()
    assert.deepEqual(fixture.gooseSnapshot().levels,ids.map(i=>'Adult'+i))
  }
  ground.wet=()=>true
  assert.equal(await fixture.adult(),false)
  assert.equal(scene.children.length,0)
  assert.deepEqual(fixture.gooseSnapshot().assets,[])
})
