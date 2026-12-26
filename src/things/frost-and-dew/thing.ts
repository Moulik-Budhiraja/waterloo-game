import type {Thing,Context} from '../feature-modules/index.ts'
import {freeze,type Environment,type EnvironmentState} from '../environment-state/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {campus,type Ephemeris} from '../sun-moon-ephemeris/index.ts'
import type {SurfaceWeather,Hit} from '../surface-weather-layer/service.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {accepts,commit,minute,season,type Conditions,type Morning} from './history.ts'
import {contains} from './light.ts'
import {field} from './field.ts'

const id='frost-and-dew'
const controls=new WeakMap<object,ReturnType<typeof install>['qa']>()
export const morningQA=(city:object)=>controls.get(city)
type Notice={revision:number,instant:number,keys:string[],fields:string[]}
function weather(s:Environment):Conditions{
  const {celsius,wind,cloud,humidityPct,precipitation,rateMmH}=s
  return {celsius,wind,cloud,humidityPct,precipitation,rateMmH,
    solid:s.origins.snowDepthM!=='pin'&&s.snowDepthM>0||s.origins.ice!=='pin'&&s.ice>0}
}
function install(ctx:Context){
  const clock=ctx.get<GameClock>('game-clock'),env=ctx.get<EnvironmentState>('environment-state')
  const layer=ctx.get<SurfaceWeather>('surface-weather-layer'),sky=ctx.get<Ephemeris>('sun-moon-ephemeris')
  const thermal=ctx.get<Comfort>('temperature-and-comfort')
  const grid=field(ctx,env,layer,sky,thermal)
  ctx.onCleanup(grid.stop)
  const listeners=new Map<string,(event:Notice)=>void>()
  const live=()=>ctx.signal.throwIfAborted()
  let revision=0,dirty=true,geometry=true,failed=false
  let saved=accepts(ctx.saved)?structuredClone(ctx.saved):undefined
  let trial:Morning|undefined,visible:Morning|undefined
  function start(instant:number):Morning{
    const {month,date}=clock.at(instant)
    const sunrise=sky.day(campus,date).sunrise[0]?.instant
    const rise=sunrise?Math.ceil(sunrise/minute)*minute:0
    return {month,rise,instant,rows:[],inferred:false}
  }
  function publish(next:Morning){
    live()
    if(failed)throw Error('Morning binding unavailable')
    grid.publish(next)
    geometry=false
    visible=next
    const notice=freeze({revision:++revision,instant:next.instant,keys:['ground/arts-quad'],fields:['frost','dew','L']})
    for(const [key,fn] of [...listeners])if(listeners.get(key)===fn)try{fn(notice)}catch{console.warn(id,'listener',key)}
  }
  function update(){
    if(trial||!dirty||failed)return
    const s=env.current(),instant=s.instant
    const now=start(instant)
    const next=saved?.rise===now.rise?structuredClone(saved):now
    if(geometry)grid.invalidate()
    const previous=next.rows.at(-1)?.input,w=weather(s)
    // Continuous fronts are held to the minute. Abrupt phase and pin
    // changes are effective immediately, including a paused replacement.
    const abrupt=geometry||!previous||previous.precipitation!==w.precipitation||previous.solid!==w.solid||
      s.origins.celsius==='pin'||s.origins.wind==='pin'||s.origins.cloud==='pin'||s.origins.humidityPct==='pin'
    const t=Math.floor(instant/minute)*minute
    const observed=abrupt||t>next.instant||instant<next.instant?grid.observe(next,instant,w):previous
    if(!abrupt&&t>next.instant&&t<instant&&instant-next.instant<=minute)commit(next,t,observed)
    commit(next,instant,observed)
    dirty=false
    if(!visible||geometry||next.rows.length||visible.rows.length||visible.rise!==next.rise)publish(next)
    if(instant===clock.now().instant){
      const changed=next.rows.length!==saved?.rows.length||saved?.rise!==next.rise
      saved=next
      if(changed)ctx.checkpoint()
    }
  }
  ctx.onCleanup(layer.subscribe(id,event=>{
    dirty=true
    if(event.changed.includes('geometry'))geometry=true
  }))
  update()
  type Face=NonNullable<ReturnType<SurfaceWeather['sample']>>
  function read(hit:Pick<Face,'world'|'class'|'level'|'E'>){
    const [x,y,z]=hit.world
    if(hit.level!=='ground'||hit.class!==1||!contains(x,z))return
    return grid.sample({x,y,z})
  }
  ctx.onCleanup(layer.contribute(id,'frost',hit=>{
    const value=read(hit)
    if(!value)return null
    const [x,,z]=hit.world,r=Math.hypot(x-48,z-40)
    if(r>=16)return null
    const t=Math.max(0,(r-9)/7)
    return value.frost+(hit.frost-value.frost)*t*t*(3-2*t)
  },{fullField:true}))
  function sample(p:Hit){
    live()
    const hit=layer.sample(p)
    if(!hit||!visible)return null
    const value=read(hit)
    if(!value)return null
    return freeze({...hit,...value,revision,instant:visible.instant,inferred:value.inferred||hit.exposure==='unknown'})
  }
  async function ready(keys:string[]=[],version?:number){
    live()
    await layer.ready(keys)
    live();update()
    if(failed||version!==undefined&&revision!==version)throw Error('Stale morning field')
    return revision
  }
  const service={sample,ready,subscribe(owner:string,fn:(event:Notice)=>void){
    live()
    if(!owner||listeners.has(owner)||typeof fn!=='function')throw Error('Invalid morning subscription')
    listeners.set(owner,fn)
    return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
  }}
  function receive(value:unknown){
    if(!accepts(value))throw RangeError('Invalid morning snapshot')
    const next=structuredClone(value)
    if(!next.rows.length&&visible?.rise!==next.rise)throw RangeError('Unrelated morning')
    publish(next);trial=next
    return revision
  }
  function reset(changes:Partial<Conditions>={}){
    const s=env.current(),m=start(s.instant)
    commit(m,m.rise-60*minute,{...weather(s),...changes})
    return receive(m)
  }
  function step(seconds:number,changes:Partial<Conditions>={}){
    if(!trial||!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid morning step')
    const m=structuredClone(trial)
    commit(m,m.instant+Math.round(1000*seconds),{...weather(env.current()),...m.rows.at(-1)?.input,...changes})
    return receive(m)
  }
  const qa={...service,reset,receive,season,log:()=>structuredClone(visible),
    force:(changes:Partial<Conditions>)=>step(0,changes),advance:(seconds:number)=>seconds?step(seconds):revision,
    history(from:number,to:number,input:Conditions){
      const m=start(from);commit(m,from,input);commit(m,to,input);return receive(m)
    },
    readback(p:Hit,light?:number){live();return grid.read(graphics.get(ctx.gfx)!.renderer,p.x,p.z,light)},
    record(view:string){return {view,revision,history:structuredClone(visible)}},
    detail(mode:string){return {mode,bytes:8192}},
    fault(kind:string){failed=kind!=='recover';if(!failed){dirty=geometry=true;update()}},
    stop(){if(!trial)return;trial=undefined;dirty=geometry=true;update()}}
  return {qa,service,update,save:()=>structuredClone(saved),teardown(){listeners.clear();controls.delete(ctx.city)}}
}
export default {
  id:'frost-and-dew',version:1,scope:'world',accepts,
  requires:['surface-weather-layer','temperature-and-comfort','vehicle-framework','game-clock','environment-state','sun-moon-ephemeris'],
  setup(ctx){
    const instance=install(ctx)
    if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      controls.set(ctx.city,instance.qa)
    return instance
  }
} satisfies Thing
