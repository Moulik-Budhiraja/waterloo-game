import {Box3,Matrix3,Matrix4,Ray,Sphere,Triangle,Vector3} from 'three'
import {describe} from '../material-library/catalog.ts'
import {codes} from '../material-library/world.ts'
import type {Packet} from './scene.ts'
import type {Cast,RayHit} from './probe.ts'
import {colourOffset,maskAt} from './triangles.ts'

// Index short runs of the original index buffers on demand. A point
// query retains neither a second triangle soup nor any GPU objects.
const stride=3*32
function vertex(p:Packet,f:number,v:Vector3){
  const {pos:{data,stride,offset,scale},ix}=p
  const j=ix?ix[f]:f,i=j*stride+offset
  v.set(data[i]*scale,data[i+1]*scale,data[i+2]*scale)
  return j
}
// A small top-level tree skips entire buildings on a miss. Use the same
// layout for the runs inside large terrain and facade buffers. Vertex data
// stays in the owner's arrays. Internal nodes skip to the next sibling.
function index(boxes:Box3[]){
  const order=boxes.map((_,i)=>i)
  const nodes:{box:Box3,first:number,end:number,skip:number}[]=[]
  function partition(first:number,end:number){
    const box=new Box3()
    for(let i=first;i<end;i++)box.union(boxes[order[i]])
    const node={box,first,end,skip:0}
    nodes.push(node)
    if(end-first>8){
      const size=box.getSize(new Vector3())
      const axis=size.x>size.y&&size.x>size.z?'x':size.y>size.z?'y':'z'
      const centre=(i:number)=>boxes[i].min[axis]+boxes[i].max[axis]
      const sorted=order.slice(first,end).sort((a,b)=>centre(a)-centre(b))
      for(let i=first;i<end;i++)order[i]=sorted[i-first]
      const mid=(first+end)>>1
      node.end=first
      partition(first,mid);partition(mid,end)
    }
    node.skip=nodes.length
  }
  if(boxes.length)partition(0,boxes.length)
  return function* candidates(ray:Ray){
    for(let i=0;i<nodes.length;){
      const node=nodes[i]
      if(!ray.intersectsBox(node.box)){i=node.skip;continue}
      for(let j=node.first;j<node.end;j++){
        const k=order[j]
        if(ray.intersectsBox(boxes[k]))yield k
      }
      i++
    }
  }
}
function runs(p:Packet){
  const groups:Box3[]=[],v=new Vector3()
  for(let i=p.first;i<p.end;i+=stride){
    const box=new Box3(),end=Math.min(p.end,i+stride)
    for(let f=i;f<end;f++){
      vertex(p,f,v);box.expandByPoint(v)
    }
    groups.push(box)
  }
  const matrix=new Matrix4().fromArray(p.transform)
  return {groups:index(groups),matrix,inverse:matrix.clone().invert()}
}
const paving=describe('pavers').colour
export function scenery(packets:Packet[]):Cast{
  const cache=new WeakMap<Packet,ReturnType<typeof runs>>()
  const ray=new Ray(),local=new Ray(),sphere=new Sphere(),tri=new Triangle()
  const point=new Vector3(),uvw=new Vector3(),world=new Vector3()
  const candidates=index(packets.map(({bounds})=>{
    sphere.center.fromArray(bounds);sphere.radius=bounds[3]
    return sphere.getBoundingBox(new Box3())
  }))
  return (origin,dir,min,limit)=>{
    ray.origin.copy(origin);ray.direction.copy(dir)
    let hit:RayHit|undefined
    for(const k of candidates(ray)){
      const packet=packets[k]
      const {bounds,part,transmission,col,surface,tint}=packet
      sphere.center.fromArray(bounds);sphere.radius=bounds[3]
      if(!ray.intersectsSphere(sphere)||sphere.center.distanceTo(ray.origin)>limit+sphere.radius)continue
      let index=cache.get(packet)
      if(!index)cache.set(packet,index=runs(packet))
      const {groups,matrix,inverse}=index
      local.copy(ray).applyMatrix4(inverse)
      for(const group of groups(local)){
        const first=packet.first+group*stride,end=Math.min(packet.end,first+stride)
        for(let f=first;f+2<end;f+=3){
          const i=vertex(packet,f,tri.a),j=vertex(packet,f+1,tri.b),k=vertex(packet,f+2,tri.c)
          if(!local.intersectTriangle(tri.a,tri.b,tri.c,false,point))continue
          const distance=world.copy(point).applyMatrix4(matrix).distanceTo(ray.origin)
          if(distance<=min||distance>limit||distance===limit&&hit&&hit.part<=part)continue
          if(packet.mask){
            tri.getBarycoord(point,uvw)
            if(!maskAt(packet,i,j,k)?.(uvw.y,uvw.z))continue
          }
          const normal=tri.getNormal(new Vector3()).applyNormalMatrix(new Matrix3().getNormalMatrix(matrix))
          if(normal.dot(dir)>0)normal.negate()
          const code=surface?surface.data[i*surface.stride+surface.offset]:0
          const m=codes[code]==='metals'?1:packet.metal
          const start=col?colourOffset(col,i):0
          const channel=(c:number)=>Math.min(1,tint[c]*(1-m)*(packet.ground?paving[c]:
            col?col.data[start+c]*col.scale:1))
          limit=distance
          hit={distance,part,normal,transmission,code,colour:[channel(0),channel(1),channel(2)]}
        }
      }
    }
    return hit
  }
}
