import * as T from 'three'

// A separate unlit pass isolates projected part coverage from room lighting.
export function partMask(group:T.Group,renderer:T.WebGLRenderer,camera:T.Camera){
 const size=renderer.getDrawingBufferSize(new T.Vector2()),scene=new T.Scene()
 const target=new T.WebGLRenderTarget(size.x,size.y),old=renderer.getRenderTarget()
 const keys=['background'],pixels=new Uint8Array(size.x*size.y*4)
 const disposals:T.BufferGeometry[]=[]
 const material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 try{
  scene.background=new T.Color(0)
  group.updateWorldMatrix(true,true)
  group.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const geometry:T.BufferGeometry=o.geometry.toNonIndexed()
   disposals.push(geometry)
   const colours=new Float32Array(geometry.attributes.position.count*3)
   for(const {start,count,part} of o.userData.parts){
    const i=keys.push(o.parent!.name+'/'+part)-1
    for(let j=start;j<start+count;j++)colours.set([(i&255)/255,((i>>8)&255)/255,0],j*3)
   }
   geometry.setAttribute('color',new T.BufferAttribute(colours,3))
   const mesh=new T.Mesh(geometry,material)
   mesh.matrixAutoUpdate=false;mesh.matrix.copy(o.matrixWorld);scene.add(mesh)
  })
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(target,0,0,size.x,size.y,pixels)
  const canvas=document.createElement('canvas')
  canvas.width=size.x;canvas.height=size.y
  const context=canvas.getContext('2d')!,data=context.createImageData(size.x,size.y)
  for(let j=0;j<size.y;j++)data.data.set(pixels.subarray(j*size.x*4,(j+1)*size.x*4),(size.y-j-1)*size.x*4)
  context.putImageData(data,0,0)
  return {keys,png:canvas.toDataURL().split(',')[1]}
 }finally{
  renderer.setRenderTarget(old);target.dispose();material.dispose()
  disposals.forEach(g=>g.dispose())
 }
}
