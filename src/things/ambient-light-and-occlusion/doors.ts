import {PlaneGeometry} from 'three'
import type {Mesh} from './scene.ts'
import type {Point} from './index.ts'

// The architecture owner moves the common parent of a pane and its
// frame, including sliding leaves with constant yaw. Read both axes from
// the current matrix. No movement, collision or controller state is owned.
export const limit=8
export function leafUniforms(){
  return {probeDoors:{value:new Float32Array(8*limit)},probeDoorCount:{value:0}}
}
export function leaves(panes:Mesh[],p:Point,u:ReturnType<typeof leafUniforms>){
  const distance=(m:Mesh)=>{
    const e=m.matrixWorld.elements
    return (e[12]-p.x)**2+(e[13]-p.y)**2+(e[14]-p.z)**2
  }
  const poses=new Set<Mesh>()
  const data=u.probeDoors.value
  let count=0
  for(const m of panes)m.updateWorldMatrix(true,false)
  for(const m of panes.sort((a,b)=>distance(a)-distance(b))){
    if(count===limit||distance(m)>20**2)break
    if(!(m.geometry instanceof PlaneGeometry)||!m.parent)continue
    const {width,height}=m.geometry.parameters,e=m.matrixWorld.elements
    const scale=Math.hypot(e[0],e[2])
    if(!scale)continue
    data.set([e[12],e[13],e[14],m.material.opacity,e[0]/scale,e[2]/scale,
      width*scale/2,height*Math.abs(e[5])/2],8*count++)
    for(const part of m.parent.children)if('geometry' in part)poses.add(part as Mesh)
  }
  u.probeDoorCount.value=count
  return poses
}
