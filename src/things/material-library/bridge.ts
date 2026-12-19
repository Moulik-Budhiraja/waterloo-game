import type {Graphics} from '../../graphics.ts'
import type {PerspectiveCamera,WebGLRenderer} from 'three'
export const graphics=new WeakMap<Graphics,{renderer:WebGLRenderer,camera?:PerspectiveCamera,qa?:unknown}>()
