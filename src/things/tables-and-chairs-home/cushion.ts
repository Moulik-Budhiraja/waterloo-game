import {Matrix4,SkinnedMesh,Vector3, type BufferGeometry} from 'three'
import type {Person} from '../../people.ts'

// A joint socket doesn't include the volume of the trousers or pack. Resolve
// compression in the seated frame, then transform it back through each
// vertex's own weighted skin matrix. Never mutate the shared model buffers.
const layers=new WeakMap<Person,Map<SkinnedMesh,BufferGeometry>>()
export function unload(body:Person){
 const copies=layers.get(body)
 if(!copies)return
 for(const [mesh,original] of copies){mesh.geometry.dispose();mesh.geometry=original}
 layers.delete(body)
}
export function cushion(body:Person,stool:boolean){
 const h=stool?.63:.461,d=stool?.18:.21,w=stool?.19:.22
 const copies=layers.get(body)??new Map<SkinnedMesh,BufferGeometry>()
 layers.set(body,copies)
 const local=body.group.matrixWorld.clone().invert()
 const scale=body.group.scale.y
 const p=new Vector3(),q=new Vector3(),blend=new Matrix4()
 const gaps=[Infinity,Infinity]
 let penetration=0
 body.group.traverseVisible(mesh=>{
  if(!(mesh instanceof SkinnedMesh))return
  if(!copies.has(mesh)){copies.set(mesh,mesh.geometry);mesh.geometry=mesh.geometry.clone()}
  const original=copies.get(mesh)!.attributes.position
  const {position,skinIndex,skinWeight}=mesh.geometry.attributes
  const toSeat=local.clone().multiply(mesh.matrixWorld).multiply(mesh.bindMatrixInverse)
  const bones=mesh.skeleton.bones.map((b,i)=>toSeat.clone().multiply(b.matrixWorld).multiply(mesh.skeleton.boneInverses[i]).multiply(mesh.bindMatrix))
  for(let i=0;i<position.count;i++){
   blend.elements.fill(0)
   for(let j=0;j<4;j++){
    const weight=skinWeight.getComponent(i,j)
    if(!weight)continue
    const a=bones[skinIndex.getComponent(i,j)].elements
    for(let k=0;k<16;k++)blend.elements[k]+=a[k]*weight
   }
   p.fromBufferAttribute(original,i).applyMatrix4(blend).multiplyScalar(scale)
   const pad=Math.abs(p.x)<w+.008&&Math.abs(p.z)<d+.012&&p.y>h-.135
   if(pad&&p.y<h)p.y=h
   if(p.y>h-.04&&p.y<(stool?.955:.86)&&p.z>d-.0002)p.z=d-.0002
   q.copy(p).divideScalar(scale).applyMatrix4(blend.invert())
   position.setXYZ(i,q.x,q.y,q.z)
  }
  position.needsUpdate=true
  for(let i=0;i<position.count;i++){
   mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).applyMatrix4(local).multiplyScalar(scale)
   if(p.y>h-.04&&p.y<(stool?.955:.86))penetration=Math.max(penetration,p.z-d)
   if(Math.abs(p.x)<w&&Math.abs(p.z)<d&&p.y>h-.135)penetration=Math.max(penetration,h-p.y)
   if(Math.abs(Math.abs(p.x)-(stool?.09:.10))<.06&&Math.abs(p.z+(stool?.09:.11))<.045){
    const side=Number(p.x>0)
    gaps[side]=Math.min(gaps[side],Math.abs(h-p.y))
   }
  }
 })
 return {gaps,penetration}
}
