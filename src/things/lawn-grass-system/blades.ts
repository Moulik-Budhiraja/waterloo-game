import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {roles} from '../surface-weather-layer/shader.ts'
import {perBlock,stand,vertex} from './shader.ts'
import type {Uniforms} from './window.ts'

export const url='/assets/things/lawn-grass-system/blade.glb'
// Repeat one ribbon over a square metre. Each copy only carries its place in
// the block's record, in rank order, so a shorter range is a thinner lawn.
export function template(blade:T.BufferGeometry){
  const {position:p,color:c}=blade.attributes,ix=blade.index!
  const g=new T.InstancedBufferGeometry(),n=p.count
  const data=new Float32Array(perBlock*n*4),index=new Uint16Array(perBlock*ix.count)
  for(let k=0;k<perBlock;k++){
    for(let i=0;i<n;i++)data.set([p.getX(i),p.getY(i),c.getX(i),k],4*(k*n+i))
    for(let i=0;i<ix.count;i++)index[k*ix.count+i]=k*n+ix.getX(i)
  }
  g.setAttribute('blade',new T.BufferAttribute(data,4))
  g.setIndex(new T.BufferAttribute(index,1))
  g.instanceCount=0
  g.boundingSphere=new T.Sphere()
  return g
}
export function valid(blade:T.BufferGeometry|undefined):blade is T.BufferGeometry{
  const p=blade?.attributes.position,c=blade?.attributes.color
  return !!p&&!!c&&p.count===5&&blade!.index?.count===9&&
    [[0,1],[0,1],[.59,.71],[.59,.71],[1,0]].every(([y,w],i)=>Math.abs(p.getY(i)-y)<1e-4&&Math.abs(2*Math.abs(p.getX(i))-w)<1e-4)
}
export async function load(signal:AbortSignal,from=url){
  const response=await fetch(from,{signal})
  if(!response.ok)throw Error(from+' '+response.status)
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const meshes:T.Mesh[]=[]
  scene.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o)})
  const release=()=>{for(const m of meshes){m.geometry.dispose();(m.material as T.Material).dispose()}}
  try{
    signal.throwIfAborted()
    const source=meshes.find(m=>m.name==='Blade')?.geometry
    if(!valid(source))throw Error('Invalid blade in '+from)
    const geometry=template(source)
    return {geometry,release(){geometry.dispose()}}
  }finally{release()}
}
export type Art=Awaited<ReturnType<typeof load>>

// No position attribute: roof and shelter surveys leave such a mesh alone,
// and nothing else may mistake the template square for a real surface.
export function batch(art:Art,uniforms:Uniforms){
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.68,metalness:0})
  roles.set(m,'grass')
  m.customProgramCacheKey=()=>'turf-blades-2'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=vertex+s.vertexShader.replace('void main() {','void main() {'+stand)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=lgNormal;')
      .replace('#include <begin_vertex>','vec3 transformed=lgPoint;')
    // A blade shares the sky of the ground it stands on. Its upright face is
    // not the foot of a wall, and its root is already shaded.
    s.fragmentShader='#define AMBIENT_FACE vec3(0.,1.,0.)\nvarying vec3 lgTint;\n'+s.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=lgTint;')
      // The vertex stage already turned the blade toward the eye.
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
  }
  const mesh=new T.Mesh(art.geometry,m)
  mesh.name='lawn-grass-system/blades'
  mesh.frustumCulled=false;mesh.receiveShadow=true
  mesh.raycast=()=>{}
  return mesh
}
