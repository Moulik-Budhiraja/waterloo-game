import {Mesh,MeshLambertMaterial,type Scene} from 'three'
import type {Air} from '../../horizon.ts'
import type {Rendering} from './renderer.ts'
import {receiver} from './material.ts'

// Travel may have more than one sheet in flight. Never keep a sheet or
// a destination ticket alive. Only borrow the active city's committed buffers
// during the synchronous draw selected by the trip's own generation guard.
const views=new WeakMap<object,{lights:Rendering,air:Air}>()
export function bindViews(city:object,lights:Rendering,air:Air){
  const binding={lights,air}
  views.set(city,binding)
  return ()=>{if(views.get(city)===binding)views.delete(city)}
}
export function drawNight(city:object,scene:Scene,twilight:number|undefined,draw:()=>void){
  const binding=views.get(city)
  if(!binding||twilight===undefined)return draw()
  const {lights,air}=binding
  lights.view(scene,twilight,()=>{
    for(const o of scene.children){
      if(o instanceof Mesh&&o.material instanceof MeshLambertMaterial)receiver(air,o.material,'flight')
    }
    draw()
  })
}
