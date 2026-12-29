import * as T from 'three'
import type {Pose} from './season.ts'

const body=1,flower=2,seed=4
type Vertex={x:number,y:number,z:number,h:number,leg:number,stamp:number,sx:number,sy:number,w:number}
function version(a:T.BufferAttribute|T.InterleavedBufferAttribute){
 return 'data' in a?a.data.version:a.version
}

// Extremum of one clip-space coordinate over an axis-aligned box. Use the
// same order of operations as Vector4.applyMatrix4, even at a clip edge.
function bound(m:number[],i:number,lo:T.Vector3,hi:T.Vector3){
 return m[i]*(m[i]<0?hi.x:lo.x)+m[i+4]*(m[i+4]<0?hi.y:lo.y)+m[i+8]*(m[i+8]<0?hi.z:lo.z)+m[i+12]
}
function misses(min:number,max:number,limit:number,single:boolean){
 const lo=min-.06,hi=max+.06
 return hi<0||lo>limit||single&&Math.ceil(lo-.5)>hi-.5
}

export function ranges(source:T.BufferGeometry,g:T.InstancedBufferGeometry,height:number,dandelion:boolean){
 const input=source.index!,index=input.clone().setUsage(T.DynamicDrawUsage)
 g.setIndex(index)
 const pos=source.attributes.position,uv=source.attributes.uv
 const active=new Uint8Array(input.count/3),tags=new Uint8Array(active.length)
 const corners:Vertex[]=[]
 let serial=0
 const frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),1)
 const projection=new T.Matrix4(),point=new T.Vector4(),viewport=new T.Vector4()
 const lo=new T.Vector3(),hi=new T.Vector3()
 let maxX=0,maxY=0,maxZ=0,all=0,last=-1,lastCount=0
 let restoreStart=input.count,restoreEnd=0
 let indices=input.version,positions=-1,stages=-1
 function refresh(){
  maxX=maxY=maxZ=all=0
  for(let i=0;i<pos.count;i++){
   maxX=Math.max(maxX,Math.abs(pos.getX(i)))
   maxY=Math.max(maxY,Math.abs(pos.getY(i)))
   maxZ=Math.max(maxZ,Math.abs(pos.getZ(i)))
  }
  for(let i=0;i<tags.length;i++){
   const tag=uv.getX(input.getX(i*3))
   tags[i]=tag===2?seed:tag===1?flower:body
   all|=tags[i]
  }
  positions=version(pos);stages=version(uv)
  corners.length=0
  last=-1
 }
 // Normals and UVs split shared positions in the model. Project each bent
 // position once per root where possible. Check all coordinates on every
 // hash hit so that collisions are harmless.
 function positionsByCorner(){
  const map=new Map<number,Vertex>()
  for(let i=0;i<input.count;i++){
   const id=input.getX(i),x=pos.getX(id),y=pos.getY(id),z=pos.getZ(id),key=x+y+z
   let vertex=map.get(key)
   if(!vertex||!Object.is(x,vertex.x)||!Object.is(y,vertex.y)||!Object.is(z,vertex.z)){
    const h=Math.min(1,Math.max(0,y/height))
    vertex={x,y,z,h,leg:1-T.MathUtils.smoothstep(h,0,.1),stamp:0,sx:0,sy:0,w:0}
    map.set(key,vertex)
   }
   corners.push(vertex)
  }
 }
 // Multiple cameras may prepare before WebGL consumes the previous update.
 function dirty(start:number,end:number){
  const range=index.updateRanges[0]
  if(range){
   end=Math.max(end,range.start+range.count)
   range.start=Math.min(start,range.start)
   range.count=end-range.start
  }else index.addUpdateRange(start,end-start)
  index.needsUpdate=true
 }
 function full(){
  if(restoreEnd){
   index.array.set(input.array)
   dirty(restoreStart,restoreEnd)
   restoreStart=input.count;restoreEnd=0
  }
  last=-1
  g.setDrawRange(0,input.count)
 }

 // Bound both rotated axes, the tip displacement and the slope in the
 // same order as the vertex calculation. Once W is positive throughout
 // the box, each axis projects to an interval containing every triangle.
 function classify(p:Pose,single:boolean){
  if(!height||!Number.isFinite(p.turn)||viewport.z<0||viewport.w<0)return 'check'
  const width=Math.abs(p.width),y=maxY*Math.abs(p.scale),n=p.normal
  const r=maxX*width+maxZ*width+Math.max(Math.abs(p.tip[0]),Math.abs(p.tip[1]))
  const rise=(Math.abs(n.x)*r+Math.abs(n.z)*r)/Math.abs(n.y)
  lo.set(p.x-r,p.y-y-rise,p.z-r)
  hi.set(p.x+r,p.y+y+rise,p.z+r)
  const m=projection.elements,w=bound(m,3,lo,hi)
  if(!(w>0))return 'check'
  const x0=bound(m,0,lo,hi),x1=bound(m,0,hi,lo),y0=bound(m,1,lo,hi),y1=bound(m,1,hi,lo)
  const far=bound(m,3,hi,lo)
  const left=(1+x0/(x0<0?w:far))*viewport.z/2,right=(1+x1/(x1<0?far:w))*viewport.z/2
  const bottom=(1+y0/(y0<0?w:far))*viewport.w/2,top=(1+y1/(y1<0?far:w))*viewport.w/2
  if(!single&&left>=0&&right<=viewport.z&&bottom>=0&&top<=viewport.w)return 'inside'
  if(misses(left,right,viewport.z,single)||misses(bottom,top,viewport.w,single))return 'outside'
  return 'check'
 }

 function prepare(renderer:T.WebGLRenderer,camera:T.Camera,rows:Pose[],reference:boolean){
  if(indices!==input.version){
   indices=input.version;positions=-1
   restoreStart=0;restoreEnd=input.count
  }
  if(reference)return full()
  const eye=camera.position
  for(const p of rows){
   const x=eye.x-p.x,y=eye.y-p.y,z=eye.z-p.z
   if(Math.abs(x)<12&&Math.abs(y)<12&&Math.abs(z)<12&&Math.hypot(x,y,z)<12)return full()
  }
  if(positions!==version(pos)||stages!==version(uv))refresh()
  renderer.getCurrentViewport(viewport)
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(projection)
  const single=renderer.getRenderTarget()?.samples===0
  // A tag is covered once every triangle bearing it is needed by some
  // root. Only reuse index contents across cameras, never visibility.
  let covered=0,partial=false
  for(const p of rows){
   const show=p.head==='seed'?(dandelion?body|seed:body|flower|seed):p.head==='closed'?body:body|flower
   const want=show&all&~covered
   if(!want)continue
   sphere.center.set(p.x,p.y,p.z)
   if(!frustum.intersectsSphere(sphere))continue
   const region=classify(p,single)
   if(region==='outside')continue
   if(region==='inside'){
    covered|=want
    if(covered===all)return full()
    continue
   }
   // At the edges and for single-sample targets, keep the exact projected
   // pixel test. Never project a triangle already covered by another root.
   if(!partial){active.fill(0);partial=true}
   if(!corners.length)positionsByCorner()
   const c=Math.cos(p.turn),s=Math.sin(p.turn),n=p.normal
   serial++
   let missed=0
   for(let t=0;t<tags.length;t++){
    if(active[t]||!(tags[t]&want))continue
    for(let j=0;j<3;j++){
     const v=corners[3*t+j]
     if(v.stamp===serial)continue
     const x=v.x*p.width,z=v.z*p.width,h=v.h
     const a=x*c-z*s+p.tip[0]*h*h,b=x*s+z*c+p.tip[1]*h*h
     const rise=-(n.x*a+n.z*b)/n.y
     point.set(p.x+a,p.y+v.y*p.scale+rise*v.leg,p.z+b,1).applyMatrix4(projection)
     v.stamp=serial
     v.sx=(1+point.x/point.w)*viewport.z/2
     v.sy=(1+point.y/point.w)*viewport.w/2
     v.w=point.w
    }
    const a=corners[t*3],b=corners[t*3+1],d=corners[t*3+2]
    if(Math.max(a.w,b.w,d.w)<=0||Math.min(a.w,b.w,d.w)>0&&(
     misses(Math.min(a.sx,b.sx,d.sx),Math.max(a.sx,b.sx,d.sx),viewport.z,single)||
     misses(Math.min(a.sy,b.sy,d.sy),Math.max(a.sy,b.sy,d.sy),viewport.w,single)))missed|=tags[t]
    else active[t]=1
   }
   covered|=want&~missed
   if(covered===all)return full()
  }
  // Stream in source order. Prefix-only changes need a new count but
  // no upload, and a full draw later only restores modified slots.
  if(!partial&&covered===last)return g.setDrawRange(0,lastCount)
  last=partial?-1:covered
  let count=0,start=input.count,end=0
  for(let t=0;t<tags.length;t++)if((tags[t]&covered)||partial&&active[t]){
   for(let j=0;j<3;j++){
    const v=input.array[t*3+j]
    if(index.array[count]!==v){
     index.array[count]=v
     start=Math.min(start,count);end=count+1
    }
    count++
   }
  }
  if(end){
   dirty(start,end)
   restoreStart=Math.min(restoreStart,start);restoreEnd=Math.max(restoreEnd,end)
  }
  lastCount=count
  g.setDrawRange(0,count)
 }
 return prepare
}
