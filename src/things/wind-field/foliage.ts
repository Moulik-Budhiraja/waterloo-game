import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {reader} from './motion.ts'

const transform=`
  mat2 placement=mat2(instanceMatrix[0].xz,instanceMatrix[2].xz);
  vec2 localFlow=inverse(placement)*plantWind.xy*min(length(placement[0]),length(placement[1]));
  float response=min(1.,length(plantWind.xy)*.1);
`
export const crownMotion=transform+`
  vec3 anchor=instanceMatrix[3].xyz;
  float t=1.7*plantTime+anchor.x*1.4+anchor.z;
  float h=clamp(position.y*.1,0.,1.);
  vec2 moveLeaf=h*response*vec2(sin(t+position.x)*.045+sin(t*.47+position.z)*.063,sin(t*1.13+position.y)*.039)
    +h*h*(.022+.012*sin(t*.698+position.z))*localFlow;
  // Intersect the ray from the rest vertex with its fitted cylinder.
  vec2 tip=position.xz+moveLeaf;
  float r2=plantWind.z*plantWind.z;
  if(dot(tip,tip)>r2){
    float a=dot(moveLeaf,moveLeaf),b=dot(position.xz,moveLeaf);
    float c=min(0.,dot(position.xz,position.xz)-r2);
    moveLeaf*=clamp((sqrt(max(0.,b*b-a*c))-b)/max(a,1.e-12),0.,1.);
  }
  transformed.xz+=moveLeaf;`
export const plantMotion=transform+`
  float t=1.96*plantTime+dot(instanceMatrix[3].xz,vec2(1.36,.88));
  transformed.xz+=position.y*position.y*(.006*(1.+sin(t+position.y))*localFlow+
    response*.024*vec2(cos(t),sin(t*1.4)));`

type Stand={crown:T.InstancedMesh,radius:number}
type Patch={attr:T.InstancedBufferAttribute,roots:Float32Array,v:Float32Array,version:number,revision:number,key?:object}
type Shader=Parameters<T.Material['onBeforeCompile']>[0]
export function plants(gfx:Graphics,material:T.MeshLambertMaterial,owner:string,stands:Stand[][],visible=()=>true){
  const tree=owner==='tree-framework'
  let time:{value:number}|undefined
  function compile(s:Shader){
    if(!time)return false
    s.uniforms.plantTime=time
    s.vertexShader='attribute vec3 plantWind; uniform float plantTime;\n'+s.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n'+(tree?crownMotion:plantMotion))
    return true
  }
  reader(gfx,(field,revision)=>{
    const patches=new Map<T.InstancedMesh,Patch>()
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:material.map,alphaTest:material.alphaTest})
    const distance=new T.MeshDistanceMaterial({map:material.map,alphaTest:material.alphaTest})
    depth.onBeforeCompile=distance.onBeforeCompile=compile
    time={value:gfx.time.value}
    // A define invalidates cached programs without interfering with the
    // material and coating owners' compile wrappers or disposal listeners.
    const variant=material as T.MeshLambertMaterial&{defines?:Record<string,unknown>}
    const original=variant.defines
    variant.defines={...original,LOCAL_PLANT_WIND:1}
    material.needsUpdate=true
    function drop(mesh:T.InstancedMesh){
      if(!patches.delete(mesh))return
      mesh.removeEventListener('dispose',remove)
      mesh.geometry.dispose()
      mesh.geometry.deleteAttribute('plantWind')
      if(mesh.customDepthMaterial===depth)mesh.customDepthMaterial=undefined
      if(mesh.customDistanceMaterial===distance)mesh.customDistanceMaterial=undefined
    }
    function remove(e:{target:T.InstancedMesh}){drop(e.target)}
    function fill(next:number){
      if(!visible())return
      const key=field.placement()
      for(const tier of stands)for(const {crown:mesh,radius} of tier){
        const n=mesh.count
        let patch=patches.get(mesh)
        const {instanceMatrix:m}=mesh
        if(!patch){
          const attr=new T.InstancedBufferAttribute(new Float32Array(m.count*3),3).setUsage(T.DynamicDrawUsage)
          patch={attr,roots:new Float32Array(m.count*3),v:new Float32Array(m.count*2),version:-1,revision:-1}
          patches.set(mesh,patch)
          mesh.geometry.setAttribute('plantWind',attr)
          mesh.addEventListener('dispose',remove)
          if(mesh.castShadow){mesh.customDepthMaterial=depth;mesh.customDistanceMaterial=distance}
        }
        if(!n)continue
        if(patch.version===m.version&&patch.key===key){patch.revision=next;continue}
        patch.key=key
        const {roots,attr,v}=patch
        if(patch.version!==m.version){
          for(let i=0;i<n;i++){
            roots[3*i]=m.array[16*i+12]
            roots[3*i+1]=m.array[16*i+13]+(tree?5*m.array[16*i+5]:0)
            roots[3*i+2]=m.array[16*i+14]
          }
          patch.version=m.version
        }
        field.batch(roots.subarray(0,n*3),v.subarray(0,n*2))
        for(let i=0;i<n;i++)attr.setXYZ(i,v[2*i],v[2*i+1],radius)
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,n*3)
        attr.needsUpdate=true
        patch.revision=next
      }
    }
    return {
      name:owner,buffers:()=>patches.size,
      update(elapsed,next){time!.value=elapsed;fill(next)},
      view(){fill(revision())},
      receipts(){
        if(!visible())return []
        const rows=[]
        for(const [mesh,{attr,revision,roots}] of patches){
          if(!mesh.count)continue
          const [x,y,z]=roots
          rows.push({owner,point:{x,y,z},revision,phase:time!.value,count:mesh.count,
            wind:[attr.getX(0),attr.getY(0)],radius:attr.getZ(0)})
        }
        return rows
      },
      release(){
        for(const mesh of patches.keys())drop(mesh)
        depth.dispose();distance.dispose()
        time=undefined
        variant.defines=original
        material.needsUpdate=true
      }
    }
  })
  return compile
}
