import * as T from 'three'
import {dropLandUpload} from './masks.ts'
import {rigidSurface,sourceVersion} from '../level-of-detail/clip.ts'

type Tile={key:string,texture:T.Texture,mesh:T.Mesh<T.BufferGeometry,T.Material>}
type Uniform=T.IUniform<T.Texture>
type Saved={
 original:T.Texture,uniform:Uniform,small:T.FramebufferTexture,query?:WebGLQuery,
 current:()=>boolean,release:()=>void
}
type Properties={__webglTexture?:WebGLTexture,uniforms?:{maskTex?:Uniform},currentProgram?:{diagnostics?:{runnable:boolean}}}

function ordinary(t:T.Texture){
 return t.image?.width===1540&&t.image.height===1540&&t.format===T.RGBAFormat&&t.type===T.UnsignedByteType&&
  t.colorSpace===T.NoColorSpace&&t.generateMipmaps&&t.minFilter===T.LinearMipmapLinearFilter&&
  t.magFilter===T.LinearFilter&&t.wrapS===T.ClampToEdgeWrapping&&t.wrapT===T.ClampToEdgeWrapping
}

// A tile's geometry also owns contacts and streaming lifetimes. Never
// dispatch its dispose event for an upload. Three installs one cleanup
// listener per WebGLGeometries instance. Identify it on a private, empty
// mesh during the existing probe and require that exact listener on a
// tile before freeing this renderer's VAOs, attributes and index.
function uploads(){
 type Release=Parameters<T.BufferGeometry['addEventListener']>[1]
 let checked=false,release:Release|undefined
 function identify(copy:T.Mesh){
  if(checked)return
  checked=true
  const g=new T.BufferGeometry(),marker=new T.Mesh(g,new T.MeshBasicMaterial({visible:false}))
  const add=g.addEventListener.bind(g)
  let registrations=0
  g.addEventListener=(type,listener)=>{
   add(type,listener)
   if(type==='dispose')release=++registrations===1?listener as Release:undefined
  }
  marker.frustumCulled=false
  marker.layers.enableAll()
  copy.add(marker)
  return ()=>{
   copy.remove(marker)
   g.dispose()
   marker.material.dispose()
  }
 }
 function drop(mesh:T.Mesh){
  const g=mesh.geometry
  if(!release||!g.hasEventListener('dispose',release)||!mesh.parent||g.userData.extra==null||!g.index)return
  // writeGround gives each tile four private attributes and an index.
  // Do not invalidate another mesh's bindings if a variant shares them.
  const fields=Object.values(g.attributes)
  if(fields.length!==4||!g.attributes.surface||!g.attributes.normal||fields.some(a=>!(a instanceof T.BufferAttribute)))return
  const own=new Set<unknown>([g.index,...fields])
  let shared=false
  mesh.parent.traverse(other=>{
   if(shared||other===mesh||!('geometry' in other)||!(other.geometry instanceof T.BufferGeometry))return
   const h=other.geometry
   shared=own.has(h.index)||Object.values(h.attributes).some(a=>own.has(a))
  })
  if(!shared)release.call(g,{type:'dispose',target:g})
 }
 return {identify,drop,reset(){checked=false;release=undefined}}
}

// The vehicle camera sees terrain behind the player. Keep levels 2 through 10
// only when the same UVs, derivatives and filtering gave exactly the same
// samples on all six faces. Every other camera still uses the original image.
export function reflectionMasks(renderer:T.WebGLRenderer,terrain:{tiles:ReadonlyMap<string,Tile>},cube:T.CubeCamera){
 const gl=renderer.getContext() as WebGL2RenderingContext
 const target=cube.renderTarget,side=target.width
 const probe=new T.WebGLRenderTarget(side,side,{depthBuffer:false})
 const test=new T.ShaderMaterial({
  uniforms:{maskTex:{value:null},small:{value:null}},
  vertexShader:`varying vec2 vMeter;
   void main(){
    vec3 transformed=position;
    vMeter=uv;
    #include <project_vertex>
   }`,
  fragmentShader:`varying vec2 vMeter;
   uniform sampler2D maskTex,small;
   void main(){
    vec2 coord=(vMeter*1536.+2.)/1540.;
    vec4 a=texture2D(maskTex,coord),b=texture2D(small,coord);
    if(all(equal(a,b)))discard;
    gl_FragColor=vec4(1.);
   }`,
  depthTest:false,depthWrite:false,blending:T.NoBlending
 })
 rigidSurface(test)
 const properties=(o:T.Texture|T.Material)=>renderer.properties.get(o) as Properties
 const uploaded=(t:T.Texture)=>renderer.properties.has(t)&&!!properties(t).__webglTexture
 const views=cube.children.map(c=>({camera:c as T.Camera,view:new T.Matrix4(),projection:new T.Matrix4(),layers:0}))
 const candidates=new Set<Saved>(),buffers=uploads()
 const pending=views.map(()=>new T.Frustum())
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),box=new T.Box3()
 let tried=new WeakSet<T.Texture>(),disposed=false

 // Three's copyTextureToTexture retains its original framebuffer handles
 // across context loss. Use one short-lived read framebuffer from the
 // current context instead. Restore the actual bindings Three cached.
 function copyLevels(texture:T.Texture,small:T.Texture){
  const source=properties(texture).__webglTexture,destination=properties(small).__webglTexture
  if(!source||!destination)return false
  const read=gl.createFramebuffer()
  if(!read)return false
  const previous=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)
  const binding=gl.getParameter(gl.TEXTURE_BINDING_2D)
  try{
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read)
   gl.bindTexture(gl.TEXTURE_2D,destination)
   for(let level=2;level<=10;level++){
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,source,level)
    if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return false
    const size=1540>>level
    gl.copyTexSubImage2D(gl.TEXTURE_2D,level-2,0,0,0,0,size,size)
   }
   return !gl.isContextLost()
  }finally{
   gl.bindTexture(gl.TEXTURE_2D,binding)
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,previous)
   gl.deleteFramebuffer(read)
  }
 }

 function compare(tile:Tile,uniform:Uniform){
  const {texture,mesh}=tile,{geometry:g,material}=mesh
  const {position,uv}=g.attributes,index=g.index
  if(!(position instanceof T.BufferAttribute)||!(uv instanceof T.BufferAttribute)||!index||
     material.side!==T.FrontSide||g.morphAttributes.position||!mesh.frustumCulled)return
  const query=gl.createQuery()
  if(!query)return
  const small=new T.FramebufferTexture(385,385)
  small.magFilter=texture.magFilter
  small.minFilter=texture.minFilter
  small.anisotropy=texture.anisotropy
  let kept=false
  try{
   renderer.initTexture(small)
   if(!copyLevels(texture,small))return
   renderer.setRenderTarget(probe)
   test.uniforms.maskTex.value=texture
   test.uniforms.small.value=small
   const copy=new T.Mesh(g,test)
   copy.matrixAutoUpdate=false
   copy.matrix.copy(mesh.matrixWorld)
   copy.matrixWorldNeedsUpdate=true
   copy.layers.mask=mesh.layers.mask
   const calls=renderer.info.render.calls
   const detach=buffers.identify(copy)
   gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
   try{for(const {camera} of views)renderer.render(copy,camera)}
   finally{gl.endQuery(gl.ANY_SAMPLES_PASSED);detach?.()}
   const program=properties(test).currentProgram
   if(gl.isContextLost()||renderer.info.render.calls<=calls||!program||program.diagnostics?.runnable===false)return

   const version=texture.version,source=texture.source,revision=source.version,image=texture.image
   const indices=sourceVersion(index),positions=position.version,coords=uv.version
   const {start,count}=g.drawRange
   const entry:Saved={original:texture,uniform,small,query,
    current(){
     mesh.updateWorldMatrix(true,false)
     return terrain.tiles.get(tile.key)===tile&&tile.texture===texture&&tile.mesh===mesh&&
      mesh.material===material&&material.side===T.FrontSide&&mesh.geometry===g&&!g.morphAttributes.position&&
      mesh.frustumCulled&&mesh.layers.mask===copy.layers.mask&&
      mesh.matrixWorld.equals(copy.matrix)&&g.index===index&&sourceVersion(index)===indices&&
      g.drawRange.start===start&&g.drawRange.count===count&&g.attributes.position===position&&
      g.attributes.uv===uv&&position.version===positions&&uv.version===coords&&
      texture.version===version&&texture.source===source&&source.version===revision&&texture.image===image&&ordinary(texture)&&
      texture.anisotropy===small.anisotropy&&uniform.value===texture&&properties(material).uniforms?.maskTex===uniform&&
      uploaded(small)&&!uploaded(texture)
    },
    release(){
     if(!candidates.delete(entry))return
     if(uniform.value===small)uniform.value=texture
     texture.removeEventListener('dispose',entry.release)
     g.removeEventListener('dispose',entry.release)
     if(entry.query&&!gl.isContextLost())gl.deleteQuery(entry.query)
     small.dispose()
    }
   }
   // The faces using this mask and the comparison have the full image.
   // Three can upload it again immediately if any subsequent view needs it.
   buffers.drop(mesh)
   dropLandUpload(texture)
   candidates.add(entry)
   texture.addEventListener('dispose',entry.release)
   g.addEventListener('dispose',entry.release)
   kept=true
  }finally{
   test.uniforms.maskTex.value=test.uniforms.small.value=null
   renderer.setRenderTarget(null)
   if(!kept){small.dispose();if(!gl.isContextLost())gl.deleteQuery(query)}
  }
 }

 function matches(entry:Saved){
  if(!entry.current())return false
  const q=entry.query
  if(!q)return true
  // Never block a frame for a result. Use the full image if it is still pending.
  if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))return false
  const result=gl.getQueryParameter(q,gl.QUERY_RESULT)
  gl.deleteQuery(q)
  entry.query=undefined
  return result===0||result===false
 }
 function reset(){
  for(const entry of candidates)entry.release()
 }
 function moved(){
  return cube.coordinateSystem!==renderer.coordinateSystem||
   views.some(({camera,view,projection,layers},i)=>cube.children[i]!==camera||
    !view.equals(camera.matrixWorldInverse)||!projection.equals(camera.projectionMatrix)||camera.layers.mask!==layers)
 }
 function remember(){
  for(const v of views){
   v.view.copy(v.camera.matrixWorldInverse)
   v.projection.copy(v.camera.projectionMatrix)
   v.layers=v.camera.layers.mask
  }
 }
 function collect(eye:T.PerspectiveCamera,first=views.length){
  for(let i=first;i<views.length;i++){
   const {camera}=views[i]
   pending[i].setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
    T.WebGLCoordinateSystem,camera.reversedDepth)
  }
  eye.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  next:for(const tile of terrain.tiles.values()){
   const {texture,mesh}=tile
   if(tried.has(texture)||!ordinary(texture)||!uploaded(texture))continue
   for(let i=first;i<pending.length;i++)if(pending[i].intersectsObject(mesh))continue next
   const uniform=properties(mesh.material).uniforms?.maskTex
   if(uniform?.value!==texture)continue
   const g=mesh.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   box.copy(g.boundingBox!).applyMatrix4(mesh.matrixWorld)
   if(box.distanceToPoint(cube.position)<=180||frustum.intersectsBox(box.expandByScalar(8)))continue
   // At most one comparison and one re-upload per resident mask, even if
   // the player keeps turning or the reflection camera moves every frame.
   tried.add(texture)
   compare(tile,uniform)
  }
 }
 function capture(eye:T.PerspectiveCamera,draw:()=>void,compact=true){
  // A flight will see these tiles from above and can then retire the
  // whole district. Keep the backdrop, but skip any new mip comparisons.
  if(!compact&&!candidates.size)return draw()
  if(disposed||!gl.createQuery||gl.isContextLost()||renderer.xr.enabled||renderer.info.autoReset||
    renderer.getRenderTarget()||target!==cube.renderTarget||target.width!==side||target.height!==side||
    target.samples||target.scissorTest||!target.viewport.equals(probe.viewport)||cube.activeMipmapLevel||
    cube.parent||cube.children.length!==6||views.some(({camera},i)=>cube.children[i]!==camera)||
    gl.getQuery(gl.ANY_SAMPLES_PASSED,gl.CURRENT_QUERY)){
   reset()
   return draw()
  }
  if(candidates.size){
   cube.updateMatrixWorld()
   if(moved())reset()
  }
  // CubeCamera binds each face after the preceding render has returned.
  // After both X faces and before the final face, retire only tiles
  // outside every remaining view using Three's full sphere test.
  const bind=renderer.setRenderTarget
  let early=false
  const between:typeof bind=function(next,face,level){
   if(next===target&&(face===2||face===5)&&!level&&renderer.setRenderTarget===between&&renderer.getRenderTarget()===target&&
     renderer.getActiveCubeFace()===face-1&&!renderer.getActiveMipmapLevel()&&
     !disposed&&!gl.isContextLost()&&cube.coordinateSystem===renderer.coordinateSystem&&
     !gl.getQuery(gl.ANY_SAMPLES_PASSED,gl.CURRENT_QUERY)){
    renderer.setRenderTarget=bind
    if(early&&moved())reset()
    early=true
    remember()
    collect(eye,face)
    if(face===2&&renderer.setRenderTarget===bind)renderer.setRenderTarget=between
   }
   bind.call(renderer,next,face,level)
  }
  try{
   for(const entry of candidates){
    if(!matches(entry)){entry.release();continue}
    entry.uniform.value=entry.small
   }
   if(compact&&Object.getOwnPropertyDescriptor(renderer,'setRenderTarget')?.writable)renderer.setRenderTarget=between
   draw()
  }catch(error){
   if(early)reset()
   throw error
  }finally{
   if(renderer.setRenderTarget===between)renderer.setRenderTarget=bind
   for(const {uniform,original} of candidates)uniform.value=original
  }
  if(!compact||disposed||gl.isContextLost())return
  if(early&&moved())reset()
  remember()
  collect(eye)
 }
 function lost(){
  reset()
  // A restored Three context installs new texture properties. Release
  // resident masks while the old disposal listeners still belong to
  // this context. Their source images stay with the terrain tiles.
  for(const {texture} of terrain.tiles.values())if(ordinary(texture)&&uploaded(texture))dropLandUpload(texture)
  tried=new WeakSet()
  buffers.reset()
  test.dispose()
  probe.dispose()
 }
 function dispose(){
  if(disposed)return
  disposed=true
  renderer.domElement.removeEventListener('webglcontextlost',lost)
  target.removeEventListener('dispose',dispose)
  buffers.reset()
  reset()
  test.dispose()
  probe.dispose()
 }
 renderer.domElement.addEventListener('webglcontextlost',lost)
 target.addEventListener('dispose',dispose)
 return {capture,dispose}
}
