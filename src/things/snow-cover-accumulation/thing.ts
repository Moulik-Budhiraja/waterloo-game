import {readback} from './readback.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SurfaceWeather,Hit} from '../surface-weather-layer/service.ts'
import type {Snowfall} from '../snowfall-rendering/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {freeze,integer} from '../game-clock/calendar.ts'
import {Budget,check,range,type Stock,type Face} from './index.ts'
import {constant,naturalHistory,weatherSource,type Forcing} from './forcing.ts'
import {shade} from './shade.ts'
import {field} from './field.ts'

const id='snow-cover-accumulation'
const controls=new WeakMap<object,ReturnType<typeof install>['qa']>()
// Falling flakes already own snowQA.reset(string) and probe(seed inputs).
export function coverQA(city:object,flakes?:object){
  const qa=controls.get(city)
  if(!qa||!flakes)return qa??flakes
  const old=flakes as {reset:(preset:string)=>void,probe:(input:unknown)=>unknown}
  return {...qa,...flakes,
    reset:(seed:string|number,t:number,s:Stock)=>typeof seed==='string'?old.reset(seed):qa.reset(seed,t,s),
    probe:(hit:Hit)=>hit&&typeof hit==='object'&&'x' in hit?qa.probe(hit):old.probe(hit)}
}
type Witness=Partial<Stock>&{E?:number,V?:number,up?:number,normal?:number[],road?:boolean,code?:number}
type Day=ReturnType<Budget['daily']>[number]
type Notice={dates:Day[],onsets:number[],revision:number,oldRevision:number,instant:number,bounds:null,parts:string[],receipts:string[]}
function install(ctx:Context){
  const clock=ctx.get<GameClock>('game-clock'),weather=ctx.get<WeatherSystem>('weather-system')
  const comfort=ctx.get<Comfort>('temperature-and-comfort'),env=ctx.get<EnvironmentState>('environment-state')
  const layer=ctx.get<SurfaceWeather>('surface-weather-layer'),ground=ctx.get<Surfaces>('ground-surfaces')
  const flakes=ctx.get<Snowfall>('snowfall-rendering')
  const graphics=field(),listeners=new Map<string,(n:Notice)=>void>()
  const live=()=>ctx.signal.throwIfAborted()
  const world=naturalHistory(clock,weather,comfort)
  let current=world,enabled=true,pin:number|null=null,revision=0,tier='automatic'
  let selection=weather.snapshotOverrides(),source=weatherSource(weather,comfort,selection)
  let edge=flakes.current()
  let inputs:Forcing={rateMmH:4,celsius:-4,cloud:1,sun:[0,.6,.8],precipitation:'snow',phase:'fixture'}
  let forced=constant(clock,inputs,0)
  let cursor=world.instant
  function publish(independent=true){
    live()
    graphics.publish(current,enabled,pin)
    const dates:Day[]=[],onsets:number[]=[]
    if(current.instant>cursor&&listeners.size){
      const today=clock.at(current.instant).date
      if(clock.at(cursor).date!==today){
        const first=clock.at(cursor).date
        for(const d of current.daily())if(d.date>=first&&d.date<today)dates.push(d)
      }
      for(let i=current.rows.length-1;i>=0;i--){
        const r=current.rows[i]
        if(r.from<cursor)break
        if(r.fall>0&&!current.rows[i-1]?.fall)onsets.unshift(r.from)
      }
    }
    cursor=current.instant
    const notice=freeze({dates,onsets,oldRevision:revision,revision:++revision,instant:current.instant,bounds:null,parts:[],receipts:[]})
    if(independent)layer.invalidate()
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn)try{fn(notice)}catch{/* isolate observers */}
  }
  function observe(){
    const s=weather.snapshotOverrides()
    const key=(v:typeof s)=>JSON.stringify([v.manual,v.input,v.pins,v.simulated,v.simulated?null:v.provider])
    if(key(s)!==key(selection)){selection=s;source=weatherSource(weather,comfort,s)}
    const r=s.input
    if(!s.manual&&r?.snowDepthM!==undefined&&r.time>=world.start&&r.time<=world.instant&&
      r.snowDepthM>=0&&r.snowDepthM<=20&&Number.isSafeInteger(r.time)){
      if(world.measure(r.source+'/'+r.time,r.time,r.snowDepthM)&&current===world)publish(false)
    }
  }
  type Estimate=NonNullable<ReturnType<SurfaceWeather['sample']>>
  const light=shade(ctx)
  ctx.onCleanup(ground.groundChanged(light.reset))
  type Surface=Pick<Estimate,'B'|'normal'|'family'|'E'|'class'|'world'>
  function face(h:Surface,canopy=false){
    return {B:canopy?1:h.B,V:canopy?1:h.E,z:h.normal[2],road:h.family==='asphalt'||!h.family&&[5,44].includes(h.class)}
  }
  function read(h:Surface,to=current.instant,from?:number,canopy=false){
    const B=canopy?1:h.B
    const f=face(h,canopy)
    const {L,P}=current.initial
    return current.read(f,{L:B*L,P:B*P},to,from,canopy?undefined:r=>light.trace(h.world,r.sun))
  }
  function hit(p:Hit){
    live()
    if(!p.level&&!p.part&&ground.supportsAt(p.x,p.z).length>1)return null
    return layer.sample(p)
  }
  function sample(p:Hit,to=current.instant){
    const h=hit(p)
    if(!h)return null
    const result=read(h,to)
    const masked=['pin','durable'].includes(h.provenance.snowDepthM)||pin!==null
    const depthM=masked||!enabled?h.snowDepthM:result.depthM
    return freeze({...h,...result,revision,instant:to,depthM,snowDepthM:depthM,masked,
      topGlaze:h.ice,shade:1-light.trace(h.world,current.rows.at(-1)?.sun??env.current().sun),
      inferred:true,celsius:current===world?comfort.at(p).celsius:inputs.celsius,
      reach:flakes.at(p).reach,weight:Math.min(1,depthM/.05)})
  }
  async function ready(keys:string[]=[],expected=revision){
    live()
    const page=ground.revision
    await layer.ready(keys)
    live()
    if(expected!==revision||page!==ground.revision)throw new DOMException('Stale snow field','AbortError')
    return revision
  }
  function history(p:Hit,from:number,to:number,canopy=false){
    const h=hit(p)
    integer(from,current.start,to)
    return h?freeze(read(h,to,from,canopy).events):null
  }
  const service=Object.freeze({sample,ready,history,
    canopyHistory:(p:Hit,from:number,to:number)=>history(p,from,to,true),
    snowDepthAt:(p:Hit,t?:number)=>sample(p,t)?.depthM??null,
    looseAt:(p:Hit)=>sample(p)?.L??null,
    daily(){live();return current.daily()},
    subscribe(owner:string,fn:(n:Notice)=>void){
      live()
      if(!owner.trim()||listeners.has(owner)||typeof fn!=='function')throw RangeError('Invalid snow observer')
      listeners.set(owner,fn)
      return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
    }})
  const qa={...service,probe:sample,
    shader(p:Hit){live();return readback(ctx,graphics,p)},
    reset(seed:number,t:number,stocks:Stock={L:0,P:0}){
      live();integer(seed,0,0xffffffff)
      current=new Budget(t,stocks);cursor=t
      enabled=true;pin=null;tier='automatic';graphics.detail(false)
      const air=env.current()
      inputs={rateMmH:air.rateMmH,celsius:air.celsius,cloud:air.cloud,sun:air.sun,precipitation:air.precipitation,phase:'fixture'}
      forced=constant(clock,inputs,revision)
      publish()
    },
    force(options:Partial<Forcing>&{pin?:number|null,measurement?:{id:string,time:number,depth:number,local?:boolean}}){
      live()
      if(current===world)throw Error('Reset detached field first')
      const {pin:display,measurement:m,...changes}=options
      const next=structuredClone({...inputs,...changes}),run=constant(clock,next,revision+1)
      if(display!=null)range(display,20)
      const measured=m&&current.measure(m.id,m.time,m.depth,m.local)
      if(display!==undefined)pin=display
      if(Object.keys(changes).length){inputs=next;forced=run}
      else if(!measured&&display===undefined)return
      publish()
    },
    advanceTo(t:number){
      live()
      if(current===world)throw Error('Reset detached field first')
      if(current.instant!==t){current.advance(t,forced);publish()}
    },
    witness(w:Witness={}){
      live()
      const up=range(w.up??w.normal?.[1]??1,1,-1),E=range(w.E??1,1)
      const f:Face={B:E*Math.min(1,Math.max(0,(up-.2)/.6)),V:range(w.V??E,1),
        z:range(w.normal?.[2]??0,1,-1),road:w.road??[5,44].includes(w.code??0)}
      const result=current.read(f,check({L:w.L??current.initial.L,P:w.P??current.initial.P}))
      return freeze({...result,...f,snowDepthM:pin??result.depthM,masked:pin!==null})
    },
    bind(on=true){live();if(enabled!==on){enabled=on;publish()}},
    restore(){live();current=world;cursor=world.instant;pin=null;enabled=true;tier='automatic';graphics.detail(false);publish()},
    mode(name:'automatic'|'full'|'flight'){live();tier=name;graphics.detail(name==='full')},
    stats(){live();return {instant:current.instant,revision,tier,enabled,bytes:0,edge,rows:current.rows.length,
      measurements:current.reports.size,carrying:graphics.carrying,active:ctx.gfx.surfaceStage.active}}
  }
  observe()
  graphics.publish(world,true,null)
  ctx.onCleanup(ctx.gfx.surfaceStage.bindDepth(graphics))
  ctx.onCleanup(layer.contribute(id,'snowDepthM',h=>enabled?pin??current.retainedDepth(face(h),r=>light.trace(h.world,r.sun)):null,{fullField:true}))
  ctx.onCleanup(flakes.subscribe(id,(_,next)=>{edge=next}))
  ctx.onCleanup(weather.subscribe(id,()=>{if(env.current().instant===world.instant&&world.instant===clock.now().instant)observe()}))
  type Draft={instant:number,prepared?:ReturnType<Budget['prepare']>}
  let pending:Draft|undefined
  ctx.onCleanup(clock.participate<Draft>(id,{
    snapshot:()=>({instant:world.instant}),nextBoundary:()=>null,
    advance(_,to,d){d.instant=to},reduce(){},
    validate(d){
      d.prepared=world.prepare(d.instant,source)
      return d.prepared.rows.every(r=>Number.isFinite(r.fall)&&r.fall>=0&&Number.isFinite(r.celsius))
    },
    commit(d){pending=d},restore(){pending=undefined}
  }))
  ctx.onCleanup(clock.subscribe(id,e=>{
    if('kind' in e||!pending?.prepared||pending.instant!==e.reached)return
    world.commit(pending.prepared,source)
    pending=undefined
    if(current===world)publish(false)
    observe()
  }))
  ctx.onCleanup(()=>{controls.delete(ctx.city);listeners.clear()})
  if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
    controls.set(ctx.city,qa)
  return {service,qa}
}
export default {id:'snow-cover-accumulation',requires:['snowfall-rendering','surface-weather-layer','temperature-and-comfort','weather-system',
  'game-clock','environment-state','ground-surfaces'],setup(ctx){return {service:install(ctx).service}}} satisfies Thing
