import type {Furnishing} from '../../arts-furniture.ts'

const listeners=new WeakMap<Furnishing,Set<()=>void>>()
export function watch(item:Furnishing,fn:()=>void){
  const set=listeners.get(item)??new Set()
  listeners.set(item,set)
  set.add(fn)
  return ()=>{set.delete(fn)}
}
export function edited(item:Furnishing){
  listeners.get(item)?.forEach(fn=>fn())
}

import type {Barrier} from '../../physics.ts'
import type {Prop} from '../../data.ts'
// Pages publish and retire these same barrier objects. Keep the drawing
// inputs rather than reconstructing a seat from its coarse collision box.
export const placements=new WeakMap<Barrier,{prop:Prop,y:number,walls:Barrier[],umbrella:boolean}>()
