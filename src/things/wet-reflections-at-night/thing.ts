import {packed} from './packed.ts'
import {source} from '../night-light-rendering/photometry.ts'
import {census} from './census.ts'
import {flightChecks} from './flight.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {Publication} from './publication.ts'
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
    const publication=new Publication(wetActive)
    const eligible=(s:ReturnType<NightLights['current']>['sources'][number])=>lamp(s,ctx.ground)
    const views=new Set(['player'])
    let generation=0,film=0,environment=0,settings:Settings={}
    function bind(live:boolean){
      state.live=live
      // Three reuses a cached program on restart without onBeforeCompile.
      // Compiled material identities remain valid until disposal or context loss.
      if(renderer?.getContext().isContextLost())state.bound.clear()
      for(const material of state.materials)material.needsUpdate=true
      generation++
    }
    publication.start()
    const lost=()=>publication.stage()('context lost')
    const restored=()=>{if(publication.live){bind(true);publication.stage()()}}
    const canvas=renderer?.domElement
    canvas?.addEventListener('webglcontextlost',lost)
    canvas?.addEventListener('webglcontextrestored',restored)
    ctx.onCleanup(()=>{
      canvas?.removeEventListener('webglcontextlost',lost)
      canvas?.removeEventListener('webglcontextrestored',restored)
      publication.stop()
    })
    bind(true)
    ctx.onCleanup(()=>{bind(false);views.clear()})
    // A callback for an earlier owner batch must not re-enable the stage.
    function changed(){generation++;publication.generation++}
    ctx.onCleanup(lights.subscribe(id,changed))
    ctx.onCleanup(coating.subscribe(id,event=>{film=event.revision;changed()}))
    ctx.onCleanup(ambient.subscribe(id,value=>{environment=value;changed()}))
    function status(viewId:string){
      if(!views.has(viewId))return null
      const {revision,instant,twilight,sources}=lights.current()
      return Object.freeze({generation,revision,instant,twilight,film,environment,geometry:ctx.ground.surfaces?.revision??0,
        bound:state.live?state.bound.size:0,sources:sources.filter(eligible).length,
        missing:state.materials.size-(state.live?state.bound.size:0),
        failure:publication.failure??(!state.live||renderer?.getContext().isContextLost()?'renderer unavailable':null)})
    }
    if(renderer&&typeof window!=='undefined'&&'__take' in window&&
      ['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      function prepare(value:unknown={}){
        settings=structuredClone(value) as Settings
        wetActive.value=settings.mode==='control'||publication.failure?0:1
        wetVisibility.value=settings.isolate?1:-1
        for(const view of settings.views??[])views.add(view)
        generation++
        return settings
      }
      let held:ReturnType<Publication['stage']>|undefined
      ctx.onCleanup(()=>{flightChecks.delete(ctx.ground)})
      const qa={prepare,status,
        flight(value:boolean){if(value)flightChecks.add(ctx.ground);else flightChecks.delete(ctx.ground)},
        census:()=>census(ctx.ground.surfaces!,ctx.plan.data,lights,async()=>{await coating.ready([])}),
        fault(action:'hold'|'fail'|'stop'|'restart'|'deliver'){
          generation++
          switch(action){
            case 'hold':held=publication.stage();break
            case 'fail':publication.stage()('upload failed');break
            case 'stop':publication.stop();if(state.live)bind(false);break
            case 'restart':publication.start();if(!state.live)bind(true);break
            case 'deliver':return held?.()??false
          }
          return status('player')
        },
        packed(key:string,eye:number[],point:number[],normal:number[],centre=false){
          const row=lights.current().sources.find(s=>s.key===key)
          if(!row)throw Error('Missing source '+key)
          const test=centre?source(row.owner,{...row,position:{x:6,y:2,z:0}},1):row
          return packed(renderer,test,eye,point,normal)
        },
        sources(){
          return lights.current().sources.filter(eligible).map(s=>({key:s.key,face:s.face??'lamp',
            enabled:s.effectiveCandela>0,samples:s.samples,visibility:s.visibility??null}))
        },
        async ready(name:string){
          if(name==='failed'&&publication.failure)return
          if(name!=='applied'||publication.failure)throw Error('Unknown reflection gate')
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
            lamps:nearby.filter(eligible).map(({key,position,candela,rangeM,tint})=>({key,position,candela,rangeM,tint}))}
        },
        witness:(input:Witness=settings.witness??{})=>witness(renderer,input),
        observe:()=>status('player'),dispose:()=>{held=undefined;prepare();views.clear();views.add('player')}}
      const host=window as Window & {wetReflectionQA?:typeof qa}
      host.wetReflectionQA=qa
      ctx.onCleanup(registerCapture(id,qa))
      ctx.onCleanup(()=>{qa.dispose();delete host.wetReflectionQA})
    }
    return {service:Object.freeze({status})}
  }
} satisfies Thing
