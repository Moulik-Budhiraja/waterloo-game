import * as T from 'three'
import {build} from './bind.ts'

// Separate offscreen pass. Submit every instance to both passes, even
// through the overlap. No distant mesh has a silhouette certificate.
export async function stress(renderer:T.WebGLRenderer,glass:T.Material,signal:AbortSignal){
  const bay=await build({family:'box',depth:3,key:'stress',floor:1,at:[0,0,0],yaw:0},glass,signal)
  const target=new T.WebGLRenderTarget(960,540),saved=renderer.getRenderTarget()
  const auto=renderer.autoClear,reset=renderer.info.autoReset
  const depth=new T.MeshDepthMaterial(),copies:T.InstancedMesh[]=[]
  const camera=new T.OrthographicCamera(-68,68,35,-35,.1,150)
  camera.position.set(0,8,85);camera.lookAt(0,0,0)
  const batches=[],ids:string[]=[]
  let geometry=0,instance=0
  try{
    renderer.autoClear=true;renderer.info.autoReset=false;renderer.setRenderTarget(target)
    bay.group.updateMatrixWorld(true)
    for(const side of ['source','destination']){
      const scene=new T.Scene()
      scene.add(new T.HemisphereLight(0xffffff,0x999999,2))
      for(let i=0;i<80;i++)ids.push(side+'/'+(i<4?'near':i<16?'middle':'far')+'/'+i)
      bay.group.traverse(m=>{
        if(!(m instanceof T.Mesh))return
        const g:T.BufferGeometry=m.geometry
        if(side==='source')geometry+=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(g.index?.array.byteLength??0)
        const copy=new T.InstancedMesh(g,m.material,80)
        copy.castShadow=m.castShadow;copy.frustumCulled=false
        for(let i=0;i<80;i++)copy.setMatrixAt(i,new T.Matrix4().makeTranslation((i%10-4.5)*13,(Math.floor(i/10)-4)*8,0).multiply(m.matrixWorld))
        instance+=copy.instanceMatrix.array.byteLength
        scene.add(copy);copies.push(copy)
      })
      for(const pass of ['colour','depth']){
        scene.overrideMaterial=pass==='depth'?depth:null
        for(const m of copies)m.visible=pass==='colour'||m.castShadow
        renderer.info.reset();renderer.render(scene,camera)
        const {calls,triangles}=renderer.info.render
        if(!calls||!triangles)throw Error('Empty stress pass')
        batches.push({side,pass,calls,triangles,unbatched:80*calls})
      }
    }
    return {batches,geometry,instance,ids}
  }finally{
    renderer.setRenderTarget(saved);renderer.autoClear=auto;renderer.info.autoReset=reset
    for(const copy of copies)copy.dispose()
    target.dispose();depth.dispose();bay.release()
  }
}
