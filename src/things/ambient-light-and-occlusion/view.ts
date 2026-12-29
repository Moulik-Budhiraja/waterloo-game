import type {PerspectiveCamera,Scene,SkinnedMesh} from 'three'
import type {Lens} from '../../lens.ts'
import type {LightingSample} from '../time-of-day-lighting/index.ts'

export type Draw=((world:Scene,lens:Lens,camera:PerspectiveCamera,draw:(local?:boolean)=>void,sample?:LightingSample)=>void)&{prepare?:(world:Scene|SkinnedMesh,lens:Lens)=>void}
export const views=new WeakMap<object,Draw>()
export function ambientView(city:object,...args:Parameters<Draw>){
  const view=views.get(city)
  if(view)view(...args)
  else args[3]()
}

export function prepareReflection(city:object,world:Scene|SkinnedMesh,lens:Lens){
  views.get(city)?.prepare?.(world,lens)
}
