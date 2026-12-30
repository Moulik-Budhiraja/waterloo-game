import type {Person} from '../../people.ts'
import type {Object3D} from 'three'
export const smooth=(ms:number,total:number)=>{
  const t=Math.min(1,Math.max(0,ms/total))
  return t*t*(3-2*t)
}
export const approach=(distance:number)=>Math.max(300,Math.ceil(distance*1000/1.28-1e-9))
export function sample(t:number,lie:boolean){
  return {weight:smooth(t,250),settle:smooth(t-250,200),knees:lie?smooth(t-450,480):0,
    back:lie?smooth(t-930,660):0}
}
export function pose(actor:Person,t:number,lie:boolean,quilt?:Object3D){
  const {weight,settle,knees,back}=sample(t,lie)
  const b=actor.bones,h=b.Hips
  if(!h)return
  if(t<=0&&weight===0)return
  const scale=actor.group.scale.y
  h.position.y=.948+(.461/scale+.098-.948)*weight+.004*(1-settle)*weight+.022*back
  b.Spine.rotation.x-=.24*Math.sin(Math.PI*weight)
  if(weight<1||lie){
    for(const side of ['L','R']){
      const hip=weight*(1.48-.28*knees-1.2*back),shin=weight*(-1.53+.48*knees+1.05*back)
      b['Thigh'+side].rotation.x=hip
      b['Shin'+side].rotation.x=shin
      b['Foot'+side].rotation.x=-hip-shin-.65*back
      if(lie){
        b['Arm'+side].rotation.x=.2-.15*back
        b['Fore'+side].rotation.x=.74-.67*back
      }
    }
  }
  if(lie){
    h.rotation.order='YXZ'
    h.rotation.y=Math.PI/2*knees
    h.rotation.x=Math.PI/2*back
    h.position.z=-.36*weight*(1-knees)
    b.Head.rotation.x-=.1*back
    if(quilt){
      quilt.scale.y=.17+1.12*knees-.25*back
      quilt.position.y=.461+.033*quilt.scale.y
      quilt.position.x=.308+.47*weight*(1-knees)
      quilt.scale.x=1-.65*weight*(1-knees)
    }
  }
}

// Work in the caller's parent frame, including the resident model's scale.
// The animation contract's seat socket is 98 mm below the hip joint.
export function fitSeat(actor:Person,y:number){
  const hips=actor.bones.Hips
  if(!hips?.parent||!actor.body||actor.body.released||actor.body.controlled)return false
  const patch=hips.position.clone().set(0,-.098,.03)
  const world=hips.localToWorld(patch.clone())
  const correction=y-world.y
  if(!Number.isFinite(correction)||Math.abs(correction)>.055)return false
  const wanted=world.clone();wanted.y=y
  hips.position.add(hips.parent.worldToLocal(wanted).sub(hips.parent.worldToLocal(world)))
  return Math.abs(hips.localToWorld(patch).y-y)<.002
}
