import * as T from 'three'
import {mirrors} from './batch.ts'
import type {prepare} from './thing.ts'
type Ticket=Awaited<ReturnType<typeof prepare>>
type Loader={prepare:(key:string,signal:AbortSignal)=>Promise<Ticket>,release:(t:Ticket)=>void}

function inspectTarget(renderer:T.WebGLRenderer,target:T.WebGLRenderTarget){
 const gl=renderer.getContext() as WebGL2RenderingContext
 const previous=renderer.getRenderTarget()
 const allocations=new Map<WebGLTexture,number[]>()
 const allocate=gl.texStorage2D,image=gl.texImage2D
 gl.texImage2D=((...args:unknown[])=>{
   if(args.length===9&&args[1]===0)allocations.set(gl.getParameter(gl.TEXTURE_BINDING_2D),[1,...args.slice(2,5) as number[]])
   Reflect.apply(image,gl,args)
 }) as typeof image
 gl.texStorage2D=function(t,n,format,w,h){
   allocations.set(gl.getParameter(gl.TEXTURE_BINDING_2D),[n,format,w,h])
   allocate.call(gl,t,n,format,w,h)
 }
 try{
   renderer.setRenderTarget(target)
   const attachment=(a:number)=>gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER,a,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME)
   const colour=attachment(gl.COLOR_ATTACHMENT0),depth=attachment(gl.DEPTH_ATTACHMENT)
   const result={colour:allocations.get(colour),depth:allocations.get(depth),distinct:colour!==depth,
    complete:gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE,
    live:gl.isTexture(colour)&&gl.isTexture(depth)}
   if(!result.live||!result.complete||!result.distinct||String(result.colour)!==[1,gl.RGBA8,1024,1024].join()||
     String(result.depth)!==[1,gl.DEPTH_COMPONENT32F,1024,1024].join())throw Error(JSON.stringify(result))
   return {result,check:()=>attachment(gl.COLOR_ATTACHMENT0)===colour&&attachment(gl.DEPTH_ATTACHMENT)===depth,
     released:()=>!gl.isTexture(colour)&&!gl.isTexture(depth)}
 }finally{gl.texImage2D=image;gl.texStorage2D=allocate;renderer.setRenderTarget(previous)}
}
export async function stress(loader:Loader,renderer:T.WebGLRenderer,base:T.Scene,cameras:T.PerspectiveCamera[],signal:AbortSignal){
 const pool=mirrors(),tickets:Ticket[]=[],scene=base.clone(false)
 for(const child of base.children)if(child instanceof T.Light)scene.add(child.clone())
 const auto=renderer.info.autoReset,previous=renderer.getRenderTarget()
 const gpu=inspectTarget(renderer,pool.target)
 const rows=[],images:string[]=[]
 try{
   renderer.info.autoReset=false
   for(const side of [-1,1])for(const model of ['bunk','mirror','stand']){
     const ticket=await loader.prepare(model,signal)
     tickets.push(ticket)
     const root=ticket.model.scene
     root.position.set(side*(model==='stand'?.65:1.5),0,model==='bunk'?0:model==='mirror'?-2:-.8)
     const parts=ticket.model.parts
     if(model==='stand'){
       parts.get('drawer0')!.position.z=.3
       parts.get('rail0')!.position.z=.15
     }
     if(model==='mirror')parts.get('glass')!.visible=false
   }
   for(const fraction of [1,0,.5]){
     const panes:T.Matrix4[]=[]
     for(const {model,b} of tickets)if(b.key==='mirror'){
       for(const sign of [-1,1]){
         const x=sign*.398
         const hinge=new T.Matrix4().makeTranslation(x,0,.3).multiply(new T.Matrix4().makeRotationY(sign*fraction*Math.PI/2))
           .multiply(new T.Matrix4().makeTranslation(-x,0,-.3))
         const door=model.parts.get(sign<0?'left':'right')!
         door.matrixAutoUpdate=false;door.matrix.copy(hinge)
         model.scene.updateMatrixWorld(true)
         if(sign<0)panes.push(door.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(-.2,1,.3001)))
       }
     }
     for(const [view,camera] of cameras.entries()){
       function pass(){
         renderer.clearDepth()
         const info=renderer.info.render,calls=info.calls,triangles=info.triangles
         renderer.render(scene,camera)
         return {calls:info.calls-calls,triangles:info.triangles-triangles}
       }
       const empty=pass()
       const clear=pool.build(scene,tickets.map(t=>t.model.scene),panes,camera)
       try{
         const levels=[4,8,16].map(count=>Array.from({length:count},()=>{
           const p=pass()
           return {calls:p.calls-empty.calls,triangles:p.triangles-empty.triangles}
         }))
         const total=levels.flat().reduce((a,b)=>({calls:a.calls+b.calls,triangles:a.triangles+b.triangles}),{calls:0,triangles:0})
         images.push(renderer.domElement.toDataURL('image/jpeg',.94))
         renderer.setRenderTarget(pool.target)
         const same=gpu.check()
         renderer.setRenderTarget(previous)
         rows.push({view,fraction,empty,levels,total,same,error:renderer.getContext().getError()})
       }finally{clear()}
     }
   }
 }finally{
   renderer.info.autoReset=auto;renderer.setRenderTarget(previous)
   tickets.forEach(loader.release);pool.dispose()
 }
 return {gpu:gpu.result,released:gpu.released(),rows,images}
}
