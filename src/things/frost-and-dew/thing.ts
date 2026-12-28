import type {Thing,Context} from '../feature-modules/index.ts'
import {freeze,type Environment,type EnvironmentState} from '../environment-state/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {campus,type Ephemeris} from '../sun-moon-ephemeris/index.ts'
import type {SurfaceWeather,Hit} from '../surface-weather-layer/service.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {accepts,commit,minute,season,type Conditions,type Morning} from './history.ts'
import {rail} from './receivers.ts'
import {mobility} from './mobility.ts'
import {bind,current,clear,journal,move,type Pose,type Request,type XY} from './panes.ts'
import {surfaceWeatherQA} from '../surface-weather-layer/thing.ts'
import {byId,names} from '../vehicle-framework/parking.ts'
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
  let grid=field(ctx,env,layer,sky,thermal)
  let detached=false,generation=1
  ctx.onCleanup(()=>{generation++;if(!detached)grid.stop()})
  const listeners=new Map<string,(event:Notice)=>void>()
  const live=()=>ctx.signal.throwIfAborted()
  let revision=0,dirty=true,geometry=true,failed=false
  const fleet=mobility(ctx,layer,()=>{dirty=true})
  let saved=accepts(ctx.saved)?structuredClone(ctx.saved):undefined
  let trial:Morning|undefined,visible:Morning|undefined
  function start(instant:number):Morning{
    const {month,date}=clock.at(instant)
    const sunrise=sky.day(campus,date).sunrise[0]?.instant
    const rise=sunrise?Math.ceil(sunrise/minute)*minute:0
    return {month,rise,instant,rows:[],inferred:false}
  }
  function publish(next:Morning,keys=['ground','roof','rail','windscreen'],livePose=false){
    live()
    if(failed)throw Error('Morning binding unavailable')
    grid.publish(next,livePose&&next.parts?fleet.origins():undefined)
    geometry=false
    visible=next
    const notice=freeze({revision:++revision,instant:next.instant,keys,fields:['frost','dew','L']})
    for(const [key,fn] of [...listeners])if(listeners.get(key)===fn)try{fn(notice)}catch{console.warn(id,'listener',key)}
  }
  function update(){
    if(trial||failed)return
    if(grid.locate())dirty=geometry=true
    if(!dirty)return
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
    const partsChanged=fleet.sync(next)
    dirty=false
    if(!visible||geometry||next.rows.length||visible.rows.length||visible.rise!==next.rise)publish(next,undefined,true)
    if(instant===clock.now().instant){
      const changed=partsChanged||next.rows.length!==saved?.rows.length||saved?.rise!==next.rise
      saved=next
      if(changed)ctx.checkpoint()
    }
  }
  const subscribe=()=>layer.subscribe(id,event=>{
    dirty=true
    if(event.changed.includes('geometry'))geometry=true
  })
  let off=subscribe()
  ctx.onCleanup(()=>off())
  update()
  type Face=NonNullable<ReturnType<SurfaceWeather['sample']>>
  function read(hit:Pick<Face,'world'|'class'|'level'|'E'|'part'|'normal'|'owner'|'rest'>){
    if(!visible)return
    const [x,y,z]=hit.world
    if(hit.part==='windscreen'){
      const p=visible.parts&&current(visible.parts,hit.owner)
      if(p)return grid.pane(visible,p,[hit.rest[0],hit.rest[1]])
      return
    }
    if(hit.level==='ground'&&hit.class===1||hit.part==='living-grass')return grid.sample(visible,{x,y,z},hit.E)
    if(hit.part==='roof'||hit.part==='handrail'||hit.level==='object'&&(hit.class===4||hit.class===28||hit.class===14&&rail(x,z)>=0))
      return grid.sample(visible,{x,y,z},hit.E,hit.normal[1])
  }
  const contribute=()=>layer.contribute(id,'frost',hit=>read(hit)?.frost??null,{
    fullField:true,bareInRain:true,bare:(_x,_z,part)=>part!=='windscreen'&&!visible?.rows.length
  })
  let release=contribute()
  ctx.onCleanup(()=>release())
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
    const token=generation
    await layer.ready(keys)
    live();update()
    if(failed||token!==generation||version!==undefined&&revision!==version)throw Error('Stale morning field')
    return revision
  }
  function remove(q:Request){
    live()
    if(!visible?.parts)throw Error('No live pane')
    const next=structuredClone(visible)
    const result=clear(next.parts!,q,next.instant)
    if(result.changed){
      publish(next,[q.key],!trial)
      if(trial)trial=next
      else{saved=next;ctx.checkpoint()}
    }
    return freeze(result.receipt)
  }
  const service={sample,ready,clear:remove,subscribe(owner:string,fn:(event:Notice)=>void){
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
    grid.locate()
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
  function edit(key:string,fn:(m:Morning)=>void){
    if(!trial)throw Error('No captured morning')
    const next=structuredClone(trial)
    next.parts??=journal()
    fn(next)
    if(!accepts(next))throw Error('Invalid part change')
    publish(next,[key]);trial=next
    return revision
  }
  const qa={...service,reset,receive,season,
    bindPart(key:string,partRevision:number,pose?:Omit<Pose,'at'>){
      const unit=pose??fleet.cars.unit(key)
      if(!unit)throw Error('Unknown vehicle')
      return edit(key,m=>bind(m.parts!,key,partRevision,{x:unit.x,y:unit.y??0,z:unit.z,yaw:unit.yaw??0,
        at:m.instant,E:pose?.E??1,light:pose?.light}))
    },
    movePart(key:string,changes:Partial<Pose>){
      return edit(key,m=>{
        const pane=current(m.parts!,key)!
        move(pane,{...pane.poses.at(-1)!,...changes,at:m.instant})
      })
    },
    detach(key:string){return edit(key,m=>{current(m.parts!,key)!.removed=m.instant})},
    pane(key:string,xy:XY){
      const p=visible?.parts&&current(visible.parts,key)
      return p&&visible?grid.pane(visible,p,xy):null
    },
    duplicate(){return layer.contribute('morning-test','frost',()=>1)},
    async scan(){
      const data=await surfaceWeatherQA(ctx.city)!.scan()
      const definitions=names.map(name=>fleet.cars.definition(name)?.parts.some(p=>p.key==='windscreen'))
      return {data,definitions,parked:byId.size,receivers:surfaceWeatherQA(ctx.city)!.receivers()}
    },
    flight(){return surfaceWeatherQA(ctx.city)!.flight()},
    log:()=>structuredClone(visible),
    force:(changes:Partial<Conditions>)=>step(0,changes),advance:(seconds:number)=>seconds?step(seconds):revision,
    history(from:number,to:number,input:Conditions){
      const m=start(from);commit(m,from,input);commit(m,to,input);return receive(m)
    },
    glassReadback(key:string,x:number,y:number){
      live()
      const pose=visible?.parts&&current(visible.parts,key)?.poses.at(-1)
      if(!pose)throw Error('Unknown glass')
      return grid.read(graphics.get(ctx.gfx)!.renderer,x,y,undefined,[pose.x,pose.y,pose.z])
    },
    readback(p:Hit,light?:number){live();return grid.read(graphics.get(ctx.gfx)!.renderer,p.x,p.z,light)},
    record(view:string){return {view,revision,history:structuredClone(visible)}},
    detail(mode:string){grid.enable(mode!=='disabled');return {mode,bytes:grid.bytes}},
    fault(kind:string,token?:number){
      live()
      if(kind==='delay')return generation
      if(kind==='complete')return token===generation&&!failed
      if(kind==='detach'){
        if(!detached){generation++;failed=detached=true;off();release();grid.stop()}
      }else if(kind==='recover'){
        if(detached){
          grid=field(ctx,env,layer,sky,thermal)
          grid.locate()
          off=subscribe();release=contribute()
          detached=false
        }
        failed=false
        if(trial)publish(trial)
        else{dirty=geometry=true;update()}
      }else failed=true
      return {bytes:detached?0:grid.bytes,generation,revision}
    },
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
