import * as T from 'three'
import {assemble} from './render.ts'
import {layout} from './layout.ts'

// Count real indexed submissions before Three resets the pass counters.
export async function stress(renderer:T.WebGLRenderer,camera:T.Camera,api:Parameters<typeof assemble>[2],lib:Parameters<typeof assemble>[3],signal:AbortSignal,floor:number){
 const scene=new T.Scene(),loaded:Awaited<ReturnType<typeof assemble>>[]=[]
 const original=renderer.renderBufferDirect,old=renderer.getRenderTarget(),auto=renderer.autoClear
 const before={...renderer.info.memory},counts=new Map<string,number>(),pieces=new Set<string>()
 let calls=0,triangles=0
 try{
  for(const kind of ['six','lounge']){
   const request={kind},g=layout(request)
   const set=await assemble(g,request,api,lib,signal)
   loaded.push(set)
   // The same qualified reduction is safe at both longer distances.
   const reduced=await assemble(g,request,api,lib,signal)
   loaded.push(reduced);reduced.levels('auto')
   for(let i=0;i<56;i++){
    const copy=(i<8?set:reduced).root.clone()
    copy.position.set((i%8)*9,floor,Math.floor(i/8)*9)
    copy.traverse(o=>{if(o instanceof T.Mesh){o.frustumCulled=false;o.userData.key=kind+'/'+i}})
    scene.add(copy)
   }
  }
  scene.add(new T.HemisphereLight(0xfff9ef,0xb1a59c,1.5))
  renderer.renderBufferDirect=function(...args){
   const mesh=args[4],geometry=args[2]
   const count=Math.min(geometry.drawRange.count,geometry.index?.count??geometry.getAttribute('position').count)/3
   original.apply(this,args)
   if(count){
    const key=mesh.userData.key
    counts.set(key,(counts.get(key)??0)+count);calls++;triangles+=count
    const ids=geometry.userData.pieces as string[]
    for(let i=0;i<count*3;i+=3){
     const vertex=geometry.index?.getX(i)??i
     pieces.add(key+'/'+ids[vertex/3])
    }
   }
  }
  renderer.autoClear=true;renderer.setRenderTarget(null);renderer.render(scene,camera)
  const tiers=[0,8,24,56].slice(1).map((end,i)=>{
   let total=0
   for(let j=[0,8,24][i];j<end;j++)for(const kind of ['six','lounge'])total+=counts.get(kind+'/'+j)??0
   return total
  })
  return {calls,triangles,tiers,pieces:pieces.size,textures:renderer.info.memory.textures-before.textures,before}
 }finally{
  renderer.renderBufferDirect=original;renderer.autoClear=auto;renderer.setRenderTarget(old)
  for(const set of loaded)set.dispose()
 }
}
