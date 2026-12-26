import type {Thing} from '../feature-modules/index.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {binding} from './stage.ts'
import {lamp} from './kernel.ts'
import {witness,type Witness} from './witness.ts'

type Ambient={subscribe(owner:string,listener:(revision:number)=>void):()=>void}
type Settings={mode?:'active'|'control',isolate?:boolean,views?:string[],witness?:Witness}
const id='wet-reflections-at-night'
export default {
  id:'wet-reflections-at-night',
  requires:['surface-weather-layer','night-light-rendering','ambient-light-and-occlusion'],
  setup(ctx){
    const lights=ctx.get<NightLights>('night-light-rendering')
    const coating=ctx.get<SurfaceWeather>('surface-weather-layer')
    const ambient=ctx.get<Ambient>('ambient-light-and-occlusion')
    const state=binding(ctx.gfx),renderer=graphics.get(ctx.gfx)?.renderer
    const {wetActive,wetVisibility}=state.uniforms
    const views=new Set(['player'])
    let generation=0,film=0,environment=0,settings:Settings={}
    function bind(live:boolean){
      state.live=live
      state.bound.clear()
      for(const material of state.materials)material.needsUpdate=true
      generation++
    }
    bind(true)
    ctx.onCleanup(()=>{bind(false);views.clear()})
    ctx.onCleanup(lights.subscribe(id,()=>generation++))
    ctx.onCleanup(coating.subscribe(id,event=>{film=event.revision;generation++}))
    ctx.onCleanup(ambient.subscribe(id,value=>{environment=value;generation++}))
    function status(viewId:string){
      if(!views.has(viewId))return null
      const {revision,instant,twilight,sources}=lights.current()
      return Object.freeze({generation,revision,instant,twilight,film,environment,geometry:ctx.ground.surfaces?.revision??0,
        bound:state.bound.size,sources:sources.filter(lamp).length,
        missing:state.materials.size-state.bound.size,
        failure:!state.live||renderer?.getContext().isContextLost()?'renderer unavailable':null})
    }
    if(renderer&&typeof window!=='undefined'&&'__take' in window&&
      ['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      function prepare(value:unknown={}){
        settings=structuredClone(value) as Settings
        wetActive.value=settings.mode==='control'?0:1
        wetVisibility.value=settings.isolate?1:-1
        for(const view of settings.views??[])views.add(view)
        generation++
        return settings
      }
      const qa={prepare,status,
        async ready(name:string){
          if(name!=='applied')throw Error('Unknown reflection gate')
          film=await coating.ready([])
          if(ctx.signal.aborted||renderer.getContext().isContextLost())throw Error('Reflection binding unavailable')
        },
        ground(x:number,z:number){
          const hit=ctx.ground.surfaces?.groundAt(x,z)
          if(!hit)throw Error('Missing ground')
          const {y,normal,code,part,triangle}=hit
          const sample=coating.sample({x,y,z,normal,code,part,triangle})
          if(!sample)throw Error("No coating at target")
          const {wetness,ice,frost,snowDepthM}=sample
          const nearby=lights.query({min:{x:x-24,y:y-24,z:z-24},max:{x:x+24,y:y+24,z:z+24}},'waterloo')
          return {point:[x,y,z],normal:normal.toArray(),code,part,triangle,wetness,ice,frost,snowDepthM,
            lamps:nearby.filter(lamp).map(({key,position,candela,rangeM,tint})=>({key,position,candela,rangeM,tint}))}
        },
        witness:(input:Witness=settings.witness??{})=>witness(renderer,input),
        observe:()=>status('player'),dispose:()=>{prepare();views.clear();views.add('player')}}
      const host=window as Window & {wetReflectionQA?:typeof qa}
      host.wetReflectionQA=qa
      ctx.onCleanup(registerCapture(id,qa))
      ctx.onCleanup(()=>{qa.dispose();delete host.wetReflectionQA})
    }
    return {service:Object.freeze({status})}
  }
} satisfies Thing
