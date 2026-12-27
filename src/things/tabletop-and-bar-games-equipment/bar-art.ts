import * as T from 'three'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import {openMaterials,bind} from '../material-library/index.ts'
import type {BarState,Game} from './bar.ts'
const owner='tabletop-and-bar-games-equipment'
export async function barArt(renderer:T.WebGLRenderer,kind:Game,signal:AbortSignal,dark=false){
 const root=new T.Group(),materials=openMaterials(renderer)
 const cleanup:(()=>void)[]=[()=>materials.release()]
 const lane=kind==='shuffleboard'
 function release(){root.removeFromParent();while(cleanup.length)cleanup.pop()!()}
 async function load(model:string){
  const path='/assets/things/'+owner+'/'+model+'/manifest.json'
  const response=await fetch(path,{signal})
  if(!response.ok)throw Error(path)
  const asset=readAsset(await response.json())
  const handle=await loadLevel(asset,'plain',0,signal)
  cleanup.push(handle.release)
  for(const [id,o] of handle.parts)o.name=id
  return handle.scene
 }
 try{
  await materials.ready;signal.throwIfAborted()
  const shell=await load(kind),piece=await load(lane?'weight':'dart')
  root.add(shell)
  const source=piece.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  const count=lane?4:3
  const pieces=Array.from({length:lane?2:1},(_,side)=>{
   const geometry=source.geometry.clone(),material=source.material.clone()
   if(side){
    const c=geometry.attributes.color
    for(let j=0;j<c.count;j++)if(c.getX(j)>2*c.getY(j))c.setXYZ(j,.025,.14,.35)
   }
   const obj=new T.InstancedMesh(geometry,material,count)
   obj.frustumCulled=false;obj.name=source.name
   cleanup.push(()=>{obj.dispose();geometry.dispose();material.dispose()})
   root.add(obj);return obj
  })
  root.traverse(m=>{
   if(!(m instanceof T.Mesh))return
   m.castShadow=m.receiveShadow=true
   const steel=['wires','weight','dart'].includes(m.name)
   const family=steel?'metals':m.name==='felt'?'fabric':m.name==='cabinet'?'plastics':'wood'
   const color=dark&&['cabinet','rack','cradle'].includes(m.name)?new T.Color(0x78432e):new T.Color(0xffffff)
   if(m.name==='maple')color.setRGB(.51,.34,.17)
   else if(!steel)color.multiplyScalar(.38)
   m.material.color.copy(color)
   m.material.side=T.DoubleSide
   const binding=bind(m,{owner,part:m.name,family,seed:37,colour:[color.r,color.g,color.b],
    roughness:steel?.28:family==='fabric'?.8:.4,metalness:m.name==='wires'?1:0},materials)
   cleanup.push(()=>binding.release())
  })
  return {root,release,draw(s:BarState){
   for(const part of shell.children)part.visible=s.intact||!lane&&['rack','cabinet'].includes(part.name)
   s.pieces.forEach((p,i)=>{
    const o=pieces[Math.floor(i/count)]
    o.setMatrixAt(i%count,new T.Matrix4().compose(new T.Vector3(...p.pos),new T.Quaternion(...p.q),new T.Vector3(1,1,1)))
    o.instanceMatrix.needsUpdate=true
   })
  }}
 }catch(error){release();throw error}
}
