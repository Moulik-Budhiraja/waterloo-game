import {SkinnedMesh,Vector3} from 'three'
import type {Person} from './people.ts'

// Test posed skin, including the moving arms of the defender. Bucket only
// the striking hand. A cell diagonal is less than two centimetres.
function vertices(person:Person,visit:(v:Vector3)=>void,hand=false,right=true){
  person.group.updateWorldMatrix(true,true)
  const v=new Vector3()
  person.model.traverse(m=>{
    if(!(m instanceof SkinnedMesh))return
    const {position,skinIndex}=m.geometry.attributes
    const index=m.skeleton.bones.indexOf(right?person.bones.HandR:person.bones.HandL)
    for(let i=0;i<position.count;i++){
      if(hand&&skinIndex.getX(i)!==index)continue
      visit(m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld))
    }
  })
}
export function touches(attacker:Person,target:Person,right=true){
  const cells=new Set<number>()
  const key=(v:Vector3)=>Math.floor(v.x*90)+4096*(Math.floor(v.y*90)+4096*Math.floor(v.z*90))
  vertices(attacker,v=>cells.add(key(v)),true,right)
  let hit=false
  vertices(target,v=>{if(cells.has(key(v)))hit=true})
  return hit
}
export function ground(person:Person){
  let min=Infinity
  vertices(person,v=>{min=Math.min(min,v.y)})
  if(Number.isFinite(min))person.bones.Hips.position.y+=(person.group.position.y+.012-min)/person.group.scale.y
}
