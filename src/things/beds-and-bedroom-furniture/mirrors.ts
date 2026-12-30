import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// The reflector's camera and texture matrix are needed only until the next
// draw. Each opening composites immediately, never on a subsequent frame.
function scratch(){
 const engine=new Reflector(new T.PlaneGeometry(),{textureWidth:1024,textureHeight:1024,
   multisample:0,color:0xf0f0f0,clipBias:-.001})
 const target=engine.getRenderTarget()
 target.texture.type=T.UnsignedByteType
 target.texture.generateMipmaps=false
 target.depthTexture=new T.DepthTexture(1024,1024,T.FloatType)
 const panes=new Set<T.Mesh>()
 return {engine,target,panes}
}
let pool:ReturnType<typeof scratch>|undefined
export function mirror(width:number,height:number,before?:(pane?:T.Mesh)=>void){
 const shared=pool??=scratch(),{engine,target,panes}=shared
 const pane=new T.Mesh(new T.PlaneGeometry(width,height),engine.material)
 panes.add(pane)
 pane.onBeforeRender=(renderer,scene,camera,geometry,material,group)=>{
   const visible=[...panes].filter(p=>p.visible)
   for(const other of visible)other.visible=false
   engine.matrixWorld.copy(pane.matrixWorld)
   try{
     before?.(pane)
     engine.onBeforeRender(renderer,scene,camera,geometry,material,group)
   }finally{
     for(const other of visible)other.visible=true
     before?.()
   }
 }
 function dispose(){
   if(!panes.delete(pane))return
   pane.removeFromParent();pane.geometry.dispose()
   if(!panes.size){engine.geometry.dispose();engine.dispose();pool=undefined}
 }
 return {pane,target,dispose}
}
