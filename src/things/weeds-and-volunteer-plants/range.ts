import * as T from 'three'
import type {Pose} from './season.ts'

// Keep the exact source for every potentially covered pixel. For an
// unresolved patch, project the very same bent vertices as the shader.
// Subpixel rejection is only safe for a known single-sample pixel grid.
export function ranges(source:T.BufferGeometry,g:T.InstancedBufferGeometry,height:number,dandelion:boolean){
 const input=source.index!,index=input.clone().setUsage(T.DynamicDrawUsage)
 g.setIndex(index)
 const pos=source.attributes.position,uv=source.attributes.uv
 const active=new Uint8Array(input.count/3),screen=new Float64Array(pos.count*3)
 const frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),1)
 const projection=new T.Matrix4(),point=new T.Vector4(),viewport=new T.Vector4()
 let compact=false
 function full(){
  if(compact){
   index.array.set(input.array)
   index.needsUpdate=true
   compact=false
  }
  g.setDrawRange(0,input.count)
 }
 function prepare(renderer:T.WebGLRenderer,camera:T.Camera,rows:Pose[],reference:boolean){
  const eye=camera.position
  if(reference||rows.some(p=>Math.hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)<12))return full()
  active.fill(0)
  renderer.getCurrentViewport(viewport)
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(projection)
  const target=renderer.getRenderTarget(),single=target&&target.samples===0
  for(const p of rows){
   sphere.center.set(p.x,p.y,p.z)
   if(!frustum.intersectsSphere(sphere))continue
   const c=Math.cos(p.turn),s=Math.sin(p.turn),n=p.normal
   for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),h=Math.min(1,Math.max(0,y/height)),x=pos.getX(i)*p.width,z=pos.getZ(i)*p.width
    const u=x*c-z*s+p.tip[0]*h*h,v=x*s+z*c+p.tip[1]*h*h
    const rise=-(n.x*u+n.z*v)/n.y
    point.set(p.x+u,p.y+y*p.scale+rise*(1-T.MathUtils.smoothstep(h,0,.1)),p.z+v,1).applyMatrix4(projection)
    screen[i*3]=(1+point.x/point.w)*viewport.z/2
    screen[i*3+1]=(1+point.y/point.w)*viewport.w/2
    screen[i*3+2]=point.w
   }
   for(let i=0;i<input.count;i+=3){
    if(active[i/3])continue
    const a=input.getX(i)*3,b=input.getX(i+1)*3,d=input.getX(i+2)*3
    const tag=uv.getX(a/3)
    if(tag===2&&p.head!=='seed'||tag===1&&(p.head==='closed'||dandelion&&p.head==='seed'))continue
    if(Math.max(screen[a+2],screen[b+2],screen[d+2])<=0)continue
    if(Math.min(screen[a+2],screen[b+2],screen[d+2])>0){
     const misses=(a:number,b:number,c:number,limit:number)=>{
      const lo=Math.min(a,b,c)-.06,hi=Math.max(a,b,c)+.06
      return hi<0||lo>limit||single&&Math.ceil(lo-.5)>hi-.5
     }
     if(misses(screen[a],screen[b],screen[d],viewport.z)||misses(screen[a+1],screen[b+1],screen[d+1],viewport.w))continue
    }
    active[i/3]=1
   }
  }
  let count=0
  for(let i=0;i<input.count;i+=3)if(active[i/3]){
   index.setX(count++,input.getX(i));index.setX(count++,input.getX(i+1));index.setX(count++,input.getX(i+2))
  }
  compact=true
  index.needsUpdate=true
  g.setDrawRange(0,count)
 }
 return prepare
}
