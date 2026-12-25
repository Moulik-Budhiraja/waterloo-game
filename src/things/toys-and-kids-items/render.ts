import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bind,type Descriptor} from '../material-library/index.ts'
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
   group.add(mesh)
   releases.push(()=>{geo.dispose();material.dispose()})
   const handle=bind(mesh,{owner:def.key,part:family,family,wear,metalness:family==='metals'? .34:undefined,
    frame:{origin:[0,0,0],u:[1,0,0],v:[0,1,.5]}},materials)
   // Pick the least foreshortened local plane per face. A single XY chart
   // would collapse the horizontal tray, quilt and shelf-facing hems.
   const compile=material.onBeforeCompile,cache=material.customProgramCacheKey()
   material.customProgramCacheKey=()=>cache+'-kids-planes'
   material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    shader.vertexShader=shader.vertexShader.replace('vec2 coord=vec2(dot(rest,mlU),dot(rest,mlV));',`
     vec3 axisWeight=abs(normal);
     vec2 coord=axisWeight.y>=max(axisWeight.x,axisWeight.z)?rest.xz:
       axisWeight.x>axisWeight.z?rest.zy:rest.xy;`)
   }
   releases.push(handle.release)
  }
  return {group,ranges,release}
 }catch(e){release();throw e}
}
