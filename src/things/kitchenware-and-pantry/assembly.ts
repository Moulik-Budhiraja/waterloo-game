import {Triangle,Box3,Vector3,type BufferGeometry} from 'three'
import {footprint} from '../food-and-drink-items/parts.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import type {Unit} from './index.ts'

// Physical pieces share one vertex buffer. Range offsets refer to the corresponding
// finish pass. The issuer owns the aggregate until a verified detachment.
export function assembly(r:Unit,geometry:BufferGeometry){
 const tag=geometry.attributes._pantry,idx=geometry.index!
 const bottom:[number,number][]=[]
 const groups=new Map<number,number[]>()
 const pieces=new Map<number,{box:Box3,ranges:{channel:number,first:number,count:number}[]}>()
 for(let i=0;i<idx.count;i++){
  const j=idx.getX(i),channel=tag.getY(j),id=tag.getX(j)
  const point=new Vector3().fromBufferAttribute(geometry.attributes.position,j)
  // Clip the actual triangles to the lowest 0.1 mm. This also captures
  // the narrow patches on round whisk wires between sampled vertices.
  const plane=.0001
  if(point.y<=plane){
   bottom.push([point.x,point.z])
   for(let k=0;k<3;k++){
    const other=new Vector3().fromBufferAttribute(geometry.attributes.position,idx.getX(i-i%3+k))
    if(other.y<=plane)continue
    const t=(plane-point.y)/(other.y-point.y)
    bottom.push([point.x+t*(other.x-point.x),point.z+t*(other.z-point.z)])
   }
  }
  if(!groups.has(channel))groups.set(channel,[])
  const range=groups.get(channel)!
  if(!pieces.has(id))pieces.set(id,{box:new Box3(),ranges:[]})
  const p=pieces.get(id)!
  p.box.expandByPoint(point)
  const last=p.ranges.at(-1)
  if(last?.channel===channel&&last.first+last.count===range.length)last.count++
  else p.ranges.push({channel,first:range.length,count:1})
  range.push(j)
 }
 const support=footprint(bottom)
 if(support.length<3)throw Error('unsupported '+r.key)
 // Estimate the smaller fittings from their size, assigning the remainder to
 // the main body. A lid and its knob together always weigh exactly 200 g.
 const ids=[...pieces.keys()],base=pieces.has(0)?0:ids[0]
 const fitting=(id:number)=>r.lid&&id===4?175:r.lid&&id===5?25:
  Math.min(Math.floor((r.mass-(r.lid?200:0)-(r.net??0))/ids.length),Math.max(1,Math.round(r.mass*.035)))
 const spare=ids.reduce((n,id)=>id===base?n:n+fitting(id),0)
 const parts=Array.from(pieces,([id,{box,ranges}])=>({
  id,mass:id===base?r.mass-spare:fitting(id),centre:box.getCenter(new Vector3()).toArray(),
  size:box.getSize(new Vector3()).toArray(),ranges,lid:!!r.lid&&id>=4
 }))
 const errors=r.grips.map(g=>{
  const target=new Vector3(...g).multiplyScalar(.001),p=new Vector3(),tri=new Triangle()
  let best=Infinity
  for(let i=0;i<idx.count;i+=3){
   tri.a.fromBufferAttribute(geometry.attributes.position,idx.getX(i))
   tri.b.fromBufferAttribute(geometry.attributes.position,idx.getX(i+1))
   tri.c.fromBufferAttribute(geometry.attributes.position,idx.getX(i+2))
   best=Math.min(best,tri.closestPointToPoint(target,p).distanceTo(target))
  }
  return best*1000
 })
 if(parts.some(p=>p.mass<=0||p.ranges.some(v=>v.count%3))||errors.some(n=>n>2.00001))throw Error('part '+r.key)
 return {groups,layout:freeze({parts,support,errors})}
}
