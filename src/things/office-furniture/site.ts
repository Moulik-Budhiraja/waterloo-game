import type {Object3D} from 'three'
import type {Physics} from '../../physics.ts'
import {officePoint,officeYaw,officeSill} from '../../west-office-plan.ts'
import {bounds} from '../../geo.ts'

export const positions=[.801,3.259]
export const floor=officeSill+.014
export const sites=new WeakMap<Physics,ReturnType<typeof mount>>()
export function mount(physics:Physics,legacy:Object3D){
 const bar=physics.outdoor
 function pair(active:boolean){
  return positions.flatMap(v=>bar.box(...officePoint(active?14.008:13.758,v),active?.68:.86,active?.68:.77,officeYaw,
   active?floor:officeSill-.036,active?1.03:.854,active))
 }
 const original=pair(false)
 let sides=original,current:Object3D|undefined
 function remove(){
  for(const side of sides){
   const [x,z,u,v]=bounds([side.a,side.b]),grid=bar.grid,r=side.r+.65
   for(let i=Math.floor((x-r)/grid.size);i<=Math.floor((u+r)/grid.size);i++)
    for(let j=Math.floor((z-r)/grid.size);j<=Math.floor((v+r)/grid.size);j++){
     const cell=grid.cells.get(i*16384+j),k=cell?.indexOf(side)
     if(cell&&k!==undefined&&k>=0)cell.splice(k,1)
    }
  }
 }
 return {legacy,swap(next?:Object3D){
  if(next===current)return
  current?.removeFromParent()
  remove()
  if(next){
   legacy.parent!.add(next)
   sides=pair(true)
  }else{
   sides=original
   for(const side of sides)bar.grid.addBox(side,bounds([side.a,side.b]),side.r+.65)
  }
  current=next;legacy.visible=!next
 },active:()=>!!current}
}
