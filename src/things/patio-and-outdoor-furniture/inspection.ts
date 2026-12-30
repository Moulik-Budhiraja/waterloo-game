import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {bind,openMaterials} from '../material-library/index.ts'
import {type Definition,type Room,fit} from '../furniture-asset-contract/index.ts'
import {pose,set,layout,selectLevel,errorRGB,type Piece} from './layout.ts'
import {models,item} from './catalogue.ts'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {trial,type Setup} from './trial.ts'
import {socket} from './input.ts'
import {animate} from './display.ts'
import {Bindings} from '../character-animation/rig.ts'
import {fitContact} from '../character-animation/hands.ts'

type Walk={scene:T.Scene,renderer:T.WebGLRenderer,p:T.Vector3,chase:{camera:T.PerspectiveCamera,yaw:number}}
const walk=()=> (window as unknown as {walk:Walk}).walk
const families:Record<string,string>={cover:'fabric',resin:'plastics',wood:'wood',rubber:'plastics',steel:'metals',paint:'metals',cloth:'fabric',thread:'fabric',weave:'plastics'}
type State={stored?:boolean,open?:number,removed?:string[],sun?:number,action?:ReturnType<ReturnType<typeof trial>['read']>}
export function inspection(load:()=>Promise<Definition[]>,signal:AbortSignal,avatar?:{group:T.Object3D}){
 let current:ReturnType<typeof trial>|undefined,options:Setup|undefined
 const scene=new T.Scene(),group=new T.Group()
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0xbcb6ab,roughness:.86}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
 scene.background=new T.Color(0xc6d7e6)
 let definitions:Definition[]=[],materials:ReturnType<typeof openMaterials>|undefined
 const releases:(()=>void)[]=[]
 let pieces:Piece[]=[],obstacles:Room['obstacles']=[]
 function clear(){while(releases.length)releases.pop()!();group.clear()}
 function dispose(){current?.dispose();current=undefined;clear();materials?.release();materials=undefined;scene.clear();floor.geometry.dispose();floor.material.dispose()}
 async function reset(){
   clear();obstacles=[];pieces=[]
   const w=walk(),{x,y,z}=w.p
   materials??=openMaterials(w.renderer)
   if((await materials.ready).event!=='materialsReady')throw Error('Material load')
   definitions=await load()
   if(definitions.length!==80)throw Error('Incomplete catalogue')
   scene.clear();scene.add(floor,group)
   floor.position.set(x,y,z)
   group.rotation.y=w.chase.yaw
   group.position.set(x-1.5*Math.sin(group.rotation.y),y,z-1.5*Math.cos(group.rotation.y))
   w.scene.traverseVisible(o=>{
     if(o instanceof T.DirectionalLight||o instanceof T.HemisphereLight||o instanceof T.AmbientLight){
       const light=o.clone();light.position.copy(o.getWorldPosition(new T.Vector3()));scene.add(light)
       if(light instanceof T.DirectionalLight){scene.add(light.target);light.castShadow=false}
     }
   })
   if(scene.children.length===2)scene.add(new T.HemisphereLight(0xffffff,0xaaa999,2))
   return definitions.map(d=>d.key)
 }
 function room():Omit<Room,'instance'|'required'>{
   return {connected:true,route:()=>true,obstacles,support:{id:'floor',pose:pose(),ancestors:[],gap:([x,y,z])=>Math.max(Math.abs(x),Math.abs(z))<20?y:undefined}}
 }
 function inspect(){
   return layout(pieces,room()).map(r=>({ok:r.ok,blocking:r.blocking,entries:r.points.map(p=>p.entry)}))
 }
 async function stage(name:string,form=0,finish=0,level=0,dining=false,state:State={}){
   clear()
   function get(n:string){return definitions.find(d=>d.asset.model===n+'-'+form&&d.data.variant==='finish-'+finish)!}
   const root=get(name)
   pieces=dining?set(root,get('sling')):[{id:name,definition:root,at:pose()}]
   for(const {id,definition:{asset,data},at} of pieces){
     const model=await loadLevel(asset,data.variant,level,signal)
     releases.push(model.release)
     const batch=new T.Group(),bins=new Map<string,T.BufferGeometry[]>(),paints=new Map<string,T.MeshStandardMaterial>()
     batch.position.fromArray(at.center);batch.quaternion.fromArray(at.rotation)
     group.add(batch)
     if(state.stored&&name!=='shell'){
       const storage=await new GLTFLoader().loadAsync('/assets/things/'+item+'/'+name+'-stored.glb')
       model.scene.add(storage.scene)
       storage.scene.traverse(o=>{
         if(o instanceof T.Mesh&&o.material.name==='cloth')o.material.color.set(asset.variants[finish].tint.cloth)
       })
     }
     if(state.action)(await animate(model,asset,releases))(state.action)
     for(const [key,obj] of model.parts){
       if(state.removed?.includes(key)||state.stored&&(key.startsWith('pad-')||key.startsWith('pillow-')||key.startsWith('rib-')))obj.visible=false
       if(state.stored&&key==='runner')obj.position.y-=.22
       if(!state.action&&state.open&&['lid','handle','disc'].includes(key)){
         const pivot=new T.Vector3(...asset.parts.find(p=>p.id==='lid')!.pivot)
         obj.rotation.x=-Math.PI/2*state.open
         obj.position.copy(pivot).sub(pivot.clone().applyQuaternion(obj.quaternion))
       }
     }
     if(state.stored&&name==='shell')for(let i=1;i<6;i++){
       const chair=model.scene.children.slice(0,model.parts.size)
       for(const part of chair){const next=part.clone();next.position.y+=i*.085;model.scene.add(next)}
     }
     model.scene.updateMatrixWorld(true)
     model.scene.traverseVisible(o=>{
       if(!(o instanceof T.Mesh))return
       const m=o.material as T.MeshStandardMaterial,k=m.name
       const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld)
       if(!bins.has(k)){bins.set(k,[]);paints.set(k,m)}
       bins.get(k)!.push(g)
     })
     let tris=0
     for(const [k,geos] of bins){
       const geo=mergeGeometries(geos),m=paints.get(k)!.clone(),mesh=new T.Mesh(geo,m)
       for(const g of geos)g.dispose()
       tris+=geo.getAttribute('position').count/3
       if(state.sun&&k!=='steel'){
         const normals=geo.getAttribute('normal'),mask=new Float32Array(normals.count*3)
         for(let i=0;i<normals.count;i++){
           const t=Math.max(0,normals.getY(i))*Math.min(1,state.sun/120000)*.28
           m.color.clone().lerp(new T.Color(1,1,1),t).toArray(mask,i*3)
         }
         geo.setAttribute('color',new T.BufferAttribute(mask,3));m.vertexColors=true;m.color.set(0xffffff)
       }
       batch.add(mesh)
       if(!families[k]){releases.push(()=>{geo.dispose();m.dispose()});continue}
       const binding=bind(mesh,{owner:id,part:k,family:families[k],wear:'clean',metalness:k==='steel'?1:0,
         roughness:k==='paint'?.48:m.roughness,colour:[m.color.r,m.color.g,m.color.b]},materials!)
       releases.push(()=>{binding.release();geo.dispose();m.dispose()})
     }
     if(!state.action&&!state.stored&&!state.removed&&tris!==costFor(asset,data.variant,level,{instance:id},1).triangles)throw Error('Triangle mismatch '+name)
   }
   return root.data.slots.length
 }
 function captureFrame(view:string,image=true){
   const w=walk(),c=w.chase.camera.clone(),r=w.renderer,gl=r.getContext()
   const target=group.position.clone(),h=pieces[0].definition.data.size[1]/1000
   floor.visible=view!=='under'
   if(view==='wide'){
     c.fov=72
     if(w.p.x>0){c.position.set(284,13,-277);c.lookAt(278,8.35,-276)}
     else {c.position.set(-334.939809,10.148810,223.953189);c.lookAt(-341.939809,5.74881,226.953189)}
   }else if(view==='close'||view==='under'){
     const radius=Math.max(current?1.58:0,Math.max(...pieces[0].definition.data.size)/1000)
     target.y+=current?Math.max(.74,h*.5):h*.5
     c.position.copy(target).add(new T.Vector3(.75,view==='under'?-.81:.56,1.16).multiplyScalar(radius).applyQuaternion(group.quaternion))
     c.lookAt(target)
   }else if(view!=='follow'){
     c.position.set(w.p.x,Number(view),w.p.z);c.rotation.set(-Math.PI/2,.5,0,'YXZ')
   }
   c.updateProjectionMatrix();c.updateMatrixWorld(true)
   const previous=r.getRenderTarget()
   try{
     r.setRenderTarget(null)
     const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
     r.render(scene,c);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
     const jpg=image?r.domElement.toDataURL('image/jpeg',.94):''
     return {bytes,jpg}
   }finally{r.setRenderTarget(previous)}
 }
 async function compare(name:string,dining=false){
   const views=['follow','wide','28','83','198']
   const frames=[] as ReturnType<typeof captureFrame>[][]
   for(const level of [0,1,2]){
     await stage(name,0,0,level,dining)
     frames.push(views.map(v=>captureFrame(v,level===0)))
   }
   group.visible=false
   const masks=views.map((v,i)=>errorRGB(captureFrame(v,false).bytes,frames[0][i].bytes))
   group.visible=true
   if(masks.some(x=>!x))throw Error('Empty mask '+name+' '+masks)
   const errors=views.map((_,i)=>frames.map(f=>errorRGB(f[i].bytes,frames[0][i].bytes)))
   const levels=errors.map(selectLevel)
   const delta=[]
   for(const level of new Set(levels)){
     await stage(name,0,0,level,dining)
     for(const [i,v] of views.entries())if(levels[i]===level)delta.push(errorRGB(captureFrame(v,false).bytes,frames[0][i].bytes))
   }
   if(delta.some(n=>n>1))throw Error('Selection mismatch '+delta)
   return {masks,errors,levels,delta,images:frames[0].map(f=>f.jpg)}
 }
 function verify(){
   for(const def of definitions){
     const s=def.asset.sockets.find(p=>p.id===def.data.bearings[0])!
     for(const gap of [.001,.002]){
       const r=room()
       r.support.gap=([x,,z])=>x===s.center[0]&&z===s.center[2]?gap:0
       if(fit(def,pose(),{...r,required:[],instance:def.key}).ok!==(gap===.001))throw Error(def.key)
     }
   }
   return models
 }
 function actor(name:string,setup:Setup){
   current?.dispose();options=setup
   const def=definitions.find(d=>d.asset.model===name+'-0'&&d.data.variant==='finish-0')!
   current=trial(def,setup);return current.read()
 }
 async function frame(){
   const t=current!,s=t.read(),k=options!.point,name=t.site.definition.asset.model.split('-')[0]
   await stage(name,0,0,0,false,{open:s.fraction,action:s})
   const {stance,aim}=socket(t.site,k,s.fraction),w=walk(),side=k==='handle',turned=k==='seat-3'
   group.rotation.y=w.chase.yaw-(side||turned?Math.PI/2:0)
   group.position.copy(w.p).sub(stance.clone().applyQuaternion(group.quaternion))
   if(avatar){
     const person=clone(avatar.group),bones:Record<string,T.Bone>={}
     person.visible=true;person.traverse(o=>{if(o instanceof T.Bone)bones[o.name]=o})
     const j=s.jobs[0],weight=j?.weight??0
     person.position.copy(stance).lerp(new T.Vector3(aim.x,0,aim.z),weight)
     person.rotation.set(0,(side||turned?Math.PI/2:0)+weight*Math.PI,0)
     if(bones.Hips){
       const h=aim.y-(name==='wicker'?.015*weight:0)
       bones.Hips.position.y+=(h+.098-bones.Hips.position.y)*weight
       for(const dir of ['L','R']){
         bones['Thigh'+dir].rotation.x=1.48*weight;bones['Shin'+dir].rotation.x=-1.53*weight
         bones['Arm'+dir].rotation.x=.47*weight
         bones['Fore'+dir].rotation.x=.76*weight
       }
       if(j&&!k.startsWith('seat')){
         const reach=Math.max(0,Math.min(1,(s.now-400)/150))
         const rig=new Bindings(),body=rig.attach(j.actor,1,person,12345)
         const cooking=k.startsWith('cook-')
         bones.Spine.rotation.x=cooking?-.48:-.18
         for(const side of (cooking?['R','L']:['R']) as ('R'|'L')[]){
           const p=aim.clone()
           if(cooking){p.z+=.22;p.x+=side==='R'?-.06:.06;p.y+=.025}
           const origin=bones['Arm'+side].getWorldPosition(new T.Vector3())
           const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),p.clone().sub(origin).normalize())
           fitContact(body,{side,socket:'grip',level:'0',object:s.id,part:k,revision:1,
             frame:new T.Matrix4().makeRotationFromQuaternion(q).setPosition(p),sweep:()=>undefined},reach)
         }
         rig.releaseBody(body)
       }
     }
     group.add(person)
   }
   return {follow:captureFrame('follow').jpg,wide:captureFrame('wide').jpg,close:captureFrame('close').jpg}
 }
 return {reset,stage,inspect,verify,compare,dispose,actor,frame,aim:()=>current!.aim(),key:(...args:Parameters<ReturnType<typeof trial>['key']>)=>current!.key(...args),
   advanceTo(ms:number,before?:string){current!.advanceTo(ms,before?()=>current!.force(before):undefined);return current!.read()},force:(kind:string)=>current!.force(kind),
   joint:()=>current!.unit.joint(),replay:(serial:string)=>current!.unit.burner.exchange(options!.point,current!.actor,serial,1),
   block:(kind:string,on:boolean)=>current!.obstacle(kind,on),supply:(d:Parameters<ReturnType<typeof trial>['unit']['burner']['supply']>[0])=>current!.unit.burner.supply(d),
   record:(v:string)=>captureFrame(v).jpg,
   obstacle(next:Room['obstacles']){obstacles=next;return inspect()}}
}
