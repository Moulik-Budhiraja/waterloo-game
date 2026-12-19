import {SkinnedMesh} from 'three'
import type {Person} from '../../people.ts'
import {smooth} from '../../geo.ts'

// The student has one joint per hand. Bend the last two finger segments
// around the palm in bind space, leaving the thumb outside the knuckles.
export function fists(actor:Person){
  const updates:((right:number,left:number)=>void)[]=[]
  actor.model.traverse(mesh=>{
    if(!(mesh instanceof SkinnedMesh))return
    const joints=mesh.geometry.getAttribute('skinIndex')
    const original=mesh.geometry.getAttribute('position')
    const right=mesh.skeleton.bones.indexOf(actor.bones.HandR)
    const left=mesh.skeleton.bones.indexOf(actor.bones.HandL)
    if(!joints||right<0||left<0)return
    const fingers:{i:number,x:number,y:number,z:number,side:number,dx:number,dy:number,dz:number}[]=[]
    for(let i=0;i<original.count;i++){
      const joint=joints.getX(i)
      if(joint!==right&&joint!==left)continue
      const x=original.getX(i),y=original.getY(i),z=original.getZ(i)
      if(y>.815)continue
      const side=joint===right?1:-1
      const thumb=smooth(-.094,-.109,z)*smooth(.815,.775,y)
      const curl=smooth(.79,.714,y)*(1-thumb)
      fingers.push({i,x,y,z,side,dx:-side*(.039*curl+.018*thumb),
        dy:curl*(.81-y)+thumb*.02,dz:thumb*.027})
    }
    if(!fingers.length)return
    // The template is shared with other characters. Keep this deformation local.
    mesh.geometry=mesh.geometry.clone()
    let lastR=0,lastL=0
    updates.push((r,l)=>{
      if(r===lastR&&l===lastL)return
      const pos=mesh.geometry.getAttribute('position')
      for(const {i,x,y,z,side,dx,dy,dz} of fingers){
        const k=side===1?r:l
        pos.setXYZ(i,x+k*dx,y+k*dy,z+k*dz)
      }
      pos.needsUpdate=true
      lastR=r;lastL=l
    })
  })
  return (r:number,l:number)=>{for(const update of updates)update(r,l)}
}
