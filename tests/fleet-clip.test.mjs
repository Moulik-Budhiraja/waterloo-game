import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {context} from './instance-bindings.mjs'
import {Motors} from '../src/motors.ts'
import {bindInstances,shadowInstances} from '../src/things/level-of-detail/instances.ts'
import {fleetViews} from '../src/things/level-of-detail/fleet.ts'
import {fleet as weather} from '../src/things/surface-weather-layer/vehicles.ts'
import {steering} from '../src/things/vehicle-handling-physics/steering.ts'
import {project} from '../src/things/vehicle-framework/projection.ts'

const models=await Promise.all(['sedan','utility','hatch','sport'].map(async name=>{
  const data=Uint8Array.from(readFileSync('public/assets/'+name+'.glb'))
  const asset=await new GLTFLoader().parseAsync(data.buffer,'')
  return asset.scene.getObjectByName(name).geometry
}))
const all=[0,1,2,3,4,5],front=[1,3,4]

function fixture(casting=false){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(55,1.5,.1,1200)
  const motors=new Motors([],models.map(g=>g.clone()),true)
  scene.add(motors.group)
  eye.position.y=1.65
  let draws=0,output
  const renderer={shadowMap:{enabled:true},renderBufferDirect(...args){draws++;output(...args)}}
  const sun=new T.DirectionalLight()
  sun.position.set(0,60,11);sun.target.position.set(0,0,11)
  sun.shadow.camera.up.set(0,0,-1)
  sun.castShadow=true
  if(casting)scene.add(sun,sun.target)
  const clip=bindInstances(renderer,scene,eye,fleetViews(motors),
    casting?{sun,streams:fleetViews(motors,true)}:undefined)
  weather(motors,{})
  const cars=[]
  for(let body=0;body<4;body++)for(const scale of [1,9]){
    const locations=[[0,11],[0,-18],[26,-5],[-2,-9],[3,-11],[-30,1]]
    for(const [i,[u,v]] of locations.entries()){
      const x=u*scale,z=v*scale,matrix=new T.Matrix4().makeRotationY(i*.14).setPosition(x,0,z)
      steering.set(matrix,{steerAngle:i*.29-.7})
      if(scale===1&&i===1)project(matrix,{
        read:()=>({lamps:[true,false],free:[1]}),
        part:key=>({cp:+!key.endsWith('right'),blocking:!key.endsWith('left')})
      },2.1)
      cars.push({x,y:0,z,body,matrix,coat:0x432156+i*35536,wheel:i+.7,priority:i/10,
        brake:i/5,blinker:i%2?1:-1,suspension:[i*.04,-.18,.19,-i*.03]})
    }
  }
  motors.weather(.8,.5,undefined,cars[1],.71)
  motors.update(0,0);motors.drive(cars,0,0,2.3)
  for(const b of motors.bins){
    assert.equal(b.count,6)
    const film=b.geometry.attributes.swRide
    for(const i of all)film.setXYZ(i,i/7,-0,i*.03)
    film.needsUpdate=true
  }
  const meshes=[...motors.panes,...motors.bins]
  const prepare=(camera=eye)=>{
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera,null)
  }
  function draw(check,camera=eye,world=scene,material){
    draws=0;output=check
    for(const m of meshes)renderer.renderBufferDirect(camera,world,m.geometry,material??m.material,m,null)
    return draws
  }
  return {scene,eye,clip,motors,meshes,prepare,draw,sun,renderer}
}

test('sun and player keep independent car rows, even when the only shadow comes from behind the camera',()=>{
  const {sun,prepare,draw,meshes}=fixture(true)
  const light=sun.shadow.camera,depth=new T.MeshDepthMaterial()
  const gpu=context(meshes),selected=(gpu,rows)=>(...args)=>gpu.check(args[4].castShadow?rows:all)(...args)
  gpu.upload();prepare()
  draw(gpu.check(all),light,null,depth)
  gpu.upload()
  draw(selected(gpu,[0]),light,null,depth)
  draw(gpu.check(front))
  draw(selected(gpu,[0]),light,null,depth)
  draw(gpu.check(all),light.clone(),null,depth)
  light.right=42
  light.updateProjectionMatrix()
  draw(gpu.check(all),light,null,depth)
  light.right=5
  light.updateProjectionMatrix()
  sun.target.position.z=sun.position.z=-14
  prepare()
  draw(gpu.check(all),light,null,depth)
  gpu.upload()
  draw(selected(gpu,[1,3,4]),light,null,depth)
  const fresh=context(meshes)
  prepare();fresh.upload()
  draw(selected(fresh,[1,3,4]),light,null,depth)
  draw(fresh.check(front))
  sun.shadow.autoUpdate=false
  prepare()
  draw(fresh.check(all),light,null,depth)
})

test('the solar column can reuse the shadow rows without changing the player, glass or following sun pass',()=>{
  const {sun,scene,renderer,prepare,draw,meshes,clip}=fixture(true)
  const spare=new T.DirectionalLight(),eye=spare.shadow.camera,depth=new T.MeshDepthMaterial()
  spare.position.set(0,60,-14);spare.target.position.set(0,0,-14)
  eye.up.set(0,0,-1)
  spare.updateMatrixWorld();spare.target.updateMatrixWorld()
  const gpu=context(meshes),selected=rows=>(...args)=>gpu.check(args[4].castShadow?rows:all)(...args)
  const solar=fn=>shadowInstances(renderer,scene,spare,fn)
  const pass=rows=>draw(selected(rows),eye,null,depth)
  sun.shadow.autoUpdate=false
  prepare();gpu.upload()
  solar(()=>{
    pass(all)
    gpu.upload()
    pass([1,3,4])
    draw(gpu.check(front))
  })
  pass(all)
  shadowInstances({},scene,spare,()=>pass(all))
  clip.enabled=false
  solar(()=>pass(all))
  clip.enabled=true
  assert.throws(()=>solar(()=>{pass([1,3,4]);throw Error('cancelled')}),/cancelled/)
  pass(all)
  sun.shadow.autoUpdate=true
  prepare();gpu.upload()
  draw(selected([0]),sun.shadow.camera,null,depth)
  solar(()=>{
    gpu.upload()
    pass([1,3,4])
  })
  draw(gpu.check(front))
  draw(gpu.check(all),sun.shadow.camera,null,depth)
  prepare();gpu.upload()
  draw(selected([0]),sun.shadow.camera,null,depth)
})

test('moving cars and glass keep each lamp, steering, suspension and weather row through a context reset',()=>{
  const {prepare,draw,meshes,eye,scene,motors}=fixture(),gpu=context(meshes)
  const original=meshes.map(m=>m.geometry.attributes)
  const ray=new T.Raycaster(new T.Vector3(0,.67,0),new T.Vector3(0,0,-1))
  const hits=()=>ray.intersectObject(motors.bins[0],false).map(q=>q.instanceId)
  prepare();gpu.upload()
  const before=hits()
  assert.ok(before.includes(1))
  assert.equal(draw(gpu.check(front)),meshes.length)
  const mirror=eye.clone()
  prepare(mirror)
  assert.equal(draw(gpu.check(all),mirror),meshes.length)
  draw(gpu.check(all),new T.OrthographicCamera(),null,new T.MeshDepthMaterial())
  draw(gpu.check(all),eye,new T.Scene())
  draw(gpu.check(front))
  assert.throws(()=>draw(()=>{throw Error('interrupted')}),/interrupted/)
  meshes.forEach((o,i)=>{assert.equal(o.count,6);assert.equal(o.geometry.attributes,original[i])})
  assert.deepEqual(hits(),before)
  prepare();gpu.upload();draw(gpu.check(front))
  assert.deepEqual(gpu.writes,[])
  eye.rotation.y=Math.PI
  prepare()
  // WebGLObjects can have already visited these meshes during a shadow pass.
  draw(gpu.check(all))
  gpu.upload();draw(gpu.check([0]))
  const restored=context(meshes)
  prepare();restored.upload();draw(restored.check([0]))
  const body=motors.bins[0].geometry
  body.dispose()
  body.attributes.swRide.setXYZ(0,.22,.77,.05).needsUpdate=true
  prepare();restored.upload();draw(restored.check([0]))
  scene.overrideMaterial=new T.MeshBasicMaterial()
  prepare();draw(restored.check(all))
})

// Independently project the source glass and every displaced tyre vertex.
// If both sets are beyond one common clip plane, no triangle can cross it.
function outside(o,row,camera){
  const matrix=new T.Matrix4()
  o.getMatrixAt(row,matrix)
  matrix.premultiply(o.matrixWorld).premultiply(camera.matrixWorldInverse).premultiply(camera.projectionMatrix)
  const v=new T.Vector4()
  const {position:p,_axle:axle,_cruise:roll,_steer:rack,_travel:travel}=o.geometry.attributes
  const c=roll.getX(row),s=roll.getY(row),u=Math.cos(rack.getX(row)),w=Math.sin(rack.getX(row))
  let mask=63
  function visit(x,y,z){
    v.set(x,y,z,1).applyMatrix4(matrix)
    mask&=(v.x< -v.w?1:0)|(v.x>v.w?2:0)|(v.y< -v.w?4:0)|(v.y>v.w?8:0)|(v.z< -v.w?16:0)|(v.z>v.w?32:0)
  }
  for(let i=0;i<p.count&&mask;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    visit(x,y,z)
    const h=axle.getX(i),a=axle.getY(i)
    if(h<=0)continue
    const ry=h+c*(y-h)-s*(z-a),dz=s*(y-h)+c*(z-a)
    const pivot=Math.sign(x)*rack.getY(row)
    const dy=travel.getComponent(row,(a<0?0:2)+(x<0?0:1))
    if(a<0)visit(pivot+u*(x-pivot)-w*dz,ry+dy,a+w*(x-pivot)+u*dz)
    else visit(x,ry+dy,a+dz)
  }
  return mask!==0
}

test('every rejected real car stays outside one plane through roll, steering, suspension and shear',()=>{
  const {clip,eye,motors,prepare,draw}=fixture()
  motors.group.rotation.set(.11,.13,-.07)
  for(const body of motors.bins)for(const i of all){
    const m=new T.Matrix4()
    body.getMatrixAt(i,m)
    m.scale(new T.Vector3(.83+i*.08,1.23,.88))
    m.elements[4]+=(i-3)*.17
    body.setMatrixAt(i,m)
  }
  let omissions=0
  for(let i=0;i<12;i++){
    eye.aspect=[.48,1.77,2.2][i%3]
    eye.far=i%3?500:125
    eye.rotation.set(.35*Math.sin(i),Math.PI*i/6,.13,'YXZ')
    eye.updateProjectionMatrix()
    prepare()
    for(const {state:{body,ids,kept,total}} of clip.streams){
      if(kept<0)continue
      let next=0
      for(let n=0;n<total;n++){
        if(next<kept&&ids[next]===n){next++;continue}
        assert.ok(outside(body,n,eye))
        omissions++
      }
      assert.equal(next,kept)
    }
  }
  assert.ok(omissions>200)
  eye.position.z=-500;eye.rotation.set(0,0,0)
  prepare()
  assert.equal(draw(assert.fail),0)
})

test('unknown instance fields and changed pane transforms keep the source rows',()=>{
  const {motors,eye,prepare,draw,meshes}=fixture(),gpu=context(meshes)
  const g=motors.bins[0].geometry
  g.setAttribute('_newLamp',new T.InstancedBufferAttribute(new Float32Array(136),1))
  motors.panes[1].position.x=1
  motors.bins[2].geometry.attributes.position.needsUpdate=true
  const rack=motors.bins[3].geometry.attributes._steer
  rack.setY(0,2)
  prepare();gpu.upload()
  const rows=new Map()
  for(const [i,b] of motors.bins.entries()){
    const ids=i<3?all:i===3?[0,...front]:front
    rows.set(b,ids)
    if(motors.panes[i])rows.set(motors.panes[i],ids)
  }
  assert.equal(draw((c,s,g,m,o)=>gpu.check(rows.get(o))(c,s,g,m,o)),meshes.length)
  eye.layers.set(2)
  prepare();draw(gpu.check(all))
})

function selected(stream,camera){
  camera.updateMatrixWorld()
  const {state}=stream
  const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(state.body.matrixWorld)
  stream.prepare(new T.Frustum().setFromProjectionMatrix(m),camera,m)
  return state.kept<0?all:Array.from(state.ids.subarray(0,state.kept))
}

test('side-on cars clear each frustum sooner, but one displaced or steered tyre keeps every draw',()=>{
  const {motors,clip}=fixture()
  for(const shadow of [false,true]){
    const camera=shadow?new T.OrthographicCamera(-4,4,4,-4,.1,100):new T.PerspectiveCamera(90,1,.1,100)
    // Align the right and top clip planes with local X and Y respectively.
    const edge=d=>shadow?4+d:10+d*Math.SQRT2
    const side=d=>new T.Matrix4().makeRotationY(shadow?0:-Math.PI/4).setPosition(edge(d),0,-10)
    const top=d=>new T.Matrix4().makeRotationX(shadow?0:Math.PI/4).setPosition(0,edge(d),-10)
    for(const stream of shadow?fleetViews(motors,true):clip.streams){
      const {body}=stream.state
      const {_steer:rack,_travel:travel,_cruise:roll}=body.geometry.attributes
      const poses=[side(1.72),side(.6),top(1.72),top(.06),top(1.72),side(1.26)]
      for(const i of all){
        body.setMatrixAt(i,poses[i])
        travel.setXYZW(i,0,0,0,0);rack.setX(i,0);roll.setXY(i,1,0)
      }
      body.instanceMatrix.needsUpdate=travel.needsUpdate=rack.needsUpdate=roll.needsUpdate=true
      const before=selected(stream,camera)
      assert.ok(!before.includes(0)&&!before.includes(2)&&!before.includes(4))
      assert.ok(outside(body,5,camera))
      travel.setW(2,-2).needsUpdate=true
      rack.setXY(5,Math.PI/2,1).needsUpdate=true
      assert.deepEqual(selected(stream,camera),[1,2,3,5])
      assert.ok(!outside(body,2,camera)&&!outside(body,5,camera))
      assert.ok(outside(body,0,camera)&&outside(body,4,camera))
    }
  }
})

test('malformed vehicle rows, changed axles and unbounded materials fall back to the source',()=>{
  const {motors,clip,eye}=fixture()
  const [stream]=clip.streams,{body}=stream.state,g=body.geometry
  const {_travel:travel,_steer:rack,_cruise:roll,_axle:axle}=g.attributes
  rack.setX(0,NaN).needsUpdate=true
  travel.setW(2,Infinity).needsUpdate=true
  roll.setX(5,1.1).needsUpdate=true
  assert.deepEqual(selected(stream,eye),all)
  rack.setX(0,0).needsUpdate=true
  travel.setW(2,0).needsUpdate=true
  roll.setXY(5,1,0).needsUpdate=true
  assert.deepEqual(selected(stream,eye),front)
  body.material.displacementMap=new T.Texture()
  assert.deepEqual(selected(stream,eye),all)
  body.material.displacementMap=null
  assert.deepEqual(selected(stream,eye),front)
  axle.needsUpdate=true
  assert.deepEqual(selected(stream,eye),all)
  for(const malformed of [null,new T.BufferAttribute(new Float32Array(4),2),axle.clone().setX(0,NaN)]){
    if(!malformed)g.deleteAttribute('_axle')
    else g.setAttribute('_axle',malformed)
    assert.equal(fleetViews({...motors,bins:[body]}).length,0)
  }
})
