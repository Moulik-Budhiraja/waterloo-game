import {Box3,Ray,Sphere,Vector3} from 'three'
import type {Packet} from './scene.ts'
import type {Face} from './trace.ts'
import type {Point,RGB} from './index.ts'
import {codes} from '../material-library/world.ts'
import {describe} from '../material-library/catalog.ts'

export function maskAt({uv,mask}:Packet,i:number,j:number,k:number){
  if(!uv||!mask)return
  const {data,stride,offset}=uv,{width,height,flip,alpha,cut}=mask
  return (s:number,t:number)=>{
    const read=(d:number)=>((1-s-t)*data[i*stride+offset+d]+s*data[j*stride+offset+d]+t*data[k*stride+offset+d])*uv.scale
    const u=read(0),v=read(1)
    const x=Math.floor((u-Math.floor(u))*width),y=Math.floor((v-Math.floor(v))*height)
    return alpha[x+width*(flip?height-1-y:y)]>=cut
  }
}
export function collect(packets:Packet[],centre:Point,radius:number,coarse=false,progress?:(stage:string)=>void,ray?:Ray){
  const faces:Face[]=[],ground:Face[]=[]
  const {x,y,z}=centre
  const a=new Vector3(),b=a.clone(),c=a.clone(),normal=a.clone(),edge=a.clone()
  const pavers=describe('pavers').colour
  const box=new Box3(),sphere=new Sphere()
  let count=0
  for(const packet of packets){
    if(ray){
      sphere.center.fromArray(packet.bounds);sphere.radius=packet.bounds[3]
      if(!ray.intersectsSphere(sphere))continue
    }
    const {pos,ix,part,tint,col,surface,transmission,transform:m}=packet
    const {stride,offset,data}=pos
    function vertex(v:Vector3,i:number){
      const p=i*stride+offset,X=data[p],Y=data[p+1],Z=data[p+2]
      v.set(m[0]*X+m[4]*Y+m[8]*Z+m[12],m[1]*X+m[5]*Y+m[9]*Z+m[13],m[2]*X+m[6]*Y+m[10]*Z+m[14])
    }
    for(let f=packet.first;f+2<packet.end;f+=3){
      if(++count%150000===0)progress?.('geometry'+count)
      const i=ix?ix[f]:f,j=ix?ix[f+1]:f+1,k=ix?ix[f+2]:f+2
      vertex(a,i);vertex(b,j);vertex(c,k)
      if(Math.max(a.x,b.x,c.x)<x-radius||Math.min(a.x,b.x,c.x)>x+radius||
        Math.max(a.z,b.z,c.z)<z-radius||Math.min(a.z,b.z,c.z)>z+radius||
        Math.min(a.y,b.y,c.y)>y+(ray?radius:36)||Math.max(a.y,b.y,c.y)<y-(ray?radius:32))continue
      // The independent centre-ray audit only needs triangles along the
      // test ray. Reject misses before allocating a copy of every vertex.
      if(ray&&!ray.intersectsBox(box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)))continue
      normal.subVectors(b,a).cross(edge.subVectors(c,a))
      const area=normal.lengthSq()
      if(area<1e-16)continue
      // Keep thin near-grade contacts. Sub-texel trim and indoor fittings
      // do not warrant separate broad samples on the street atlas.
      if(coarse&&area<.0016&&!packet.ground&&(packet.room||Math.min(a.y,b.y,c.y)>y+.6||
        Math.max(Math.abs(a.x-x),Math.abs(a.z-z))>30)&&!packet.mask)continue
      const code=surface?surface.data[i*surface.stride+surface.offset]:0
      const d=codes[code]==='metals'?0:1-packet.metal
      const base=(s:number)=>packet.ground?pavers[s]:col?col.data[i*col.stride+col.offset+s]*col.scale:1
      const colour:RGB=[Math.min(1,tint[0]*base(0)*d),Math.min(1,tint[1]*base(1)*d),Math.min(1,tint[2]*base(2)*d)]
      const face:Face={a:a.clone(),b:b.clone(),c:c.clone(),part,primitive:f/3,code,colour,transmission,
        dynamic:packet.dynamic,terrain:packet.ground,covered:maskAt(packet,i,j,k)}
      faces.push(face)
      if(packet.ground)ground.push(face)
    }
  }
  return {faces,ground}
}
