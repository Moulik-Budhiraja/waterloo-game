import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {specimen} from '../src/trees.ts'
import {spread} from '../src/canopy.ts'
import {bindInstances} from '../src/things/level-of-detail/instances.ts'
import {plantViews} from '../src/things/level-of-detail/plants.ts'
import {context} from './instance-bindings.mjs'

const bytes=Uint8Array.from(readFileSync('public/assets/grass.glb'))
const grassModel=(await new GLTFLoader().parseAsync(bytes.buffer,'')).scene.getObjectByName('Grass').geometry
const all=[0,1,2,3,4,5],front=[1,3,4]
function fixture(capacity=6,cube){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(55,1.5,.05,1200)
  const {wood,leaf}=specimen(0,0,0),radius=spread(0)
  const grass=new T.InstancedMesh(grassModel.clone(),new T.MeshLambertMaterial(),capacity)
  const bark=new T.InstancedMesh(wood,new T.MeshLambertMaterial(),6)
  const crown=new T.InstancedMesh(leaf,new T.MeshLambertMaterial(),6)
  const meshes=[grass,bark,crown]
  scene.add(...meshes);eye.position.y=1.6
  const locations=[[0,35],[0,-28],[65,-5],[-1,-20],[-5,-16],[-67,-6]]
  for(const [i,[x,z]] of locations.entries()){
    const m=new T.Matrix4().makeRotationY(.21*i).setPosition(x,0,z)
    grass.setMatrixAt(i,m.clone().scale(new T.Vector3(1.2,.61+.1*i,1.2)))
    m.scale(new T.Vector3(.9,.65+.1*i,.78))
    bark.setMatrixAt(i,m);crown.setMatrixAt(i,m)
    crown.setColorAt(i,new T.Color(.7,.6,i/6))
  }
  let output,target
  const renderer={getRenderTarget:()=>target,renderBufferDirect(...args){output(...args)}}
  const streams=plantViews({layers:[[{bark,crown,radius}]]},grass)
  bindInstances(renderer,scene,eye,streams,undefined,cube)
  const prepare=(camera=eye,buffer=null,clear=true)=>{
    target=buffer;renderer.autoClear=clear
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera,buffer)
  }
  function wind(){
    const flow=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2)
    const trees=new T.InstancedBufferAttribute(new Float32Array(18),3)
    for(const i of all){flow.setXY(i,i*4,-i);trees.setXYZ(i,-i,4*i,radius)}
    grass.geometry.setAttribute('lawnFlow',flow)
    crown.geometry.setAttribute('plantWind',trees)
    return {flow,trees}
  }
  function draw(check,camera=eye,expected=meshes.length){
    let count=0
    output=(...a)=>{count++;check(...a)}
    for(const o of meshes)renderer.renderBufferDirect(camera,scene,o.geometry,o.material,o,null)
    assert.equal(count,expected)
  }
  return {meshes,streams,eye,grass,bark,crown,prepare,wind,draw}
}

test('grass and trees preserve wind, colours, reflected rows and the full-detail capture geometry',()=>{
  const {meshes,eye,grass,bark,crown,prepare,wind,draw}=fixture(),gpu=context(meshes)
  prepare();gpu.upload()
  draw((c,s,g,m,o)=>gpu.check(o===bark?front:all)(c,s,g,m,o))
  const {flow,trees}=wind()
  prepare();gpu.upload();draw(gpu.check(front))
  draw(gpu.check(all),eye.clone())
  flow.setXY(4,-0,24).needsUpdate=true;trees.setY(1,-19).needsUpdate=true
  crown.setColorAt(3,new T.Color(.3,.6,.9));crown.instanceColor.needsUpdate=true
  prepare();gpu.upload();draw(gpu.check(front))
  gpu.writes.length=0
  prepare();gpu.upload();draw(gpu.check(front))
  assert.deepEqual(gpu.writes,[])
  const original=crown.geometry
  crown.geometry=original.clone()
  prepare()
  draw((c,s,g,m,o)=>assert.equal(o.count,o===crown?6:3))
  crown.geometry.dispose();crown.geometry=original
  for(const [o,key] of [[grass,'lawnFlow'],[crown,'plantWind']]){
    o.geometry.dispose();o.geometry.deleteAttribute(key)
  }
  prepare();gpu.upload()
  draw((c,s,g,m,o)=>gpu.check(o===bark?front:all)(c,s,g,m,o))
  wind()
  prepare();gpu.upload();draw(gpu.check(front))
})

// Test the entire swept disk for each vertex, independent of the clipper's
// sphere. Grass can fade to its snow height and bend in any direction.
function outside(o,row,eye){
  const m=new T.Matrix4()
  o.getMatrixAt(row,m)
  m.premultiply(o.matrixWorld).premultiply(eye.matrixWorldInverse).premultiply(eye.projectionMatrix)
  const {position:p,plantWind,lawnFlow}=o.geometry.attributes
  return new T.Frustum().setFromProjectionMatrix(m).planes.some(({normal:n,constant})=>{
    const horizontal=Math.hypot(n.x,n.z)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      let d=n.x*x+n.y*y+n.z*z
      if(plantWind)d=n.y*y+horizontal*Math.max(Math.hypot(x,z),plantWind.getZ(row))
      if(lawnFlow)d=n.x*x+n.z*z+Math.max(n.y*y,-.018*n.y)+horizontal*.86*1.355*Math.max(y,0)**2
      if(d+constant>=0)return false
    }
    return true
  })
}

test('an entire wind cycle stays outside a common plane for each skipped plant',()=>{
  const {streams,eye,prepare,wind}=fixture()
  wind()
  let skipped=0
  for(let i=0;i<16;i++){
    eye.aspect=i%2?.5:2.16
    eye.rotation.set(Math.sin(i)*.37,i*Math.PI/8,0,'YXZ')
    eye.updateProjectionMatrix();prepare()
    for(const {state:{body,ids,kept}} of streams){
      if(kept<0)continue
      const visible=ids.subarray(0,kept)
      for(const row of all)if(!visible.includes(row)){
        assert.ok(outside(body,row,eye))
        skipped++
      }
    }
  }
  assert.ok(skipped>100)
})

test('a dense lawn or a changed transform uses every original row',()=>{
  const {grass,wind,draw,prepare,meshes}=fixture(4100),gpu=context(meshes)
  wind()
  const m=new T.Matrix4().makeTranslation(0,0,-30)
  for(let i=6;i<grass.count;i++)grass.setMatrixAt(i,m)
  prepare();gpu.upload()
  draw((c,s,g,m,o)=>assert.equal(o.count,o===grass?4100:3))
  grass.count=6
  m.elements[4]=.1
  grass.setMatrixAt(1,m);grass.instanceMatrix.needsUpdate=true
  prepare();gpu.upload()
  draw((c,s,g,m,o)=>gpu.check(o===grass?all:front)(c,s,g,m,o))
})

test('each cropped reflection uses its own plant and wind rows without affecting the next eye',()=>{
  const target=new T.WebGLCubeRenderTarget(256),cube=new T.CubeCamera(1.3,330,target)
  cube.coordinateSystem=T.WebGLCoordinateSystem
  cube.updateCoordinateSystem()
  cube.position.y=1.6
  cube.updateMatrixWorld()
  const {meshes,streams,prepare,wind,draw}=fixture(6,cube),gpu=context(meshes)
  const {flow}=wind()
  let clipped=0,shown=0
  function face(cam,zoom=1,dx=0){
    const original=cam.projectionMatrix.clone()
    cam.projectionMatrix.premultiply(new T.Matrix4().makeScale(zoom,zoom,1).setPosition(dx,0,0))
    prepare(cam,target)
    gpu.upload()
    const selected=new Map()
    for(const {state:{body,ids,kept}} of streams){
      const rows=kept<0?all:[...ids.slice(0,kept)]
      if(rows.length)selected.set(body,rows)
      shown+=rows.length
      for(const i of all)if(!rows.includes(i)){
        assert.ok(outside(body,i,cam))
        clipped++
      }
    }
    draw((c,s,g,m,o)=>gpu.check(selected.get(o))(c,s,g,m,o),cam,selected.size)
    for(const o of meshes)assert.equal(o.count,6)
    cam.projectionMatrix.copy(original)
  }
  for(const c of cube.children){face(c);face(c,4,1);face(c,8,-2)}
  assert.ok(clipped>230&&shown>20)
  flow.setXY(1,17,-5);flow.needsUpdate=true
  face(cube.children[5])
  // Keep the same camera and crop. The previous rows must never leak
  // into a partial refresh that reuses the stationary street.
  let visits=0
  for(const s of streams){
    const prior=s.prepare
    s.prepare=(...args)=>{visits++;prior(...args)}
  }
  prepare(cube.children[5],target,false);gpu.upload()
  draw(gpu.check(all),cube.children[5])
  assert.equal(visits,0)
  face(cube.children[5])
  assert.equal(visits,streams.length)
  prepare(cube.children[5],null);gpu.upload()
  draw(gpu.check(all),cube.children[5])
  prepare();gpu.upload()
  draw(gpu.check(front))
  draw(gpu.check(all),cube.children[5])
})

test('a clipped bark suffix does not disable the tighter prepared instance stream',async()=>{
  const {barkRange}=await import('../src/things/level-of-detail/moving.ts')
  const {meshes,bark,eye,prepare,draw}=fixture(),gpu=context(meshes)
  const range=barkRange(bark,eye)
  range.allowed.add(5)
  prepare();gpu.upload()
  bark.onBeforeRender(null,null,eye)
  assert.equal(bark.count,5)
  draw((c,s,g,m,o)=>{if(o===bark)gpu.check(front)(c,s,g,m,o)})
  assert.equal(bark.count,5)
  bark.onAfterRender()
  assert.equal(bark.count,6)
  bark.count=5
  draw((c,s,g,m,o)=>{if(o===bark)assert.equal(o.count,5)})
  range.dispose()
})
