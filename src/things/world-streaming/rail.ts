import {Group,Mesh} from 'three'
import {Grid} from '../../geo.ts'
import {Bounds} from '../../physics.ts'
import {rails} from '../../rail-bed.ts'
import type {CampusProps} from '../../site.ts'
import type {AreaKey} from './index.ts'

const heldRails=new WeakMap<object,{refs:number,prior?:boolean}>()

// Collect a page in private grids first. A failed construction must never
// leave a mast or a fence across the live player's path.
export function railPage(site:CampusProps,key:AreaKey,build?:(s:CampusProps)=>void){
  const [x,z]=key.split('_').map(n=>Number(n)*256)
  const outdoor=new Bounds(),group=new Group()
  const physics=Object.assign(Object.create(site.physics),{outdoor})
  const local:CampusProps=Object.assign(Object.create(site),{physics,group,cells:new Map(),points:new Grid(site.points.size),stopFaces:[]})
  if(build)build(local)
  else for(const track of local.tracks)rails(local,track,[x,z])
  const undo:(()=>void)[]=[]
  const invalidate=(cell:{obj?:Mesh})=>{
    cell.obj?.removeFromParent();cell.obj?.geometry.dispose();cell.obj=undefined
  }
  function dispose(){
    for(const fn of undo.splice(0).reverse())fn()
    group.removeFromParent()
    for(const mesh of group.children)if(mesh instanceof Mesh)mesh.geometry.dispose()
    group.clear()
  }
  function publish(){
    for(const [k,points] of local.points.cells){
      const list=site.points.cells.get(k)??[]
      list.push(...points);site.points.cells.set(k,list)
      undo.push(()=>{
        for(const point of points)list.splice(list.indexOf(point),1)
        if(!list.length)site.points.cells.delete(k)
      })
    }
    for(const face of local.stopFaces){
      site.stopFaces.push(face)
      undo.push(()=>{site.stopFaces.splice(site.stopFaces.indexOf(face),1)})
    }
    const grid=site.physics.outdoor.grid.cells
    for(const [k,walls] of outdoor.grid.cells){
      const list=grid.get(k)??[]
      list.push(...walls);grid.set(k,list)
      undo.push(()=>{
        for(const w of walls)list.splice(list.indexOf(w),1)
        if(!list.length)grid.delete(k)
      })
    }
    for(const [k,part] of local.cells){
      const cell=site.cells.get(k)??{x:part.x,z:part.z,work:[]}
      invalidate(cell)
      cell.work.push(...part.work)
      if(part.rail){
        const held=heldRails.get(cell)??{refs:0,prior:cell.rail}
        held.refs++;heldRails.set(cell,held);cell.rail=true
        undo.push(()=>{
          if(!--held.refs){cell.rail=held.prior;heldRails.delete(cell)}
        })
      }
      site.cells.set(k,cell)
      undo.push(()=>{
        invalidate(cell)
        for(const draw of part.work)cell.work.splice(cell.work.indexOf(draw),1)
        if(!cell.work.length)site.cells.delete(k)
      })
    }
    if(group.children.length)site.group.add(group)
  }
  return {publish,dispose}
}
