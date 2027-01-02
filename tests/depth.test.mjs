import {clipSurfaces,rigidSurface} from '../src/things/level-of-detail/clip.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {depthBatch} from '../src/things/level-of-detail/depth.ts'
import {eyePlanes} from '../src/things/level-of-detail/ground.ts'
import {staticRanges} from '../src/things/level-of-detail/static.ts'
import {fixturesOnly,roomFinishes} from '../src/fixture-surfaces.ts'
import {coverage,occlusion,panels,replayDepth,rigidContents,roomShell} from '../src/things/level-of-detail/occlusion.ts'

function triangleList(n=100){
  const g=new T.BufferGeometry(),p=[],faces=[]
  for(let i=0;i<n;i++){
    const j=3*i,z=-5-i/100
    p.push(-2,0,z,2,0,z,0,2,z)
    faces.push(j,j+1,j+2)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('surface',new T.Uint16BufferAttribute(new Uint16Array(3*n),1))
  g.setIndex(faces)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,1,-5),n/100+4)
  return g
}

function fixture(n,city=false){
  const scene=new T.Scene(),building=new T.Group(),camera=new T.PerspectiveCamera(),material=new T.MeshLambertMaterial()
  if(city)Object.assign(material,{fixturesOnly})
  const renderer={xr:{isPresenting:false},capabilities:{},clippingPlanes:[]}
  const g=triangleList(n),source=new T.Mesh(g,material)
  scene.add(building)
  building.add(source)
  let before=0,after=0
  scene.onBeforeRender=()=>{before++}
  scene.onAfterRender=()=>{after++}
  depthBatch(renderer,scene,camera,material,[building])
  const proxy=scene.children.at(-1),v=proxy.geometry.attributes.position
  function draw(eye=camera,r=renderer){
    scene.updateMatrixWorld()
    eye.updateMatrixWorld()
    scene.onBeforeRender(r,scene,eye)
    const count=proxy.visible?proxy.geometry.drawRange.count:0
    scene.onAfterRender(r,scene,eye)
    assert.equal(before,after)
    assert.equal(proxy.visible,false)
    return count
  }
  return {scene,camera,g,building,renderer,material,source,proxy,v,draw}
}

test('dense shells seed only the current opaque list and restore the source pose',()=>{
  const {scene,camera,source,building,proxy,renderer,g,material}=fixture(4000,true)
  const room=Object.assign(new T.MeshLambertMaterial(),{roomFinishes})
  const inside=new T.Mesh(g,room),other=new T.Mesh(g,new T.MeshLambertMaterial())
  inside.position.set(4,3,-2)
  building.add(inside,other)
  const rows=[source,inside,other].map(object=>({object,material:object.material,geometry:object.geometry,group:null}))
  const draws=[]
  renderer.renderLists={get:(world,index)=>{
    assert.equal(world,scene)
    assert.equal(index,0)
    return {opaque:rows}
  }}
  renderer.renderBufferDirect=(c,s,geometry,m,o,group)=>{
    assert.equal(c,camera)
    assert.equal(s,scene)
    assert.equal(geometry,o.geometry)
    assert.equal(group,null)
    assert.equal(m.colorWrite,false)
    assert.equal(m.depthWrite,true)
    assert.ok(m.polygonOffset&&m.polygonOffsetUnits>0)
    assert.match(m.fragmentShader,/code>=256\.\|\|code==24\.\|\|code==170\.\|\|code==172\.\)discard/)
    assert.deepEqual(o.modelViewMatrix,new T.Matrix4().multiplyMatrices(c.matrixWorldInverse,o.matrixWorld))
    draws.push(o)
  }
  function prime(){
    draws.length=0
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera)
    if(proxy.visible)proxy.onAfterRender(renderer,scene,camera,proxy.geometry,proxy.material,null)
    scene.onAfterRender(renderer,scene,camera)
    return draws
  }
  camera.position.set(2,1,5)
  const pose=inside.modelViewMatrix.clone()
  assert.deepEqual(prime(),[source,inside])
  assert.deepEqual(inside.modelViewMatrix,pose)
  rows.shift()
  assert.deepEqual(prime(),[inside])
  for(const change of [{alphaTest:.5},{transparent:true},{depthWrite:false},{stencilWrite:true},
    {polygonOffset:true},{side:T.DoubleSide},{clippingPlanes:[new T.Plane()]},{colorWrite:false}]){
    const key=Object.keys(change)[0],original=room[key]
    Object.assign(room,change)
    assert.deepEqual(prime(),[])
    room[key]=original
  }
  inside.onBeforeRender=()=>{}
  assert.deepEqual(prime(),[])
  inside.onBeforeRender=T.Mesh.prototype.onBeforeRender
  rows[0].group={start:0,count:30}
  assert.deepEqual(prime(),[])
  rows[0].group=null
  rows[0].object=new T.InstancedMesh(g,room,1)
  assert.deepEqual(prime(),[])
  rows[0].object=inside
  inside.geometry=triangleList(4000)
  assert.deepEqual(prime(),[])
  assert.equal(source.material,material)
})

test('a wall with a shorter eye range still seeds depth, from exactly the triangles its colour pass draws',()=>{
  const {scene,camera,source,building,proxy,renderer,g,material}=fixture(4000,true)
  const before=source.onBeforeRender,after=source.onAfterRender,seeded=[]
  // The pass only runs beside a plain wall.
  building.add(new T.Mesh(triangleList(),material))
  const part={levels:[{level:0,triangles:4000,proof:()=>true}]}
  const ranges=staticRanges(source,material,camera,part)
  assert.notEqual(source.onBeforeRender,before)
  renderer.renderLists={get:()=>({opaque:[{object:source,material,geometry:g,group:null}]})}
  renderer.renderBufferDirect=(_c,_s,geometry,m,o)=>{
    assert.equal(o,source)
    assert.equal(m.colorWrite,false)
    seeded.push({...geometry.drawRange})
  }
  function prime(){
    seeded.length=0
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera)
    if(proxy.visible)proxy.onAfterRender(renderer,scene,camera,proxy.geometry,proxy.material,null)
    scene.onAfterRender(renderer,scene,camera)
    assert.deepEqual(g.drawRange,{start:0,count:Infinity})
    return seeded
  }
  function colour(eye=camera){
    source.onBeforeRender(renderer,scene,eye,g,material,null)
    const range={...g.drawRange}
    source.onAfterRender(renderer,scene,eye,g,material,null)
    return range
  }
  const all={start:0,count:Infinity}
  // Every run ahead of the lens, then only the far or the near end.
  for(const [z,turn,start,end] of [[0,0,0,12000],[-25,0,5376,12000],[-25,Math.PI,0,6144]]){
    camera.position.z=z;camera.rotation.y=turn;camera.updateMatrixWorld()
    ranges.update(eyePlanes(camera));part.apply(1)
    assert.deepEqual(colour(),{start,count:end-start})
    assert.deepEqual(prime(),[colour()])
  }
  // The camera can move on after the ranges were chosen. Neither pass may
  // then draw a triangle that the other leaves out.
  camera.rotation.y=0
  assert.deepEqual(prime(),[colour()])
  assert.deepEqual(colour(camera.clone()),all)
  part.apply(0)
  assert.deepEqual(colour(),all)
  assert.deepEqual(prime(),[all])
  part.apply(1)
  // An edited source loses its shorter range in both passes at once.
  g.attributes.position.needsUpdate=true
  ranges.update(eyePlanes(camera))
  assert.deepEqual(prime(),[all])
  // A hook around the range hooks can change anything about the draw.
  const wrapped={onBeforeRender:source.onBeforeRender,onAfterRender:source.onAfterRender}
  for(const key of Object.keys(wrapped)){
    source[key]=function(...args){wrapped[key].apply(this,args)}
    assert.deepEqual(prime(),[],key)
    source[key]=wrapped[key]
    assert.equal(prime().length,1,key)
  }
  ranges.dispose()
  assert.equal(source.onBeforeRender,before)
  assert.equal(source.onAfterRender,after)
  assert.deepEqual(prime(),[all])
  // So can one that was there before them.
  for(const key of Object.keys(wrapped)){
    source[key]=()=>{}
    const inner=staticRanges(source,material,camera,{levels:[part.levels[0]]})
    assert.deepEqual(prime(),[],key)
    inner.dispose()
    source[key]=key==='onBeforeRender'?before:after
  }
})

test('turns reuse one depth-only wall draw while the actual mesh stays intact',()=>{
  const {camera,material,source,proxy,v,g,draw}=fixture()
  const array=g.index.array
  assert.equal(draw(),300)
  assert.equal(proxy.material.colorWrite,false)
  assert.equal(proxy.material.depthWrite,true)
  assert.ok(proxy.material.polygonOffset&&proxy.material.polygonOffsetUnits>0)
  assert.ok(proxy.renderOrder<source.renderOrder)
  assert.equal(proxy.castShadow,false)
  assert.equal(proxy.receiveShadow,false)
  assert.equal(proxy.frustumCulled,false)
  assert.equal(source.material,material)
  assert.equal(g.index.array,array)
  assert.equal(g.index.version,0)
  assert.deepEqual(g.drawRange,{start:0,count:Infinity})
  assert.deepEqual(v.array.slice(0,900),g.attributes.position.array)
  const version=v.version
  camera.position.set(4,1,1)
  for(let i=0;i<100;i++){
    camera.rotation.y+=.2
    assert.equal(draw(),300)
  }
  assert.equal(v.version,version)
  assert.equal(draw(new T.OrthographicCamera()),0)
  assert.equal(draw(camera,{}),0)
  assert.equal(draw(),300)
  camera.position.x=16
  assert.equal(draw(),300)
  assert.equal(v.version,version+1)
  camera.position.x=300
  assert.equal(draw(),0)
  camera.position.x=0
  assert.equal(draw(),300)
})

test('only fully opaque triangles in the current source draw range can supply depth',()=>{
  const {g,draw,v}=fixture()
  const t=g.attributes.surface
  for(const [i,x] of [24,170,172,256,257,511].entries())t.setX(3*i+i%3,x)
  assert.equal(draw(),282)
  assert.equal(v.array[2],g.attributes.position.array[56])
  g.setDrawRange(12,10)
  assert.equal(draw(),3)
  g.setDrawRange(0,300)
  assert.equal(draw(),282)
  t.setX(18,24);t.needsUpdate=true
  assert.equal(draw(),279)
  const p=g.attributes.position
  p.setX(21,-2.5);p.needsUpdate=true
  assert.equal(draw(),279)
  assert.equal(v.array[0],-2.5)
  g.index.setX(21,22);g.index.needsUpdate=true
  assert.equal(draw(),276)
  g.setIndex(Array.from({length:300},(_,i)=>i))
  assert.equal(draw(),279)
  g.setAttribute('surface',new T.Uint8BufferAttribute(new Uint8Array(300),1))
  assert.equal(draw(),300)
  g.boundingSphere.radius=1
  assert.equal(draw(),0)
})

test('source invalidation cannot leave a hidden wall in front of the player',()=>{
  const changes=[
    ({source})=>{source.visible=false},
    ({building})=>{building.visible=false},
    ({building})=>{building.position.z=2},
    ({building})=>building.removeFromParent(),
    ({source})=>source.removeFromParent(),
    ({source})=>{source.material=new T.MeshBasicMaterial()},
    ({source})=>{source.material=[source.material]},
    ({source})=>{source.geometry=new T.PlaneGeometry()},
    ({source})=>source.layers.set(3),
    ({source})=>{source.onBeforeRender=()=>{}},
    ({g})=>g.setDrawRange(0,0),
    ({g})=>g.setDrawRange(1,20),
    ({g})=>g.setIndex(null),
    ({g})=>g.addGroup(0,300),
    ({g})=>{g.morphAttributes.position=[g.attributes.position]},
    ({g})=>g.deleteAttribute('surface'),
    ({g})=>{g.attributes.surface.normalized=true},
    ({g})=>{g.attributes.position.normalized=true}
  ]
  for(const change of changes){
    const f=fixture()
    assert.equal(f.draw(),300)
    change(f)
    assert.equal(f.draw(),0,String(change))
  }
})

test('special cameras and nonstandard material passes use the regular renderer alone',()=>{
  const {camera,scene,material,renderer,draw}=fixture()
  for(const [o,key,value] of [
    [scene,'overrideMaterial',new T.MeshNormalMaterial()],[renderer.xr,'isPresenting',true],
    [renderer,'clippingPlanes',[new T.Plane()]],[renderer.capabilities,'reversedDepthBuffer',true],
    [renderer.capabilities,'logarithmicDepthBuffer',true],[material,'wireframe',true],
    [material,'visible',false],[material,'transparent',true],[material,'side',T.DoubleSide],
    [material,'depthWrite',false],[material,'depthTest',false],[material,'depthFunc',T.LessDepth],
    [material,'alphaTest',.5],[material,'alphaHash',true],[material,'displacementMap',new T.Texture()],
    [material,'polygonOffset',true],[material,'stencilWrite',true],[material,'clippingPlanes',[new T.Plane()]]
  ]){
    const old=o[key]
    assert.equal(draw(),300,key)
    o[key]=value
    assert.equal(draw(camera),0,key)
    o[key]=old
  }
  assert.equal(draw(),300)
})

test('large neighbourhoods cap the upload at whole triangles and leave room for context restoration',()=>{
  const {draw,v,source,g,building,material}=fixture(18000)
  assert.equal(draw(),16384*3)
  assert.equal(v.array.length,16384*9)
  assert.deepEqual(v.updateRanges,[{start:0,count:v.array.length}])
  v.clearUpdateRanges()
  assert.equal(draw(),16384*3)
  assert.deepEqual(v.updateRanges,[])
  source.removeFromParent()
  building.add(new T.InstancedMesh(g,material,1),new T.SkinnedMesh(g,material))
  assert.equal(draw(),0)
  building.add(new T.Mesh(triangleList(),material))
  for(let i=0;i<30;i++)draw()
  assert.equal(draw(),300)
  assert.deepEqual(v.updateRanges,[{start:0,count:900}])
})

function coveredStreet(blocks=[[0,-3],[0,-24],[13,-24],[7.7,-24]],copies=512){
  const {scene,camera,material,building,source,proxy,renderer,g}=fixture()
  const position=g.attributes.position,backdrop=g.attributes.surface
  // Two triangles form a wall in the centre of the view. Keep the
  // remaining triangles in this buffer too small for the depth batch.
  position.array.fill(0)
  position.array.set([-2,-2,-6,2,-2,-6,2,2,-6,-2,-2,-6,2,2,-6,-2,2,-6])
  g.boundingSphere=new T.Sphere(new T.Vector3(0,0,-6),5)
  camera.fov=70;camera.aspect=2;camera.near=.052;camera.far=200;camera.updateProjectionMatrix()
  const positions=[],index=[]
  // A near block, one behind the panel, one next to it and a grazing edge.
  for(const [x,z] of blocks){
    for(let i=0;i<copies;i++){
      const j=positions.length/3,y=(i%8)*.05
      positions.push(x,y,z,x+.02,y,z,x+.02,y+.02,z)
      index.push(j,j+1,j+2)
    }
  }
  const body=new T.BufferGeometry()
  body.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  body.setIndex(index)
  const mesh=new T.Mesh(body,material)
  scene.add(mesh)
  rigidSurface(material)
  let submitted
  renderer.renderBufferDirect=(_c,_scene,geometry)=>{
    const {start,count}=geometry.drawRange
    submitted=Array.from(geometry.index.array.subarray(start,start+count))
  }
  clipSurfaces(renderer)
  function draw({eye=camera,pass=material,complete=true,after=()=>{}}={}){
    scene.updateMatrixWorld();camera.updateMatrixWorld();eye.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera)
    if(proxy.visible&&complete)proxy.onAfterRender(renderer,scene,camera,proxy.geometry,proxy.material,null)
    after()
    submitted=[]
    renderer.renderBufferDirect(eye,scene,body,pass,mesh,null)
    scene.onAfterRender(renderer,scene,camera)
    assert.deepEqual(Array.from(body.index.array),index)
    assert.deepEqual(body.drawRange,{start:0,count:Infinity})
    return submitted
  }
  function submit(batch,pass,eye=camera){
    submitted=[]
    renderer.renderBufferDirect(eye,batch,body,pass,mesh,null)
    return submitted
  }
  return {draw,submit,renderer,camera,scene,body,mesh,source,material,building,g,backdrop,position,
    full:index,trimmed:index.slice(0,1536).concat(index.slice(3072))}
}

test('an opaque depth draw rejects only blocks entirely behind a complete wall',()=>{
  const {draw,full,trimmed,source,g,position,backdrop,camera}=coveredStreet()
  assert.deepEqual(draw({complete:false}),full)
  assert.deepEqual(draw(),trimmed)
  assert.deepEqual(draw(),trimmed)
  assert.deepEqual(draw({complete:false}),full)
  for(const code of [24,170,172,256]){
    backdrop.setX(0,code);backdrop.needsUpdate=true
    assert.deepEqual(draw(),full)
    backdrop.setX(0,0);backdrop.needsUpdate=true
    assert.deepEqual(draw(),trimmed)
  }
  position.setX(3,-1.96);position.needsUpdate=true
  assert.deepEqual(draw(),full,'two triangles with an open diagonal')
  position.setX(3,-2);position.needsUpdate=true
  assert.deepEqual(draw(),trimmed)
  g.setDrawRange(3,g.index.count-3)
  assert.deepEqual(draw(),full)
  g.setDrawRange(0,Infinity)
  assert.deepEqual(draw(),trimmed)
  camera.position.x=4
  assert.equal(draw().length,full.length)
  camera.position.x=0
  assert.deepEqual(draw(),trimmed)
  source.visible=false
  assert.deepEqual(draw(),full)
})

test('repeated wall bounds keep their smaller draws and the exact depth boundary',()=>{
  // Eight spans straddle the wall. Each pair repeats the same bounds as
  // its parent, but only the second group of four is fully hidden.
  const blocks=Array.from({length:16},(_,i)=>[0,i%2?-8.5001:-8.5])
  const {draw,full,body}=coveredStreet(blocks,256)
  const keep=full.filter((_,i)=>!(Math.floor(i/768)%2))
  assert.deepEqual(draw(),keep)
  assert.deepEqual(draw({complete:false}),full)
  assert.deepEqual(draw(),keep)
  // The new tree must stop reusing its old parent when one group moves.
  const points=body.attributes.position
  for(let i=0;i<768;i++)points.setZ(i,-8.501)
  points.needsUpdate=true
  assert.deepEqual(draw(),keep.slice(768))
})

test('camera, target and material changes never borrow the player occlusion decision',()=>{
  const {draw,full,trimmed,camera,mesh,scene,material}=coveredStreet()
  assert.deepEqual(draw(),trimmed)
  assert.deepEqual(draw({eye:camera.clone()}),full)
  assert.deepEqual(draw({pass:new T.MeshDepthMaterial()}),full)
  assert.deepEqual(draw({after(){camera.position.x=.001;camera.updateMatrixWorld()}}),full)
  camera.position.x=0
  mesh.position.x=.001
  assert.deepEqual(draw(),full)
  mesh.position.x=0
  scene.overrideMaterial=new T.MeshNormalMaterial()
  assert.deepEqual(draw(),full)
  scene.overrideMaterial=null
  material.transparent=true
  assert.deepEqual(draw(),full)
  material.transparent=false
  assert.deepEqual(draw(),trimmed)
})

test('solar replay only borrows the matching completed depth draw and releases it after a failure',()=>{
  const {draw,submit,full,trimmed,camera,renderer,scene,material}=coveredStreet()
  const batch=new T.Scene(),depth=new T.DepthTexture(),other=new T.DepthTexture()
  const pass=material.clone()
  pass.depthTest=pass.depthWrite=false
  let attachment=depth
  renderer.getRenderTarget=()=>({depthTexture:attachment})
  function replay({texture=depth,eye=camera,world=scene,r=renderer}={}){
    let indices
    replayDepth(r,world,eye,texture,batch,()=>{indices=submit(batch,pass,eye)})
    return indices
  }
  assert.deepEqual(draw(),trimmed)
  assert.deepEqual(replay(),trimmed)
  assert.deepEqual(submit(batch,pass),full)
  assert.deepEqual(replay({texture:other}),full)
  assert.deepEqual(replay({world:new T.Scene()}),full)
  assert.deepEqual(replay({r:{}}),full)
  assert.deepEqual(replay({eye:camera.clone()}),full)
  camera.position.x=.01;camera.updateMatrixWorld()
  assert.deepEqual(replay(),full)
  camera.position.x=0;camera.updateMatrixWorld()
  pass.transparent=true
  assert.deepEqual(replay(),full)
  pass.transparent=false
  assert.throws(()=>replayDepth(renderer,scene,camera,depth,batch,()=>{
    assert.deepEqual(submit(batch,pass),trimmed)
    throw Error('interrupted replay')
  }),/interrupted replay/)
  assert.deepEqual(submit(batch,pass),full)
  draw({after(){attachment=other}})
  assert.deepEqual(replay({texture:other}),full)
  attachment=depth
  draw({complete:false})
  assert.deepEqual(replay(),full)
})

test('reflected, oblique and near-clipped walls provide no occlusion',()=>{
  const {draw,full,trimmed,camera,position}=coveredStreet()
  assert.deepEqual(draw(),trimmed)
  camera.projectionMatrix.elements[0]*=-1
  assert.deepEqual(draw(),full)
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[2]=.00001
  assert.deepEqual(draw(),full)
  camera.updateProjectionMatrix()
  camera.scale.x=-1
  assert.deepEqual(draw(),full)
  camera.scale.x=1
  assert.deepEqual(draw(),trimmed)
  // Keep the wall itself in front of the original near plane, while the
  // updated projection clips it. Only the near object leaves the view.
  camera.near=7
  camera.updateProjectionMatrix()
  camera.near=.052
  assert.deepEqual(draw(),full.slice(1536))
  camera.updateProjectionMatrix()
  assert.deepEqual(draw(),trimmed)
  for(let i=0;i<6;i++)position.setX(i,-position.getX(i))
  position.needsUpdate=true
  assert.deepEqual(draw(),full)
})

test('small rigid objects disappear only behind the complete wall and keep untouched indices',()=>{
  const {draw,full,body,material,mesh,scene,camera,renderer,submit}=coveredStreet([[0,-24]],11)
  const {index,attributes:{position}}=body
  const batch=new T.Scene(),depth=new T.DepthTexture(),pass=material.clone()
  pass.depthTest=pass.depthWrite=false
  renderer.getRenderTarget=()=>({depthTexture:depth})
  assert.equal(index.count,33)
  assert.deepEqual(draw({complete:false}),full)
  assert.deepEqual(draw(),[])
  replayDepth(renderer,scene,camera,depth,batch,()=>assert.deepEqual(submit(batch,pass),[]))
  assert.deepEqual(draw({pass:new T.MeshDepthMaterial()}),full)
  material.transparent=true
  assert.deepEqual(draw(),full)
  material.transparent=false
  mesh.position.x=11
  assert.deepEqual(draw(),full)
  mesh.position.x=0
  assert.deepEqual(draw(),[])
  position.setX(3,9);position.needsUpdate=true
  assert.deepEqual(draw(),full)
  position.setX(3,0);position.needsUpdate=true
  assert.deepEqual(draw(),[])
  body.setAttribute('position',position.clone().setX(9,11))
  assert.deepEqual(draw(),full)
  assert.equal(body.index,index)
  assert.equal(index.version,0)
})

function coveredDisplay(){
  const {scene,camera,renderer,proxy,g}=fixture()
  const position=g.attributes.position
  position.array.fill(0)
  position.array.set([-2,-2,-6,2,-2,-6,2,2,-6,-2,-2,-6,2,2,-6,-2,2,-6])
  g.boundingSphere=new T.Sphere(new T.Vector3(0,0,-6),5)
  let calls=0
  renderer.renderBufferDirect=()=>{calls++}
  clipSurfaces(renderer)
  return function draw(mesh,{pass=mesh.material,eye=camera,complete=true}={}){
    if(mesh.parent!==scene)scene.add(mesh)
    scene.updateMatrixWorld();camera.updateMatrixWorld()
    scene.onBeforeRender(renderer,scene,camera)
    if(proxy.visible&&complete)proxy.onAfterRender(renderer,scene,camera,proxy.geometry,proxy.material,null)
    calls=0
    renderer.renderBufferDirect(eye==='other'?camera.clone():eye,scene,mesh.geometry,pass,mesh,null)
    scene.onAfterRender(renderer,scene,camera)
    return calls
  }
}

test('a complete wall can hide a display, never its visible end or a different pass',()=>{
  const cups=new T.BoxGeometry(.1,.3,.2),liquid=new T.MeshStandardMaterial({transparent:true,depthWrite:false})
  const row=new T.InstancedMesh(cups,liquid,2)
  row.position.z=-24
  row.setMatrixAt(0,new T.Matrix4().makeTranslation(-1,0,0))
  row.setMatrixAt(1,new T.Matrix4().makeTranslation(1,0,0))
  const submit=coveredDisplay(),draw=opts=>submit(row,opts)
  assert.equal(draw(),1)
  rigidContents(row)
  assert.equal(draw(),0)
  assert.equal(draw({complete:false}),1)
  assert.equal(draw({pass:new T.MeshDepthMaterial()}),1)
  assert.equal(draw({eye:'other'}),1)
  liquid.stencilWrite=true
  assert.equal(draw(),1)
  liquid.stencilWrite=false
  row.position.x=7
  assert.equal(draw(),1)
  row.position.x=0
  assert.equal(draw(),0)
  cups.setAttribute('instanceMatrix',row.instanceMatrix.clone())
  assert.equal(draw(),1)
  cups.deleteAttribute('instanceMatrix')
  row.setMatrixAt(1,new T.Matrix4().makeTranslation(10,0,0))
  row.instanceMatrix.needsUpdate=true
  assert.equal(draw(),1)
  rigidContents(row)
  assert.equal(draw(),1)
  row.count=1
  rigidContents(row)
  assert.equal(draw(),0)
  row.count=2
  assert.equal(draw(),1)
  row.count=1
  cups.attributes.position.setXYZ(0,20,0,0)
  cups.attributes.position.needsUpdate=true
  assert.equal(draw(),1)
})

test('interleaved drink models and moving glass use the actual position and current transform',()=>{
  const draw=coveredDisplay(),geometry=new T.BufferGeometry()
  const data=new T.InterleavedBuffer(new Float32Array([30,-1,0,0,30,1,0,0,30,0,1,0]),4)
  const p=new T.InterleavedBufferAttribute(data,3,1)
  geometry.setAttribute('position',p)
  const material=new T.MeshPhongMaterial({transparent:true,depthWrite:false})
  for(const mesh of [new T.InstancedMesh(geometry,material,1),new T.Mesh(geometry,material)]){
    mesh.position.z=-24
    p.offset=1
    rigidContents(mesh)
    assert.equal(draw(mesh),0)
    mesh.position.x=9
    assert.equal(draw(mesh),1)
    mesh.position.x=0
    material.depthTest=false
    assert.equal(draw(mesh),1)
    material.depthTest=true
    material.polygonOffset=true
    assert.equal(draw(mesh),1)
    material.polygonOffset=false
    p.offset=0
    assert.equal(draw(mesh),1)
    p.offset=1
    assert.equal(draw(mesh),0)
    p.setX(0,11);p.needsUpdate=true
    assert.equal(draw(mesh),1)
    p.setX(0,-1);p.needsUpdate=true
    mesh.removeFromParent()
  }
})

test('local room coordinates use the current walls and floor pose on both passes',()=>{
  for(const size of [11,1536]){
    const {draw,full,mesh,renderer,scene,camera,submit,material}=coveredStreet([[0,-24]],size)
    const angle=.73
    const x=24*Math.sin(angle)
    mesh.rotation.y=angle
    mesh.position.set(x,0,24*Math.cos(angle)-24)
    const depth=new T.DepthTexture(),batch=new T.Scene(),pass=material.clone()
    pass.depthTest=pass.depthWrite=false
    renderer.getRenderTarget=()=>({depthTexture:depth})
    assert.deepEqual(draw(),full)
    roomShell(mesh)
    assert.deepEqual(draw(),[])
    replayDepth(renderer,scene,camera,depth,batch,()=>assert.deepEqual(submit(batch,pass),[]))
    mesh.position.x=x+10
    mesh.updateMatrixWorld()
    replayDepth(renderer,scene,camera,depth,batch,()=>assert.deepEqual(submit(batch,pass),full))
    assert.deepEqual(draw(),full)
    mesh.position.x=x
    assert.deepEqual(draw(),[])
    mesh.scale.x=.25
    assert.deepEqual(draw(),full)
    mesh.scale.x=1
    assert.deepEqual(draw({complete:false}),full)
    assert.deepEqual(draw(),[])
    mesh.position.y=12
    assert.deepEqual(draw(),full)
    mesh.position.y=0
    assert.deepEqual(draw(),[])
  }
})

test('a row of storefronts hides objects behind the outer panels and keeps every opening',()=>{
  const world=new T.Scene(),eye=new T.PerspectiveCamera(90,2,.1,200),mesh=new T.Mesh()
  eye.updateMatrixWorld()
  const points=[]
  for(let x=-46;x<=46;x+=4){
    const l=x-1.6,r=x+1.6
    points.push(l,-3,-50,r,-3,-50,r,3,-50,l,-3,-50,r,3,-50,l,3,-50)
  }
  const renderer={},walls=panels(renderer,world,eye,Float32Array.from(points))
  walls.rebuild(points.length)
  walls.activate()
  const {mask,planes}=coverage(renderer,world,eye,mesh,mesh.material)
  assert.equal(mask,0xffffff)
  const hidden=(x,z)=>occlusion(Float32Array.of(x-.1,-.1,z-.1,x+.1,.1,z+.1),0,mask,planes)===-1
  for(let x=-46;x<=46;x+=4){
    assert.equal(hidden(x*2,-100),true)
    assert.equal(hidden(x,-50),false)
    assert.equal(hidden((x+2)*2,-100),false)
  }
  walls.clear()
  assert.equal(coverage(renderer,world,eye,mesh,mesh.material),undefined)
})
