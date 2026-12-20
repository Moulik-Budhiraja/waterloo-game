import type {PerspectiveCamera,Scene} from 'three'
import type {Lens} from '../../lens.ts'
import type {LightingSample} from '../time-of-day-lighting/index.ts'

export type Draw=(world:Scene,lens:Lens,camera:PerspectiveCamera,draw:()=>void,sample?:LightingSample)=>void
export const views=new WeakMap<object,Draw>()
export function ambientView(city:object,...args:Parameters<Draw>){
  const view=views.get(city)
  if(view)view(...args)
  else args[3]()
}
