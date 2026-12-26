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
type Cache={v:number,i:BufferAttribute,w:BufferAttribute,iv:number,wv:number,joints?:Joint[]}
const cache=new WeakMap<BufferAttribute,Cache>()
const frustum=new Frustum(),matrix=new Matrix4(),boneMatrix=new Matrix4(),toWorld=new Matrix4(),extent=new Box3()
export function outsidePose(mesh:SkinnedMesh,camera:Camera){
  if(Array.isArray(mesh.material)||!people.has(mesh.material)||mesh.geometry.morphAttributes.position)return false
  const {position:p,skinIndex:i,skinWeight:w}=mesh.geometry.attributes
  if(!(p instanceof BufferAttribute&&i instanceof BufferAttribute&&w instanceof BufferAttribute))return false
  const transforms=mesh.skeleton?.boneMatrices
  if(!transforms)return false
  let entry=cache.get(p)
  if(!entry||entry.v!==p.version||entry.i!==i||entry.w!==w||entry.iv!==i.version||entry.wv!==w.version){
    entry={v:p.version,i,w,iv:i.version,wv:w.version,joints:influence(p,i,w)}
    cache.set(p,entry)
  }
  if(!entry.joints?.length)return false
  // Every vertex is a weighted average of its transformed influences.
  // Cull only if one plane excludes all of them, even for blended poses
  // where the contributing bones lie on opposite sides of the view.
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  toWorld.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse)
  let mask=63
  for(const {bone,box} of entry.joints){
    if(bone>=mesh.skeleton.bones.length)return false
    boneMatrix.fromArray(transforms,16*bone)
    matrix.multiplyMatrices(toWorld,boneMatrix).multiply(mesh.bindMatrix)
    extent.copy(box).applyMatrix4(matrix)
    const {min,max}=extent
    for(let j=0;j<6;j++){
      if(!(mask&(1<<j)))continue
      const {normal:{x,y,z},constant}=frustum.planes[j]
      const d=x*(x<0?min.x:max.x)+y*(y<0?min.y:max.y)+z*(z<0?min.z:max.z)+constant
      if(!(d<-.05))mask&=~(1<<j)
    }
    if(!mask)return false
  }
  return true
}
