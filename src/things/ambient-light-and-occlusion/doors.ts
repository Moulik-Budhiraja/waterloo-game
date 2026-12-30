import {Matrix4,PlaneGeometry,type Object3D} from 'three'
import {appearance,eligible,fixed,type Mesh} from './scene.ts'
import type {Architecture} from '../../buildings.ts'
import type {Point} from './index.ts'

const identity=new Matrix4()

// Looking away from a shop swaps its doors for one opaque panel so the
// player cannot see through an unloaded room. In the outer ray margin of
// the light map, keep using the same detailed closed leaves throughout. This
// keeps a pan from cancelling the same bake on every visibility change.
// Screen draws, local contacts and direct probes keep their own live list.
export function fieldDoors(arch:Architecture|undefined,objects:Mesh[],x:number,z:number,halfSpan:number,radius:number){
  if(!arch)return objects
  let replacements:Map<Mesh,Mesh[]>|undefined
  const panel:Mesh[]=[]
  function collect(o:Object3D){if(eligible(o)&&fixed(o))panel.push(o)}
  for(const {bank,group,panels} of arch.live.values()){
    if(!bank?.visible||!panels.length||!group.visible)continue
    // Include the whole opening and its trim at page boundaries, even for
    // sliding panels that extend beyond the middle of the opening.
    let inRange=false,live=false
    for(const d of panels){
      const distance=Math.max(Math.abs(d.center[0]-x),Math.abs(d.center[1]-z))-d.width-.25
      if(distance<=radius)inRange=true
      if(d.open!==0||distance<=halfSpan||d.parts?.some(part=>part.parent!==group||part.visible)){
        live=true;break
      }
    }
    if(live||!inRange)continue
    panel.length=0
    bank.traverseVisible(collect)
    if(!panel.length)continue
    const leaves:Mesh[]=[]
    function add(o:Object3D){if(eligible(o)&&fixed(o))leaves.push(o)}
    // Only prepare detached leaves for buildings in world coordinates.
    // A transformed parent would put the off-scene geometry elsewhere.
    group.updateWorldMatrix(true,false)
    for(const d of panels){
      const parts=d.parts??(group.matrixWorld.equals(identity)?arch.closedLeaves?.(d):undefined)
      if(!parts?.length){leaves.length=0;break}
      for(const part of parts)for(const child of part.children)child.traverseVisible(add)
    }
    if(!leaves.length)continue
    replacements??=new Map()
    for(let i=0;i<panel.length;i++)replacements.set(panel[i],i===0?leaves:[])
  }
  if(!replacements)return objects
  const field:Mesh[]=[]
  for(const mesh of objects){
    const parts=replacements.get(mesh)
    if(parts)field.push(...parts)
    else field.push(mesh)
  }
  return field
}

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
    data.set([e[12],e[13],e[14],appearance(m).opacity,e[0]/scale,e[2]/scale,
      width*scale/2,height*Math.abs(e[5])/2],8*count++)
    for(const part of m.parent.children)if('geometry' in part)poses.add(part as Mesh)
  }
  u.probeDoorCount.value=count
  return poses
}
