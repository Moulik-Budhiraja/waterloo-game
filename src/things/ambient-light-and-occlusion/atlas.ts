import {detail,district,volume} from './volume.ts'
import * as T from 'three'
import {directions,contact,type Point,type RGB} from './index.ts'
import type {Face} from './trace.ts'
import {indexFaces} from './grid.ts'
import {collect} from './triangles.ts'
import type {Packet} from './scene.ts'

export const span=96,scale=12,width=span*scale,cells=96,step=span/cells
export const height=width+cells+16
export const half=T.DataUtils.toHalfFloat
const up=new T.Vector3(0,1,0),vertical=directions(up)
const near=(s:number)=>Math.max(0,Math.floor(s*scale))
const far=(s:number)=>Math.min(width-1,Math.floor(s*scale))
const at=(i:number)=>(i+.5)/scale

// Project only walkable terrain into the height channel. Unlike the rain
// roof map, this is the floor at the foot of the post, not the canopy.
function floorImage(faces:Face[],x:number,z:number){
  const floor=new Float32Array(width*width).fill(-Infinity)
  const anchors=new Float32Array(cells*cells*4)
  const tri=new T.Triangle(),n=new T.Vector3()
  for(const {a,b,c} of faces){
    const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,det=ux*vz-uz*vx
    if(Math.abs(det)<1e-10)continue
    // Resolve the exact plane at each ray origin. Rounding to a height
    // texel can start every ray beneath the surface on an incline.
    tri.set(a,b,c).getNormal(n)
    if(n.y<0)n.negate()
    const z1=Math.min(cells-1,Math.floor((Math.max(a.z,b.z,c.z)-z)/step))
    const x1=Math.min(cells-1,Math.floor((Math.max(a.x,b.x,c.x)-x)/step))
    for(let j=Math.max(0,Math.floor((Math.min(a.z,b.z,c.z)-z)/step));j<=z1;j++){
      for(let i=Math.max(0,Math.floor((Math.min(a.x,b.x,c.x)-x)/step));i<=x1;i++){
        const dx=(i+.5)*step+x-a.x,dz=(j+.5)*step+z-a.z
        const s=(dx*vz-dz*vx)/det,t=(ux*dz-uz*dx)/det
        if(s<0||t<0||s+t>1.0000001)continue
        const k=4*(j*cells+i),y=a.y+s*(b.y-a.y)+t*(c.y-a.y)
        if(!anchors[k+2]||y>anchors[k]){anchors[k]=y;n.toArray(anchors,k+1)}
      }
    }
    const end=far(Math.max(a.x,b.x,c.x)-x),bottom=far(Math.max(a.z,b.z,c.z)-z)
    const left=near(Math.min(a.x,b.x,c.x)-x)
    for(let j=near(Math.min(a.z,b.z,c.z)-z);j<=bottom;j++){
      const dz=at(j)+z-a.z
      for(let i=left;i<=end;i++){
        const dx=at(i)+x-a.x
        const s=(dx*vz-dz*vx)/det,t=(ux*dz-uz*dx)/det
        if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001){
          const k=j*width+i
          floor[k]=Math.max(floor[k],a.y+s*(b.y-a.y)+t*(c.y-a.y))
        }
      }
    }
  }
  // Extend only the floor reference across clipped building footprints.
  // This avoids interpolation against a sentinel at the facade. The
  // original triangles and their holes are retained for ray intersections.
  for(let pass=0;pass<4;pass++){
    for(let i=width+1;i<floor.length-width-1;i++)if(!Number.isFinite(floor[i]))
      floor[i]=Math.max(floor[i-width],floor[i+width],floor[i-1],floor[i+1])
  }
  return {floor,anchors}
}

// Rasterise the distance to each opposing triangle, including creases in
// an instanced mesh. Keep the shortest distance across overlapping parts.
function distances(faces:Face[],floor:Float32Array,x:number,z:number,progress:(stage:string)=>void){
  const gaps=new Float32Array(floor.length).fill(.24)
  let low=Infinity,high=-Infinity
  for(let i=0;i<floor.length;i++)if(Number.isFinite(floor[i])){
    low=Math.min(low,floor[i]);high=Math.max(high,floor[i])
  }
  const p=new T.Vector3(),q=p.clone(),n=p.clone(),tri=new T.Triangle()
  let count=0
  for(const {a,b,c,transmission,covered} of faces){
    if(++count%60000===0)progress('blocker'+count)
    if(transmission||covered)continue
    const left=near(Math.min(a.x,b.x,c.x)-x-.24),right=far(Math.max(a.x,b.x,c.x)-x+.24)
    const top=near(Math.min(a.z,b.z,c.z)-z-.24),bottom=far(Math.max(a.z,b.z,c.z)-z+.24)
    if(right<left||bottom<top)continue
    const lo=Math.min(a.y,b.y,c.y),hi=Math.max(a.y,b.y,c.y)
    if(lo>high+.24||hi<low+.002)continue
    tri.set(a,b,c).getNormal(n)
    // Horizontal slabs spanning many cells need only their perimeter
    // where they meet a lower surface. The floor itself is a receiver.
    if(Math.abs(n.y)>.97&&((right-left)*(bottom-top)>256))continue
    for(let j=top;j<=bottom;j++){
      // Clip long diagonal facades to the strip within 24 cm of
      // their plane before invoking the full closest-point query.
      let begin=left,end=right
      if(Math.abs(n.x)>.01){
        const u=a.x-x-((z+at(j)-a.z)*n.z+(low-a.y)*n.y)/n.x
        const v=u-(high-low)*n.y/n.x,margin=.24/Math.abs(n.x)
        begin=Math.max(left,near(Math.min(u,v)-margin))
        end=Math.min(right,far(Math.max(u,v)+margin))
      }
      for(let i=begin;i<=end;i++){
        const k=j*width+i,y=floor[k]
        if(lo>y+gaps[k]||hi<y+.002)continue
        p.set(x+at(i),y,z+at(j))
        tri.closestPointToPoint(p,q)
        if(q.y<y+.002&&Math.abs(n.y)>.9)continue
        const d=p.distanceTo(q)
        if(d<gaps[k])gaps[k]=d
      }
    }
  }
  return {gaps}
}

export function bake(objects:Packet[],centre:Point,progress:(stage:string)=>void=()=>{}){
  progress('received')
  const x=centre.x-span/2,z=centre.z-span/2
  const {faces,ground}=collect(objects,centre,span/2+32,true,progress)
  progress('faces')
  const {floor,anchors}=floorImage(ground,x,z)
  progress('floor')
  const {gaps}=distances(faces.filter(f=>!f.terrain),floor,x,z,progress)
  progress('contacts')
  const field=indexFaces(faces,centre,span/2+32)
  const data=new Uint16Array(width*height*4)
  for(let i=0;i<floor.length;i++){
    data[4*i]=half(Number.isFinite(floor[i])?floor[i]:-1024)
    data[4*i+1]=half(contact(gaps[i]))
  }
  const point=new T.Vector3(),normal=new T.Vector3(),origin=point.clone(),tri=new T.Triangle()
  const side=[new T.Vector3(1,0,0),new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,0,-1)]
  function store(k:number,A:number,P:RGB){
    data[k]=half(P[0]);data[k+1]=half(P[1]);data[k+2]=half(P[2]);data[k+3]=half(A)
  }
  function resolve(k:number,o:T.Vector3,n:T.Vector3){
    let A=1,r=0,g=0,b=0
    const rays=n===up?vertical:directions(n)
    origin.copy(o).addScaledVector(n,.002)
    for(const dir of rays){
      let min=0,t=1
      for(;;){
        const hit=field.first(origin,dir,32,min)
        if(!hit)break
        const {face:{transmission,colour},distance}=hit
        const w=t*(1-transmission)*Math.min(1,(32-distance)/8)/64
        A-=w
        if(!transmission){r+=w*colour[0];g+=w*colour[1];b+=w*colour[2];break}
        t*=transmission;min=distance+1e-6
      }
    }
    store(k,A,[r,g,b])
  }
  // Three oriented layers. Use the actual downward-facing surface and
  // wall normals, so a canopy and the paving below never share a sample.
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
    if(i===0&&j%8===0)progress('row'+j)
    const X=(i+.5)*step,Z=(j+.5)*step
    const index=4*(j*cells+i)
    const y=anchors[index+2]?anchors[index]:floor[Math.floor(Z*scale)*width+Math.floor(X*scale)]
    const k=((width+j)*width+i)*4
    if(!Number.isFinite(y)){
      for(let h=0;h<3;h++)store(k+4*h*cells,1,[0,0,0])
      continue
    }
    point.set(x+X,y,z+Z)
    if(anchors[index+2])normal.fromArray(anchors,index+1).normalize()
    else normal.copy(up)
    resolve(k,point,normal.y>.999999?up:normal)
    point.y+=.5
    const above=field.first(point,up,10)
    if(above&&!above.face.transmission){
      const {a,b,c}=above.face
      tri.set(a,b,c).getNormal(normal)
      if(normal.y>0)normal.negate()
      point.y+=above.distance
      resolve(k+4*cells,point,normal)
    }else store(k+4*cells,0,[.27,.25,.22])
    point.y=y+1.75
    let best=step,wall:Face|undefined,axis=up
    for(const dir of side){
      const hit=field.first(point,dir,best)
      if(hit){best=hit.distance;wall=hit.face;axis=dir}
    }
    if(wall){
      tri.set(wall.a,wall.b,wall.c).getNormal(normal)
      if(normal.dot(axis)>0)normal.negate()
      point.addScaledVector(axis,best)
      resolve(k+8*cells,point,normal)
      const m=k+12*cells
      data[m]=half(normal.x);data[m+1]=half(normal.y);data[m+2]=half(normal.z)
      data[m+3]=half(normal.dot(point)-normal.x*(x+X)-normal.z*(z+Z))
    }else{
      const from=(o:number)=>T.DataUtils.fromHalfFloat(data[k+o])
      store(k+8*cells,from(3)*.5,[from(0)*.5+.135,from(1)*.5+.125,from(2)*.5+.11])
    }
  }
  progress("near")
  volume(data,faces,centre,detail,progress)
  progress("far")
  volume(data,faces,centre,district,progress)
  const inferred=Array.from(new Set(objects.map(o=>o.part)))
  return {data,x,z,y:centre.y,faces:faces.length,ground:ground.length,inferred}
}
export function texture(page:ReturnType<typeof bake>){
  const {data}=page
  const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  const inferred=Object.freeze(page.inferred)
  return {map,...page,inferred}
}
export type Atlas=ReturnType<typeof texture>
