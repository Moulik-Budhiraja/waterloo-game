import {Ray,Vector3,type BufferGeometry} from 'three'
import type {Room} from '../../room.ts'
import {type Frame} from './inventory.ts'
import {PLASTER} from '../../mesh.ts'

// Work in the native room mesh frame. Broad-phase once per construction,
// then test the actual indexed triangles at all five points on each return.
type Surface={a:Vector3,b:Vector3,c:Vector3,kind:number,glass:boolean}
function nearby(geometry:BufferGeometry,glass=false){
  const p=geometry.getAttribute('position'),k=geometry.getAttribute('surface'),ids=geometry.index!
  const surfaces:Surface[]=[]
  for(let i=0;i<ids.count;i+=3){
    const u=ids.getX(i),v=ids.getX(i+1),w=ids.getX(i+2)
    if(Math.min(p.getX(u),p.getX(v),p.getX(w))>48||Math.max(p.getX(u),p.getX(v),p.getX(w))<41||
       Math.min(p.getY(u),p.getY(v),p.getY(w))>1.65||Math.max(p.getY(u),p.getY(v),p.getY(w))<1.41||
       Math.min(p.getZ(u),p.getZ(v),p.getZ(w))>-52||Math.max(p.getZ(u),p.getZ(v),p.getZ(w))< -67)continue
    const [a,b,c]=[u,v,w].map(j=>new Vector3().fromBufferAttribute(p,j))
    surfaces.push({a,b,c,kind:k.getX(u),glass})
  }
  return surfaces
}
export function inspectWall(r:Room){
  if(!r.body)throw Error('Missing DC wall')
  const surfaces=[...nearby(r.body),...r.glazing?nearby(r.glazing,true):[]]
  function first(ray:Ray,limit:number,front=false){
    const point=new Vector3()
    let hit:Surface|undefined
    for(const s of surfaces){
      if(!ray.intersectTriangle(s.a,s.b,s.c,front,point))continue
      const distance=point.distanceTo(ray.origin)
      if(distance<=limit){limit=distance;hit=s}
    }
    return {hit,distance:limit}
  }
  return (frame:Frame,fault?:'reverse'|'glass')=>{
    const {x,y,z,id}=frame
    const n=fault==='reverse'?-frame.normal:frame.normal
    const outward=new Vector3(n,0,0)
    const hits=[[0,0],[-.12,-.061],[-.12,.061],[.12,-.061],[.12,.061]].map(([dx,dy])=>{
      const base=new Vector3(x,y+dy,z-dx*n)
      const {hit,distance}=first(new Ray(base.clone().addScaledVector(outward,.04),outward.clone().negate()),.042,true)
      if(!hit||fault==='glass'||hit.glass||hit.kind!==PLASTER||Math.abs(distance-.04)>.001)
        throw Error('Unsupported '+id+' '+(fault??'contact'))
      const stop=first(new Ray(base.clone().addScaledVector(outward,.0011),outward),2)
      const end=Math.min(2,stop.distance)
      if(end<.9||stop.hit?.glass||!r.inside(x+.9*n,base.z)||!r.inside(x+n*end,base.z))
        throw Error('Obstructed or exterior '+id)
      return distance-.04
    })
    const [east,south]=r.world(x,z)
    return {hits,position:[east,r.y+y,south],yaw:r.yaw+n*Math.PI/2,
      reader:r.world(x+.9*n,z),jambGap:Math.abs(z-frame.frameZ)-.12-.187/2}
  }
}
