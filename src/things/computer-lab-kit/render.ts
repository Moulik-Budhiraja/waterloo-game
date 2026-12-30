import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {bind,openMaterials,hash,bucket,describe} from '../material-library/index.ts'
import {owner,plan,type Placement} from './plan.ts'
import type {Room} from '../../room.ts'
import {local} from '../../geo.ts'
import type {PartView} from '../damage-model/parts.ts'

const root='/assets/things/'+owner+'/'
// Staging another level must not upload a second screen atlas. The last
// generation to release its reference also closes the decoded bitmap.
const atlases=new WeakMap<T.WebGLRenderer,{art:T.Texture,refs:number}>()
async function acquire(renderer:T.WebGLRenderer,signal:AbortSignal,free:VoidFunction[]){
 let entry=atlases.get(renderer)
 if(!entry){
  const response=await fetch(root+'art.png',{signal})
  if(!response.ok)throw Error('Lab atlas '+response.status)
  const image=await createImageBitmap(await response.blob())
  if(image.width!==1024||image.height!==1024||signal.aborted){
   image.close();signal.throwIfAborted();throw Error('Atlas size')
  }
  entry=atlases.get(renderer)
  if(entry)image.close()
  else{
   const art=new T.Texture(image)
   art.flipY=false;art.colorSpace=T.SRGBColorSpace;art.needsUpdate=true
   entry={art,refs:0};atlases.set(renderer,entry)
  }
 }
 const shared=entry
 shared.refs++
 free.push(()=>{
  if(--shared.refs)return
  atlases.delete(renderer);shared.art.dispose();(shared.art.image as ImageBitmap).close()
 })
 return shared.art
}
type Vec=[number,number,number]
type Piece={p:Placement,part:string,g:T.BufferGeometry}
export type Draw=(state:PartView|undefined,tile:number,power:boolean,absent?:boolean)=>void
export async function prepare(room:Room,renderer:T.WebGLRenderer,camera:T.Camera,scene:T.Scene,
 signal:AbortSignal,level:number,fault=false,hold?:Promise<void>){
 const free:VoidFunction[]=[],group=new T.Group()
 group.name=owner
 const release=()=>{group.removeFromParent();for(const fn of free.splice(0).reverse())fn()}
 const draws=new Map<string,Draw>(),counts={colour:0,shadow:0,triangles:0,atlasBytes:5592404,samplers:0}
 const slots=new Map<string,Piece[]>()
 async function get(path:string){
  const response=await fetch(root+path,{signal})
  if(!response.ok)throw Error(path+' '+response.status)
  return response
 }
 try{
  const materials=openMaterials(renderer)
  free.push(()=>materials.release())
  if(fault)await get('fixed/missing-l0.glb')
  const art=await acquire(renderer,signal,free)
  const inventory=[]
  for(const model of new Set(plan.items.map(p=>p.model))){
   const asset=readAsset(await (await get(model+'/manifest.json')).json())
   if(asset.item!==owner||asset.model!==model)throw Error('Wrong recipe '+model)
   const decoded=await loadLevel(asset,'standard',level,signal)
   free.push(decoded.release)
   if(model==='fixed'&&hold){await hold;signal.throwIfAborted()}
   for(const p of plan.items.filter(p=>p.model===model)){
    const state={instance:p.id},matrix=new T.Matrix4().makeRotationY(p.yaw).setPosition(p.x,p.y,p.z)
    const cost=costFor(asset,'standard',level,state,1)
    counts.triangles+=cost.triangles
    const parts=partsFor(asset,state)
    const sockets=socketsFor(asset,state).map(s=>{
     const [u,y,v]=s.center,[a,b]=local(p.x,p.z,p.yaw,u,v),[x,z]=room.world(a,b)
     const angle=room.yaw+p.yaw+(s.id==='beam'?Math.PI:0)
     return {...s,local:[a,p.y+y,b] as Vec,world:[x,room.y+p.y+y,z] as Vec,
      normal:(['keyboard','mouse','outlet'].includes(s.id)?[0,1,0]:[Math.sin(angle),0,Math.cos(angle)]) as Vec}
    })
    const shapes=shapesFor(asset,state)
    if(!sockets.length||!shapes.length)throw Error('Incomplete assembly '+model)
    inventory.push({p,sockets,shapes,parts})
    for(const part of parts){
     const mesh=decoded.parts.get(part.id)
     if(!(mesh instanceof T.Mesh))throw Error('Missing '+part.id)
     const g:T.BufferGeometry=mesh.geometry.clone()
     if(!g.index||!g.attributes.color||!g.attributes.uv)throw Error('Invalid attributes '+part.id)
     const k=part.id,key=k==='face'?'screen':k==='keys'?'keys':k==='pilot'||k==='lens'?'light':part.slots[0]
     if(k==='keys'){
      const {uv,position}=g.attributes
      for(let i=0;i<uv.count;i++){
       uv.setXY(i,(8+(position.getX(i)+.238)/.406*600)/1024,(460+(position.getZ(i)+.202)/.14*200)/1024)
       g.attributes.color.setXYZ(i,1,1,1)
      }
     }
     g.applyMatrix4(matrix)
     const pieces=slots.get(key)??[]
     pieces.push({p,part:k,g});slots.set(key,pieces)
    }
   }
  }
  await materials.ready
  signal.throwIfAborted()
  for(const [slot,pieces] of slots){
   const screen=slot==='screen',light=slot==='light',keys=slot==='keys'
   const family=screen?'glass':light||keys?'plastics':slot
   describe(family)
   const geometry=mergeGeometries(pieces.map(q=>q.g))
   const material=new T.MeshStandardMaterial({vertexColors:true,map:screen||keys?art:null,
    emissiveMap:screen?art:null,emissive:new T.Color().setScalar(screen?.45:light?.65:0)})
   // Limit the atlas lookup to independently padded levels. Let idle glass and
   // extinguished lamps retain their specular response without emitting light.
   if(screen||light){
    material.onBeforeCompile=shader=>{
     if(screen)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor *= textureLod(map,vMapUv,clamp(log2(max(1.,1024.*length(fwidth(vMapUv)))),0.,2.));')
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',screen?
      'totalEmissiveRadiance *= textureLod(emissiveMap,vEmissiveMapUv,clamp(log2(max(1.,1024.*length(fwidth(vEmissiveMapUv)))),0.,2.)).rgb * step(vEmissiveMapUv.y,.43);':
      'totalEmissiveRadiance *= vColor.rgb;')
     if(screen)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef USE_COLOR_ALPHA
       if(vColor.a<.99){
        vec2 delta=fract(vMapUv*vec2(4.,1024./144.))-vec2(.57,.47);
        float a=atan(delta.y,delta.x);
        float r=length(delta);
        float branches=vColor.a<.25?7.:vColor.a<.75?4.:1.;
        float seam=r*abs(sin(a*branches+sin(r*41.)*.22));
        float crack=(1.-smoothstep(.001,.005,seam))*(1.-smoothstep(.1,.52-vColor.a*.32,r));
        outgoingLight=mix(outgoingLight,vec3(.42),crack);
       }
      #endif
      #include <opaque_fragment>`)
    }
   }
   const mesh=new T.Mesh(geometry,material)
   free.push(()=>{geometry.dispose();material.dispose()})
   mesh.name=slot;mesh.castShadow=!screen&&!light;mesh.receiveShadow=true
   mesh.onBeforeRender=()=>{counts.colour++}
   mesh.onBeforeShadow=()=>{counts.shadow++}
   group.add(mesh)
   const binding=bind(mesh,{owner,part:slot,family,roughness:screen?.24:.48,opacity:1,printed:+(screen||keys),grain:[1,0]},materials)
   free.push(binding.release)
   if(screen){material.transparent=false;material.depthWrite=true}
   const {uv,color,position}=geometry.attributes,index=geometry.index!
   let start=0,first=0
   for(const {p,part,g} of pieces){
    const id=p.id+'/'+part,off=start,base=first,source=g.attributes,n=source.position.count,indices=g.index!
    const wear=bucket(hash(owner,id,slot)%100),tint=wear==='worn'?.89:wear==='used'?.96:1
    let removed=false
    draws.set(id,(state,tile,power,absent=false)=>{
     const cp=state?.cp??100,hidden=absent||screen&&!cp
     const shade=state?.char?.14:cp===100?tint:cp>=75?.87:cp>=25?.71:cp?.49:.24
     for(let i=0;i<n;i++){
      const j=off+i,c=source.color
      const f=light&&!power?.015:shade
      color.setXYZ(j,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)
      if(screen){
       if(color.itemSize===4)color.setW(j,cp/100)
       const x=source.uv.getX(i),y=source.uv.getY(i)
       uv.setXY(j,power&&tile>=0?(tile%4*256+8+240*x)/1024:.9,power&&tile>=0?(Math.floor(tile/4)*144+4+135*y)/1024:.9)
      }
      if(!screen)position.setY(j,source.position.getY(i)-(cp<75&&i%3===1?(cp? .001:.003):0))
     }
     if(removed!==hidden){
      removed=hidden
      for(let i=0;i<indices.count;i++)index.setX(base+i,off+(hidden?0:indices.getX(i)))
      index.needsUpdate=true
     }
     if(screen)uv.needsUpdate=true
     else position.needsUpdate=true
     color.needsUpdate=true
    })
    draws.get(id)!(undefined,p.tile??-1,true)
    start+=n;first+=indices.count
    g.dispose()
   }
  }
  if(counts.triangles>323600||slots.size>12)throw Error('Pollock budget exceeded')
  await renderer.compileAsync(group,camera,scene)
  signal.throwIfAborted()
  const gl=renderer.getContext()
  for(const child of group.children){
   const {currentProgram}=renderer.properties.get((child as T.Mesh).material) as {currentProgram:{program:WebGLProgram}}
   const program=currentProgram.program
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(child.name+' '+gl.getProgramInfoLog(program))
   let samplers=0
   for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
    const u=gl.getActiveUniform(program,i)
    if(u&&[35678,35679,35680,35682,36289,36292,36293].includes(u.type))samplers+=u.size
   }
   counts.samplers=Math.max(counts.samplers,samplers)
  }
  if(counts.samplers>16)throw Error('Lab texture limit')
  return {group,inventory,draws,counts,level,release}
 }catch(e){release();throw e}
}
export type Ticket=Awaited<ReturnType<typeof prepare>>
