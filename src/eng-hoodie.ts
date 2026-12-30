import {label as words,relabel} from './things/localized-text-system/city.ts'
import {Mesh,type BufferGeometry,type Object3D} from 'three'
import type {Room} from './room.ts'
import type {Walker} from './physics.ts'
import {presentationOwner} from './presentation-owner.ts'

// The rack can unload while the student is elsewhere on campus. Keep the
// choice on the walker and never recolour the shared student template.
const purple=new WeakSet<object>()
type Change={mesh:Mesh,regular:BufferGeometry,alternate:BufferGeometry}
const outfits=new WeakMap<Object3D,{pieces:Change[],active:boolean}>()

export function dressStudent(model:Object3D,p:object){
  const on=purple.has(presentationOwner(p))
  let outfit=outfits.get(model)
  if((outfit?.active??false)===on)return
  if(!outfit){
    const pieces:Change[]=[]
    model.traverse(mesh=>{
      if(!(mesh instanceof Mesh))return
      const regular=mesh.geometry as BufferGeometry
      const region=regular.getAttribute('_part')
      if(!region||!regular.getAttribute('color'))return
      const alternate=regular.clone(),color=alternate.getAttribute('color')
      for(let i=0;i<region.count;i++){
        if(Math.round(region.getX(i))!==1)continue
        const v=color.getX(i)
        // Keep the white zipper, laces and hem. Scale the knit highlights
        // and shadows by the brightness of each orange fabric vertex.
        if(v<2.6*color.getY(i))continue
        color.setXYZ(i,.243*v,.079*v,.509*v)
      }
      pieces.push({mesh,regular,alternate})
    })
    outfit={pieces,active:false}
    outfits.set(model,outfit)
  }
  for(const piece of outfit.pieces)piece.mesh.geometry=on?piece.alternate:piece.regular
  outfit.active=on
}

export function fitting(r:Room,x:number,z:number){
  let student:Walker|undefined
  const label=()=>student&&purple.has(student)?words('eng-hoodie.action.restore'):words('eng-hoodie.action.purple')
  const [u,v]=r.world(x,z)
  const point=r.activity.interact(u,r.y,v,label(),note=>{
    if(!student)return
    if(purple.has(student))purple.delete(student)
    else purple.add(student)
    relabel(point,label())
    note(554,.025,.085,0)
    note(831,.027,.16,.102)
  },1.7)
  r.activity.animate((dt,p)=>{
    if(!p||student===p)return
    student=p
    relabel(point,label())
  })
}
