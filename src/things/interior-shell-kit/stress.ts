import * as T from 'three'
import type {openShell} from './index.ts'

// QA only. Reuse immutable geometry and finish bindings. Submit each occurrence
// separately, including all shadow and reflection submissions before Lens resets.
export async function stress(renderer:T.WebGLRenderer,scene:T.Scene,shell:ReturnType<typeof openShell>,
 select:(n:number)=>Promise<{level:number}>,render:()=>void){
 const root=scene.children.find(o=>o.name.startsWith('shell/'))!
 const copies=new T.Group(),meshes=new Map<T.Object3D,number>()
 const counts=[8,16,32]
 const submitted=counts.map(()=>({calls:0,triangles:0,shadowCalls:0,shadowTriangles:0}))
 const direct=renderer.renderBufferDirect
 const before=renderer.info.memory.textures
 let index=0
 try{
  for(const [n,count] of counts.entries()){
   const {level}=await select(n)
   if(n!==level)throw Error('over budget at L'+n+' '+JSON.stringify(shell.cost(n)))
   const source=root.children.find(o=>o.visible)!
   for(let j=0;j<count;j++,index++){
    const group=source.clone()
    group.position.copy(root.position)
    group.rotation.copy(root.rotation)
    group.position.x+=((index%8)-3.5)*3.7
    group.position.z-=Math.floor(index/8)*3.1
    group.traverse(o=>{if(o instanceof T.Mesh){o.frustumCulled=false;meshes.set(o,n)}})
    copies.add(group)
   }
  }
  root.visible=false
  scene.add(copies)
  render()
  renderer.renderBufferDirect=function(...args){
   const [,,,material,object]=args
   const n=meshes.get(object)
   const info=renderer.info.render,calls=info.calls,triangles=info.triangles
   direct.apply(renderer,args)
   if(n===undefined)return
   const r=submitted[n]
   if(material instanceof T.MeshDepthMaterial||material instanceof T.MeshDistanceMaterial){
    r.shadowCalls+=info.calls-calls;r.shadowTriangles+=info.triangles-triangles
   }else{
    r.calls+=info.calls-calls;r.triangles+=info.triangles-triangles
   }
  }
  render()
  const textures=renderer.info.memory.textures
  return {submitted,counts,materials:shell.materialStats(),before,textures,meshes:meshes.size}
 }finally{
  renderer.renderBufferDirect=direct
  copies.removeFromParent();copies.clear();meshes.clear()
  root.visible=true
  await select(0)
 }
}
