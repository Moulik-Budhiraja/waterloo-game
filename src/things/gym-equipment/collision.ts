import {Box3,Matrix4,Mesh,Vector3,type Group,type Object3D} from 'three'
import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'
import {intersects,type Point} from '../interaction-arbitration/geometry.ts'

// One conservative local bound for each rigid part. Store the projection
// in the same movement grid used by the room, with its actual vertical span.
export function barriers(room:Room,model:Group){
  const cells=room.barriers.grid.cells,owned=new Set<Barrier>()
  function remove(walls:Barrier[]){
    for(const wall of walls){
      owned.delete(wall)
      for(const cell of cells.values()){
        const index=cell.indexOf(wall)
        if(index>=0)cell.splice(index,1)
      }
    }
    walls.length=0
  }
  function part(node:Object3D){
    const bounds=new Box3(),walls:Barrier[]=[],last=new Matrix4()
    const inverse=node.matrixWorld.clone().invert()
    node.traverse(child=>{
      if(!(child instanceof Mesh))return
      const g=child.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      bounds.union(g.boundingBox.clone().applyMatrix4(inverse.clone().multiply(child.matrixWorld)))
    })
    if(bounds.isEmpty())return
    let enabled=false
    const local=new Matrix4(),box=new Box3(),center=new Vector3(),size=new Vector3()
    function update(){
      if(!node.visible){if(enabled)remove(walls);enabled=false;return}
      if(enabled&&last.equals(node.matrixWorld))return
      if(enabled)remove(walls)
      enabled=true
      last.copy(node.matrixWorld)
      local.copy(model.matrixWorld).invert().multiply(node.matrixWorld)
      box.copy(bounds).applyMatrix4(local)
      box.getSize(size)
      box.getCenter(center).applyMatrix4(model.matrixWorld)
      if(size.y<.012)return
      walls.push(...room.barriers.box(center.x,center.z,size.x,size.z,model.rotation.y,
        center.y-size.y/2,size.y,false,room.l))
      for(const wall of walls)owned.add(wall)
    }
    return {update,dispose:()=>remove(walls)}
  }
  const parts=model.children.map(part)
  function update(){
    model.updateMatrixWorld(true)
    for(const p of parts)p?.update()
  }
  update()
  function clear(from:Point,to:Point,radius:number){
    const x=(from.x+to.x)/2,z=(from.z+to.z)/2
    for(const b of room.barriers.grid.around(x,z,radius+Math.hypot(to.x-from.x,to.z-from.z)/2)){
      if(!owned.has(b)&&!b.breached&&intersects(from,to,{...b,r:b.r+radius,base:b.base-radius,top:b.top+radius}))return false
    }
    return true
  }
  return {update,clear,dispose:()=>{for(const p of parts)p?.dispose()},count:()=>owned.size}
}
