import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bind,uniforms,type Descriptor} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {colours,type KidsItems} from './index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'

// Keep independent collision and removal identities even when the intact finish shares a draw.
export function finish(level:Awaited<ReturnType<KidsItems['load']>>,def:Definition,materials:Materials,
 palette:number,wear:Descriptor['wear']='used',wall:-1|0|1=0){
 const group=new T.Group(),ranges=new Map<string,{family:string,start:number,count:number}>()
 const batches=new Map<string,T.BufferGeometry[]>(),colour=new T.Color(colours[palette]),base=new T.Color(colours[0])
 const releases:(()=>void)[]=[]
 function release(){group.removeFromParent();for(const fn of releases.splice(0).reverse())fn()}
 try{
  for(const [id,part] of level.parts){
   const mesh=part as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,family=mesh.material.name
   const g=mesh.geometry.clone(),c=g.getAttribute('color')
   releases.push(()=>g.dispose())
   if(wall&&def.data.family==='stroller'&&['wheel-1','wheel-3'].includes(id)){
    const [x,y,z]=def.asset.parts.find(p=>p.id===id)!.pivot
    g.translate(-x,-y,-z).rotateY(wall*8*Math.PI/180).translate(x,y,z)
   }
   for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-base.r)+Math.abs(c.getY(i)-base.g)+Math.abs(c.getZ(i)-base.b)<.001)
    c.setXYZ(i,colour.r,colour.g,colour.b)
   const list=batches.get(family)??[]
   ranges.set(id,{family,start:list.reduce((n,g)=>n+g.getAttribute('position').count,0),count:c.count})
   list.push(g);batches.set(family,list)
  }
  for(const [family,list] of batches){
   const geo=mergeGeometries(list),material=new T.MeshStandardMaterial({vertexColors:true})
   const mesh=new T.Mesh(geo,material)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.name=family+"-"+wear
   group.add(mesh)
   releases.push(()=>{geo.dispose();material.dispose()})
   const descriptor={owner:def.key,part:family,family,wear,metalness:family==='metals'? .34:undefined,
    frame:{origin:[0,0,0],u:[1,0,0],v:[0,1,.5]}} satisfies Descriptor
   const handle=bind(mesh,descriptor,materials)
   const u=uniforms(descriptor,materials)
   const values={Recipe:u.mlRecipe.value,Controls:u.mlControls.value,Mean:u.mlMean.value,
    Seed:[u.mlSeed.value>>>16,u.mlSeed.value&65535]}
   let attributes='',assign='',varyings=''
   for(const [key,data] of Object.entries(values)){
    const a=new Float32Array(geo.getAttribute("position").count*data.length)
    for(let i=0;i<a.length;i+=data.length)a.set(data,i)
    geo.setAttribute("kids"+key,new T.BufferAttribute(a,data.length))
    attributes+="attribute vec"+data.length+" kids"+key+";\n"
    varyings+="flat varying vec"+data.length+" k"+key+";\n"
    assign+="k"+key+"=kids"+key+";"
   }
   // Pick the least foreshortened local plane per face. A single XY chart
   // would collapse the horizontal tray, quilt and shelf-facing hems.
   geo.setAttribute("kidsRest",geo.getAttribute("position"))
   geo.setAttribute("kidsAxis",geo.getAttribute("normal"))
   const compile=material.onBeforeCompile,cache=material.customProgramCacheKey
   material.customProgramCacheKey=()=>cache.call(material)+'-kids-planes'
   material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    // The weather pass appends more reads after this hook runs. Alias the
    // library names so those reads also use the correct part of the batch.
    shader.fragmentShader=varyings+shader.fragmentShader
     .replace('uniform highp uint mlSeed;','#define mlSeed ((uint(kSeed.x)<<16u)|uint(kSeed.y))')
     .replace('uniform vec4 mlRecipe,mlControls,','#define mlRecipe kRecipe\n#define mlControls kControls\nuniform vec4 ')
     .replace('uniform vec3 mlMean,','#define mlMean kMean\nuniform vec3 ')
    shader.vertexShader=attributes+varyings+'attribute vec3 kidsRest,kidsAxis;\n'+shader.vertexShader.replace('vec3 rest=position*',assign+'vec3 rest=kidsRest*').replace('vec2 coord=vec2(dot(rest,mlU),dot(rest,mlV));',`
     vec3 axisWeight=abs(kidsAxis);
     vec2 coord=axisWeight.y>=max(axisWeight.x,axisWeight.z)?rest.xz:
       axisWeight.x>axisWeight.z?rest.zy:rest.xy;`)
   }
   releases.push(handle.release)
  }
  return {group,ranges,release}
 }catch(e){release();throw e}
}

type Entry={id:string,view:ReturnType<typeof finish>,matrix:T.Matrix4}
// Build a replacement off-scene. Keep local texture coordinates across moves.
export function batch(entries:Entry[]){
 const group=new T.Group(),ranges=new Map<string,{family:string,start:number,count:number}[]>()
 const bins=new Map<string,{parts:T.BufferGeometry[],material:T.Material,count:number}>()
 const clean:(()=>void)[]=[]
 function release(){group.removeFromParent();for(const f of clean.splice(0).reverse())f()}
 try{
  for(const {id,view,matrix} of entries){
   if(ranges.has(id))throw Error('Duplicate draw '+id)
   ranges.set(id,[])
   for(const child of view.group.children){
    const mesh=child as T.Mesh<T.BufferGeometry,T.Material>
    const family="shared"
    let bin=bins.get(family)
    if(!bin){
     bin={parts:[],material:mesh.material,count:0}
     bins.set(family,bin)
    }
    const g=mesh.geometry.clone()
    clean.push(()=>g.dispose())
    g.setAttribute('kidsRest',g.getAttribute('position').clone())
    g.setAttribute('kidsAxis',g.getAttribute('normal').clone())
    g.applyMatrix4(matrix)
    const count=g.index?.count??g.getAttribute('position').count
    ranges.get(id)!.push({family:mesh.name,start:bin.count,count})
    bin.count+=count;bin.parts.push(g)
   }
  }
  for(const {parts,material} of bins.values()){
   const g=mergeGeometries(parts)
   clean.push(()=>g.dispose())
   const mesh=new T.Mesh(g,material)
   mesh.castShadow=mesh.receiveShadow=true
   group.add(mesh)
  }
  return {group,ranges,release}
 }catch(e){release();throw e}
}

// Certification belongs to the exact projection, lighting and contents revision.
export function selectDetail(certified:(level:number)=>boolean){
 for(const level of [2,1])if(certified(level))return level
 return 0
}
