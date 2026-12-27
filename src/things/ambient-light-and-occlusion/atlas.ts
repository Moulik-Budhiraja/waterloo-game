import type {overlap} from './overlap.ts'
import {detail,district,volume,type VoxelStorage} from './volume.ts'
import * as T from 'three'
import {directions,contact,requirePoint,type Point,type RGB} from './index.ts'
import {indexFaces} from './grid.ts'
import {eachFace,pageBuilder,type PageFaces} from './triangles.ts'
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
function floorImage(faces:PageFaces,floor:Float32Array,x:number,z:number){
  for(let i=0;i<floor.length;i+=2){floor[i]=-Infinity;floor[i+1]=.24}
  const anchors=new Float32Array(cells*cells*4)
  const tri=new T.Triangle(),n=new T.Vector3()
  eachFace(faces,({a,b,c})=>{
    const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,det=ux*vz-uz*vx
    if(Math.abs(det)<1e-10)return
    // Resolve the exact plane at each ray origin. Rounding to a height
    // texel can start every ray beneath the surface on an incline.
    const z1=Math.min(cells-1,Math.floor((Math.max(a.z,b.z,c.z)-z)/step))
    const x1=Math.min(cells-1,Math.floor((Math.max(a.x,b.x,c.x)-x)/step))
    for(let j=Math.max(0,Math.floor((Math.min(a.z,b.z,c.z)-z)/step));j<=z1;j++){
      for(let i=Math.max(0,Math.floor((Math.min(a.x,b.x,c.x)-x)/step));i<=x1;i++){
        const dx=(i+.5)*step+x-a.x,dz=(j+.5)*step+z-a.z
        const s=(dx*vz-dz*vx)/det,t=(ux*dz-uz*dx)/det
        if(s<0||t<0||s+t>1.0000001)continue
        const k=4*(j*cells+i),y=a.y+s*(b.y-a.y)+t*(c.y-a.y)
        if(!anchors[k+2]||y>anchors[k]){
          tri.set(a,b,c).getNormal(n)
          if(n.y<0)n.negate()
          anchors[k]=y;n.toArray(anchors,k+1)
        }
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
          const k=2*(j*width+i)
          floor[k]=Math.max(floor[k],a.y+s*(b.y-a.y)+t*(c.y-a.y))
        }
      }
    }
  },true,({extent:e})=>!!e&&(e.x1<x||e.z1<z||e.x0-x>=span||e.z0-z>=span))
  // Extend only the floor reference across clipped building footprints.
  // This avoids interpolation against a sentinel at the facade. The
  // original triangles and their holes are retained for ray intersections.
  // Once a texel is finite it never changes in a later pass. Keep
  // scanning the unresolved interval in the original raster order.
  let left=2*(width+1),end=floor.length-left
  for(let pass=0;pass<4&&left<end;pass++){
    let first=end,last=0
    for(let i=left;i<end;i+=2)if(!Number.isFinite(floor[i])){
      floor[i]=Math.max(floor[i-2*width],floor[i+2*width],floor[i-2],floor[i+2])
      if(!Number.isFinite(floor[i])){first=Math.min(first,i);last=i+2}
    }
    left=first;end=last
  }
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
    const k=4*(j*cells+i)
    if(!anchors[k+2])anchors[k]=floor[2*(Math.floor((j+.5)*step*scale)*width+Math.floor((i+.5)*step*scale))]
  }
  return anchors
}

// Triangle.closestPointToPoint's vertex, edge and interior regions, with
// the three edges shared across all texels. Preserve its projection order.
function closest(a:T.Vector3,b:T.Vector3,c:T.Vector3,ab:T.Vector3,ac:T.Vector3,bc:T.Vector3,
  x:number,y:number,z:number,q:T.Vector3){
  const ax=x-a.x,ay=y-a.y,az=z-a.z
  const d1=ab.x*ax+ab.y*ay+ab.z*az,d2=ac.x*ax+ac.y*ay+ac.z*az
  if(d1<=0&&d2<=0)return q.copy(a)
  const bx=x-b.x,by=y-b.y,bz=z-b.z
  const d3=ab.x*bx+ab.y*by+ab.z*bz,d4=ac.x*bx+ac.y*by+ac.z*bz
  if(d3>=0&&d4<=d3)return q.copy(b)
  const vc=d1*d4-d3*d2
  if(vc<=0&&d1>=0&&d3<=0)return q.copy(a).addScaledVector(ab,d1/(d1-d3))
  const cx=x-c.x,cy=y-c.y,cz=z-c.z
  const d5=ab.x*cx+ab.y*cy+ab.z*cz,d6=ac.x*cx+ac.y*cy+ac.z*cz
  if(d6>=0&&d5<=d6)return q.copy(c)
  const vb=d5*d2-d1*d6
  if(vb<=0&&d2>=0&&d6<=0)return q.copy(a).addScaledVector(ac,d2/(d2-d6))
  const va=d3*d6-d5*d4
  if(va<=0&&d4-d3>=0&&d5-d6>=0)return q.copy(b).addScaledVector(bc,(d4-d3)/((d4-d3)+(d5-d6)))
  const inv=1/(va+vb+vc)
  return q.copy(a).addScaledVector(ab,vb*inv).addScaledVector(ac,vc*inv)
}

// Rasterise the distance to each opposing triangle, including creases in
// an instanced mesh. Keep the shortest distance across overlapping parts.
function distances(faces:PageFaces,floor:Float32Array,x:number,z:number,progress:(stage:string)=>void){
  // Reject whole triangles whose expanded footprint cannot reach any
  // receiver. The tile ranges fit in the still-unused sample rows.
  const shift=4,size=1<<shift,across=width>>shift
  const ranges=new Float32Array(floor.buffer,floor.byteOffset+floor.byteLength,2*across*across)
  let low=Infinity,high=-Infinity
  for(let z0=0,k=0;z0<width;z0+=size)for(let x0=0;x0<width;x0+=size){
    let min=Infinity,max=-Infinity
    for(let j=z0;j<z0+size;j++){
      const begin=2*(j*width+x0)
      for(let i=begin;i<begin+2*size;i+=2){
        const y=floor[i]
        if(!Number.isFinite(y))continue
        if(y<min)min=y
        if(y>max)max=y
      }
    }
    ranges[k++]=min;ranges[k++]=max
    if(min<low)low=min
    if(max>high)high=max
  }
  const n=new T.Vector3(),tri=new T.Triangle()
  const ab=new T.Vector3(),ac=ab.clone(),bc=ab.clone(),q=ab.clone()
  let count=0
  eachFace(faces,({a,b,c,transmission,covered})=>{
    if(++count%60000===0)progress('blocker'+count)
    if(transmission||covered)return
    const west=Math.min(a.x,b.x,c.x),east=Math.max(a.x,b.x,c.x),north=Math.min(a.z,b.z,c.z),south=Math.max(a.z,b.z,c.z)
    const left=near(west-x-.24),right=far(east-x+.24)
    const top=near(north-z-.24),bottom=far(south-z+.24)
    if(right<left||bottom<top)return
    const lo=Math.min(a.y,b.y,c.y),hi=Math.max(a.y,b.y,c.y)
    if(lo>high+.24||hi<low+.002)return
    let visible=false
    for(let j=top>>shift;j<=bottom>>shift&&!visible;j++){
      const start=2*(j*across+(left>>shift)),end=2*(j*across+(right>>shift))
      for(let k=start;k<=end;k+=2){
        if(lo<=ranges[k+1]+.24&&hi>=ranges[k]+.002){visible=true;break}
      }
    }
    if(!visible)return
    tri.set(a,b,c).getNormal(n)
    // Horizontal slabs spanning many cells need only their perimeter
    // where they meet a lower surface. The floor itself is a receiver.
    if(Math.abs(n.y)>.97&&((right-left)*(bottom-top)>256))return
    ab.subVectors(b,a);ac.subVectors(c,a);bc.subVectors(c,b)
    const horizontal=Math.abs(n.y)>.9
    // Both the box and plane distances are lower bounds. Include the
    // residual of each corner on the computed plane and leave skinny
    // triangles to the original closest-point test.
    const scale=ab.lengthSq()*ac.lengthSq(),dot=ab.dot(ac)
    const slack=scale-dot*dot>scale*1e-9?1e-7:Infinity
    const error=slack+Math.max(Math.abs(ab.dot(n)),Math.abs(ac.dot(n)))
    const clip=Math.abs(n.x)>.01,margin=clip ? .24/Math.abs(n.x):0
    const rise=clip?(high-low)*n.y/n.x:0,offset=(low-a.y)*n.y
    for(let j=top;j<=bottom;j++){
      const pz=z+at(j),dz0=Math.max(0,north-pz,pz-south),planeZ=(pz-a.z)*n.z
      // Clip long diagonal facades to the strip within 24 cm of
      // their plane before invoking the full closest-point query.
      let begin=left,end=right
      if(clip){
        const u=a.x-x-(planeZ+offset)/n.x,v=u-rise
        begin=Math.max(left,near(Math.min(u,v)-margin))
        end=Math.min(right,far(Math.max(u,v)+margin))
      }
      for(let i=begin;i<=end;i++){
        const k=2*(j*width+i),y=floor[k],gap=floor[k+1]
        if(lo>y+gap||hi<y+.002)continue
        const px=x+at(i)
        const dx0=Math.max(0,west-px,px-east),dy0=Math.max(0,lo-y,y-hi)
        if(dx0*dx0+dy0*dy0+dz0*dz0>gap*gap+slack)continue
        if(Math.abs((px-a.x)*n.x+(y-a.y)*n.y+planeZ)>gap+error)continue
        closest(a,b,c,ab,ac,bc,px,y,pz,q)
        if(q.y<y+.002&&horizontal)continue
        const dx=px-q.x,dy=y-q.y,dz=pz-q.z,d=dx*dx+dy*dy+dz*dz
        if(d<gap*gap)floor[k+1]=Math.sqrt(d)
      }
    }
  },false,block=>{
    const e=block.extent
    const outside=e&&(e.y0>high+.24||e.y1<low+.002||e.x1-x<-.24||e.x0-x-.24>=span||e.z1-z<-.24||e.z0-z-.24>=span)
    if(!block.transmission&&!block.mask&&!outside)return false
    const before=count
    count+=block.indices.length/5
    const mark=Math.floor(count/60000)*60000
    if(mark>before)progress('blocker'+mark)
    return true
  })
  ranges.fill(0)
}

export function bake(objects:Packet[],centre:Point,progress:(stage:string)=>void=()=>{}){
  progress('received')
  const builder=pageBuilder(centre,span/2+32,progress)
  builder.add(objects)
  return bakePage(builder.finish(),centre,progress)
}
export function bakePage(faces:PageFaces,centre:Point,progress:(stage:string)=>void){
  const steps=bakeSteps(faces,centre,progress)
  let step=steps.next()
  while(!step.done)step=steps.next()
  return step.value
}

// The worker returns to its message queue between passes and bands.
// Synchronous fixture bakes exhaust the same iterator in one call.
export function* bakeSteps(faces:PageFaces,centre:Point,progress:(stage:string)=>void,history?:ReturnType<typeof overlap>){
  const x=centre.x-span/2,z=centre.z-span/2
  progress('faces')
  // Until the final half-float encoding each pixel is two floats: height
  // and gap. Afterwards the unused BA pair is scratch space for the grid.
  const data=new Uint16Array(width*height*4)
  const floor=new Float32Array(data.buffer,0,width*width*2)
  const anchors=floorImage(faces,floor,x,z)
  progress('floor')
  yield
  distances(faces,floor,x,z,progress)
  progress('contacts')
  yield
  const open=Math.fround(.24),openCode=half(contact(open))
  for(let i=0;i<floor.length;i+=2){
    data[2*i]=half(Number.isFinite(floor[i])?floor[i]:-1024)
    data[2*i+1]=floor[i+1]===open?openCode:half(contact(floor[i+1]))
    floor[i+1]=0
  }
  // Trace the four oriented samples per cell into tightly packed rows
  // at the end. The gap before them holds the ray index's scratch data.
  const row=4*cells*4,samples=data.length-row*cells
  const words=new Uint32Array(data.buffer,0,floor.length)
  const octants=new Uint8Array(data.buffer,words.byteLength,samples*2-words.byteLength)
  const field=indexFaces(faces,centre,span/2+32,{words,octants})
  const point=new T.Vector3(),normal=new T.Vector3(),origin=point.clone(),tri=new T.Triangle()
  const side=[new T.Vector3(1,0,0),new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,0,-1)]
  function store(k:number,A:number,P:RGB){
    data[k]=half(P[0]);data[k+1]=half(P[1]);data[k+2]=half(P[2]);data[k+3]=half(A)
  }
  const tangent=new T.Vector3(),bitangent=new T.Vector3(),rotated=new T.Vector3()
  function resolve(k:number,o:T.Vector3,n:T.Vector3){
    let A=1,r=0,g=0,b=0
    // The same cosine-weighted samples in the local basis of this surface.
    // For the up normal the two tangent axes are +X and -Z.
    if(n!==up){
      requirePoint(n,true)
      tangent.set(1,0,0).projectOnPlane(n)
      if(tangent.lengthSq()<1e-6)tangent.set(0,0,1).projectOnPlane(n)
      tangent.normalize()
      bitangent.crossVectors(n,tangent)
    }
    origin.copy(o).addScaledVector(n,.002)
    const home=field.prepareHemisphere(origin,n)
    for(const ray of vertical){
      const dir=n===up?ray:rotated.copy(n).multiplyScalar(ray.y).addScaledVector(tangent,ray.x).addScaledVector(bitangent,-ray.z)
      let min=0,t=1
      for(;;){
        const hit=field.first(origin,dir,32,min,home)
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
  const reuse=history?.reader(anchors,vertical),receiver=history?.receiver
  // Three oriented layers. Use the actual downward-facing surface and
  // wall normals, so a canopy and the paving below never share a sample.
  for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
    if(i===0&&j%8===0){progress('row'+j);yield}
    const X=(i+.5)*step,Z=(j+.5)*step
    const index=4*(j*cells+i)
    const y=anchors[index]
    const k=samples+j*row+4*i
    if(!Number.isFinite(y)){
      for(let h=0;h<3;h++)store(k+4*h*cells,1,[0,0,0])
      continue
    }
    point.set(x+X,y,z+Z)
    if(anchors[index+2])normal.fromArray(anchors,index+1).normalize()
    else normal.copy(up)
    const reused=reuse?.(point,normal,data,k,index)
    if(!reused)resolve(k,point,normal.y>.999999?up:normal)
    point.y+=.5
    const above=field.first(point,up,10)
    if(above&&!above.face.transmission){
      const {a,b,c}=above.face
      tri.set(a,b,c).getNormal(normal)
      if(normal.y>0)normal.negate()
      point.y+=above.distance
      const key=receiver?.(index,1,above.face)
      if(!reused||!key||!reuse?.(point,normal,data,k+4*cells,index,1,key))resolve(k+4*cells,point,normal)
    }else store(k+4*cells,0,[.27,.25,.22])
    point.y=y+1.75
    let best=step,wall=false,axis=up,wallKey=0
    for(let d=0;d<side.length;d++){
      const dir=side[d]
      const hit=field.first(point,dir,best)
      if(hit){
        best=hit.distance;wall=true;axis=dir
        if(receiver)wallKey=receiver(index,2,hit.face,d)
        tri.set(hit.face.a,hit.face.b,hit.face.c).getNormal(normal)
      }
    }
    if(wall){
      if(normal.dot(axis)>0)normal.negate()
      point.addScaledVector(axis,best)
      if(!reused||!wallKey||!reuse?.(point,normal,data,k+8*cells,index,2,wallKey))resolve(k+8*cells,point,normal)
      const m=k+12*cells
      data[m]=half(normal.x);data[m+1]=half(normal.y);data[m+2]=half(normal.z)
      data[m+3]=half(normal.dot(point)-normal.x*(x+X)-normal.z*(z+Z))
    }else{
      const from=(o:number)=>T.DataUtils.fromHalfFloat(data[k+o])
      store(k+8*cells,from(3)*.5,[from(0)*.5+.135,from(1)*.5+.125,from(2)*.5+.11])
    }
  }
  history?.save(data,samples,row,anchors)
  progress("near")
  yield
  // Restore the shader's original row stride and clear all scratch words.
  // Each source row is ahead of its destination, so walk forwards.
  for(let j=0;j<cells;j++){
    const dest=(width+j)*width*4
    data.copyWithin(dest,samples+j*row,samples+(j+1)*row)
    data.fill(0,dest+row,dest+width*4)
  }
  data.fill(0,(width+cells)*width*4)
  for(let i=1;i<words.length;i+=2)words[i]=0
  const storage:VoxelStorage=[]
  volume(data,faces,centre,detail,progress,storage)
  progress("far")
  yield
  volume(data,faces,centre,district,progress,storage)
  return {data,x,z,y:centre.y,faces:faces.length,ground:faces.ground,inferred:faces.inferred}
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
