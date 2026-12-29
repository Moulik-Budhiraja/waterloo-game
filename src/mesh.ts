import * as T from 'three'
import type {Pt,Ring} from './geo.ts'
import {local} from './geo.ts'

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

// Batch.quad consumes all its inputs synchronously. Preserve fresh
// argument arrays when a custom quad collector can retain the faces.
function boxScratch(){
  const row=()=>Array.from({length:4},():V=>[0,0,0])
  return {low:row(),high:row(),
    widthUV:[0,0,0,0] as Uv,depthUV:[0,0,0,0] as Uv,cap:[0,0,0,0] as Uv,up:[0,1,0] as V,down:[0,-1,0] as V}
}
const boxWork=boxScratch()
function corner(bottom:V,top:V,x:number,z:number,b:number,t:number){
  bottom[0]=top[0]=x;bottom[1]=b;top[1]=t;bottom[2]=top[2]=z
}
export class Batch {
  positions:number[]=[]
  normals:number[]=[]
  colors:number[]=[]
  uvs:number[]=[]
  kinds:number[]=[]
  indices:number[]=[]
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
    this.positions.push(this.ox+p[0]*co+p[2]*si,this.oy+p[1],this.oz+p[2]*co-p[0]*si)
    this.normals.push(n[0]*co+n[2]*si,n[1],n[2]*co-n[0]*si)
    const color=getColor(c)
    this.colors.push(color.r*ao,color.g*ao,color.b*ao)
    this.uvs.push(u,v)
    this.kinds.push(style)
  }
  quad(a:V,b:V,c:V,d:V,col:Color,kind=0,uv?:Uv,normal?:V,ao=1,topAO=1) {
    // A flat face shares one transformed normal and two shades. Append
    // each attribute once and keep the original vertex and winding order.
    const {ox,oy,oz,co,si}=this,i=this.kinds.length
    const n=normal??faceNormal(a,b,d,normalOfQuad),nx=n[0]*co+n[2]*si,ny=n[1],nz=n[2]*co-n[0]*si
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
    const u=uv?uv[0]:0,v=uv?uv[1]:0,U=uv?uv[2]:length(a,b),V=uv?uv[3]:length(a,d)
    this.uvs.push(u,v,U,v,U,V,u,V)
    this.kinds.push(kind,kind,kind,kind)
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  tri(a:V,b:V,c:V,col:Color,kind=0) {
    const i=this.kinds.length,n=faceNormal(a,b,c)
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
    const u=Math.cos(yaw)*w*.5,v=-Math.sin(yaw)*w*.5,s=Math.sin(yaw)*d*.5,t=Math.cos(yaw)*d*.5
    const b=y-h*.5,f=y+h*.5
    const {low:p,high:q,widthUV,depthUV,cap,up,down}=this.quad===appendFace?boxWork:boxScratch()
    corner(p[0],q[0],x-u+s,z-v+t,b,f)
    corner(p[1],q[1],x+u+s,z+v+t,b,f)
    corner(p[2],q[2],x+u-s,z+v-t,b,f)
    corner(p[3],q[3],x-u-s,z-v-t,b,f)
    widthUV[2]=cap[2]=w;widthUV[3]=depthUV[3]=h;depthUV[2]=cap[3]=d
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      this.quad(p[j],p[k],q[k],q[j],col,kind,j%2?depthUV:widthUV,undefined,ao)
    }
    this.quad(q[0],q[1],q[2],q[3],col,kind,cap,up)
    this.quad(p[3],p[2],p[1],p[0],col,kind,cap,down,ao,ao)
  }
  tube(a:V,b:V,r:number,end:number,col:Color,n=7,kind=0,caps=true){
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
    const h=axis.length()
    if(h<.0001)return
    axis.normalize()
    const e1=new T.Vector3(Math.abs(axis.y)>.85?1:0,Math.abs(axis.y)>.85?0:1,0).cross(axis).normalize()
    const e2=axis.clone().cross(e1)
    const i=this.kinds.length
    for(let j=0;j<=n;j++){
      const a0=Math.PI*2*j/n, c=Math.cos(a0),s=Math.sin(a0)
      const x=e1.x*c+e2.x*s,y=e1.y*c+e2.y*s,z=e1.z*c+e2.z*s
      const normal:V=[x,y,z], u=r*2*Math.PI*j/n
      this.add([a[0]+x*r,a[1]+y*r,a[2]+z*r],normal,col,kind,u,0,.8)
      this.add([b[0]+x*end,b[1]+y*end,b[2]+z*end],normal,col,kind,u,h)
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
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uvs,2))
    g.setAttribute('surface',new T.Uint8BufferAttribute(this.kinds,1))
    g.setIndex(this.indices)
    g.computeBoundingSphere()
    return g
  }
  mesh(mat:T.Material,shadow=true){
    const obj=new T.Mesh(this.geometry(),mat)
    obj.castShadow=shadow;obj.receiveShadow=true
    return obj
  }
}
const appendFace=Batch.prototype.quad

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
