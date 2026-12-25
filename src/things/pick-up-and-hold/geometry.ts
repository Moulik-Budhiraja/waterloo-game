import {Box3,Matrix4 as M,Object3D,Raycaster,Vector3 as V} from 'three'
import type {View} from '../interaction-arbitration/index.ts'
import {blend,bounds,point,type Profile} from '../held-props-and-grips/profiles.ts'

export function hit(view:View,roots:Iterable<{id:string,root:Object3D}>){
  const lens=new V().copy(view.lens)
  const direction=new V(view.touch?.x??0,view.touch?.y??0,0)
    .applyMatrix4(new M().fromArray(view.matrix).invert()).sub(lens).normalize()
  const ray=new Raycaster(lens,direction)
  let best:{distance:number,id:string,aim:V}|undefined
  for(const {id,root} of roots){
    root.updateWorldMatrix(true,true)
    const face=ray.intersectObject(root,true).find(({object})=>{
      for(let o:Object3D|null=object;o;o=o.parent)if(!o.visible)return false
      return true
    })
    if(face&&face.distance>0&&(!best||face.distance<best.distance||face.distance===best.distance&&id<best.id))
      best={distance:face.distance,id,aim:face.point}
  }
  return best
}
export function range(gap:number,ground:boolean,distance:number){
  return gap<=-.65||gap>(ground?.65:1.65)||ground&&gap===.65||distance>1.6?'outside':distance>.94?'closer':'reach'
}
export function track(start:M,end:M,age:number,shelf:boolean){
  const raised=start.clone()
  raised.elements[13]+=.02
  if(age<=.76)return blend(start,raised,(age-.64)/.12)
  if(!shelf)return blend(raised,end,(age-.76)/.36)
  const clear=raised.clone().setPosition(point(end).setY(point(raised).y))
  return age<=.88?blend(raised,clear,(age-.76)/.12):blend(clear,end,(age-.88)/.24)
}
export function extraction(profile:Profile,start:M,end:M,shelf:boolean,blocked:(box:Box3)=>boolean){
  let prev=bounds(profile,start)
  for(let i=1;i<=48;i++){
    const next=bounds(profile,track(start,end,.64+.01*i,shelf))
    if(blocked(prev.union(next).expandByScalar(.004-1e-9)))return false
    prev=next
  }
  return true
}
