import {BoxGeometry,Group,Mesh,MeshStandardMaterial,InstancedMesh,Matrix4,Scene,PerspectiveCamera,type WebGLRenderer} from 'three'

// A full-detail batch is used until a reduced mesh passes the matched-camera check.
export function budget(renderer:WebGLRenderer,models:Group[]){
 const scene=new Scene(),camera=new PerspectiveCamera(68,16/9,.01,100)
 const result=[]
 camera.position.z=10
 const matrix=new Matrix4()
 for(const shadow of [false,true]){
  scene.clear()
  const batches:InstancedMesh[]=[]
  let expected=0
  try{
   models.forEach((model,i)=>{
    const count=[128,512,4096][i]
    model.traverse(m=>{
     if(!(m instanceof Mesh)||shadow&&!m.castShadow)return
     const batch=new InstancedMesh(m.geometry,m.material,count)
     for(let j=0;j<count;j++)batch.setMatrixAt(j,matrix.makeTranslation((j%64-32)*.32,(Math.floor(j/64)-32)*.2,-i))
     batch.frustumCulled=false
     expected+=count*m.geometry.index!.count/3
     batches.push(batch);scene.add(batch)
    })
   })
   renderer.info.reset()
   renderer.render(scene,camera)
   const {calls,triangles}=renderer.info.render
   if(calls>(shadow?8:24)||triangles!==expected||triangles>622592)throw Error(JSON.stringify({calls,triangles,expected}))
   result.push({shadow,calls,triangles,expected})
  }finally{for(const b of batches)b.dispose()}
 }
 return result
}
export function pane(camera:PerspectiveCamera,distance:number){
 const height=2*distance*Math.tan(camera.fov*Math.PI/360)
 const mesh=new Mesh(new BoxGeometry(height*camera.aspect*1.1,height*1.1,.004),new MeshStandardMaterial({
  color:0xc2d8db,roughness:.11,transparent:true,opacity:.18,depthWrite:false}))
 mesh.position.copy(camera.position);mesh.quaternion.copy(camera.quaternion);mesh.translateZ(-distance)
 return mesh
}
export function damage(root:Group,receipt:{part:number,cp:number}){
 if(receipt.cp!==0)return
 root.traverse(m=>{
  if(!(m instanceof Mesh))return
  const g=m.geometry,tag=g.attributes._pantry
  g.setIndex(Array.from(g.index!.array).filter(i=>tag.getX(i)!==receipt.part))
 })
}
