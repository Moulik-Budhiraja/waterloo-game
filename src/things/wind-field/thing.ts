import type {Context,Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {bridge,links} from '../game-clock/thing.ts'
import type {GameClock} from '../game-clock/index.ts'
import {requireValid,type EnvironmentState} from '../environment-state/index.ts'
import {id,install} from './index.ts'
import {bind} from './motion.ts'
import {sandbox} from './sandbox.ts'
import {integer} from '../game-clock/calendar.ts'
import {windPlans} from './walls.ts'
import {fixture} from './field.ts'

const generations=new WeakMap<object,number>()
const probes=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const windQA=(city:object)=>probes.get(city)

function display(ctx:Context,env:EnvironmentState,run:ReturnType<typeof install>){
  let motion:ReturnType<typeof bind>|undefined,lost=false,enabled=true
  const release=()=>{motion?.release();motion=undefined}
  const attach=()=>{
    if(lost||!enabled||motion||ctx.signal.aborted)return
    motion=bind(ctx.gfx,run.service,()=>env.current().revision,ctx.camera)
    motion.update(ctx.player.elapsed,true)
  }
  ctx.onCleanup(release)
  const canvas=graphics.get(ctx.gfx)?.renderer.domElement
  canvas?.addEventListener('webglcontextlost',()=>{lost=true;release()},{signal:ctx.signal})
  canvas?.addEventListener('webglcontextrestored',()=>{lost=false;attach()},{signal:ctx.signal})
  attach()
  return {
    set(on:boolean){
      if(on===enabled)return
      enabled=on
      if(on){run.attach();attach()}else{release();run.disconnect()}
    },
    reset:()=>motion?.reset(),
    step:(time:number)=>motion?.update(time,true),
    receipts:()=>motion?.receipts()??[],
    resources:()=>motion?.resources()??{buffers:0,bindings:0}
  }
}

// Owners without a production emitter are deliberately separate from the
// installed readers. Steam and spray are additional transport effects.
export const absent=['wind-blown-debris','fallen-leaves','windstorm-damage','blowing-snow-and-drifts',
  'airborne-seeds-and-petals','fire-light-and-smoke','street-litter','trick-throws']
export const installed=['tree-framework','rain-rendering','snowfall-rendering','clouds','water-surface-weather',
  'foundation-shrubs','naturalized-meadows','wetland-vegetation','flagpoles','lawn-grass-system']

function controls(ctx:Context,env:EnvironmentState,run:ReturnType<typeof install>,view:ReturnType<typeof display>){
  const generation=(generations.get(ctx.gfx)??0)+1
  generations.set(ctx.gfx,generation)
  const clock=bridge(ctx.city)!.api,weather=links.get(ctx.city)!.weather
  const detached=new Set<ReturnType<typeof sandbox>>()
  let params=fixture(),start=env.current().instant,phase=ctx.player.elapsed,detail='automatic',pinned=false
  const live=()=>ctx.signal.throwIfAborted()
  const points=()=>params.points.map(({id,...p})=>({id,...run.service.sample(p)}))
  function stepTo(t:number){
    live()
    // Round only the publication instant. Keep equal simulation substeps
    // at capture cadence, including the 16/17 ms integer clock alternation.
    const previous=env.current().instant
    integer(t)
    const seconds=(ms:number)=>{
      const delta=(ms-start)/1000,tick=Math.round(delta*60)/60
      return Math.abs(tick-delta)<.000501?tick:delta
    }
    const from=seconds(previous),to=seconds(t)
    const n=t<previous||t-previous>30000?1:Math.max(1,Math.ceil((to-from)*60-1e-8))
    if(t<previous||t-previous>30000)view.reset()
    for(let i=1;i<=n;i++){
      clock.pin(previous+Math.round((t-previous)*i/n),weather.choice.sky!)
      pinned=true
      view.step(phase+from+(to-from)*i/n)
    }
  }
  function trace(){
    live()
    const {current,failures}=env.trace()
    return {generation,detail,instant:current.instant,revision:current.revision,city:current.wind,mean:run.current().mean,
      points:points(),receipts:view.receipts(),absent:[...absent],installed:[...installed],failures,resources:{...run.stats(),...view.resources()}}
  }
  function prepare(raw:unknown={}){
    live()
    params=run.prepare(raw)
    view.reset()
    start=env.current().instant
    phase=ctx.player.elapsed
    return params
  }
  function enabled(on:boolean){
    live()
    requireValid(typeof on==='boolean')
    if(!!run.stats().registrations===on)return
    // A take freezes the environment's slot list. Renew it around a
    // comparison so even a previously cached hoist sees the new list.
    const {held,pins,local}=env.trace()
    if(held)env.release()
    view.set(on)
    if(held){env.capture(pins,local);env.refresh()}
    view.step(phase+(env.current().instant-start)/1000)
  }
  function dispose(){for(const child of detached)child.dispose();detached.clear()}
  function reset(){
    live()
    if(pinned){clock.unpin();pinned=false}
    detail='automatic'
    dispose()
    enabled(true)
    const {held,pins,local}=env.trace()
    if(held)env.capture(pins,local)
    prepare()
    view.step(phase)
  }
  const qa={...run.service,trace,stepTo,reset,
    forceDetail(mode:string){
      live()
      requireValid(['automatic','constrained','full','flight'].includes(mode))
      detail=mode // All four modes retain the full field and vertex paths.
    },
    enabled,
    sandbox(t=env.current().instant,blocks=windPlans.get(ctx.plan)??ctx.plan?.data.blocks){
      live()
      const child=sandbox(t,blocks)
      detached.add(child)
      return {...child,dispose(){child.dispose();detached.delete(child)}}
    }}
  return {qa,dispose,
    capture:{prepare,async ready(name:string){
      live()
      requireValid(name==='published')
      start=env.current().instant
      phase=ctx.player.elapsed
      view.reset()
      view.step(phase)
      points()
      requireValid(run.stats().ready&&!env.trace().failures.includes(id))
    },observe:trace,dispose(){if(!ctx.signal.aborted)reset()}}}
}

export default {
  id:'wind-field',requires:['feature-modules','game-clock','environment-state'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),env=ctx.get<EnvironmentState>('environment-state')
    const run=install(clock,env,windPlans.get(ctx.plan)??ctx.plan?.data.blocks)
    ctx.onCleanup(run.stop)
    const view=display(ctx,env,run)
    if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const {qa,dispose,capture}=controls(ctx,env,run,view)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>{dispose();probes.delete(ctx.city)})
      if('__take' in window)ctx.onCleanup(registerCapture(id,capture))
    }
    return {service:run.service}
  }
} satisfies Thing
