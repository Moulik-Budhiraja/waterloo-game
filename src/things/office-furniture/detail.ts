import * as T from 'three'

// For a static view and a single-sample target retain the original vertex data.
// Test projected triangles against pixel centres with a raster rounding margin.
// Near-plane intersections, other passes and moving objects require the full mesh.
export function projected(g:T.BufferGeometry,camera:T.Camera,width:number,height:number,step:number){
 const transform=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const pos=g.getAttribute('position'),v=new T.Vector3(),indices:number[]=[]
 const xy=new Float64Array(pos.count*2)
 for(let i=0;i<pos.count;i++){
  v.fromBufferAttribute(pos,i).applyMatrix4(transform)
  if(v.z< -1||v.z>1)return null
  xy[i*2]=(1+v.x)*width/2;xy[i*2+1]=(1+v.y)*height/2
 }
 for(let i=0;i<pos.count;i+=3){
  const j=i*2,ax=xy[j],ay=xy[j+1],bx=xy[j+2],by=xy[j+3],cx=xy[j+4],cy=xy[j+5]
  const abx=bx-ax,aby=by-ay,bcx=cx-bx,bcy=cy-by,cax=ax-cx,cay=ay-cy
  const tolerance=.012*(Math.abs(abx)+Math.abs(aby)+Math.abs(bcx)+Math.abs(bcy)+Math.abs(cax)+Math.abs(cay))
  if(abx*bcy-aby*bcx< -tolerance)continue
  const left=Math.ceil(Math.min(ax,bx,cx)-.512),right=Math.floor(Math.max(ax,bx,cx)-.488)
  const bottom=Math.ceil(Math.min(ay,by,cy)-.512),top=Math.floor(Math.max(ay,by,cy)-.488)
  if(right<left||top<bottom)continue
  let keep=step===1
  for(let y=bottom+.5;!keep&&y<=top+.5;y++)for(let x=left+.5;x<=right+.5;x++){
   if(abx*(y-ay)-aby*(x-ax)>=-tolerance&&bcx*(y-by)-bcy*(x-bx)>=-tolerance&&cax*(y-cy)-cay*(x-cx)>=-tolerance){keep=true;break}
  }
  if(keep)indices.push(i,i+1,i+2)
 }
 return indices
}
