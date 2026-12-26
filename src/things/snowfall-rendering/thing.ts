import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bridge,links} from '../game-clock/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {lightingScenes} from '../time-of-day-lighting/thing.ts'
import {requireValid,type EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {WindField} from '../wind-field/index.ts'
import {windQA} from '../wind-field/thing.ts'
import {publish,probe} from './index.ts'
import type {Status} from '../sky-and-atmosphere/recovery.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import {detached} from '../night-light-rendering/fixture.ts'
import {readback} from './readback.ts'
import {bind} from './bind.ts'

const handles=new WeakMap<object,object>()
export const snowQA=(city:object)=>handles.get(city)
const generations=new WeakMap<object,number>()
export default {
  id:'snowfall-rendering',requires:['environment-state','weather-system','wind-field','time-of-day-lighting',
    'night-light-rendering','sky-and-atmosphere'],
  setup(ctx){
    const env=ctx.get<EnvironmentState>('environment-state'),weather=ctx.get<WeatherSystem>('weather-system')
    const wind=ctx.get<WindField>('wind-field'),scene=lightingScenes.get(ctx.city)
    const sky=ctx.get<{subscribe:(fn:(s:Status)=>void)=>()=>void}>('sky-and-atmosphere')
    let optical=false
    if(sky)ctx.onCleanup(sky.subscribe(s=>{optical=s.mode!=='original'}))
    const lights=ctx.get<NightLights>('night-light-rendering')
    const canvas=graphics.get(ctx.gfx)?.renderer.domElement
    let binding:ReturnType<typeof bind>|undefined,lost=false,enabled=true
    const errors:string[]=[]
    const clock=bridge(ctx.city)?.service,link=links.get(ctx.city)
    // The time slider projects a future instant before the clock commits.
    // Duty, scenario and recording clocks have their own accepted projections.
    const run=publish(env,weather,wind,()=>!!binding&&optical,()=>!!clock&&!!link&&!link.qa&&!link.duty&&!link.scenario&&
      link.weather.choice.minute!==undefined&&clock.now().instant!==env.current().instant)
    ctx.onCleanup(run.stop)
    function release(){binding?.release();binding=undefined}
    ctx.onCleanup(release)
    let generation=generations.get(ctx.gfx)??0
    function attach(inject=false){
      if(!scene||lost||!enabled||ctx.signal.aborted||binding)return
      const token=++generation
      generations.set(ctx.gfx,token)
      try{
        if(inject)throw Error('Injected attach failure')
        binding=bind(scene,ctx.rooms,env,run.service,token,message=>{
          if(token!==generation||ctx.signal.aborted)return
          errors.push(message)
          release()
        })
      }catch(error){errors.push(String(error))}
    }
    function lose(){lost=true;release()}
    function restore(){lost=false;attach()}
    canvas?.addEventListener('webglcontextlost',lose,{signal:ctx.signal})
    canvas?.addEventListener('webglcontextrestored',restore,{signal:ctx.signal})
    attach()
    const qa=windQA(ctx.city)
    if(scene&&qa&&links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const {geometry,material}=scene.drops
      let start=env.current().instant,elapsed=0,preset='',late:(()=>void)|undefined
      function prepare(raw:unknown){
        requireValid(typeof raw==='string'&&['F','B','W','N','R','D'].includes(raw))
        return preset=raw
      }
      function reset(value:string){
        ctx.signal.throwIfAborted()
        prepare(value)
        start=env.current().instant
        elapsed=0
        if(binding){binding.state.mute=false;binding.state.detail='automatic'}
      }
      function trace(){
        ctx.signal.throwIfAborted()
        const {seeds,fallingWind}=geometry.attributes
        const {snowpack,wetness,time}=material.uniforms
        return {reading:run.service.current(),preset,generation,elapsed,phase:time.value,snowpack:snowpack.value,
          lighting:binding?.state.lighting??false,wetness:wetness.value,subscriptions:1,assets:0,errors:[...errors],instances:binding?.state.instances??0,
          draws:binding?.state.draws??0,seeds:seeds.count,bytes:[seeds.array.byteLength,fallingWind?.array.byteLength??0],
          receipts:qa!.trace().receipts.filter(r=>(r as {owner:string}).owner==='snowfall-rendering')}
      }
      const api={...run.service,trace,probe,
        lamp(id:string){
          ctx.signal.throwIfAborted()
          const {sources,twilight}=lights.current()
          const source=sources.find(s=>s.owner==='air'&&s.id===id)
          requireValid(source)
          const {x,y,z}=source.position
          const take=(window as unknown as {__take:{seed:number}}).__take,seed=take.seed
          try{
            const samples=['open','wall','clear','range'].map(kind=>{
              const position=kind==='range'?{x,y:y-source.rangeM,z}:{x:x+1,y:y-2,z}
              const renderer=graphics.get(ctx.gfx)!.renderer
              const light=detached(renderer,[source],{position,
                layers:kind==='wall'||kind==='clear'?[{id:'panel',kind}]:[]})
              return {kind,light,flake:readback(renderer,{twilight,light:light.shader,rate:4,temperature:-1})}
            })
            return {count:sources.length,twilight,candela:source.effectiveCandela,samples}
          }finally{take.seed=seed}
        },
        readback(input:Parameters<typeof readback>[1]){
          ctx.signal.throwIfAborted()
          const take=(window as unknown as {__take?:{seed:number}}).__take,seed=take?.seed
          try{return readback(graphics.get(ctx.gfx)!.renderer,input)}
          finally{if(take&&seed!==undefined)take.seed=seed}
        },
        reset(value:string){
          requireValid(value===preset)
          qa.stepTo(start)
          reset(value)
        },
        stepTo(ms:number){
          ctx.signal.throwIfAborted()
          requireValid(Number.isSafeInteger(ms)&&ms>=elapsed&&ms<=30000)
          if(ms!==elapsed)qa.stepTo(start+ms)
          elapsed=ms
        },
        mute(on:boolean){requireValid(typeof on==='boolean'&&binding);binding.state.mute=on},
        detail(mode:string){
          requireValid(['full','automatic','constrained','flight'].includes(mode)&&binding)
          binding.state.detail=mode
        },
        fault(stage:string){
          ctx.signal.throwIfAborted()
          if(stage==='late'){late?.();return}
          if(stage==='restore'){restore();return}
          if(stage==='loss'){
            const pending=generation
            late=()=>{if(!lost&&generation===pending)release()}
            lose()
            return
          }
          requireValid(stage==='attach')
          const token=generation
          late=()=>{if(token===generation)release()}
          release();attach(true)
        },
        stop(){enabled=false;release()},
        restart(){ctx.signal.throwIfAborted();enabled=true;attach()}
      }
      handles.set(ctx.city,api)
      ctx.onCleanup(()=>handles.delete(ctx.city))
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,{prepare,async ready(name){
        requireValid(name==='bound'&&binding)
        reset(preset)
      },observe:trace,dispose(){late=undefined;if(binding)binding.state.mute=false}}))
    }
    return {service:run.service}
  }
} satisfies Thing
