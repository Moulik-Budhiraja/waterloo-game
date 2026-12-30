import * as T from 'three'

// A frozen view may discard triangles which cannot reach any sample. Never
// reuse this index for a different camera, shadow, pose or sample pattern.
export function select(mesh:T.Mesh,projection:T.Matrix4,width:number,height:number,level:number){
 const {index,attributes:{position}}=mesh.geometry
 const transform=projection.clone().multiply(mesh.matrixWorld)
 const p=new T.Vector3(),xy:number[]=[]
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i).applyMatrix4(transform)
  if(Math.abs(p.z)>=1)return null
  xy.push((p.x+1)*width/2-.5,(p.y+1)*height/2-.5)
 }
 const keep:number[]=[],count=index?.count??position.count
 const vertex=(i:number)=>index?index.getX(i):i
 // Include a guard for subpixel rounding and world-space float precision.
 const guard=level===1?.04:.015
 function covers(a:number,b:number,c:number){
  const ax=xy[a],ay=xy[a+1],bx=xy[b],by=xy[b+1],cx=xy[c],cy=xy[c+1]
  const x0=Math.ceil(Math.min(ax,bx,cx)-guard),x1=Math.floor(Math.max(ax,bx,cx)+guard)
  const y0=Math.ceil(Math.min(ay,by,cy)-guard),y1=Math.floor(Math.max(ay,by,cy)+guard)
  if(x0>x1||y0>y1)return false
  const sign=Math.sign((bx-ax)*(cy-ay)-(by-ay)*(cx-ax))
  if(!sign)return true
  const ab=guard*(Math.abs(bx-ax)+Math.abs(by-ay))
  const bc=guard*(Math.abs(cx-bx)+Math.abs(cy-by))
  const ca=guard*(Math.abs(ax-cx)+Math.abs(ay-cy))
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   if(sign*((bx-ax)*(y-ay)-(by-ay)*(x-ax))>=-ab&&
      sign*((cx-bx)*(y-by)-(cy-by)*(x-bx))>=-bc&&
      sign*((ax-cx)*(y-cy)-(ay-cy)*(x-cx))>=-ca)return true
  }
  return false
 }
 for(let i=0;i<count;i+=3){
  const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
  if(covers(a*2,b*2,c*2))keep.push(a,b,c)
 }
 return keep
}

export function reduce(root:T.Object3D,camera:T.Camera,w:number,h:number,level:number){
 const projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const restores:(()=>void)[]=[]
 root.traverseVisible(mesh=>{
  if(!(mesh instanceof T.Mesh))return
  const keep=select(mesh,projection,w,h,level)
  if(!keep)return
  const source=mesh.geometry
  mesh.geometry=source.clone().setIndex(keep)
  restores.push(()=>{mesh.geometry.dispose();mesh.geometry=source})
 })
 return ()=>restores.forEach(fn=>fn())
}
