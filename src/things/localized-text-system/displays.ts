import type {Texture} from 'three'
import type {Sky} from '../../weather.ts'
import {copy,type StaticKey} from './screen.ts'

export const skyText:Record<Sky,StaticKey>={
  Clear:'weather.sky.clear','Partly cloudy':'weather.sky.partly',Overcast:'weather.sky.cloudy',
  Fog:'weather.sky.fog',Rain:'weather.sky.rain',Snow:'weather.sky.snow'
}
export function skyLabel(id:string){
  return Object.hasOwn(skyText,id)?copy(skyText[id as Sky]):id
}

// A texture owns its painter. A catalogue change can repaint the last facts
// while paused without advancing clocks or retaining unloaded rooms.
const painters=new Set<WeakRef<()=>void>>()
const live=new WeakMap<Texture,()=>void>()
export function display(texture:Texture,paint:()=>void){
  const weak=new WeakRef(paint)
  painters.add(weak)
  function dispose(){
    painters.delete(weak)
    texture.removeEventListener('dispose',dispose)
    // Keep the callback reachable only for the lifetime of the texture.
    live.delete(texture)
  }
  live.set(texture,paint)
  texture.addEventListener('dispose',dispose)
}
export function refreshDisplays(){
  for(const weak of painters){
    const paint=weak.deref()
    if(paint)paint()
    else painters.delete(weak)
  }
}
