import type {overlap} from './overlap.ts'
import {Box3,Ray,Sphere,Vector3} from 'three'
import type {Packet} from './scene.ts'
import type {Face} from './trace.ts'
import type {Point} from './index.ts'
import {codes} from '../material-library/world.ts'
import {describe} from '../material-library/catalog.ts'

type Mask=NonNullable<Packet['mask']>
export function colourOffset(col:NonNullable<Packet['col']>,i:number){
  return (col.ids?col.ids[i]:i)*col.stride+col.offset
}
function covered(mask:Mask,u:number,v:number){
  const {width,height,flip,alpha,cut}=mask
  const x=Math.floor((u-Math.floor(u))*width),y=Math.floor((v-Math.floor(v))*height)
  const pixel=x+width*(flip?height-1-y:y)
  return mask.bits?Number.isFinite(pixel)&&!!(alpha[pixel>>3]&(1<<(pixel&7))):alpha[pixel]>=cut
}
export function maskAt({uv,mask}:Packet,i:number,j:number,k:number){
  if(!uv||!mask)return
  const {data,stride,offset}=uv
  if(uv.ids){i=uv.ids[i];j=uv.ids[j];k=uv.ids[k]}
  return (s:number,t:number)=>{
    const read=(d:number)=>((1-s-t)*data[i*stride+offset+d]+s*data[j*stride+offset+d]+t*data[k*stride+offset+d])*uv.scale
    return covered(mask,read(0),read(1))
  }
}

type Visit=(packet:Packet,f:number,i:number,j:number,k:number,a:Vector3,b:Vector3,c:Vector3,
  code:number,r:number,g:number,blue:number)=>void

// The point probes and the atlas share the same selection, transforms and
// materials. Only point probes need independently owned Three.js faces.
function scanner(centre:Point,radius:number,coarse:boolean,visit:Visit,progress?:(stage:string)=>void,ray?:Ray,history?:ReturnType<typeof overlap>){
  const old=history?.prior
  const {x,y,z}=centre
  const left=x-radius,right=x+radius,near=z-radius,far=z+radius
  const top=y+(ray?radius:36),bottom=y-(ray?radius:32)
  const a=new Vector3(),b=a.clone(),c=a.clone(),normal=a.clone(),edge=a.clone()
  const pavers=describe('pavers').colour
  const box=new Box3(),sphere=new Sphere()
  let count=0
  return (packet:Packet)=>{
    if(ray){
      sphere.center.fromArray(packet.bounds);sphere.radius=packet.bounds[3]
      if(!ray.intersectsSphere(sphere))return
    }
    const {pos,ix,tint,col,surface,transform:m}=packet
    const {stride,offset,data}=pos
    function vertex(v:Vector3,i:number){
      const p=i*stride+offset,X=data[p],Y=data[p+1],Z=data[p+2]
      v.set(m[0]*X+m[4]*Y+m[8]*Z+m[12],m[1]*X+m[5]*Y+m[9]*Z+m[13],m[2]*X+m[6]*Y+m[10]*Z+m[14])
    }
    for(let f=packet.first;f+2<packet.end;f+=3){
      if(++count%150000===0)progress?.('geometry'+count)
      const i=ix?ix[f]:f,j=ix?ix[f+1]:f+1,k=ix?ix[f+2]:f+2
      vertex(a,i);vertex(b,j);vertex(c,k)
      if(a.x<left&&b.x<left&&c.x<left||a.x>right&&b.x>right&&c.x>right||
        a.z<near&&b.z<near&&c.z<near||a.z>far&&b.z>far&&c.z>far||
        a.y>top&&b.y>top&&c.y>top||a.y<bottom&&b.y<bottom&&c.y<bottom)continue
      if(ray&&!ray.intersectsBox(box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c)))continue
      normal.subVectors(b,a).cross(edge.subVectors(c,a))
      const area=normal.lengthSq()
      if(area<1e-16)continue
      // Keep thin near-grade contacts. Sub-texel trim and indoor fittings
      // do not warrant separate broad samples on the street atlas.
      if(coarse&&area<.0016&&!packet.ground&&!packet.mask){
        if(packet.room)continue
        const low=Math.min(a.y,b.y,c.y)
        const exclude=low>y+.6||Math.max(Math.abs(a.x-x),Math.abs(a.z-z))>30
        if(old&&exclude!==(low>old.y+.6||Math.max(Math.abs(a.x-old.x),Math.abs(a.z-old.z))>30))
          history!.change(a,b,c)
        if(exclude)continue
      }
      const code=surface?surface.data[i*surface.stride+surface.offset]:0
      const d=codes[code]==='metals'?0:1-packet.metal
      const start=col?colourOffset(col,i):0
      const r=packet.ground?pavers[0]:col?col.data[start]*col.scale:1
      const g=packet.ground?pavers[1]:col?col.data[start+1]*col.scale:1
      const blue=packet.ground?pavers[2]:col?col.data[start+2]*col.scale:1
      visit(packet,f,i,j,k,a,b,c,code,Math.min(1,tint[0]*r*d),Math.min(1,tint[1]*g*d),Math.min(1,tint[2]*blue*d))
    }
  }
}
export function collect(packets:Packet[],centre:Point,radius:number,coarse=false,progress?:(stage:string)=>void,ray?:Ray){
  const faces:Face[]=[],ground:Face[]=[]
  const scan=scanner(centre,radius,coarse,(packet,f,i,j,k,a,b,c,code,r,g,blue)=>{
    const face:Face={a:a.clone(),b:b.clone(),c:c.clone(),part:packet.part,primitive:f/3,code,colour:[r,g,blue],
      transmission:packet.transmission,dynamic:packet.dynamic,terrain:packet.ground,covered:maskAt(packet,i,j,k)}
    faces.push(face)
    if(packet.ground)ground.push(face)
  },progress,ray)
  for(const packet of packets)scan(packet)
  return {faces,ground}
}

// A block belongs to one instance. Its faces are five 16-bit words each:
// three shared vertex indices, a material index and a source primitive.
// The source order still breaks ties between coincident panes.
export const capacity=2048
export type Extent={x0:number,x1:number,y0:number,y1:number,z0:number,z1:number}
export type Block=Pick<Packet,'part'|'transmission'|'ground'|'dynamic'|'mask'>&{
  extent?:Extent,positions:Float32Array|Float64Array,indices:Uint16Array,materials:Float64Array,
  uv?:Float32Array|Float64Array,scale:number,first:number
}
export type PageFaces={blocks:Block[],length:number,ground:number,inferred:string[]}

// Four raster passes share these exact world bounds. A distant or
// elevated block can often be skipped without opening any of its faces.
export function extent(v:Float32Array|Float64Array):Extent{
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
  for(let i=0;i<v.length;i+=3){
    x0=Math.min(x0,v[i]);x1=Math.max(x1,v[i])
    y0=Math.min(y0,v[i+1]);y1=Math.max(y1,v[i+1])
    z0=Math.min(z0,v[i+2]);z1=Math.max(z1,v[i+2])
  }
  return {x0,x1,y0,y1,z0,z1}
}
export function pageBuilder(centre:Point,radius:number,progress?:(stage:string)=>void,history?:ReturnType<typeof overlap>){
  const blocks:Block[]=[],inferred=new Set<string>()
  const indices=new Uint16Array(capacity*5),positions=new Float64Array(capacity*9)
  const materials=new Float64Array(capacity*4),texels=new Float64Array(capacity*6)
  const points=new Uint16Array(32768),colours=new Uint16Array(8192)
  let length=0,ground=0,first=0,size=0,vertices=0,palette=0,compact=true
  let uv:Packet['uv']
  function flush(packet:Packet){
    if(!size)return
    const {part,transmission,dynamic,ground:terrain}=packet
    // Store 32-bit values only where the original bits survive a round trip.
    const xyz=positions.subarray(0,3*vertices)
    const tex=uv&&texels.subarray(0,2*vertices)
    blocks.push({extent:extent(xyz),part,transmission,dynamic,ground:terrain,mask:uv&&packet.mask,first,
      positions:compact?new Float32Array(xyz):xyz.slice(),indices:indices.slice(0,5*size),
      materials:materials.slice(0,4*palette),scale:uv?.scale??1,
      uv:tex&&(uv?.data instanceof Float32Array?new Float32Array(tex):tex.slice())})
    length+=size
    if(terrain)ground+=size
    size=vertices=palette=0;compact=true
    points.fill(0);colours.fill(0)
  }
  function vertex({x,y,z}:Vector3,index:number){
    const at=uv?(uv.ids?uv.ids[index]:index)*uv.stride+uv.offset:0
    // Hashes are only hints. Check all components before sharing a vertex,
    // including UV seams, so collisions never approximate the geometry.
    const slot=(Math.imul(x*65536,73856093)^Math.imul(y*65536,19349663)^Math.imul(z*65536,83492791))>>>17
    const old=points[slot]-1,p=3*old
    if(old>=0&&positions[p]===x&&positions[p+1]===y&&positions[p+2]===z&&
      (!uv||texels[2*old]===uv.data[at]&&texels[2*old+1]===uv.data[at+1]))return old
    const id=vertices++
    points[slot]=id+1
    positions[3*id]=x;positions[3*id+1]=y;positions[3*id+2]=z
    if(compact&&(Math.fround(x)!==x||Math.fround(y)!==y||Math.fround(z)!==z))compact=false
    if(uv){texels[2*id]=uv.data[at];texels[2*id+1]=uv.data[at+1]}
    return id
  }
  const scan=scanner(centre,radius,true,(packet,f,i,j,k,a,b,c,code,r,g,blue)=>{
    if(size===capacity||f-first>65535*3)flush(packet)
    if(!size)first=f
    const slot=(Math.imul(r*65536,31)^Math.imul(g*65536,127)^Math.imul(blue*65536,701)^code)&8191
    const old=colours[slot]-1,m=4*old
    let material=old
    if(old<0||materials[m]!==r||materials[m+1]!==g||materials[m+2]!==blue||materials[m+3]!==code){
      material=palette++
      colours[slot]=material+1
      materials[4*material]=r;materials[4*material+1]=g;materials[4*material+2]=blue;materials[4*material+3]=code
    }
    const t=5*size++
    indices[t]=vertex(a,i);indices[t+1]=vertex(b,j);indices[t+2]=vertex(c,k)
    indices[t+3]=material;indices[t+4]=(f-first)/3
  },progress,undefined,history)
  function add(packets:Packet[]){
    for(const packet of packets){
      history?.trackRevision(packet)
      inferred.add(packet.part)
      uv=packet.mask&&packet.uv
      scan(packet)
      flush(packet)
    }
    uv=undefined
  }
  function finish():PageFaces{return {blocks,length,ground,inferred:[...inferred]}}
  return {add,finish}
}

// One cursor per consumer. A page never holds Vector3 objects or closures
// per triangle. Only the returned hit or the current loop body uses a face.
export function cursor(){
  const colour:[number,number,number]=[0,0,0]
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  const face:Face={a,b,c,colour,part:'',primitive:0,transmission:0}
  let block:Block,start:number
  function test(s:number,t:number){
    const uv=block.uv!,ix=block.indices,i=2*ix[start],j=2*ix[start+1],k=2*ix[start+2]
    const u=((1-s-t)*uv[i]+s*uv[j]+t*uv[k])*block.scale
    const v=((1-s-t)*uv[i+1]+s*uv[j+1]+t*uv[k+1])*block.scale
    return covered(block.mask!,u,v)
  }
  return (source:Block,index:number)=>{
    block=source;start=index
    const {indices:ix,positions:p,materials:m}=block
    a.fromArray(p,3*ix[index]);b.fromArray(p,3*ix[index+1]);c.fromArray(p,3*ix[index+2])
    const j=4*ix[index+3]
    colour[0]=m[j];colour[1]=m[j+1];colour[2]=m[j+2]
    face.code=m[j+3];face.primitive=(block.first+3*ix[index+4])/3
    face.part=block.part;face.transmission=block.transmission;face.dynamic=block.dynamic;face.terrain=block.ground
    face.covered=block.mask?test:undefined
    return face
  }
}
export function eachFace(faces:PageFaces|Face[],visit:(face:Face)=>void,terrain?:boolean,skip?:(block:Block)=>boolean){
  if(Array.isArray(faces)){
    for(const face of faces)if(terrain===undefined||!!face.terrain===terrain)visit(face)
  }else{
    const read=cursor()
    for(const block of faces.blocks){
      if(terrain!==undefined&&block.ground!==terrain||skip?.(block))continue
      for(let i=0;i<block.indices.length;i+=5)visit(read(block,i))
    }
  }
}
