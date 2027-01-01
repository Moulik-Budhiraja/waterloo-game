import type {Context} from '../feature-modules/index.ts'
import {liveScene} from '../perception/scene.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {transmission} from '../surface-weather-layer/film.ts'

// Use the same committed collision index as environment-state. Never consult
// a camera shadow map, a transient actor or an unloaded terrain sample.
export function shade(ctx:Context){
  const woods=forests.get(ctx.city)
  const loaded=Object.create(ctx,{ground:{value:Object.create(ctx.ground,{
    at:{value:(x:number,z:number)=>ctx.ground.known(x,z)?ctx.ground.at(x,z):-Infinity}
  })}})
  const cache=new Map<string,number>()
  let scene:ReturnType<typeof liveScene>|undefined
  const reset=()=>{cache.clear();scene=undefined}
  function trace(world:readonly number[],sun:readonly number[]){
    const [x,y,z]=world,[east,up,south]=sun
    if(up<=0)return 0
    const key=[x,y,z,east,up,south].join('/')
    const value=cache.get(key)
    if(value!==undefined)return value
    const start={x,y:y+.01,z},distance=Math.min(160,Math.max(1,160-y)/up)
    const end={x:x+distance*east,y:start.y+distance*up,z:z+distance*south}
    scene??=liveScene(loaded,ctx.clock.current())
    let V=1
    const panes=new Set<string>()
    for(const layer of scene.hits(start,end)){
      if(layer.kind==='open'||layer.kind==='panel'||layer.kind==='person')continue
      if(layer.kind==='clear'||layer.kind==='tinted'){
        if(!panes.has(layer.id))V*=.75
        panes.add(layer.id)
      }else{V=0;break}
    }
    if(V&&woods)for(const tree of woods.grid.around(x,z,Math.min(distance,Math.max(0,40-y)/up)+16)){
      const t=(tree.y+tree.h*.5-start.y)/up
      if(t>0&&t<distance)V*=transmission({x:x+t*east,y:start.y+t*up,z:z+t*south},[tree])
    }
    if(cache.size>8192)cache.clear()
    cache.set(key,V)
    return V
  }
  return {trace,reset}
}
