import type {Context,Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {roomPoint} from '../environment-state/geometry.ts'
import type {Point} from '../environment-state/local.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {lightingScenes} from '../time-of-day-lighting/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {sessions} from '../world-streaming/ground.ts'
import {registerCost,scope,deferred} from '../performance-budget/index.ts'
import {liveScene} from '../perception/scene.ts'
import {interiors} from '../perception/rooms.ts'
import {cabins} from '../perception/cabins.ts'
import type {Layer,Perception,Vec} from '../perception/index.ts'
import {registry} from './index.ts'
import {world} from './photometry.ts'
import {id,renderBinding} from './renderer.ts'
import {bindMaterials} from './material.ts'
import {staticLights} from './static.ts'
import {controls} from './fixture.ts'

// Match the environment's room and floor test, including the exact surface
// override at a doorway. Never re-enter environment.at() from its own reader.
function fixedRooms(ctx:Context){
  const maps=new WeakMap<HTMLImageElement,ImageData>()
  return (p:Point)=>{
    for(const base of ctx.rooms.live.values())for(const r of base.layers??[base]){
      if(p.y<r.y-.05||p.y>=r.y+r.h)continue
      const [x,z]=r.toRoom([p.x,p.z])
      if(!r.inside(x,z)&&p.surface!==roomPoint(p,r).surface)continue
      const image=ctx.gfx.lights.maps.get(r.l.b.id+'_'+r.level)?.sampler.value.image
      if(!(image instanceof HTMLImageElement))return 0
      let pixels=maps.get(image)
      if(!pixels){
        const canvas=document.createElement('canvas')
        canvas.width=image.width;canvas.height=image.height
        const target=canvas.getContext('2d')!
        target.drawImage(image,0,0)
        pixels=target.getImageData(0,0,image.width,image.height)
        maps.set(image,pixels)
      }
      const [l,t,right,bottom]=r.bounds
      const i=Math.floor((x-l)/(right-l)*pixels.width),j=Math.floor((z-t)/(bottom-t)*pixels.height)
      return (pixels.data[(j*pixels.width+i)*4]??0)/255
    }
    return 0
  }
}
export default {
  id:'night-light-rendering',requires:['time-of-day-lighting','environment-state','performance-budget','perception'],
  setup(ctx){
    const atmosphere=lightingScenes.get(ctx.city),renderer=graphics.get(ctx.gfx)?.renderer
    if(!atmosphere||!renderer)return {}
    const {air,flares}=atmosphere,canvas=renderer.domElement
    const clock=ctx.get<TimeOfDayLighting>('time-of-day-lighting')
    const environment=ctx.get<EnvironmentState>('environment-state')
    const perception=ctx.get<Perception>('perception')
    const scene=renderBinding(ctx.scene,ctx.physics,renderer)
    const atlas=fixedRooms(ctx)
    // Perception owns resident registration. Only borrow its geometric index.
    const floors=interiors({...ctx,people:Object.create(ctx.people,{residentPatron:{value:undefined}})})
    floors.refresh()
    const sight=()=>liveScene(ctx,ctx.clock.current(),cabins,floors.floors)
    let layers:Layer[]|undefined,live=false,controlled=false
    function trace(a:Vec,b:Vec){
      if(layers)return layers
      // Campus lens anchors lie inside the .066 m metal pole. Start on
      // the exposed rim on the side facing the receiver, never below grade.
      const d=Math.hypot(b.x-a.x,b.z-a.z)
      if(d>.067&&ctx.physics.outdoor.grid.at(a.x,a.z)?.some(w=>
        w.r===.066&&w.a[0]===a.x&&w.a[1]===a.z&&a.y>=w.base&&a.y<=w.top)){
        a={x:a.x+(b.x-a.x)*.067/d,y:a.y,z:a.z+(b.z-a.z)*.067/d}
      }
      try{return sight().hits(a,b)}catch(error){
        // Outside a loaded page the terrain may only know surveyed anchors.
        // Keep the source queryable until the streaming transaction publishes.
        if(error instanceof Error&&/^Missing (height|cover) query /.test(error.message))return []
        throw error
      }
    }
    const host=registry({trace,stage:scene.stage,apply:scene.apply,
      invalidate(){if(live)environment.invalidate(id)}})
    const {service}=host
    // WorldStreaming publishes new colliders at ready, then retires outgoing
    // ones synchronously. Re-index after that transaction, before the next draw.
    const stream=sessions.get(ctx.plan)?.world
    if(stream)ctx.onCleanup(stream.on('ready',()=>{
      const generation=stream.current()
      queueMicrotask(deferred(id,()=>{
        if(ctx.signal.aborted||stream.current()!==generation)return
        try{host.refresh()}catch(error){console.warn('Night light barriers',generation?.generation,error)}
      }))
    }))
    ctx.onCleanup(host.stop)
    ctx.onCleanup(scene.suspend)
    const fixtures=staticLights(ctx,service)
    // geometry.site still asks for the fallback even with a live light slot.
    // Its return is discarded in that case. Trace the actual point only once.
    const transport={add:fixtures.add,illumination:()=>0}
    const recording=typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa')
    const adapter=recording?controls(renderer,service,scene,fixtures,value=>{layers=value},()=>clock.at(ctx.player)):undefined
    ctx.onCleanup(registerCost(id,{
      cases:['budget-quad','budget-shops','night-ring-road'],peak:fixtures.rows.length,
      resources:['pools','glows'],batches:['pools','glows'],active:scene.active,
      control(){
        controlled=true
        const restore=scene.control()
        return ()=>{controlled=false;restore();host.project(clock.current())}
      },
      replay(_tick,outputs){
        const sample=outputs as {instant:number,twilight:number}
        if(sample)host.project(sample)
      }
    }))
    const cleanup:(()=>void)[]=[]
    function detach(){
      live=false
      while(cleanup.length)cleanup.pop()!()
    }
    function attach(){
      if(ctx.signal.aborted||live)return
      try{
        const project=(s:ReturnType<TimeOfDayLighting['current']>)=>{
          if(!controlled)scope(id,'project',()=>host.project(s))
        }
        project(clock.current())
        cleanup.push(clock.subscribe(id,project))
        cleanup.push(environment.register(id,'light',(_state,p)=>p?
          scope(id,'reader',()=>({light:Math.max(atlas(p),service.at(p).light)})):undefined))
        cleanup.push(perception.registerScene(e=>e.world===world&&e.revision===0?
          {...sight(),light:p=>environment.at(p).light}:undefined))
        if(adapter)cleanup.push(registerCapture(id,adapter))
        scene.resume()
        cleanup.push(scene.suspend)
        bindMaterials(air,scene.values)
        cleanup.push(()=>bindMaterials(air))
        air.transport=transport
        cleanup.push(()=>{
          air.transport=undefined
          air.bake()
          flares.visible=air.twilight.value>.001
        })
        air.bake()
        flares.visible=false
        live=true
      }catch(error){detach();throw error}
    }
    ctx.onCleanup(detach)
    ctx.onCleanup(()=>adapter?.dispose())
    attach()
    canvas.addEventListener('webglcontextlost',detach)
    ctx.onCleanup(()=>canvas.removeEventListener('webglcontextlost',detach))
    canvas.addEventListener('webglcontextrestored',attach)
    ctx.onCleanup(()=>canvas.removeEventListener('webglcontextrestored',attach))
    return {service,update(){
      if(live&&!controlled)scope(id,'update',()=>{floors.refresh();scene.resources()})
    }}
  }
} satisfies Thing
