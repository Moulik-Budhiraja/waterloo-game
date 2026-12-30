import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Bone,BufferGeometry,DynamicDrawUsage,Float32BufferAttribute,Frustum,Matrix4,Mesh,MeshBasicMaterial,StaticDrawUsage,StreamDrawUsage,
  MeshDepthMaterial,OrthographicCamera,PerspectiveCamera,PlaneGeometry,Skeleton,SkinnedMesh,Uint16BufferAttribute,Uint32BufferAttribute,Vector3
} from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {clipSurfaces,rigidSurface,sourceVersion} from '../src/things/level-of-detail/clip.ts'
import {outsidePose,actorSurface} from '../src/things/level-of-detail/skin.ts'
import {names,revision} from '../src/things/ambient-light-and-occlusion/source.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'

function street(){
  const material=new MeshBasicMaterial(),g=new BufferGeometry()
  rigidSurface(material)
  const position=[],indices=[]
  // Widely separated groups with gaps inside and outside of each view.
  for(let i=0;i<72;i++)for(let j=0;j<64;j++){
    const x=(i%9-4)*8+j*.015,z=(Math.floor(i/9)-4)*9,y=(j%9-4)*.25
    const offset=position.length/3
    indices.push(offset,offset+1,offset+2)
    position.push(x,y,z,x+.6,y+.3,z+.4,x+.1,y+.5,z-.4)
  }
  g.setAttribute('position',new Float32BufferAttribute(position,3))
  g.setIndex(indices)
  return new Mesh(g,material)
}
function renderer(lens){
  const submitted=[]
  const renderer={renderBufferDirect(camera,scene,g,m,o,group){
    const {start,count}=g.drawRange
    submitted.push({array:g.index.array.slice(start,start+count),version:g.index.version,group})
    if(m.name==='reject')throw Error('rejected draw')
  }}
  clipSurfaces(renderer,lens)
  return {submitted,draw(o,c,m=o.material,group=null){
    submitted.length=0
    renderer.renderBufferDirect(c,null,o.geometry,m,o,group)
    return submitted[0]
  }}
}
test('contact planes follow the current lens and retain depth and stencil passes',()=>{
  const lens={localContacts:false}
  const {draw}=renderer(lens),eye=new PerspectiveCamera(),plane=new MeshBasicMaterial({transparent:true,depthWrite:false})
  const mesh=new Mesh(new PlaneGeometry(1,1),plane)
  mesh.userData.contactPlane=true
  assert.ok(draw(mesh,eye))
  // A replay can select a detailed contact map before the material is
  // masked. A nested view may still select a different material.
  lens.localContacts=true
  assert.equal(draw(mesh,eye),undefined)
  assert.ok(draw(mesh,eye,new MeshBasicMaterial({depthWrite:false})))
  lens.localContacts=false
  assert.ok(draw(mesh,eye))
  plane.colorWrite=false
  assert.equal(draw(mesh,eye),undefined)
  // A depth or stencil pass may still use the same geometry.
  for(const key of ['depthWrite','stencilWrite']){
    plane[key]=true
    assert.ok(draw(mesh,eye))
    plane[key]=false
  }
  assert.ok(draw(mesh,eye,new MeshDepthMaterial()))
  mesh.userData.contactPlane=false
  assert.ok(draw(mesh,eye))
  mesh.userData.contactPlane=true
  plane.colorWrite=true
  assert.ok(draw(mesh,eye))
})

test('small rigid draws use the current object transform and each camera without repacking',()=>{
  const eye=new PerspectiveCamera(40,1,.1,100),sun=new OrthographicCamera(-9,9,9,-9,.1,100)
  const g=new BufferGeometry(),m=new MeshBasicMaterial(),o=new Mesh(g,m)
  const position=new Float32BufferAttribute([0,0,-6, .2,0,-6, 0,.2,-6],3)
  g.setAttribute('position',position)
  g.setIndex([0,1,2])
  const {draw}=renderer(),shadow=new MeshDepthMaterial()
  o.position.x=6;o.updateMatrixWorld()
  assert.deepEqual(draw(o,eye).array,g.index.array)
  rigidSurface(m)
  assert.equal(draw(o,eye),undefined)
  assert.deepEqual(draw(o,sun,shadow).array,g.index.array)
  eye.position.x=6;eye.updateMatrixWorld()
  assert.ok(draw(o,eye))
  o.position.x=-6;o.updateMatrixWorld()
  assert.equal(draw(o,eye),undefined)
  position.array=new Float32Array([12,0,-6, 12.2,0,-6, 12,.2,-6])
  assert.ok(draw(o,eye))
  assert.equal(g.index.version,0)
  assert.equal(g.drawRange.count,Infinity)
})

test('lighting distinguishes an index edit from a clipped camera or shadow upload',()=>{
  const mesh=street(),index=mesh.geometry.index,ids=names(),{draw}=renderer()
  const eye=new PerspectiveCamera(52,1.6,.1,85),depth=new MeshDepthMaterial()
  const capture=()=>revision(ids,snapshot([mesh],new Vector3(),80,undefined,undefined,undefined,true)[0])
  const start=capture()
  for(const [x,m] of [[1,mesh.material],[19,depth],[-15,mesh.material]]){
    eye.position.set(x,5,10);eye.lookAt(0,0,0);eye.updateMatrixWorld()
    draw(mesh,eye,m)
    assert.deepEqual(capture(),start)
  }
  assert.ok(index.version>0)
  index.array[0]=index.array[1]
  index.needsUpdate=true
  const changed=capture()
  assert.notDeepEqual(changed,start)
  draw(mesh,eye)
  assert.deepEqual(capture(),changed)
})

test('city, terrain and shadow draws retain the source order and every intersecting triangle',()=>{
  const mesh=street(),g=mesh.geometry,raw=g.index.array,p=g.attributes.position
  const {draw}=renderer(),depth=new MeshDepthMaterial()
  const eye=new PerspectiveCamera(52,1.6,.1,85),sun=new OrthographicCamera(-8,8,10,-10,1,100)
  const vertices=[new Vector3(),new Vector3(),new Vector3()]
  let total=0,submitted=0
  for(let n=0;n<40;n++){
    const camera=n%2?eye:sun,a=n*.434
    camera.position.set(17*Math.cos(a),6,23*Math.sin(a))
    camera.lookAt(new Vector3(10*Math.cos(a*3),0,14*Math.sin(a)))
    camera.updateMatrixWorld()
    mesh.position.set(2*Math.sin(a),0,6)
    mesh.rotation.y=a*.08
    mesh.scale.set(1,.5+Math.abs(Math.sin(a)),1)
    mesh.updateMatrixWorld()
    const matrix=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    const frustum=new Frustum().setFromProjectionMatrix(matrix)
    const start=n*3,count=raw.length-2*start
    g.setDrawRange(start,count)
    const m=n%2?mesh.material:depth
    const result=draw(mesh,camera,m)
    assert.deepEqual(draw(mesh,camera,m),result,'an unchanged view must reuse its upload')
    assert.strictEqual(g.index.array,raw)
    assert.deepEqual(g.drawRange,{start,count})
    assert.equal(sourceVersion(g.index),0)
    let dest=0
    for(let k=start;k<start+count;k+=3){
      total++
      if(result?.array[dest]===raw[k]){
        assert.equal(result.array[dest+1],raw[k+1])
        assert.equal(result.array[dest+2],raw[k+2])
        dest+=3;submitted++
      }else{
        for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(p,raw[k+j])
        assert(frustum.planes.some(plane=>vertices.every(v=>plane.distanceToPoint(v)<0)))
      }
    }
    assert.equal(dest,result?.array.length??0)
  }
  assert(submitted<total*.5&&submitted>0)
})

test('edits, empty selections, non-city draws and thrown draws restore the full CPU mesh',()=>{
  const mesh=street(),g=mesh.geometry,raw=g.index.array,{draw}=renderer()
  const camera=new OrthographicCamera(-3,3,4,-4,.1,80)
  camera.position.z=40;camera.updateMatrixWorld()
  const one=draw(mesh,camera)
  assert(one.array.length<raw.length)
  const material=new MeshDepthMaterial({name:'reject'})
  assert.throws(()=>draw(mesh,camera,material),/rejected draw/)
  assert.equal(raw,g.index.array)
  assert.equal(g.drawRange.count,Infinity)
  mesh.position.x=1000;mesh.updateMatrixWorld()
  assert.equal(draw(mesh,camera),undefined)
  mesh.position.x=0;mesh.updateMatrixWorld()
  assert.deepEqual(draw(mesh,camera).array,one.array)
  g.index.needsUpdate=true
  const revision=g.index.version
  assert.deepEqual(draw(mesh,camera).array,one.array)
  assert.equal(sourceVersion(g.index),revision)
  for(let j=0;j<g.attributes.position.count;j++)g.attributes.position.setX(j,-789)
  g.attributes.position.needsUpdate=true
  assert.equal(draw(mesh,camera),undefined)
  mesh.material=new MeshBasicMaterial()
  assert.deepEqual(draw(mesh,camera).array,raw)
})

test('successive compact draws share staging and restore the right bytes on a cached view',()=>{
  const meshes=[street(),street(),street()]
  const camera=new OrthographicCamera(-4,4,4,-4,.1,80)
  camera.position.z=40;camera.updateMatrixWorld()
  const submitted=[]
  const renderer={renderBufferDirect(c,s,g){
    const {start,count}=g.drawRange
    assert(count<g.index.count)
    submitted.push({storage:g.index.array.buffer,copy:g.index.array.slice(start,start+count)})
  }}
  clipSurfaces(renderer)
  const originals=meshes.map(m=>m.geometry.index.array)
  for(const i of [0,1,2,0]){
    const m=meshes[i]
    m.position.x=i*8;m.updateMatrixWorld()
    renderer.renderBufferDirect(camera,null,m.geometry,m.material,m,null)
    assert.strictEqual(m.geometry.index.array,originals[i])
  }
  assert.equal(new Set(submitted.map(v=>v.storage)).size,1)
  assert.notDeepEqual(submitted[0].copy,submitted[2].copy)
  assert.deepEqual(submitted[0].copy,submitted[3].copy)
})

test('clipped elements use a dynamic upload without overwriting the source usage',()=>{
  const mesh=street(),g=mesh.geometry,eye=new OrthographicCamera(-8,8,10,-10,.1,110)
  eye.position.z=50;eye.updateMatrixWorld()
  const usage=[]
  const gl={createBuffer:()=>({}),bindBuffer(){},bufferSubData(){},bufferData(_,data,hint){usage.push(hint)}}
  let gpu
  const target={renderBufferDirect(c,s,g,m){
    if(m.name==='reject')throw Error('rejected draw')
    gpu.update(g.index,0x8893)
  }}
  clipSurfaces(target)
  const draw=(m=mesh.material)=>target.renderBufferDirect(eye,null,g,m,mesh,null)
  for(let i=0;i<2;i++){
    gpu=WebGLAttributes(gl)
    draw();draw()
    assert.equal(g.index.usage,StaticDrawUsage)
  }
  assert.throws(()=>draw(new MeshDepthMaterial({name:'reject'})),/rejected draw/)
  assert.equal(g.index.usage,StaticDrawUsage)
  g.index.setUsage(StreamDrawUsage)
  gpu=WebGLAttributes(gl);draw()
  assert.equal(g.index.usage,StreamDrawUsage)
  assert.deepEqual(usage,[DynamicDrawUsage,DynamicDrawUsage,StreamDrawUsage])
})

test('the shadow and player share one upload until their visible ranges change or overlap',()=>{
  const mesh=street(),raw=mesh.geometry.index.array,depth=new MeshDepthMaterial()
  const eye=new OrthographicCamera(-5,5,4,-4,.1,110),sun=eye.clone()
  eye.position.set(-16,0,49)
  sun.position.set(24,0,49)
  let gpu,data,writes=0
  const gl={createBuffer:()=>({}),bindBuffer(){},
    bufferData(_,array){data=array.slice();writes++},
    bufferSubData(_,offset,array,first=0,count=array.length-first){
      data.set(array.subarray(first,first+count),offset/array.BYTES_PER_ELEMENT)
      writes++
    }}
  gpu=WebGLAttributes(gl)
  const target={renderBufferDirect(c,s,g){
    const {start,count}=g.drawRange
    gpu.update(g.index,0x8893)
    assert.deepEqual(data.slice(start,start+count),g.index.array.slice(start,start+count))
    return data.slice(start,start+count)
  }}
  clipSurfaces(target)
  const submit=c=>{
    c.updateMatrixWorld()
    const result=target.renderBufferDirect(c,null,mesh.geometry,c===sun?depth:mesh.material,mesh,null)
    assert.equal(raw,mesh.geometry.index.array)
    return result
  }
  const a=submit(eye),b=submit(sun),initial=writes
  assert.notDeepEqual(a,b)
  for(let i=0;i<5;i++){
    assert.deepEqual(submit(eye),a)
    assert.deepEqual(submit(sun),b)
  }
  assert.equal(writes,initial)
  gpu=WebGLAttributes(gl)
  assert.deepEqual(submit(sun),b)
  assert.deepEqual(submit(eye),a)
  assert.equal(writes,initial+1)
  eye.left=-50;eye.right=50;eye.updateProjectionMatrix()
  for(let i=0;i<3;i++){
    assert.deepEqual(submit(eye),raw)
    assert.deepEqual(submit(sun),b)
  }
  eye.left=-5;eye.right=5;eye.updateProjectionMatrix()
  assert.deepEqual(submit(eye),a)
  assert.deepEqual(submit(sun),b)
  for(let i=0;i<90;i++){
    const c=i%2?eye:sun
    c.position.x=30*Math.cos(i*.4)
    c.right=5+i%41
    c.left=-c.right
    c.updateProjectionMatrix()
    submit(c)
  }
})

test('overlapping views share blocks, append only the new row and recover skipped uploads',()=>{
  for(const Index of [Uint16BufferAttribute,Uint32BufferAttribute]){
    const mesh=street(),g=mesh.geometry,depth=new MeshDepthMaterial(),span=64*3
    g.setIndex(new Index(g.index.array.slice(0,-45),1))
    const raw=g.index.array,camera=new OrthographicCamera(-35,19,4,-4,.1,110)
    camera.position.z=49;camera.updateMatrixWorld()
    let writes=0,sent=0,copies=0
    const subarray=raw.subarray
    raw.subarray=function(...args){copies++;return subarray.apply(this,args)}
    function context(){
      let data
      const gl={createBuffer:()=>({}),bindBuffer(){},
        bufferData(_,array){data=array.slice();writes++},
        bufferSubData(_,offset,array,first=0,count=array.length-first){
          data.set(array.subarray(first,first+count),offset/array.BYTES_PER_ELEMENT)
          writes++;sent+=count
        }}
      let gpu=WebGLAttributes(gl)
      const target={renderBufferDirect(c,s,g,m){
        if(m.name==='skip')return
        if(m.name==='reject')throw Error('interrupted')
        gpu.update(g.index,0x8893)
        const {start,count}=g.drawRange
        return data.slice(start,start+count)
      }}
      clipSurfaces(target)
      return {reset(){gpu=WebGLAttributes(gl)},draw(m=mesh.material,first=0,end=raw.length,columns=7){
        camera.right=(columns-5)*8+3;camera.updateProjectionMatrix()
        g.setDrawRange(first,end-first)
        const got=target.renderBufferDirect(camera,null,g,m,mesh,null)
        assert.strictEqual(g.index.array,raw)
        assert.deepEqual(g.drawRange,{start:first,count:end-first})
        if(m.name==='skip')return
        const expected=[]
        for(let i=first;i<end;i++)if(Math.floor(i/span)%9<columns)expected.push(raw[i])
        assert.deepEqual(got,new raw.constructor(expected))
      }}
    }
    const a=context(),b=context()
    a.draw(mesh.material,0,45*span)
    const initial=copies
    a.draw(depth,span+3,43*span-6)
    a.draw(mesh.material,0,45*span)
    assert.equal(copies,initial,'resident views should not refill the staging buffer')
    assert.equal(writes,1,'a clipped part of the other view needs no upload')
    a.draw(mesh.material,0,54*span)
    assert.equal(sent,7*span,'only the extra row changed')
    a.draw(new MeshBasicMaterial({name:'skip'}),0,raw.length,8)
    a.draw(mesh.material,3,span-9,8)
    a.draw(mesh.material,9*span+3,raw.length,8)
    a.reset()
    a.draw(depth,15,raw.length,6)
    a.draw(mesh.material,9*span+3,raw.length,8)
    assert.throws(()=>a.draw(new MeshBasicMaterial({name:'reject'}),0,raw.length,5),/interrupted/)
    assert.strictEqual(g.index.array,raw)
    b.draw(depth,9,raw.length,8)
    a.draw(mesh.material,0,raw.length,9)
    assert.equal(sourceVersion(g.index),0)
  }
})

test('large resident draws can keep a few clipped blocks but never lose a new block or extend a draw range',()=>{
  const span=64*3,total=160
  for(const Index of [Uint16BufferAttribute,Uint32BufferAttribute]){
    const g=new BufferGeometry(),material=new MeshBasicMaterial(),depth=new MeshDepthMaterial()
    const mesh=new Mesh(g,material),vertices=[],indices=[]
    rigidSurface(material)
    // Most blocks are in the centre. Five disappear on a narrow turn.
    // The first five on the right enter at the same time on a wider turn.
    for(let i=0;i<total;i++){
      const x=i===64?160:i>=150?40:i%30===1?-10:i%30===2?20:i%10===3?100:0
      for(let j=0;j<span;j++){
        indices.push(indices.length)
        vertices.push(x+(j%3===1?.4:0),j%3===2?.3:0,0)
      }
    }
    g.setAttribute('position',new Float32BufferAttribute(vertices,3))
    g.setIndex(new Index(indices,1))
    const source=g.index.array,camera=new OrthographicCamera(-15,5,5,-5,.1,20)
    camera.position.z=5;camera.updateMatrixWorld()
    let resident,writes=0
    const gl={createBuffer:()=>({}),bindBuffer(){},
      bufferData(_,array){resident=array.slice();writes++},
      bufferSubData(_,offset,array,start=0,count=array.length-start){
        resident.set(array.subarray(start,start+count),offset/array.BYTES_PER_ELEMENT)
        writes++
      }}
    let gpu=WebGLAttributes(gl)
    const renderer={renderBufferDirect(c,s,geometry){
      const {start,count}=geometry.drawRange
      gpu.update(geometry.index,0x8893)
      return resident.slice(start,start+count)
    }}
    clipSurfaces(renderer)
    function draw(left,right,shader=material,start=0,end=source.length){
      camera.left=left;camera.right=right;camera.updateProjectionMatrix()
      g.setDrawRange(start,end-start)
      const got=renderer.renderBufferDirect(camera,null,g,shader,mesh,null)
      assert.strictEqual(g.index.array,source)
      assert.deepEqual(g.drawRange,{start,count:end-start})
      let required=0,at=0
      for(let i=start;i<end;i++){
        const x=vertices[3*i]
        if(x<left||x>right)continue
        while(at<got.length&&got[at]<i)at++
        assert.equal(got[at++],i)
        required++
      }
      assert(got.length<=required+Math.floor(required/12))
      assert(got[0]>=start&&got.at(-1)<end)
      assert(got.every((v,i)=>!i||v>got[i-1]&&(!(i%3)||v===got[i-1]+1)))
      return got
    }
    const full=draw(-15,5)
    const first=writes
    assert.deepEqual(draw(-5,5),full)
    assert.equal(writes,first)
    // A different set of the same size cannot reuse the missing blocks.
    const east=draw(-5,25)
    assert.notDeepEqual(east,full)
    assert(writes>first)
    draw(-5,45,depth)
    draw(-5,5,material,3,149*span-6)
    gpu=WebGLAttributes(gl)
    draw(-5,5,material,6,143*span-3)
    draw(-15,45)
    // A single internal gap can stay inside a contiguous draw.
    const last=110*span+6
    assert.deepEqual(draw(-15,105,depth,3,last),source.slice(3,last))
    assert.deepEqual(draw(-15,105,depth,6,last-3),source.slice(6,last-3))
    assert.equal(sourceVersion(g.index),0)
  }
})

test('joint bounds handle moving limbs, blended poses across the view, shadows and invalid weights',()=>{
  const g=new BufferGeometry(),material=new MeshBasicMaterial(),bones=[new Bone(),new Bone()]
  g.setAttribute('position',new Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
  g.setAttribute('skinIndex',new Uint16BufferAttribute(Array(3).fill([0,1,0,0]).flat(),4))
  g.setAttribute('skinWeight',new Float32BufferAttribute(Array(3).fill([.5,.5,0,0]).flat(),4))
  const mesh=new SkinnedMesh(g,material)
  mesh.add(...bones)
  mesh.bind(new Skeleton(bones),new Matrix4())
  const camera=new PerspectiveCamera(55,1,.1,200)
  const sun=new OrthographicCamera(90,110,20,-20,.1,200)
  const move=(a,b)=>{
    bones[0].position.set(a,0,-10);bones[1].position.set(b,0,-10)
    mesh.updateMatrixWorld();mesh.skeleton.update()
  }
  move(100,105)
  assert.equal(outsidePose(mesh,camera),false,'an untracked shader has no motion guarantee')
  actorSurface(material)
  assert.equal(outsidePose(mesh,camera),true)
  assert.equal(outsidePose(mesh,sun),false)
  move(-100,100)
  assert.equal(outsidePose(mesh,camera),false)
  move(-100,-90)
  assert.equal(outsidePose(mesh,camera),true)
  g.attributes.skinWeight.setX(0,-1)
  g.attributes.skinWeight.needsUpdate=true
  assert.equal(outsidePose(mesh,camera),false)
})

test('the same rig follows late limb, lens, bind and vertex changes between passes',()=>{
  const material=new MeshBasicMaterial(),geometry=new BufferGeometry()
  const position=new Float32BufferAttribute([0,0,0, 0,1,0, -5,0,0],3)
  geometry.setAttribute('position',position)
  geometry.setAttribute('skinIndex',new Uint16BufferAttribute([0,0,0,0, 1,0,0,0, 2,0,0,0],4))
  geometry.setAttribute('skinWeight',new Float32BufferAttribute(Array(3).fill([1,0,0,0]).flat(),4))
  geometry.setIndex([0,1,2])
  const mesh=new SkinnedMesh(geometry,material)
  mesh.bind(new Skeleton([new Bone(),new Bone(),new Bone()]),new Matrix4())
  const eye=new PerspectiveCamera(55,1,.1,200),sun=new OrthographicCamera(70,90,5,-5,.1,200)
  const {draw}=renderer(),pose=mesh.skeleton.boneMatrices
  actorSurface(material)
  for(let i=0;i<3;i++)new Matrix4().makeTranslation(80,0,-10).toArray(pose,i*16)
  assert.equal(draw(mesh,eye),undefined)
  assert.ok(draw(mesh,sun,new MeshDepthMaterial()))
  // A render callback can edit the same bone texture without a new frame.
  pose[32]=16
  assert.ok(draw(mesh,eye))
  pose[32]=1
  assert.equal(draw(mesh,eye),undefined)
  eye.matrixWorldInverse.makeTranslation(-80,0,0)
  assert.ok(draw(mesh,eye))
  eye.matrixWorldInverse.identity()
  mesh.bindMatrix.makeTranslation(-80,0,0)
  assert.ok(draw(mesh,eye))
  mesh.bindMatrix.identity()
  assert.equal(draw(mesh,eye),undefined)
  geometry.morphAttributes.position=[position.clone()]
  assert.ok(draw(mesh,eye))
  delete geometry.morphAttributes.position
  position.setX(2,-80);position.needsUpdate=true
  assert.ok(draw(mesh,eye))
})

test('a turn can change both edges of a terrain buffer without uploading the centre again',()=>{
  const span=64*3,total=320*span
  for(const Index of [Uint16BufferAttribute,Uint32BufferAttribute]){
    const g=new BufferGeometry(),m=new MeshBasicMaterial(),mesh=new Mesh(g,m)
    rigidSurface(m)
    const positions=new Float32Array(3*total)
    for(let i=0;i<total;i++){
      const block=Math.floor(i/span)
      const x=block<50?-4:block<100?4:block<250?0:block<285?-4:4
      positions[3*i]=x+(i%3===1?.25:0)
      positions[3*i+1]=i%3===2?.25:0
    }
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setIndex(new Index(Uint16Array.from({length:total},(_,i)=>i),1))
    const original=g.index.array,eye=new OrthographicCamera(-7,1,2,-2,.1,10)
    eye.position.z=5;eye.updateMatrixWorld()
    let resident,interrupt=false
    const updates=[]
    const gl={createBuffer:()=>({}),bindBuffer(){},
      bufferData(_,array){resident=array.slice()},
      bufferSubData(_,offset,array,start=0,count=array.length){
        if(interrupt&&count===35*span)throw Error('second range interrupted')
        resident.set(array.subarray(start,start+count),offset/array.BYTES_PER_ELEMENT)
        updates.push(count)
      }}
    let gpu=WebGLAttributes(gl)
    const renderer={renderBufferDirect(c,s,geo){
      gpu.update(geo.index,0x8893)
      const {start,count}=geo.drawRange
      return resident.slice(start,start+count)
    }}
    clipSurfaces(renderer)
    function turn(right){
      eye.left=right?-1:-7;eye.right=right?7:1;eye.updateProjectionMatrix()
      const got=renderer.renderBufferDirect(eye,null,g,m,mesh,null)
      assert.deepEqual(got,original.filter(i=>positions[3*i]>=eye.left&&positions[3*i]<=eye.right))
      assert.strictEqual(g.index.array,original)
      assert.equal(sourceVersion(g.index),0)
    }
    turn(false)
    turn(true)
    turn(true)
    assert.deepEqual(updates,[50*span,35*span])
    gpu=WebGLAttributes(gl)
    turn(false)
    turn(true)
    assert.deepEqual(updates,[50*span,35*span,50*span,35*span])

    // The first edge reached the GPU. The second one did not. Both
    // the interrupted view and a later turn must still draw in order.
    interrupt=true
    assert.throws(()=>turn(false),/second range interrupted/)
    assert.strictEqual(g.index.array,original)
    interrupt=false
    turn(false)
    assert.equal(updates.at(-1),total)
    turn(true)
    assert.deepEqual(updates.slice(-2),[50*span,35*span])
  }
})

import {referenceDraw} from '../src/things/level-of-detail/reference.ts'
test('full reference restores source indices across repeated eye and shadow switches',()=>{
 const mesh=street(),g=mesh.geometry,index=g.index,original=index.array.slice()
 const camera=new PerspectiveCamera(52,1.6,.1,85),shadow=new MeshDepthMaterial()
 camera.position.set(1,5,10);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 let gpu,version=-1
 const device={renderBufferDirect(c,s,g){
  if(version!==index.version){gpu=index.array.slice();version=index.version}
  return gpu.slice(g.drawRange.start,g.drawRange.start+g.drawRange.count)
 }}
 clipSurfaces(device)
 const draw=m=>device.renderBufferDirect(camera,null,g,m,mesh,null)
 const first=draw(mesh.material)
 assert(first.length>0&&first.length<original.length)
 for(const material of [mesh.material,shadow,mesh.material]){
  referenceDraw.add(device)
  assert.deepEqual(draw(material),original)
  assert.equal(sourceVersion(index),0)
  referenceDraw.delete(device)
  assert.deepEqual(draw(mesh.material),first)
 }
})
