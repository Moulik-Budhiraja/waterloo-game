import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'
import {Mesh,type BufferGeometry} from 'three'

const ranges=new WeakMap<Room,{indices:number[][],walls:Barrier[]}>()
export function capture(r:Room){
  const indices:number[][]=[],before=new Set([...r.barriers.grid.cells.values()].flat())
  let start=r.m.indices.length
  function end(){indices.push([start,r.m.indices.length])}
  return {
    keep(draw:()=>void){end();draw();start=r.m.indices.length},
    resume(){start=r.m.indices.length},end,
    finish(){
      const walls=[...new Set([...r.barriers.grid.cells.values()].flat())].filter(b=>!before.has(b))
      ranges.set(r,{indices,walls})
    }
  }
}
export const hasRun=(r:Room)=>ranges.has(r)
export function solidRun(r:Room){
  const {walls}=ranges.get(r)!
  const next:Barrier[]=[]
  function line(u:number,v:number,x:number,z:number,radius:number,h:number){
    next.push(r.barriers.line(r.world(u,v),r.world(x,z),radius,r.y-.21,r.y+h,false,r.l))
  }
  // Retain the exact perimeter, fill its pocket and carry the top to the lip.
  next.push(...r.barriers.box(...r.world(3.861,.103),9.269,.787,r.yaw-Math.PI/2,r.y-.21,1.1905,false,r.l))
  line(3.861,-4.14,3.861,4.346,.3935,.9805)
  line(6.08,-4.36,6.08,4.437,.14,2.47)
  for(const v of [-2.735,1.689])line(3.9145,v-.51,3.9145,v+.51,.048,1.426)
  for(const k of [0,1,2,4,5,6,7,8]){
    const v=-3.837+.836*k
    line(2.991,v,2.991,v,.226,.706)
  }
  const saved=walls.map(b=>b.breached)
  for(const b of walls)b.breached=true
  const set=new Set(next)
  return ()=>{
    walls.forEach((b,i)=>b.breached=saved[i])
    for(const cell of r.barriers.grid.cells.values())for(let i=cell.length-1;i>=0;i--)if(set.has(cell[i]))cell.splice(i,1)
  }
}
export function publish(r:Room,geometry:BufferGeometry){
  const source=r.group.children.find(o=>o instanceof Mesh&&o.geometry===r.body)
  if(!(source instanceof Mesh)||!r.body?.index)throw Error('Missing bar drawing')
  const original=r.body.index,copy=original.clone()
  for(const [a,b] of ranges.get(r)!.indices)copy.array.fill(0,a,b)
  const mesh=new Mesh(geometry,source.material)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name='bar-counters-and-taps'
  const restore=solidRun(r)
  r.body.setIndex(copy)
  r.group.add(mesh)
  return ()=>{
    restore()
    if(r.body?.index===copy)r.body.setIndex(original)
    mesh.removeFromParent()
    geometry.dispose()
  }
}
