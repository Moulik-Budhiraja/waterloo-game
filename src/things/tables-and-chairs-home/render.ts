import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {costFor,loadLevel,partsFor} from '../asset-pipeline/index.ts'
import type {Furniture,Definition} from '../furniture-asset-contract/index.ts'
import * as library from '../material-library/index.ts'
import {family,define,design} from './catalogue.ts'
import type {Group,Request} from './layout.ts'

type Library=typeof library & {open():ReturnType<typeof library.openMaterials>}
type Batch={vertices:number[],normals:number[],uv:number[],colour:number[],recipe:number[],mean:number[]}
function batch():Batch{return {vertices:[],normals:[],uv:[],colour:[],recipe:[],mean:[]}}
export async function assemble(g:Group,r:Request,api:Furniture,lib:Library,signal:AbortSignal){
 const root=new T.Group(),materials=lib.open(),defs=new Map<string,Definition>(),cleanup=[()=>materials.release()]
 const dispose=()=>{root.removeFromParent();for(const fn of cleanup.splice(0).reverse())fn()}
 const ranges:{piece:string,part:string,data:Batch,start:number,end:number}[]=[]
 const buffers=new Map<Batch,T.BufferGeometry>()
 const opaque=batch(),glass=batch()
 try{
  await materials.ready
  signal.throwIfAborted()
  for(const piece of g.pieces){
   const m=design(piece.name,piece.era)
   let def=defs.get(m.model)
   if(!def){
    const file=await fetch('/assets/things/'+family+'/'+m.model+'/parts.json',{signal})
    if(!file.ok)throw Error('Missing parts for '+m.model)
    def=define(api,m,await file.json())
    defs.set(m.model,def)
   }
   defs.set(piece.id,def)
   const state={instance:piece.id},level=await loadLevel(def.asset,'home',0,signal)
   try{
    const group=level.scene
    group.position.set(piece.x/1000,0,piece.z/1000)
    group.rotation.y=piece.dir<0?Math.PI:piece.dir?0:Math.PI/2
    group.updateMatrixWorld(true)
    const cost=costFor(def.asset,'home',0,state,1)
    if(cost.triangles>(m.load?3000:1200))throw Error('Over budget '+m.model)
    for(const part of partsFor(def.asset,state)){
     const slot=part.slots[0],recipe=lib.describe(slot==='band'?'wood':slot)
     const color=new T.Color(slot==='band'?0xb9956f:parseInt(recipe.hex,16))
     const target=slot==='glass'?glass:opaque
     const start=target.vertices.length/3
     const offset=lib.hash(piece.id,part.id,421)%97
     level.parts.get(part.id)!.traverse(mesh=>{
      if(!(mesh instanceof T.Mesh))return
      const geo=mesh.geometry as T.BufferGeometry,positions=geo.getAttribute('position'),normals=geo.getAttribute('normal')
      const p=new T.Vector3(),n=p.clone()
      for(let i=0;i<(geo.index?.count??positions.count);i++){
       const j=geo.index?.getX(i)??i
       p.fromBufferAttribute(positions,j);n.fromBufferAttribute(normals,j)
       const vertical=/leg|spindle|upright|post/.test(part.id)
       const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
       const uv=y>x&&y>z?[p.x,p.z]:x>z?[p.z,p.y]:[p.x,p.y]
       if(vertical)uv.reverse()
       target.uv.push(uv[0]+offset,uv[1])
       target.vertices.push(...p.applyMatrix4(mesh.matrixWorld).toArray())
       target.normals.push(...n.transformDirection(mesh.matrixWorld).toArray())
       target.colour.push(...color.toArray());target.mean.push(...recipe.colour)
       target.recipe.push(recipe.layer,recipe.side,recipe.scale)
      }
     })
     ranges.push({piece:piece.id,part:part.id,data:target,start,end:target.vertices.length/3})
    }
   }finally{level.release()}
  }
  for(const data of [opaque,glass]){
   if(!data.vertices.length)continue
   const geometry=new T.BufferGeometry(),material=new T.MeshStandardMaterial({vertexColors:true})
   for(const [name,values] of Object.entries({position:data.vertices,normal:data.normals,homeUV:data.uv,color:data.colour,homeRecipe:data.recipe,homeMean:data.mean}))
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,name==='homeUV'?2:3))
   const pieces:string[]=[]
   for(const range of ranges)if(range.data===data){
    for(let i=range.start;i<range.end;i+=3)pieces.push(range.piece)
   }
   geometry.userData.pieces=pieces
   const mesh=new T.Mesh(geometry,material)
   root.add(mesh);buffers.set(data,geometry)
   const binding=lib.bind(mesh,{owner:family,part:data===glass?'insert':'frame',family:data===glass?'glass':'wood',
    wear:r.wear??'clean',seed:421,frame:lib.plane([0,0,0],[1,0,0],[0,0,1])},materials)
   cleanup.push(()=>{binding.release();geometry.dispose();material.dispose()})
   // All opaque parts share one draw. Supply the library chart and layer per triangle.
   const compile=material.onBeforeCompile
   material.customProgramCacheKey=()=>family+'-batch'
   material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    shader.vertexShader='attribute vec2 homeUV;attribute vec3 homeRecipe,homeMean;varying vec3 vRecipe,vMean;\n'+shader.vertexShader.replace(
     'vec3 rest=position','vRecipe=homeRecipe;vMean=homeMean;vec3 rest=position').replace(/mlRest=vec3\(dot[^;]+;/,'mlRest=vec3(homeUV,0.);')
    shader.fragmentShader='varying vec3 vRecipe,vMean;\n'+shader.fragmentShader.replaceAll('mlRecipe.x','vRecipe.x').replaceAll('mlRecipe.y','vRecipe.y')
     .replaceAll('mlRecipe.z','vRecipe.z').replace('ml.colour/mlMean','ml.colour/vMean')
   }
  }
  // Always transform from rest coordinates so reversals never accumulate drift.
  function project(id:string,hidden:Set<string>,angle:number,inverted:boolean,offset:number[]){
   const piece=g.pieces.find(p=>p.id===id)!,x=piece.x/1000,z=piece.z/1000
   const v=new T.Vector3(),n=new T.Vector3()
   for(const {piece:key,part,data,start,end} of ranges){
    if(key!==id)continue
    const geo=buffers.get(data)!,pos=geo.getAttribute('position'),norm=geo.getAttribute('normal')
    const index=Number(part.split('-')[1])
    const a=[-1,1,1,-1][index],b=[-1,-1,1,1][index]
    const axis=a===b?new T.Vector3(0,0,-b):new T.Vector3(-a,0,0)
    const pivot=new T.Vector3(x+a*.37,.705,z+b*.37)
    const rotates=inverted&&/^(leg|shoe)-/.test(part)
    for(let i=start;i<end;i++){
     v.fromArray(data.vertices,3*i);n.fromArray(data.normals,3*i)
     if(rotates){
      v.sub(pivot).applyAxisAngle(axis,angle*Math.PI/180).add(pivot)
      n.applyAxisAngle(axis,angle*Math.PI/180)
     }
     if(inverted){v.x=2*x-v.x;v.y=.75-v.y;n.x*=-1;n.y*=-1}
     if(hidden.has(part))v.set(x,0,z)
     pos.setXYZ(i,v.x+offset[0],v.y+offset[1],v.z+offset[2]);norm.setXYZ(i,n.x,n.y,n.z)
    }
    if(geo.index){
     for(let i=0;i<pos.count;i++)geo.index.setX(i,i)
     geo.index.needsUpdate=true;geo.setDrawRange(0,pos.count)
    }
    pos.needsUpdate=norm.needsUpdate=true
    geo.boundingSphere=geo.boundingBox=null
   }
  }
  // Only omit downward faces flush with an opaque floor. Never substitute
  // a coarser authored silhouette or drop a face on a moving/damaged part.
  function levels(level:'full'|'reduced'|'auto',floorOccludes=true){
   let full=0,submitted=0
   for(const geo of buffers.values()){
    const p=geo.getAttribute('position'),index:number[]=[]
    full+=p.count/3
    if(!geo.index)geo.setIndex(new T.Uint32BufferAttribute(new Uint32Array(p.count),1))
    for(let i=0;i<p.count;i+=3){
     const bottom=[i,i+1,i+2].every(j=>Math.abs(p.getY(j))<1e-6)
     const down=(p.getX(i+1)-p.getX(i))*(p.getZ(i+2)-p.getZ(i))-(p.getZ(i+1)-p.getZ(i))*(p.getX(i+2)-p.getX(i))
     if(level==='full'||!floorOccludes||!bottom||down<=0)index.push(i,i+1,i+2)
    }
    submitted+=index.length/3
    // Reuse the same index attribute so switching tiers doesn't orphan GPU buffers.
    geo.index!.array.set(index);geo.index!.needsUpdate=true;geo.setDrawRange(0,index.length)
   }
   return {full,submitted}
  }
  return {root,defs,dispose,project,levels}
 }catch(e){dispose();throw e}
}
export async function enclosure(){
 const {scene}=await new GLTFLoader().loadAsync('/assets/things/'+family+'/room.glb')
 return {scene,update(r:Request){
  for(const o of scene.children){
   const key=o.name.replace(/[_0-9.]+$/,'')
   o.visible=key==='kitchen'?!r.single&&r.kind!=='formal'&&r.kind!=='lounge':key==='cabinet'?r.kind==='formal':
    key==='computer'?r.kind==='study':key==='sofa'?r.kind==='lounge':key.startsWith('counter')?r.kind==='counter'||r.single==='stool':true
   if(key.startsWith('counter')){
    o.position.z=r.single==='stool'?(key==='counter'?4.425:4.6):(key==='counter'?4:3.825)
    o.position.y=(r.height??900)/1000-(key==='counter'?.015:.465)
   }
  }
 },dispose(){scene.removeFromParent();scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})}}
}

export async function contents(){
 const {scene}=await new GLTFLoader().loadAsync('/assets/things/'+family+'/props.glb')
 return {scene,arrange(loads:import('./use.ts').Load[],height:number){
  for(const obj of scene.children){
   const q=loads.find(l=>obj.name.replace(/[_0-9.]+$/,'')===l.id)
   obj.visible=!!q
   if(q)obj.position.set(4+q.x/1000,height,4+q.z/1000)
  }
 },dispose(){scene.removeFromParent();scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})}}
}
