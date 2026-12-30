import * as T from 'three'
import type {prepare} from './thing.ts'
import {roomBatch} from './batch.ts'
import {project,choose} from '../level-of-detail/policy.ts'
import {recipe} from './index.ts'
import {costFor} from '../asset-pipeline/index.ts'
type Ticket=Awaited<ReturnType<typeof prepare>>
export function camera(view:string){
 const c=new T.PerspectiveCamera(view==='normal'?68:55,16/9,.02,250)
 if(view==='normal'){c.position.set(.46,2.27,6.1);c.rotation.x=-.25}
 else if(view.startsWith('flight')){
   const u=1-Math.abs(Number(view.slice(6))-40)/40
   c.position.set(0,2+120*u,4+120*u);c.lookAt(0,.7,0)
 }else{c.position.set(3,2.4,4);c.lookAt(0,.75,0)}
 return c
}
export function detail(ticket:Ticket,c:T.PerspectiveCamera,width:number,height:number,profile:string){
 c.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(ticket.model.scene,true)
 const extent=project(box,{camera:c,width,height,profile,pass:'colour',signature:ticket.b.key})
 const {asset}=recipe(ticket.b)
 const options=asset.levels.map(({eligible},level)=>{
   const cost=costFor(asset,'standard',level,{instance:ticket.b.key},1)
   return {level,qualified:eligible,limit:[Infinity,200,64][level],missing:0,
     draws:cost.colourDraws,bytes:cost.downloadBytes,triangles:cost.triangles}
 })
 const {winner}=choose(options,extent,profile)
 return {extent,level:winner.level,triangles:winner.triangles,draws:winner.draws}
}
type Frame={scene:T.Scene,ticket:Ticket}
export function compare(renderer:T.WebGLRenderer,reference:Frame,candidate:Frame,view:string,capture=false){
 const gl=renderer.getContext(),c=camera(view),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
 if(reference.scene===candidate.scene||reference.ticket===candidate.ticket||reference.ticket.b.key!==candidate.ticket.b.key)throw Error('Expected two independent loads of the same model')
 const selection=detail(candidate.ticket,c,width,height,'desktop')
 // No lower level has passed paired qualification. Never silently measure L0
 // twice if a later revision enables a different level in the manifest.
 if(selection.level!==0)throw Error('Load selected detail before comparing')
 const pane=view==='window'?new T.Mesh(new T.PlaneGeometry(6,2.5),new T.MeshPhysicalMaterial({transparent:true,opacity:.08,depthWrite:false})):null
 function sample({scene}:Frame){
   if(pane){pane.position.set(0,1.25,1.5);scene.add(pane)}
   renderer.render(scene,c)
   const pixels=new Uint8Array(width*height*4)
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   return pixels
 }
 try{
   const full=sample(reference)
   const referenceImage=capture?renderer.domElement.toDataURL('image/png'):undefined
   const automatic=sample(candidate)
   const automaticImage=capture?renderer.domElement.toDataURL('image/png'):undefined
   let max=0,changed=0,nonuniform=false
   for(let i=0;i<full.length;i++)if(i%4!==3){
     const delta=Math.abs(full[i]-automatic[i]);max=Math.max(max,delta)
     if(delta)changed++
     if(full[i]!==full[i%4])nonuniform=true
   }
   if(!nonuniform||gl.isContextLost())throw Error('No valid reference frame')
   return {view,...selection,max,changed,error:gl.getError(),pixels:full.length/4,referenceImage,automaticImage}
 }finally{pane?.removeFromParent();pane?.geometry.dispose();pane?.material.dispose()}
}

export function stress(renderer:T.WebGLRenderer,lighting:T.Scene,tickets:Ticket[],view:string,fraction:number){
 const scene=new T.Scene(),c=camera(view)
 scene.environment=lighting.environment;scene.background=lighting.background
 for(const light of lighting.children)if(light instanceof T.Light)scene.add(light.clone())
 const pieces=tickets.flatMap(ticket=>{
   const [dx,z]=ticket.b.key==='stand'?[.65,-.8]:ticket.b.key==='mirror'?[1.5,-2]:[1.5,0]
   return [-dx,dx].map(x=>({ticket,x,z}))
 })
 const batch=roomBatch(pieces,fraction,c.position),info=renderer.info,auto=info.autoReset
 const gl=renderer.getContext() as WebGL2RenderingContext,storage=gl.texStorage2D,upload=gl.texImage2D
 const allocations=new Map<WebGLTexture,number[]>()
 gl.texStorage2D=function(target,levels,format,w,h){
   if(target===gl.TEXTURE_2D)allocations.set(gl.getParameter(gl.TEXTURE_BINDING_2D),[levels,format,w,h])
   return storage.call(gl,target,levels,format,w,h)
 }
 // Three uses texImage2D for render-target colour, texStorage2D for depth.
 gl.texImage2D=new Proxy(upload,{apply(fn,context,args){
   const [target,level,format,w,h]=args
   if(target===gl.TEXTURE_2D&&level===0&&args.length>=9)allocations.set(gl.getParameter(gl.TEXTURE_BINDING_2D),[1,format,w,h])
   return Reflect.apply(fn,context,args)
 }})
 const previous=renderer.getRenderTarget()
 try{
   info.autoReset=false
   const target=batch.panes[0].target
   if(batch.panes.some(p=>p.target!==target))throw Error('Unpooled mirror')
   renderer.setRenderTarget(target)
   const attachment=(slot:number)=>gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER,slot,gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME) as WebGLTexture
   const colour=attachment(gl.COLOR_ATTACHMENT0),depth=attachment(gl.DEPTH_ATTACHMENT)
   const gpu={colour:allocations.get(colour),depth:allocations.get(depth),distinct:colour!==depth&&gl.isTexture(colour)&&gl.isTexture(depth),
     complete:gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE,samples:gl.getParameter(gl.SAMPLES)}
   renderer.setRenderTarget(previous)
   const draw=()=>{
     const {calls,triangles}=info.render
     renderer.clearDepth();renderer.render(scene,c)
     return {calls:info.render.calls-calls,triangles:info.render.triangles-triangles}
   }
   const empty=draw(),rows=[]
   scene.add(batch.root)
   let calls=0,triangles=0
   for(const count of [4,8,16])for(let i=0;i<count;i++){
     const pass=draw();rows.push({count,...pass});calls+=pass.calls-empty.calls;triangles+=pass.triangles-empty.triangles
   }
   const image=renderer.domElement.toDataURL('image/jpeg',.95)
   return {gpu,empty,rows,calls,triangles,image,error:gl.getError(),pieces:pieces.length*rows.length}
 }finally{
   gl.texStorage2D=storage;gl.texImage2D=upload;renderer.setRenderTarget(previous);info.autoReset=auto;batch.dispose()
 }
}
