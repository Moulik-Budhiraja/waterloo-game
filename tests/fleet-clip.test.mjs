import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLBindingStates} from 'three/src/renderers/webgl/WebGLBindingStates.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {WebGLObjects} from 'three/src/renderers/webgl/WebGLObjects.js'
import {Motors} from '../src/motors.ts'
import {bindInstances} from '../src/things/level-of-detail/instances.ts'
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

function fixture(){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(55,1.5,.1,1200)
  const motors=new Motors([],models.map(g=>g.clone()),true)
  scene.add(motors.group)
  eye.position.y=1.65
  let draws=0,output
  const renderer={renderBufferDirect(...args){draws++;output(...args)}}
  const clip=bindInstances(renderer,scene,eye,fleetViews(motors))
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
  return {scene,eye,clip,motors,meshes,prepare,draw}
}

// Run Three's own upload and vertex binding paths. Record the actual bytes
// each active instance location reads, including all four matrix columns.
function context(meshes){
  const writes=[],bound={}
  let vao
  const gl={
    FLOAT:5126,INT:5124,UNSIGNED_INT:5125,ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,
    getParameter:()=>16,createVertexArray:()=>({pointers:[],divisors:[]}),deleteVertexArray(){},
    bindVertexArray(v){vao=v},enableVertexAttribArray(){},disableVertexAttribArray(){},
    vertexAttribDivisor(i,n){vao.divisors[i]=n},
    vertexAttribPointer(i,size,type,normalized,stride,offset){
      assert.ok(i<16&&size<=4&&stride<=255)
      vao.pointers[i]={buffer:bound[gl.ARRAY_BUFFER],stride,offset,size}
    },
    createBuffer:()=>({}),deleteBuffer(){},bindBuffer(type,b){bound[type]=b},
    bufferData(type,a){bound[type].bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength).slice()},
    bufferSubData(type,offset,a,start=0,count=a.length){
      const bytes=new Uint8Array(a.buffer,a.byteOffset+start*a.BYTES_PER_ELEMENT,count*a.BYTES_PER_ELEMENT)
      bound[type].bytes.set(bytes,offset);writes.push(bytes.length)
    }
  }
  const info={memory:{geometries:0},render:{frame:0}}
  const buffers=WebGLAttributes(gl),binding=WebGLBindingStates(gl,buffers)
  const objects=WebGLObjects(gl,WebGLGeometries(gl,buffers,info,binding),buffers,info)
  const original=new Map(meshes.map(o=>[o,o.geometry.attributes]))
  const upload=()=>{info.render.frame++;for(const o of meshes)objects.update(o)}
  const check=rows=>(camera,scene,g,m,o)=>{
    assert.equal(o.count,rows.length)
    const a=original.get(o),fields={instanceMatrix:o.instanceMatrix,_condition:a._condition,swRide:a.swRide}
    if(o.instanceColor)Object.assign(fields,{instanceColor:o.instanceColor,_cruise:a._cruise,_steer:a._steer,_travel:a._travel})
    const active={position:{location:0,locationSize:1}}
    let location=1
    for(const [name,attr] of Object.entries(fields)){
      const locationSize=attr.itemSize===16?4:1
      active[name]={location,locationSize};location+=locationSize
    }
    binding.setup(o,m,{id:1,getAttributes:()=>active},g,g.index)
    assert.equal(vao.pointers[0].buffer,buffers.get(a.position).buffer)
    for(const [name,attr] of Object.entries(fields)){
      const source=new Uint32Array(attr.array.buffer,attr.array.byteOffset,attr.array.length)
      for(let k=0;k<attr.itemSize;k++){
        const slot=active[name].location+(k>>2),p=vao.pointers[slot]
        assert.equal(vao.divisors[slot],1)
        const words=new Uint32Array(p.buffer.bytes.buffer)
        for(const [j,row] of rows.entries()){
          assert.equal(words[(p.offset+j*p.stride)/4+(k%4)],source[row*attr.itemSize+k],name)
        }
      }
    }
  }
  return {check,upload,writes,buffers}
}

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
