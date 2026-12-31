import {BufferAttribute,Box3,Frustum,Matrix4,Vector3,type Camera,type Material,type SkinnedMesh} from 'three'

// The people shader only moves vertices through ordinary skinning. The
// rest pose alone can't tell whether an animated arm is inside the shot.
const people=new WeakSet<Material>()
export function actorSurface(material:Material){people.add(material)}

type Joint={bone:number,box:Box3}
function influence(p:BufferAttribute,i:BufferAttribute,w:BufferAttribute){
  if(p.itemSize!==3||i.itemSize!==4||w.itemSize!==4||w.count!==p.count||i.count!==p.count)return
  const point=new Vector3(),boxes=new Map<number,Box3>()
  for(let j=0;j<p.count;j++){
    let total=0
    point.fromBufferAttribute(p,j)
    for(let k=0;k<4;k++){
      const weight=w.getComponent(j,k)
      if(weight===0)continue
      const bone=i.getComponent(j,k)
      if(!(weight>0)||!Number.isSafeInteger(bone)||bone<0)return
      let box=boxes.get(bone)
      if(!box)boxes.set(bone,box=new Box3())
      box.expandByPoint(point)
      total+=weight
    }
    if(Math.abs(total-1)>1e-5)return
  }
  return Array.from(boxes,([bone,box])=>({bone,box:box.expandByScalar(.05)}))
}

function reach(joints?:Joint[]){
  let x=0,y=0,z=0,count=0
  if(joints)for(const {bone,box:{min,max}} of joints){
    x=Math.max(x,-min.x,max.x)
    y=Math.max(y,-min.y,max.y)
    z=Math.max(z,-min.z,max.z)
    count=Math.max(count,bone+1)
  }
  return {x,y,z,count}
}
type Reach=ReturnType<typeof reach>
type Cache={v:number,i:BufferAttribute,w:BufferAttribute,iv:number,wv:number,joints?:Joint[],reach:Reach}
const cache=new WeakMap<BufferAttribute,Cache>()
const projection=new Matrix4(),viewMatrix=new Matrix4()
let haveCamera=false
const frustum=new Frustum(),matrix=new Matrix4(),boneMatrix=new Matrix4(),toWorld=new Matrix4(),extent=new Box3()
// For an affine joint, each world bound comes from the box corner
// selected by the signs of one row. Keep Three's order of operations.
function extreme(matrix:Matrix4,row:number,a:Vector3,b:Vector3){
  const e=matrix.elements,x=e[row],y=e[row+4],z=e[row+8]
  return x*(x<0?b.x:a.x)+y*(y<0?b.y:a.y)+z*(z<0?b.z:a.z)+e[row+12]
}
export function jointBounds(box:Box3,matrix:Matrix4,extent:Box3){
  const e=matrix.elements
  if(e[3]===0&&e[7]===0&&e[11]===0&&e[15]>0){
    const {min:a,max:b}=box,w=1/e[15],{min,max}=extent
    min.set(extreme(matrix,0,a,b)*w,extreme(matrix,1,a,b)*w,extreme(matrix,2,a,b)*w)
    max.set(extreme(matrix,0,b,a)*w,extreme(matrix,1,b,a)*w,extreme(matrix,2,b,a)*w)
    if(Number.isFinite(min.x+min.y+min.z+max.x+max.y+max.z))return
  }
  extent.copy(box).applyMatrix4(matrix)
}
function excludingPlanes(mask:number){
  const {min,max}=extent
  for(let j=0;j<6;j++){
    if(!(mask&(1<<j)))continue
    const {normal:{x,y,z},constant}=frustum.planes[j]
    const d=x*(x<0?min.x:max.x)+y*(y<0?min.y:max.y)+z*(z<0?min.z:max.z)+constant
    if(!(d<-.05))mask&=~(1<<j)
  }
  return mask
}

// The largest joint coefficients and translations bound the current
// pose. A custom bind or a projective joint falls back to exact boxes.
const identity=new Matrix4()
function outsideSkeleton(mesh:SkinnedMesh,p:Float32Array,limit:Reach){
  const e=toWorld.elements
  if(!(p instanceof Float32Array)||p.length<16*limit.count||limit.count>mesh.skeleton.bones.length||
    e[3]!==0||e[7]!==0||e[11]!==0||!(e[15]>0)||!Number.isFinite(e[15])||!identity.equals(mesh.bindMatrix))return false
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity,t=0
  for(let i=0;i<limit.count*16;i+=16){
    if(p[i+3]!==0||p[i+7]!==0||p[i+11]!==0||p[i+15]!==1)return false
    t=Math.max(t,Math.abs(p[i]),Math.abs(p[i+1]),Math.abs(p[i+2]),
      Math.abs(p[i+4]),Math.abs(p[i+5]),Math.abs(p[i+6]),
      Math.abs(p[i+8]),Math.abs(p[i+9]),Math.abs(p[i+10]))
    x0=Math.min(x0,p[i+12]);x1=Math.max(x1,p[i+12])
    y0=Math.min(y0,p[i+13]);y1=Math.max(y1,p[i+13])
    z0=Math.min(z0,p[i+14]);z1=Math.max(z1,p[i+14])
  }
  // The largest absolute joint coefficient bounds every linear term
  // in a row of toWorld × joint by r. Keep the multiplication and sum
  // order of the exact corner test, including the homogeneous divide.
  const {min,max}=extent,w=1/e[15]
  for(let j=0;j<3;j++){
    const a=e[j],b=e[j+4],c=e[j+8],d=e[j+12]
    const r=Math.abs(a)*t+Math.abs(b)*t+Math.abs(c)*t
    const pad=r*limit.x+r*limit.y+r*limit.z
    const lo=a*(a<0?x1:x0)+b*(b<0?y1:y0)+c*(c<0?z1:z0)+d
    const hi=a*(a<0?x0:x1)+b*(b<0?y0:y1)+c*(c<0?z0:z1)+d
    min.setComponent(j,(-pad+lo)*w)
    max.setComponent(j,(pad+hi)*w)
  }
  if(!Number.isFinite(min.x+min.y+min.z+max.x+max.y+max.z))return false
  return excludingPlanes(63)!==0
}

export function outsidePose(mesh:SkinnedMesh,camera:Camera){
  if(Array.isArray(mesh.material)||!people.has(mesh.material)||mesh.geometry.morphAttributes.position)return false
  const {position:p,skinIndex:i,skinWeight:w}=mesh.geometry.attributes
  if(!(p instanceof BufferAttribute&&i instanceof BufferAttribute&&w instanceof BufferAttribute))return false
  const transforms=mesh.skeleton?.boneMatrices
  if(!transforms)return false
  let entry=cache.get(p)
  if(!entry||entry.v!==p.version||entry.i!==i||entry.w!==w||entry.iv!==i.version||entry.wv!==w.version){
    const joints=influence(p,i,w)
    entry={v:p.version,i,w,iv:i.version,wv:w.version,joints,reach:reach(joints)}
    cache.set(p,entry)
  }
  if(!entry.joints?.length)return false
  // Every vertex is a weighted average of its transformed influences.
  // Cull only if one plane excludes all of them, even for blended poses
  // where the contributing bones lie on opposite sides of the view.
  if(!haveCamera||!projection.equals(camera.projectionMatrix)||!viewMatrix.equals(camera.matrixWorldInverse)){
    projection.copy(camera.projectionMatrix);viewMatrix.copy(camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(projection,viewMatrix))
    haveCamera=true
  }
  toWorld.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse)
  // The first translation only predicts when a whole-pose test may pay
  // off. Only the current bounds can exclude the actor.
  const first=entry.joints[0].bone*16+12
  if(entry.joints.length>1&&!frustum.containsPoint(extent.min.fromArray(transforms,first))&&
    outsideSkeleton(mesh,transforms,entry.reach))return true
  let mask=63
  for(const {bone,box} of entry.joints){
    if(bone>=mesh.skeleton.bones.length)return false
    boneMatrix.fromArray(transforms,16*bone)
    matrix.multiplyMatrices(toWorld,boneMatrix).multiply(mesh.bindMatrix)
    jointBounds(box,matrix,extent)
    mask=excludingPlanes(mask)
    if(!mask)return false
  }
  return true
}
