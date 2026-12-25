import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {prepare} from './thing.ts'
import type {cabinet} from './storage.ts'
import {family} from './index.ts'
type Ticket=Awaited<ReturnType<typeof prepare>>
export async function display({model,b}:Ticket,store:ReturnType<typeof cabinet>,signal:AbortSignal){
 const {scene,parts}=model,side=b.model==='day'||b.model==='captain'
 const doors=new Map<string,T.Group>(),clothes=new Map<string,T.Group>()
 let pane:Reflector|undefined
 for(const [id,,,,,,,,sign] of b.stores??[]){
   if(!sign)continue
   const pivot=new T.Group()
   pivot.position.set(sign*.398,0,.3);scene.add(pivot)
   pivot.attach(parts.get(id)!);doors.set(id,pivot)
 }
 const glass=parts.get('glass')
 if(glass){
   const tall=b.model==='mirror'
   pane=new Reflector(new T.PlaneGeometry(tall?.29:.77,tall?1.37:.62),
    {textureWidth:1024,textureHeight:1024,multisample:0,color:0xf0f0f0,clipBias:-.001})
   const target=pane.getRenderTarget()
   target.texture.type=T.UnsignedByteType
   target.texture.generateMipmaps=false
   target.depthTexture=new T.DepthTexture(1024,1024,T.UnsignedIntType)
   pane.position.set(tall?-.2:0,tall?1:1.225,tall?.3001:-.2029)
   scene.add(pane)
   if(tall){doors.get('left')!.attach(glass);doors.get('left')!.attach(pane)}
 }
 function dispose(){
   pane?.removeFromParent();pane?.geometry.dispose();pane?.dispose()
   for(const g of clothes.values()){
     g.removeFromParent()
     g.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
   }
   clothes.clear()
 }
 try{
   const ids=(b.stores??[]).flatMap(([id])=>store.items(id).map(i=>i.id))
   if(ids.length){
     const bytes=await (await fetch('/assets/things/'+family+'/garment.glb',{signal})).arrayBuffer()
     signal.throwIfAborted()
     const {scene:bundle}=await new GLTFLoader().parseAsync(bytes,'')
     for(const [i,id] of ids.entries()){
       const g=bundle.clone()
       g.traverse(o=>{if(o instanceof T.Mesh)o.material=new T.MeshStandardMaterial({
         roughness:.89,color:o.name.startsWith('hem')?0xe7decc:[0x396568,0xe7decc,0xa75842][i%3]})})
       clothes.set(id,g);scene.add(g)
     }
     bundle.traverse(o=>{if(o instanceof T.Mesh)o.material.dispose()})
     signal.throwIfAborted()
   }
 }catch(e){dispose();throw e}
 function draw(broken=false){
   if(pane)pane.visible=!broken
   if(glass)glass.visible=false
   for(const c of clothes.values())c.visible=false
   for(const [id,x,y,,d,h,,,sign] of b.stores??[]){
     const f=store.joints.get(id)!.fraction
     if(sign)doors.get(id)!.rotation.y=sign*f*Math.PI/2
     else if(parts.has(id)){
       const axis=side?'x':'z'
       parts.get(id)!.position[axis]=f*d/1000
       parts.get('rail'+id.slice(-1))!.position[axis]=f*d/2000
     }
     store.items(id).forEach((v,i)=>{
       const g=clothes.get(v.id)
       if(!g)return
       g.visible=true
       const z=(side?500:b.size[2]/2)-20-d/2+(sign?0:d*f)
       g.position.set((side?z:x)/1000,(y-h/2+i*60)/1000,(side?-x:z)/1000)
       g.rotation.y=side?Math.PI/2:0
     })
   }
 }
 return {draw,dispose}
}
