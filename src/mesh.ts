import {eligible} from './things/camera-collision-indoors/mask.ts'
import {anchors,panel} from './things/night-light-rendering/anchors.ts'
import {batchAttribute} from './mesh-attributes.ts'
import {VertexBuffer} from './mesh-vertices.ts'
import * as T from 'three'
import type {Pt,Ring} from './geo.ts'
import {local} from './geo.ts'
import {BRICK_BAY,PARKING_BAY} from './city-windows.ts'

export type V=[number,number,number]
export const STONE=2,BRICK=1,GLASS=3,ROOF=4,BARK=5,TILE=6,WOOD=7,LIGHT=8,CARPET=9,WATER=10,PAINT=11,OFFICE=12,SLATS=13,STEEL=14,POSTER=15,SOIL=16,BOARD=17,STACK=18,PANEL=19,PLASTER=20,MARKET=21,UPHOLSTERY=22,TERMINAL=23,BRUSHED=180,ZINC=191
export const SHINGLE=28,PLANK=78
export const FORMWORK=73,TERRAZZO=74
export const WHITEBOARD=75,CHALKBOARD=76,CMU=77
export type Color=number|T.Color
export type Uv=[number,number,number,number]
export const tint=(col:Color,t:number)=>new T.Color(col).multiplyScalar(t)
const palette=new Map<number,T.Color>()
function getColor(v:Color) {
  if(typeof v!=='number')return v
  let c=palette.get(v)
  if(!c){c=new T.Color(v);palette.set(v,c)}
  return c
}
const tmp1=new T.Vector3(),tmp2=new T.Vector3(),tmp3=new T.Vector3()
const normalOfQuad:V=[0,0,0]
function faceNormal(a:V,b:V,c:V,out?:V) {
  tmp1.fromArray(a)
  return tmp2.fromArray(b).sub(tmp1).cross(tmp3.fromArray(c).sub(tmp1)).normalize().toArray(out) as V
}
function length(a:V,b:V){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}
// The same construction steps run to completion for an arrival, a
// survey, or a player who reaches a partially prepared building.
export function buildNow<T>(steps:Generator<void,T>){
  let step=steps.next()
  while(!step.done)step=steps.next()
  return step.value
}

export function buildSlice<T>(steps:Generator<void,T>,until:number){
  let step=steps.next()
  while(!step.done&&performance.now()<until)step=steps.next()
  return step
}


function point(x:number,y:number,z:number,out?:V):V{
  if(!out)return [x,y,z]
  out[0]=x;out[1]=y;out[2]=z
  return out
}

// A new batch has plain Float32 triples and no morph targets. Follow Three's
// box centre and farthest vertex calculation on the rounded positions.
const boxVertices={
  bottom:Array.from({length:4},():V=>[0,0,0]),
  top:Array.from({length:4},():V=>[0,0,0]),uv:[0,0,0,0] as Uv
}
const batchBox=new T.Box3()
function expandBatchBox(p:T.TypedArray,start:number,end:number){
  const {min,max}=batchBox
  let x0=min.x,y0=min.y,z0=min.z,x1=max.x,y1=max.y,z1=max.z
  for(let i=start;i<end;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
  }
  min.set(x0,y0,z0);max.set(x1,y1,z1)
}
function radiusSquared(p:T.TypedArray,start:number,end:number,center:T.Vector3){
  const {x:cx,y:cy,z:cz}=center
  let r2=0
  for(let i=start;i<end;i+=3){
    const x=cx-p[i],y=cy-p[i+1],z=cz-p[i+2]
    r2=Math.max(r2,x*x+y*y+z*z)
  }
  return r2
}
const step=3*512
function scanBatchBox(p:T.TypedArray){
  const n=p.length
  // Bound each inner loop so V8 can reuse compiled code across blocks
  // even if collection ran between two large buildings.
  batchBox.makeEmpty()
  for(let i=0;i<n;i+=step)expandBatchBox(p,i,Math.min(n,i+step))
}

// A room can move doors or replace display meshes before first registration.
// Read current positions, including unindexed vertices, with the sphere loop.
// Leave other layouts, morph targets and invalid data to Three.
export function boundBatch(g:T.BufferGeometry){
  if(g.boundingBox!==null||g.morphAttributes.position||g.computeBoundingBox!==T.BufferGeometry.prototype.computeBoundingBox)return
  const p=g.attributes.position,plain=T.Float32BufferAttribute.prototype
  if(!p||Object.getPrototypeOf(p)!==plain||p.itemSize!==3||p.normalized||!Number.isInteger(p.count)||
    'isGLBufferAttribute' in p||p.getX!==plain.getX||p.getY!==plain.getY||p.getZ!==plain.getZ)return
  const data=Object.getOwnPropertyDescriptor(p,'array')?.value
  if(!(data instanceof Float32Array)||data.length!==3*p.count)return
  scanBatchBox(data)
  const {min,max}=batchBox
  if(Number.isFinite(min.x+min.y+min.z+max.x+max.y+max.z))g.boundingBox=batchBox.clone()
}

function batchRadius(p:T.TypedArray,center:T.Vector3){
  const n=p.length
  if(!n)return 0
  if(n%3)return NaN
  scanBatchBox(p)
  batchBox.getCenter(center)
  let r2=0
  for(let i=0;i<n;i+=step)r2=Math.max(r2,radiusSquared(p,i,Math.min(n,i+step),center))
  return Math.sqrt(r2)
}

// These surfaces project world coordinates onto the wall. Rounding a normal
// can shift the bricks or light a different window far from the map origin.
function projectsWithNormal(kind:number){
  return kind===GLASS||kind===OFFICE||kind>=BRICK_BAY&&kind<=PARKING_BAY
}

export class Batch {
  declare positions:number[]
  declare normals:number[]
  declare colors:number[]
  declare uvs:number[]
  kinds:number[]=[]
  indices:number[]=[]
  readonly sockets:number[]=[]
  #vertices?:VertexBuffer
  // Editing tools and builders can retain, splice or replace any of these
  // arrays. The first such access switches all four back to ordinary arrays.
  private static fields=['positions','normals','colors','uvs'] as const
  private static arrays=Object.fromEntries(Batch.fields.map(key=>[key,{
    configurable:true,enumerable:true,
    get(this:Batch){this.materialize();return this[key]},
    set(this:Batch,v:number[]){this.materialize();this[key]=v}
  }]))
  constructor(buffered=false){
    if(buffered)this.#vertices=VertexBuffer.create()
    if(this.#vertices)Object.defineProperties(this,Batch.arrays)
    else{this.positions=[];this.normals=[];this.colors=[];this.uvs=[]}
  }
  private materialize(){
    const vertices=this.#vertices!
    for(const key of Batch.fields)Object.defineProperty(this,key,{
      value:Array.from(vertices.attribute(key)),configurable:true,writable:true,enumerable:true
    })
    this.#vertices=undefined
    // A custom facade may switch to raw arrays midway through a build.
    if(!vertices.view)vertices.discard()
  }
  // A scan borrows the columns until render. Moving doors keep their own
  // copies. An unscoped view can outlive the builder and must stay valid.
  coordinates(start?:number|'scan'){
    const positions=this.#vertices?.attribute('positions')??this.positions
    const normals=this.#vertices?.attribute('normals')??this.normals
    if(typeof start==='number')return {positions:positions.slice(3*start),normals:normals.slice(3*start)}
    if(this.#vertices&&this.#vertices.view!=='retained')this.#vertices.view=start??'retained'
    return {positions,normals}
  }
  // Clipping interpolates completed vertices in batch coordinates. Applying
  // the current frame or colour transform again would move the cut edge.
  positionComponent(vertex:number,axis:0|1|2){
    return (this.#vertices?.positions??this.positions)[3*vertex+axis]
  }
  splitEdge(left:number,right:number,t:number){
    const i=this.kinds.length
    const at=this.#vertices?.reserve()??-1
    if(at===-1&&this.#vertices)this.materialize()
    const data=this.#vertices??this
    for(const key of Batch.fields){
      const a=data[key],width=key==='uvs'?2:3,k=at<0?a.length:at*width
      for(let j=0;j<width;j++)a[k+j]=a[left*width+j]*(1-t)+a[right*width+j]*t
    }
    this.kinds.push(this.kinds[left])
    return i
  }
  // Only for a retired builder. The mesh owns its attributes. Its sockets
  // and any writable arrays already handed to callers must stay intact.
  discardVertices(){
    this.#vertices?.discard()
  }
  glazing=false
  private shell=false
  emitters:[number,number,number,number,number][]=[]
  onSolid?:(mid:V,w:number,h:number,d:number,a:number)=>void
  private ox=0
  private oy=0
  private oz=0
  private co=1
  private si=0
  // Store local frames on the stack only when placing a compound model.
  frame(x:number,y:number,z:number,yaw:number,fn:()=>void) {
    const {ox,oy,oz,co,si}=this
    this.ox+=x*co+z*si; this.oy+=y; this.oz+=z*co-x*si
    this.co=co*Math.cos(yaw)-si*Math.sin(yaw)
    this.si=si*Math.cos(yaw)+co*Math.sin(yaw)
    fn()
    this.ox=ox;this.oy=oy;this.oz=oz;this.co=co;this.si=si
  }
  world(x:number,y:number,z:number):V {
    return [this.ox+x*this.co+z*this.si,this.oy+y,this.oz+z*this.co-x*this.si]
  }
  add(p:V,n:V,c:Color,style:number,u:number,v:number,ao=1){
    const {co,si}=this
    const x=this.ox+p[0]*co+p[2]*si,y=this.oy+p[1],z=this.oz+p[2]*co-p[0]*si
    const nx=n[0]*co+n[2]*si,ny=n[1],nz=n[2]*co-n[0]*si
    const color=getColor(c),r=color.r*ao,g=color.g*ao,b=color.b*ao
    if(!this.#vertices?.add(x,y,z,nx,ny,nz,r,g,b,u,v)){
      if(this.#vertices)this.materialize()
      this.positions.push(x,y,z);this.normals.push(nx,ny,nz)
      this.colors.push(r,g,b);this.uvs.push(u,v)
    }
    this.kinds.push(style)
  }
  quad(a:V,b:V,c:V,d:V,col:Color,kind=0,uv?:Uv,normal?:V,ao=1,topAO=1) {
    const i=this.kinds.length
    const n=normal||faceNormal(a,b,d,this.add===nativeAdd?this.#vertices?.normal??normalOfQuad:undefined)
    if(!this.shell&&(this.glazing||kind===LIGHT||kind===145||panel(kind)))this.sockets.push(i,4)
    const u=uv?uv[0]:0,v=uv?uv[1]:0,U=uv?uv[2]:length(a,b),V=uv?uv[3]:length(a,d)
    if(this.#vertices||this.add!==nativeAdd){
      this.add(a,n,col,kind,u,v,ao);this.add(b,n,col,kind,U,v,ao)
      this.add(c,n,col,kind,U,V,topAO);this.add(d,n,col,kind,u,V,topAO)
    }else{
      // An unbuffered face shares its transformed normal and two shades.
      const {ox,oy,oz,co,si}=this
      const nx=n[0]*co+n[2]*si,ny=n[1],nz=n[2]*co-n[0]*si
      const color=getColor(col)
      const r=color.r*ao,g=color.g*ao,blue=color.b*ao
      const rt=color.r*topAO,gt=color.g*topAO,bt=color.b*topAO
      this.positions.push(
        ox+a[0]*co+a[2]*si,oy+a[1],oz+a[2]*co-a[0]*si,
        ox+b[0]*co+b[2]*si,oy+b[1],oz+b[2]*co-b[0]*si,
        ox+c[0]*co+c[2]*si,oy+c[1],oz+c[2]*co-c[0]*si,
        ox+d[0]*co+d[2]*si,oy+d[1],oz+d[2]*co-d[0]*si)
      this.normals.push(nx,ny,nz,nx,ny,nz,nx,ny,nz,nx,ny,nz)
      this.colors.push(r,g,blue,r,g,blue,rt,gt,bt,rt,gt,bt)
      this.uvs.push(u,v,U,v,U,V,u,V)
      this.kinds.push(kind,kind,kind,kind)
    }
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  tri(a:V,b:V,c:V,col:Color,kind=0) {
    const i=this.kinds.length,n=faceNormal(a,b,c,this.add===nativeAdd?this.#vertices?.normal:undefined)
    this.add(a,n,col,kind,0,0);this.add(b,n,col,kind,length(a,b),0);this.add(c,n,col,kind,0,length(a,c))
    this.indices.push(i,i+1,i+2)
  }
  face(x:number,y:number,z:number,w:number,h:number,col:Color,kind=0,yaw=0,uv?:Uv,ao=1,topAO=1) {
    const u=Math.cos(yaw)*w*.5,v=-Math.sin(yaw)*w*.5,b=y-h*.5,t=y+h*.5
    this.quad([x-u,b,z-v],[x+u,b,z+v],[x+u,t,z+v],[x-u,t,z-v],col,kind,uv,[Math.sin(yaw),0,Math.cos(yaw)],ao,topAO)
  }
  horizontal(x:number,y:number,z:number,w:number,d:number,col:Color,kind=0,yaw=0,uv?:Uv) {
    const u=Math.cos(yaw)*w*.5,v=-Math.sin(yaw)*w*.5,s=Math.sin(yaw)*d*.5,t=Math.cos(yaw)*d*.5
    this.quad([x-u+s,y,z-v+t],[x+u+s,y,z+v+t],[x+u-s,y,z+v-t],[x-u-s,y,z-v-t],col,kind,uv,[0,1,0])
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,col:Color,kind=0,yaw=0,ao=.85) {
    if(w<.001||d<.001||h<.001)return
    if(this.onSolid&&h>.021&&Math.max(w,d)>.48&&this.oy+y+h/2>.82&&kind!==LIGHT&&kind!==GLASS)
      this.onSolid(this.world(x,y,z),w,h,d,yaw+Math.atan2(this.si,this.co))
    if(kind===LIGHT)this.emitters.push([...this.world(x,y,z),Math.abs(this.co)*w+Math.abs(this.si)*d,Math.abs(this.co)*d+Math.abs(this.si)*w])
    this.shell=kind===LIGHT||kind===145||kind===23||kind===169
    if(this.shell)this.sockets.push(this.kinds.length,24)
    const u=Math.cos(yaw)*w*.5,v=-Math.sin(yaw)*w*.5,s=Math.sin(yaw)*d*.5,t=Math.cos(yaw)*d*.5
    const b=y-h*.5,f=y+h*.5
    // Custom emitters can retain their arguments after a call.
    const cache=this.quad===nativeQuad&&this.add===nativeAdd?this.#vertices??boxVertices:undefined
    const p=cache?.bottom??[],q=cache?.top??[]
    p[0]=point(x-u+s,b,z-v+t,p[0]);p[1]=point(x+u+s,b,z+v+t,p[1])
    p[2]=point(x+u-s,b,z+v-t,p[2]);p[3]=point(x-u-s,b,z-v-t,p[3])
    for(let j=0;j<4;j++)q[j]=point(p[j][0],f,p[j][2],q[j])
    for(let j=0;j<4;j++){
      const k=(j+1)%4,uv:Uv=cache?.uv??[0,0,0,0]
      uv[2]=j%2?d:w;uv[3]=h
      this.quad(p[j],p[k],q[k],q[j],col,kind,uv,undefined,ao)
    }
    this.quad(q[0],q[1],q[2],q[3],col,kind,[0,0,w,d],[0,1,0])
    this.quad(p[3],p[2],p[1],p[0],col,kind,[0,0,w,d],[0,-1,0],ao,ao)
    this.shell=false
  }
  private spans?:number[]
  // Explicit source tags survive merging. Do not infer eligibility from
  // colour, thin glazing, a door frame or the bounds of a whole batch.
  rail(...args:Parameters<Batch['tube']>){
    const first=this.kinds.length
    this.tube(...args)
    if(eligible('rail',2*args[2],2*args[3]))(this.spans??=[]).push(first,this.kinds.length)
  }
  tube(a:V,b:V,r:number,end:number,col:Color,n=7,kind=0,caps=true){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    const h=axis.length()
    if(h<.0001)return
    if(kind===LIGHT||kind===145)this.sockets.push(this.kinds.length,2*n)
    axis.normalize()
    const e1=new T.Vector3(Math.abs(axis.y)>.85?1:0,Math.abs(axis.y)>.85?0:1,0).cross(axis).normalize()
    const e2=axis.clone().cross(e1)
    const i=this.kinds.length
    const cache=this.add===nativeAdd?this.#vertices:undefined
    for(let j=0;j<=n;j++){
      const a0=Math.PI*2*j/n, c=Math.cos(a0),s=Math.sin(a0)
      const x=e1.x*c+e2.x*s,y=e1.y*c+e2.y*s,z=e1.z*c+e2.z*s
      const normal=point(x,y,z,cache?.normal), u=r*2*Math.PI*j/n
      this.add(point(a[0]+x*r,a[1]+y*r,a[2]+z*r,cache?.bottom[0]),normal,col,kind,u,0,.8)
      this.add(point(b[0]+x*end,b[1]+y*end,b[2]+z*end,cache?.top[0]),normal,col,kind,u,h)
      if(j){
        const k=i+j*2
        this.indices.push(k-2,k,k-1,k,k+1,k-1)
        if(caps&&j>1&&j<n)this.indices.push(i,k,k-2,i+1,k-1,k+1)
      }
    }
  }
  post(x:number,y:number,z:number,h:number,r:number,col:Color,n=9,top=r,kind=0) {
    if(kind===LIGHT)this.emitters.push([...this.world(x,y,z),r*2,r*2])
    this.tube([x,y,z],[x,y+h,z],r,top,col,n,kind)
  }
  slab(p:Ring,y:number,col:Color,kind=0,holes:Ring[]=[],flip=false,angle=0){
    const start=this.kinds.length
    const poly=[p,...holes].map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
    const faces=T.ShapeUtils.triangulateShape(poly[0],poly.slice(1))
    const n:V=flip?[0,-1,0]:[0,1,0]
    for(const r of poly)for(const q of r){
      const [u,v]=local(0,0,-angle,q.x,q.y)
      this.add([q.x,y,q.y],n,col,kind,u,v)
    }
    for(const [a,b,c] of faces)this.indices.push(start+a,start+(flip?b:c),start+(flip?c:b))
  }
  geometry(compact=false){
    const g=new T.BufferGeometry()
    const position=new T.Float32BufferAttribute(this.#vertices?.attribute('positions')??this.positions,3)
    g.setAttribute('position',position)
    g.setAttribute('normal',batchAttribute(this.#vertices?.attribute('normals')??this.normals,3,compact&&!this.kinds.some(projectsWithNormal)?'normal':undefined))
    g.setAttribute('color',batchAttribute(this.#vertices?.attribute('colors')??this.colors,3,compact?'color':undefined))
    g.setAttribute('uv',batchAttribute(this.#vertices?.attribute('uvs')??this.uvs,2))
    const surface=this.spans?new T.Uint16BufferAttribute(this.kinds,1):new T.Uint8BufferAttribute(this.kinds,1)
    if(this.spans)for(let i=0;i<this.spans.length;i+=2)
      for(let j=this.spans[i];j<this.spans[i+1];j++)surface.array[j]+=256
    g.setAttribute('surface',surface)
    g.setIndex(this.indices)
    if(this.sockets.length)anchors.set(g,this.sockets)
    const sphere=g.boundingSphere=new T.Sphere()
    sphere.radius=batchRadius(position.array,sphere.center)
    // Keep Three's diagnostics for invalid coordinates.
    if(!Number.isFinite(sphere.radius))g.computeBoundingSphere()
    return g
  }
  mesh(mat:T.Material,shadow=true){
    const obj=new T.Mesh(this.geometry(mat?.vertexColors),mat)
    obj.castShadow=shadow;obj.receiveShadow=true
    return obj
  }
}
const nativeAdd=Batch.prototype.add,nativeQuad=Batch.prototype.quad


// An instance buffer can draw a shorter prefix without moving any attributes.
// Walk backwards only as far as the last possible contributor to THIS camera.
// Keep the full batch for the next pass, physics and scene queries.
const clip=new T.Frustum(),transform=new T.Matrix4(),bound=new T.Sphere()
export function clipInstances(mesh:T.InstancedMesh,padding=0){
  const g=mesh.geometry,vertices=g.index?.count??g.attributes.position.count
  if(vertices*mesh.instanceMatrix.count<3000)return
  let count=0
  function begin(camera:T.Camera){
    count=mesh.count
    if(vertices*count<3000)return
    if(!g.boundingSphere)g.computeBoundingSphere()
    transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    clip.setFromProjectionMatrix(transform,camera.coordinateSystem,camera.reversedDepth)
    while(mesh.count){
      mesh.getMatrixAt(mesh.count-1,transform)
      bound.copy(g.boundingSphere!)
      bound.radius+=padding+.01
      if(clip.intersectsSphere(bound.applyMatrix4(transform)))break
      mesh.count--
    }
  }
  mesh.onBeforeRender=(_r,_s,camera)=>begin(camera)
  mesh.onBeforeShadow=(_r,_o,_eye,light)=>begin(light)
  mesh.onAfterRender=mesh.onAfterShadow=()=>{mesh.count=count}
}
export function clearGroup(g:T.Object3D){
  g.traverse(o=>{
    if(o instanceof T.Mesh&&!o.userData.shared)o.geometry.dispose()
    if(o instanceof T.InstancedMesh)o.dispose()
  })
  g.removeFromParent()
  g.clear()
}
export function span(a:Pt,b:Pt){
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),length=Math.hypot(a[0]-b[0],a[1]-b[1])
  return {yaw,length,x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5}
}
