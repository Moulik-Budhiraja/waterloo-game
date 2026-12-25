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
