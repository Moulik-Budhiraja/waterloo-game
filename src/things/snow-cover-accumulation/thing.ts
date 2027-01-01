import {readback} from './readback.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SurfaceWeather,Hit} from '../surface-weather-layer/service.ts'
import type {Load} from '../surface-weather-layer/shader.ts'
import type {Snowfall} from '../snowfall-rendering/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {shelters} from '../../shelter.ts'
import {graphics} from '../material-library/bridge.ts'
import {freeze,integer} from '../game-clock/calendar.ts'
import {Budget,bare,catchment,check,coating,depth,gain,hour,range,type Stock,type Face} from './index.ts'
import {constant,naturalHistory,weatherSource,type Forcing} from './forcing.ts'
import {Cover,sunlight} from './cover.ts'
import {shade} from './shade.ts'
import {field,sunshine} from './field.ts'

const id='snow-cover-accumulation'
// Heavy snow changes the coating by less than one 8-bit step in this time.
const step=5000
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
type Ride=Load&Stock&{history:Budget,rewrites:number,instant:number,E:number}
function install(ctx:Context){
  const clock=ctx.get<GameClock>('game-clock'),weather=ctx.get<WeatherSystem>('weather-system')
  const comfort=ctx.get<Comfort>('temperature-and-comfort'),env=ctx.get<EnvironmentState>('environment-state')
  const layer=ctx.get<SurfaceWeather>('surface-weather-layer'),ground=ctx.get<Surfaces>('ground-surfaces')
  const flakes=ctx.get<Snowfall>('snowfall-rendering')
  const roof=shelters.get(ctx.gfx.air),cover=new Cover(),display=field(),light=shade(ctx)
  const listeners=new Map<string,(n:Notice)=>void>()
  const live=()=>ctx.signal.throwIfAborted()
  const world=naturalHistory(clock,weather,comfort)
  let current=world,enabled=true,pin:number|null=null,revision=0,tier='automatic'
  let selection=weather.snapshotOverrides(),source=weatherSource(weather,comfort,selection)
  let inputs:Forcing={rateMmH:4,celsius:-4,cloud:1,sun:[0,.6,.8],precipitation:'snow',phase:'fixture'}
  let forced=constant(clock,inputs,0)
  let cursor=world.instant,carrying=false
  // The closed interval which the directions of the map already include.
  let rays:number[]=[],mapped:object|undefined
  function shine(){
    if(!carrying){
      if(rays.length)roof?.light(rays=[])
      mapped=undefined
      return
    }
    const last=current.rows.at(-2)??current
    if(mapped===last&&rays.length)return
    mapped=last
    const next=sunlight(current.rows,current.first)
    if(next.length||rays.length)roof?.light(rays=next)
  }
  function draw(){
    cover.update(current)
    carrying=tier==='full'||enabled&&!!(pin||depth(current.maximum))
    shine()
    display.publish(cover.depths,enabled,pin,carrying,rays.length>0)
  }
  function publish(independent=true){
    live()
    draw()
    const dates:Day[]=[],onsets:number[]=[]
    if(current.instant>cursor&&listeners.size){
      const first=clock.at(cursor).date,today=clock.at(current.instant).date
      if(first!==today)for(const d of current.daily(first))if(d.date<today)dates.push(d)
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
  // Finish the interval under the old choice before the new one starts.
  function observe(){
    const now=clock.now().instant
    if(env.current().instant!==now)return
    const s=weather.snapshotOverrides(),r=s.input
    const key=(v:typeof s)=>JSON.stringify([v.manual,v.input,v.pins,v.simulated,v.simulated?null:v.provider])
    const changed=key(s)!==key(selection)
    if(changed){
      world.advance(now,source)
      selection=s;source=weatherSource(weather,comfort,s)
    }
    if(!s.manual&&r?.snowDepthM!==undefined&&r.time>=world.start&&r.time<=world.instant&&
      r.snowDepthM>=0&&r.snowDepthM<=20&&Number.isSafeInteger(r.time))
      return world.measure(r.source+'/'+r.time,r.time,r.snowDepthM)||changed
    return changed
  }
  function update(){
    const now=clock.now().instant
    if(now>=world.instant&&now-world.instant<step)return
    observe()
    world.advance(now,source)
    if(current===world)publish(false)
  }
  type Estimate=NonNullable<ReturnType<SurfaceWeather['sample']>>
  type Surface=Pick<Estimate,'B'|'normal'|'family'|'E'|'class'|'world'>
  const road=(h:Surface)=>h.family==='asphalt'||!h.family&&[5,44].includes(h.class)
  ctx.onCleanup(ground.groundChanged(light.reset))
  // The account follows the sun hour by hour, wherever the player stands.
  function read(h:Surface,to=current.instant,from?:number,canopy=false){
    const B=canopy?1:h.B,{L,P}=current.initial
    return current.read({B,V:canopy?1:h.E,z:h.normal[2],road:road(h)},{L:B*L,P:B*P},to,from,
      canopy?undefined:r=>light.trace(h.world,r.sun))
  }
  // The drawn coat, plants and sample() share one table and one map of the
  // shade. Feet and tyres do not read it yet. See falling.ts.
  function contact(h:Surface){
    if(!enabled)return null
    if(pin!==null||!carrying)return pin??0
    const V=h.E*(rays.length?sunshine(roof?.sunny,h.world[0],h.world[2]):1)
    return depth(cover.sample(h.B,gain({V,z:h.normal[2],road:road(h)})))
  }
  function ride(load:Load|undefined,E:number):Ride|undefined{
    if(!enabled||pin!==null)return
    const old=load as Ride|undefined,{instant,rewrites}=current
    const rest=!carrying||!old||old.history!==current||old.rewrites!==rewrites||old.instant>instant
    if(!rest&&old.instant===instant&&old.E===E)return old
    const stock=!carrying?bare:rest?cover.sample(E,E):current.follow(old,old.instant,old.E,old.E)
    return {...stock,snowDepthM:depth(stock),history:current,rewrites,instant,E}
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
      reach:flakes.at(p).reach,weight:coating(depthM)})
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
  function attach(b:Budget){
    current=b;cursor=b.instant
    enabled=true;pin=null;tier='automatic'
  }
  const qa={...service,probe:sample,
    async ready(keys?:string[],expected?:number){
      const done=await service.ready(keys,expected)
      const renderer=graphics.get(ctx.gfx)?.renderer
      if(renderer)roof?.settle(renderer)
      return done
    },
    shader(p:Hit){const h=hit(p);return readback(ctx,display,p,!!h&&road(h))},
    contact(p:Hit){const h=hit(p);return h&&contact(h)},
    reset(seed:number,t:number,stocks:Stock=bare){
      live();integer(seed,0,0xffffffff)
      attach(new Budget(t,stocks))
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
      const f:Face={B:catchment(E,up),V:range(w.V??E,1),
        z:range(w.normal?.[2]??0,1,-1),road:w.road??[5,44].includes(w.code??0)}
      const result=current.read(f,check({L:w.L??current.initial.L,P:w.P??current.initial.P}))
      return freeze({...result,...f,snowDepthM:pin??result.depthM,masked:pin!==null})
    },
    bind(on=true){live();if(enabled!==on){enabled=on;publish()}},
    restore(){live();attach(world);publish()},
    // Full evaluates the table on every face, even if no snow is left.
    mode(name:'automatic'|'full'|'flight'){live();tier=name;draw()},
    stats(){live();return {instant:current.instant,revision,tier,enabled,bytes:0,edge:flakes.current(),rows:current.rows.length,
      measurements:current.reports.size,carrying,rays:rays.length/4,active:ctx.gfx.surfaceStage.active}}
  }
  observe()
  draw()
  ctx.onCleanup(ctx.gfx.surfaceStage.bindSnow({get carrying(){return carrying},compile:display.compile,ride}))
  ctx.onCleanup(layer.contribute(id,'snowDepthM',contact,{fullField:true,bareInRain:true,bare:()=>!carrying,
    state:()=>enabled?revision:undefined}))
  ctx.onCleanup(env.subscribe(id,({changed})=>{
    if(changed.some(k=>['origins','sky','precipitation','rateMmH'].includes(k))&&observe()&&current===world)publish(false)
  }))
  // Close every whole hour with the clock's own commit. A skip then lands
  // in one piece, and a cancelled or failed one leaves the snow alone.
  type Draft={instant:number,prepared?:ReturnType<Budget['prepare']>}
  let pending:Draft&{source:typeof source}|undefined
  ctx.onCleanup(clock.participate<Draft>(id,{
    due:(from,to)=>Math.floor(from/hour)!==Math.floor(to/hour),
    snapshot:()=>({instant:world.instant}),nextBoundary:()=>null,
    advance(_,to,d){d.instant=to},reduce(){},
    validate(d){
      d.prepared=world.prepare(d.instant,source)
      return d.prepared.rows.every(r=>Number.isFinite(r.fall)&&r.fall>=0&&Number.isFinite(r.celsius))
    },
    commit(d){pending={...d,source}},restore(){pending=undefined}
  }))
  ctx.onCleanup(clock.subscribe(id,e=>{
    if('kind' in e||!pending)return
    const {instant,prepared,source:run}=pending
    pending=undefined
    // The environment may have closed this interval first.
    if(instant!==e.reached||prepared!.at!==world.instant)return
    world.commit(prepared!,run)
    if(current===world)publish(false)
  }))
  ctx.onCleanup(()=>{roof?.light([]);controls.delete(ctx.city);listeners.clear()})
  if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
    controls.set(ctx.city,qa)
  return {service,qa,update}
}
export default {id:'snow-cover-accumulation',requires:['snowfall-rendering','surface-weather-layer','temperature-and-comfort','weather-system',
  'game-clock','environment-state','ground-surfaces'],setup(ctx){const {service,update}=install(ctx);return {service,update}}} satisfies Thing
