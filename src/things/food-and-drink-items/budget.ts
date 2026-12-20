// Loopback render measurements only. Neither coarse candidate is approved.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadLevel} from '../asset-pipeline/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {recipe} from './state.ts'
import {serving} from './model.ts'
import {page} from './print.ts'
import {instances,detail} from './batch.ts'

function read(renderer:T.WebGLRenderer,target:T.WebGLRenderTarget){
 const {width,height}=target,bytes=new Uint8Array(width*height*4)
 renderer.readRenderTargetPixels(target,0,0,width,height,bytes)
 return bytes
}
function image(bytes:Uint8Array,width:number){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=bytes.length/width/4
 const c=canvas.getContext('2d')!,out=c.createImageData(width,canvas.height)
 for(let y=0;y<canvas.height;y++){
  const start=(canvas.height-y-1)*width*4
  out.data.set(bytes.subarray(start,start+width*4),y*width*4)
 }
 c.putImageData(out,0,0)
 return canvas.toDataURL().split(',')[1]
}
function compare(a:Uint8Array,b:Uint8Array,x:Uint8Array,y:Uint8Array){
 let pixels=0,mask=0,max=0
 for(let i=0;i<a.length;i+=4){
  if(a[i+3])pixels++
  if(!a[i+3]!==!b[i+3])mask++
  for(let j=i;j<i+3;j++)max=Math.max(max,Math.abs(x[j]-y[j]),Math.abs(a[j]-b[j]))
 }
 return {pixels,mask,max,accepted:pixels>0&&!mask&&max<=2}
}
async function shipping(data:string){
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'')
 scene.updateMatrixWorld(true)
 const pieces:T.BufferGeometry[]=[]
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry.applyMatrix4(o.matrixWorld),n=g.attributes.position.count
  const rgb=new T.Float32BufferAttribute(new Float32Array(n*3),3)
  const {r,g:green,b}=(o.material as T.MeshStandardMaterial).color
  for(let j=0;j<n;j++)rgb.setXYZ(j,r,green,b)
  g.setAttribute('color',rgb)
  pieces.push(g);o.material.dispose()
 })
 const geometry=mergeGeometries(pieces)
 for(const g of pieces)g.dispose()
 geometry.computeBoundingBox()
 const bounds=geometry.boundingBox!.getSize(new T.Vector3())
 if(bounds.distanceTo(new T.Vector3(.55,.2,.3))>.001)throw Error('carton envelope')
 const group=new T.Group(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const mesh=new T.Mesh(geometry,m)
 mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 return {group,release(){geometry.dispose();m.dispose()}}
}

export async function budget(renderer:T.WebGLRenderer,materials:Materials,signal:AbortSignal,carton:string){
 const release:(()=>void)[]=[],images:Record<string,string>={}
 const previous=renderer.getRenderTarget(),shadows=renderer.shadowMap.enabled
 const alpha=renderer.getClearAlpha(),background=renderer.getClearColor(new T.Color())
 try{
  const r=recipe('bottle-1'),full=await serving(r,materials,signal)
  release.push(full.release);signal.throwIfAborted()
  const models=[full.root]
  for(const i of [1,2]){
   const loaded=await loadLevel(full.manifest,r.key,i,signal)
   release.push(loaded.release);signal.throwIfAborted()
   const mesh=loaded.parts.get('serving') as T.Mesh
   mesh.castShadow=mesh.receiveShadow=true
   const group=new T.Group()
   group.add(mesh)
   release.push(()=>loaded.scene.add(mesh))
   models.push(group)
  }
  const box=await shipping(carton)
  release.push(box.release);signal.throwIfAborted()
  const atlas=page()
  release.push(atlas.release)
  const scene=new T.Scene(),light=new T.DirectionalLight(0xfff7ef,2.5)
  light.position.set(13,70,28);light.castShadow=true
  scene.add(light,new T.HemisphereLight(0xf8fcff,0xaf998c,1.7))
  renderer.shadowMap.enabled=true;renderer.setClearColor(0,0)
  release.push(()=>light.shadow.dispose())
  const buffer=(n:number)=>{
   const t=new T.WebGLRenderTarget(n,n,{colorSpace:T.SRGBColorSpace,samples:4})
   release.push(()=>t.dispose())
   return t
  }
  function lightArea(n:number){
   const c=light.shadow.camera
   c.left=c.bottom=-n;c.right=c.top=n;c.near=1;c.far=180;c.updateProjectionMatrix()
   light.shadow.needsUpdate=true
  }
  const grid=buffer(1536),camera=new T.OrthographicCamera(-48,48,48,-48,.1,160)
  camera.position.set(0,80,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0)
  lightArea(48)
  let index=0
  const batches:ReturnType<typeof instances>[]=[]
  for(const [i,count] of [128,512,4096,8,32,256].entries()){
   const poses=Array.from({length:count},()=>{
    const k=index++
    return new T.Matrix4().makeTranslation(k%64-31.5,0,Math.floor(k/64)-39)
   })
   const batch=instances(i<3?models[i]:box.group,poses)
   release.push(batch.release);scene.add(batch.group);batches.push(batch)
  }
  renderer.setRenderTarget(grid)
  const sample=(enable:boolean)=>{
   renderer.shadowMap.enabled=enable;renderer.info.reset()
   renderer.render(scene,camera)
   const {calls,triangles}=renderer.info.render
   return {calls,triangles}
  }
  const costs=batches.map((_,index)=>{
   batches.forEach((b,i)=>{b.group.visible=i===index})
   return sample(false)
  })
  batches.forEach(b=>{b.group.visible=true})
  const colour=sample(false),both=sample(true)
  const shadow={calls:both.calls-colour.calls,triangles:both.triangles-colour.triangles}
  const print=atlas.map,library=materials.stats()
  const uploaded=!!(renderer.properties.get(print) as {__webglTexture?:WebGLTexture}).__webglTexture
  const printBytes=print.image.width*print.image.height*4
  // Inspect compiled uniforms after the draw. Account for the material
  // library's shared arrays separately from the serving texture budget.
  const maps=new Set<T.Texture>()
  for(const b of batches)for(const o of b.group.children){
   if(!(o instanceof T.Mesh))continue
   const {uniforms} = renderer.properties.get(o.material) as {uniforms:Record<string,T.IUniform>}
   for(const {value} of Object.values(uniforms)){
    if(value instanceof T.Texture&&!(value instanceof T.DataArrayTexture)&&!(value instanceof T.CompressedArrayTexture))maps.add(value)
   }
  }
  const privateMaps=maps.size-Number(maps.has(print))
  const limits=[128*768,512*256,4096*96,8*3000,32*1000,256*300]
  const pass=maps.has(print)&&!privateMaps&&costs.every((c,i)=>c.triangles>0&&c.triangles<=limits[i])&&
   index===5032&&colour.calls<=24&&shadow.calls>0&&shadow.calls<=8&&
   colour.triangles<=622592+132800&&shadow.triangles<=colour.triangles&&uploaded&&printBytes<=4194300
  const stress={count:index,colour,shadow,costs,printBytes,uploaded,privateMaps,format:'RGBA8, no mips',
   libraryBytes:library.bytes,libraryFormat:library.compressed?'BC7':'RGBA8',pass}
  images.grid=image(read(renderer,grid),1536)
  for(const b of batches)b.release()
  const target=buffer(144)
  renderer.setRenderTarget(target)
  lightArea(.7)
  const plane=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShadowMaterial({opacity:.8}))
  plane.rotation.x=-Math.PI/2;plane.receiveShadow=true
  scene.add(plane)
  release.push(()=>{plane.material.dispose();plane.geometry.dispose()})
  const parity=[]
  const cam=new T.OrthographicCamera(-1,1,1,-1,.01,5)
  cam.position.set(.28,.24,1.6);cam.lookAt(0,.11,0)
  for(const [i,state] of ['full','partial','empty','held','dropped'].entries()){
   const tilt=i===3?.32:i===4?Math.PI/2:0
   // Rest the dropped bottle on its side around the centre of the body.
   const centre=new T.Vector3(0,i===4?.035:i===3?.145:.11,0)
   for(const model of models){
    model.rotation.z=tilt
    model.position.copy(centre).sub(new T.Vector3(0,.11,0).applyQuaternion(model.quaternion))
   }
   cam.position.copy(centre).add(new T.Vector3(.28,.13,1.6));cam.lookAt(centre)
   full.pose(i===2?0:i===1||i===3?2:3)
   for(const extent of [12,13,64,65]){
    const side=.11*144/extent
    cam.top=cam.right=side;cam.bottom=cam.left=-side;cam.updateProjectionMatrix()
    const draws=models.map((model,level)=>{
     scene.add(model);plane.visible=false;renderer.render(scene,cam)
     const mask=read(renderer,target)
     plane.visible=true;renderer.render(scene,cam)
     const colour=read(renderer,target)
     if(extent===64)images[state+'-'+level]=image(colour,144)
     scene.remove(model)
     return {mask,colour}
    })
    for(const level of [1,2]){
     const [a,b]=[draws[0],draws[level]]
     parity.push({state,extent,candidate:level,...detail(extent),...compare(a.mask,b.mask,a.colour,b.colour)})
    }
   }
  }
  return {images,stress,parity}
 }finally{
  renderer.setRenderTarget(previous);renderer.setClearColor(background,alpha);renderer.shadowMap.enabled=shadows
  for(const f of release.reverse())f()
 }
}
