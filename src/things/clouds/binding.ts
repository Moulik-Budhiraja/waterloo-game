import type {Texture,WebGLRenderer} from 'three'
import type {Model} from '../sky-and-atmosphere/transport.ts'
import type {Base} from '../sky-and-atmosphere/layers.ts'
import type {Uniforms} from './shader.ts'

export type Binding={map:{value:Texture|null},uniforms:Uniforms,version:()=>string,bind:(base:Base,model:Model)=>boolean}
export const bindings=new WeakMap<WebGLRenderer,Binding>()
