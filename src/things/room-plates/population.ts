import {InstancedMesh,Matrix4,Mesh,Scene,WebGLRenderTarget} from 'three'
import {costFor,loadLevel,readAsset} from '../asset-pipeline/index.ts'
import type {Environment} from './render.ts'

// QA only. The third export is diagnostic, never eligible for player views.
// Submit every instance with the Hall camera and no culling or depth prepass.
export async function population({ctx,renderer}:Environment){
  const scene=new Scene(),free:(()=>void)[]=[],levels=[]
  const before=renderer.getRenderTarget(),auto=renderer.info.autoReset
  const target=new WebGLRenderTarget(256,160)
  const submitted=new Set<string>()
  let calls=0,triangles=0,bytes=0,count=0
  try{
    for(const [model,copies] of [['plate',[8,24,96]],['panel',[2,6,16]]] as const){
      const response=await fetch('/assets/things/room-plates/'+model+'/manifest.json',{signal:ctx.signal})
      const asset=readAsset(await response.json())
      for(const [i,n] of copies.entries()){
        const level=await loadLevel(asset,'printed',i,ctx.signal)
        free.push(level.release)
        const cost=costFor(asset,'printed',i,{instance:model},n)
        levels.push({model,i,n,cost})
        count+=n
        triangles+=cost.triangles
        calls+=cost.colourDraws/n
        level.scene.updateMatrixWorld()
        level.scene.traverse(o=>{
          if(!(o instanceof Mesh))return
          const mesh=new InstancedMesh(o.geometry,o.material,n)
          free.push(()=>mesh.dispose())
          mesh.frustumCulled=false
          mesh.onAfterRender=()=>{
            for(let k=0;k<mesh.count;k++)submitted.add(model+'/'+i+'/'+k)
          }
          for(let k=0;k<n;k++){
            const m=new Matrix4().makeTranslation((k%16-8)*.31,(Math.floor(k/16)-4)*.17,-4-i)
            mesh.setMatrixAt(k,m.premultiply(ctx.camera.matrixWorld).multiply(o.matrixWorld))
          }
          scene.add(mesh)
          bytes+=mesh.instanceMatrix.array.byteLength+o.geometry.index.array.byteLength
          for(const attr of Object.values(o.geometry.attributes) as {array:{byteLength:number}}[])bytes+=attr.array.byteLength
        })
      }
    }
    renderer.info.autoReset=false
    renderer.info.reset()
    renderer.setRenderTarget(target)
    renderer.render(scene,ctx.camera)
    const info=renderer.info.render
    return {ids:[...submitted],count,calls,triangles,bytes,levels,actual:{calls:info.calls,triangles:info.triangles}}
  }finally{
    renderer.setRenderTarget(before)
    renderer.info.autoReset=auto
    target.dispose()
    for(const release of free.reverse())release()
  }
}
