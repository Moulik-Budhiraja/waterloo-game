import type {Context,Thing} from '../feature-modules/index.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import type {GameClock} from '../game-clock/index.ts'
import {freeze,type EnvironmentState,type Environment} from '../environment-state/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {SurfaceWeather,Hit} from '../surface-weather-layer/service.ts'
import type {film} from '../temperature-and-comfort/film.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {settle,winter} from '../surface-weather-layer/winter.ts'
import {motion,type Event} from './motion.ts'
import {field} from './map.ts'
import {apply,type Row} from './sources.ts'
import {bindRoad,cooling,opaque,responses} from './roads.ts'
import {handlingLabs} from '../vehicle-handling-physics/lab.ts'
import {scan} from './scan.ts'
import {hard,receivers,shoe} from './receiver.ts'
import {accept,balance,capacity,cell,empty,fields,temperature,hour,index,integrate,key,rain,valid,type Receipt,type State,type Supply} from './water.ts'

const id='ice-and-black-ice'
const local=new WeakMap<object,ReturnType<typeof install>['qa']>()
export const iceQA=(city:object)=>local.get(city)
type Notice=({type:'changed'}|Event)&{id:string,revision:number,instant:number}
type Reader=(request:Readonly<{instant:number,bounds:readonly number[]}>)=>readonly Row[]
type Force=Partial<Row>&{reserve?:number,roofC?:number,connected?:boolean,air?:Partial<Environment>,bare?:boolean,
  catchment?:number,roofA?:number,pin?:number|null}
const E={x:165.0124,z:-371.311}

function install(ctx:Context){
  const env=ctx.get<EnvironmentState>('environment-state'),clock=ctx.get<GameClock>('game-clock')
  const weather=ctx.get<SurfaceWeather>('surface-weather-layer'),ground=ctx.get<Surfaces>('ground-surfaces')
  const thermal=ctx.get<{film:typeof film}>('temperature-and-comfort')
  const map=field(ctx.gfx.surfaceStage),surface=receivers(ground,weather,id)
  const road=cooling(ctx,ground),response=responses()
  let shade:boolean|undefined
  let air=env.current(),start=valid(ctx.saved)?ctx.saved as State:empty(air.instant),state=start
  // Fold quarter-metre cells into a 32 x 32 mask across every level.
  // A clear bit rules out an override. Aliases still check the full key and part.
  const occupied=new Uint32Array(32)
  function reindex(){
    occupied.fill(0)
    for(const c of Object.values(state.cells))occupied[index(c.x)&31]|=1<<(index(c.z)&31)
  }
  reindex()
  let input:Supply={path:[]},geometry=true,revision=0,generation=0,active=false,fixture=false,enabled=true
  let backup:State|undefined,point=E,detail='auto',fault='',deferred:(()=>boolean)|undefined
  let connected=true,glaze=0,covered=0,checkpoint='',dirty=false
  const off:(()=>void)[]=[],listeners=new Map<string,(e:Notice)=>void>(),sources=new Map<string,Reader>()
  const failed=new Set<string>()
  function report(reason:string){
    if(!failed.has(reason)){failed.add(reason);console.warn(id,reason)}
  }
  function live(){
    ctx.signal.throwIfAborted()
    if(!active)throw new DOMException('Stopped ice service','AbortError')
  }
  function notify(event:Notice){
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn)try{fn(event)}catch{report(owner)}
  }
  let weatherRevision=0,serial=0,unbind:(()=>void)|undefined
  const movement=motion(ctx,ground,{
    request:response.request,
    fixture:()=>fixture,revision:()=>revision+weatherRevision,
    boundary:(x,z)=>{
      const k=key(x,z,ground.deck?.(x,z)?.level),c=state.cells[k]
      return c?k+'/'+c.I+'/'+c.T+'/'+c.L:state.films?k:String(air.ice)
    },
    iceFree(hit){
      return !fixture&&!state.films?.some(f=>f.I)&&!lookup(hit.x,hit.z,hit.level,hit.part)?.I&&
        weather.baseIceFree(id,hit)
    },
    sample(hit){
      // A foot needs the deposits at the exact contact, without a lighting pass.
      const h=weather.coating?weather.coating(hit):weather.sample(hit)
      return h?{H:h.ice,snowDepthM:h.snowDepthM,treatment:lookup(hit.x,hit.z,hit.level,hit.part)?.T??0}:null
    },
    breakAt(hit,yaw){
      const c=lookup(hit.x,hit.z,hit.level,hit.part)
      if(!c?.pool||c.crack||c.I<.25)return false
      c.crack={x:hit.x,z:hit.z,yaw}
      map.publish(state)
      start=state;dirty=true;revision++
      if(!fixture)ctx.checkpoint()
      return true
    },
    send(events){
      const records=events.map(e=>freeze({...e,id:generation+'/step/'+ ++serial,instant:state.instant,revision}))
      for(const record of records)notify(record)
    }
  })
  function publish(next:State,independent=true){
    live()
    if(enabled)map.publish(next)
    state=next
    reindex()
    const event=freeze({type:'changed' as const,id:generation+'/'+(++revision),instant:state.instant,revision})
    if(independent)weather.invalidate()
    notify(event)
  }
  function write(next:State){
    if(!valid(next))throw RangeError('Invalid water ledger')
    publish(next);start=next;dirty=true
    if(!fixture)ctx.checkpoint()
  }
  function lookup(x:number,z:number,level:string,part:string){
    if(!enabled||!(occupied[index(x)&31]&(1<<(index(z)&31))))return
    const c=state.cells[key(x,z,level)]
    if(c&&c.part===part)return c
  }
  // In warm rain all three cooling bands usually have the same liquid
  // depth. The shade ray cannot distinguish them. Keep local reservoirs,
  // ice, treatments and uneven drying on the full contact path.
  function rainFilm(x:number,z:number,part:string,code:number){
    if(!enabled)return 0
    if(lookup(x,z,'ground',part))return
    const films=state.films
    if(!films||!hard.has(code))return 0
    const [a,b,c]=films
    if(a.I||b.I||c.I||a.L!==b.L||a.L!==c.L||a.L>.25)return
    return a.L/.25
  }
  function estimate(h:{world:readonly number[],class:number,level:string,part:string,A:number,exposure:string}){
    const [x,y,z]=h.world
    const c=lookup(x,z,h.level,h.part)
    if(c||!enabled||!state.films||!hard.has(h.class)||h.exposure==='inside'||
      h.level!=='ground'&&!h.level.startsWith('deck-'))return c
    const offset=road.offset({x,y,z},h.level,h.part,air,state.sun,shade)
    const f=state.films[offset]
    return {I:f.I*h.A,L:f.L*h.A,T:0,cooling:offset,source:['rain'],contactC:null,pool:null,crack:undefined}
  }
  function bind(){
    const ticket=++generation
    const page=ground.revision,instant=state.instant
    const commit=()=>{
      if(ticket!==generation||ctx.signal.aborted||page!==ground.revision||instant!==state.instant)return false
      if(active)return true
      try{
        for(const channel of ['ice','wetness'] as const){
          try{
            off.push(weather.contribute(id,channel,h=>{
              const c=estimate(h)
              if(!c)return null
              const result=fields(c,h.ice,h.wetness)
              return channel==='ice'?result.H:result.wetness
            },{fullField:true,bareInRain:true,rainFilm,bare:(x,z,part)=>!enabled||!state.films&&!lookup(x,z,'ground',part)}))
          }catch(error){if(channel==='ice')throw error;report('wetness contributor unavailable')}
        }
        map.publish(state)
        bindRoad(ctx,ground,response,()=>enabled&&(fixture||!!state.films||!!air.ice||!!ctx.gfx.surfaceStage.uniforms.swCount.value||
          air.precipitation==='freezingRain'||response.has('wheel')),()=>revision+weatherRevision,off)
        unbind=movement.bind()
        active=true
        return true
      }catch(error){stop();report(String(error));return false}
    }
    return commit
  }
  function stop(){
    if(!active&&!off.length)return
    generation++;active=false
    unbind?.();unbind=undefined;movement.reset()
    map.stop();response.clear();sources.clear();listeners.clear()
    for(const dispose of off.splice(0).reverse())dispose()
  }
  async function ready(keys:string[]=[],expected=revision){
    live()
    const ticket=generation
    await weather.ready(keys)
    live()
    if(ticket!==generation||expected!==revision)throw new DOMException('Stale ice binding','AbortError')
  }
  function sample(p:Hit|null){
    live()
    if(!p)return null
    const face=ground.groundAt(p.x,p.z,p.level)
    if(!face&&!p.object&&!(p.normal&&p.part))return null
    const h=weather.sample(p)
    if(!h)return null
    const c=estimate(h)
    return freeze({...h,L:c?.L??0,I:c?.I??0,G:h.baseIce,J:c?fields(c,h.baseIce,0).J:0,H:h.ice,
      blackIce:!!c?.I&&!c.pool&&(h.class===5||h.level.startsWith("deck-")),
      contactC:c?.contactC??input.contactC??temperature(air.celsius,c?.cooling),source:[...c?.source??[]],pool:c?.pool??null,crack:c?.crack?{...c.crack}:null,
      treatment:c?.T??0,branch:h.ice?h.wetness?'mixed':'frozen':h.wetness?'wet':'dry',
      origin:{temperature:c?.contactC!=null?'measured':'inferred',water:c?.source.length?[...c.source]:'inferred'},
      revision,instant:state.instant})
  }
  function source(rows:readonly Row[]){
    live()
    const next=structuredClone(state)
    for(const row of rows)apply(next,row,surface.site)
    write(next)
  }
  function acceptMelt(r:Receipt){
    live()
    const next=structuredClone(state)
    const result=accept(next,r,({point:p})=>{
      const q=surface.site(p.x,p.z,false,r.level)
      return q?[q]:[]
    })
    if(result==='accepted')write(next)
    return result
  }
  function subscribe<T>(map:Map<string,T>,owner:string,fn:T){
    live()
    if(!owner.trim()||map.has(owner)||typeof fn!=='function')throw Error('Invalid ice registration')
    map.set(owner,fn)
    return ()=>{if(map.get(owner)===fn)map.delete(owner)}
  }
  const service=Object.freeze({sample,claimResponse:response.claimResponse,contact:(body:object)=>sample(ground.groundContact(body)),ready,acceptMelt,
    subscribe:(owner:string,fn:(event:Notice)=>void)=>subscribe(listeners,owner,fn),
    registerSource(owner:string,reader:Reader){const remove=subscribe(sources,owner,reader);geometry=true;return remove}})
  function survey(next:State){
    input.path=connected?surface.physics():[]
    input.paths=surface.paths()
    for(const path of [input.path,...input.paths.values()])for(const site of path)
      site.cooling=road.offset(site,site.level,site.part,air,next.sun)
    for(const [k,c] of Object.entries(next.cells)){
      const hit=ground.groundAt(c.x,c.z,c.level)
      if(hit&&hit.part!==c.part){next.drain+=(c.I+c.L)*c.area;delete next.cells[k]}
      else if(hit)c.A=weather.catchment(id,hit)?.A??0
    }
    // Keep measured depressions at the original approaches. Ordinary
    // surrounding paving now shares the city film instead of a fixed box.
    if(rain(air))for(const {x,z} of [E,shoe,{x:160.98249,z:-378.7517}]){
      if(!ground.groundAt(x,z))continue
      for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
        const site=surface.depression(x+i*.25,z+j*.25)
        if(site)cell(next,site)
      }
    }
    // Query source owners by loaded page, including places outside campus.
    const pages=ground.tiles?[...ground.tiles.keys()]:['0_-2']
    for(const page of pages){
      if(!sources.size)break
      const [x,z]=page.split('_').map(v=>256*Number(v))
      const bounds=[x,z,x+256,z+256] as const
      for(const [owner,read] of sources){
        try{
          const rows=read(freeze({instant:next.instant,bounds}))
          const copy=structuredClone(next)
          for(const row of rows)apply(copy,row,surface.site)
          if(!valid(copy))throw RangeError()
          Object.assign(next,copy)
        }catch{report(owner)}
      }
    }
    if(!rain(air))for(const [k,c] of Object.entries(next.cells)){
      if(!c.L&&!c.I&&!c.T&&!c.pool)delete next.cells[k]
    }
    for(const c of Object.values(next.cells))if(c.contactC===null)c.cooling=road.offset(c,c.level,c.part,air,next.sun)
  }
  function refresh(){
    const next=structuredClone(state)
    survey(next)
    geometry=false
    publish(next,false);start=next
  }
  // Freeze, thaw and dry through a skip under the weather of each step.
  // Puddles form where rain first lands, even if it has stopped by now.
  function replay(steps:NonNullable<ReturnType<typeof env.replay>>){
    const next=structuredClone(state)
    let surveyed=false
    for(const {to,sample} of steps){
      air=sample
      if(!surveyed&&rain(air)){survey(next);surveyed=true}
      integrate(next,to,air,input,thermal.film)
    }
    state=next
    geometry=true
  }
  function update(){
    if(!active)return
    movement.update()
    if(fixture)return
    const current=env.current()
    if(current.instant!==clock.now().instant)return
    if(current.instant<state.instant){start=empty(current.instant);publish(start,false);geometry=true}
    const steps=current.instant-state.instant>1000?env.replay(state.instant,current.instant):null
    if(steps)replay(steps)
    else if(current.instant>state.instant){
      // Seal whole UTC hours once. Re-evaluate only the partial hour
      // from its original reservoirs, independent of update frequency.
      const boundary=current.instant-current.instant%hour
      if(boundary>start.instant)start=integrate(structuredClone(start),boundary,air,input,thermal.film)
      const next=integrate(structuredClone(start),current.instant,air,input,thermal.film)
      if(Object.keys(next.cells).length||next.reserve||state.films||next.films)publish(next,false)
      else {state=next;reindex()}
    }
    if(Math.floor(current.instant/hour)!==Math.floor(air.instant/hour)||(current.sun[1]>0)!==(air.sun[1]>0))geometry=true
    if(current.precipitation!==air.precipitation||current.rateMmH!==air.rateMmH)geometry=true
    if(geometry||current.celsius!==air.celsius||current.humidityPct!==air.humidityPct||sources.size&&air.instant!==current.instant){
      start=state
      air=current
      if(geometry||sources.size)refresh()
    }
  }
  function save(){
    const copy=structuredClone(backup??state)
    // Ordinary dry receivers are reconstructed from the ground index.
    for(const [k,c] of Object.entries(copy.cells))if(!c.L&&!c.I&&!c.T&&!c.pool)delete copy.cells[k]
    return copy
  }
  bind()()
  ctx.onCleanup(()=>{stop();listeners.clear();sources.clear()})
  ctx.onCleanup(ground.groundChanged(()=>{geometry=true}))
  ctx.onCleanup(weather.subscribe(id,event=>{weatherRevision++;if(event.changed.includes('geometry'))geometry=true}))
  ctx.onCleanup(env.subscribe(id,event=>{if(event.changed.includes('exposure'))geometry=true}))
  function stats(){
    return {active,enabled,generation,revision,detail,bytes:map.bytes(),channels:off.length,
      cells:Object.keys(state.cells).length,instant:state.instant,dirty,failures:[...failed]}
  }
  function trace(){
    return freeze({shoe,path:structuredClone(input.path),reserve:state.reserve,glaze,covered,...balance(state),...stats()})
  }
  function reset(letter:string,weatherName:string,seed=17){
    live()
    if(!['E','P','R','D'].includes(letter)||!['Clear','Glaze'].includes(weatherName)||seed!==17)throw RangeError('Ice fixture')
    if(!fixture)backup=state
    movement.reset()
    fixture=true;enabled=true;connected=true;fault='';dirty=false;checkpoint=''
    shade=undefined
    point=letter==='P'?shoe:letter==='R'?{x:76,z:-300}:letter==='D'?{x:960,z:474}:E
    air=env.current()
    input={path:letter==='P'?surface.physics():[]}
    glaze=weatherName==='Glaze'?1:0;covered=0
    write(empty(air.instant))
    return trace()
  }
  function force(f:Force){
    live()
    const next=structuredClone(state)
    const at={...point,...f}
    if(f.reserve!==undefined)next.reserve=f.reserve
    if(f.relief){
      const site=surface.site(at.x,at.z)
      if(!site)throw RangeError('Missing receiver')
      const c=cell(next,site)
      c.capacity=capacity(f.relief)
      c.pool=c.capacity>=2?key(at.x,at.z):null
    }
    if([f.depth,f.bounds,f.T,f.I,f.L,f.clear,f.residual,f.pool].some(v=>v!==undefined))apply(next,at,surface.site)
    for(const c of Object.values(next.cells))if(c.contactC===null)c.cooling=road.offset(c,c.level,c.part,air,next.sun,shade)
    if(!valid(next))throw RangeError('Invalid ice fixture')
    if(f.bare)glaze=covered=0
    if(f.air)air={...air,...f.air}
    if(f.contactC!==undefined)input.contactC=f.contactC??undefined
    if(f.roofC!==undefined)input.roofC=f.roofC
    if(f.roofA!==undefined)input.roofA=f.roofA
    if(f.catchment!==undefined)input.catchment=f.catchment
    if(f.connected!==undefined){connected=f.connected;input.path=connected?surface.physics():[]}
    if(f.pin!==undefined)env.replacePins(id,f.pin===null?null:{ice:f.pin})
    write(next)
    return trace()
  }
  function advanceFilm(seconds:number){
    live()
    const end=state.instant+seconds*1000
    if(seconds<0||!Number.isSafeInteger(end))throw RangeError('Invalid seconds')
    const next=integrate(structuredClone(start),end,air,input,thermal.film)
    const witnesses=[{ice:glaze,snowDepthM:0},{ice:covered,snowDepthM:0}]
    witnesses.forEach((c,i)=>settle(c,winter(air),1-i,1-i,seconds))
    glaze=witnesses[0].ice;covered=witnesses[1].ice
    publish(next);dirty=true
    return trace()
  }
  function saveReload(){
    live()
    // Exercise the host's actual version, validation, pending-write and
    // recovery paths with an isolated store, never the player's slot.
    const store={
      read(){return checkpoint?JSON.parse(checkpoint):undefined},
      write(_id:string,record:unknown){
        if(fault==='checkpoint'){fault='';throw Error('Injected checkpoint rejection')}
        checkpoint=JSON.stringify(record)
      }
    }
    const open=checkpoints(store),item={id,version:1,accepts:valid,setup:()=>({})}
    const fail=()=>{throw Error('Rejected ice checkpoint')}
    try{open(item,fail).write(state)}catch{dirty=true;return false}
    const next=open(item,fail).saved as State
    if(JSON.stringify(next)!==JSON.stringify(state))throw Error('Checkpoint diverged')
    dirty=false;publish(next);start=next
    return true
  }
  const qa={...movement.qa,
    shadeRay(mode:'opaque'|'glass'|'clear'|'world'){
      live()
      shade=mode==='world'?undefined:opaque(mode==='glass'?'clear':mode==='opaque'?'wall':'open')
      force({})
    },
    scan:(reverse=false)=>scan(ctx,ground,reverse),
    bindings:()=>({owners:response.bindings(),sources:[...sources.keys()],listeners:[...listeners.keys()]}),
    claimResponse:response.claimResponse,registerSource:service.registerSource,subscribe:service.subscribe,
    car(traffic=false){
      live()
      const h=handlingLabs.get(ctx.physics)
      if(!h)throw Error('Handling lab unavailable')
      h.place({id:'ice-car',row:'sedan',speed:4,yaw:.68,seat:!traffic,traffic})
      h.script('ice-car',[[0,1,{brake:1}]])
    },
    reset,source,force,advanceFilm,probe:sample,trace,saveReload,acceptMelt,stats,ready,stop,
    restart(){ctx.signal.throwIfAborted();return bind()()},
    fault(stage:string){
      if(stage==='bind'){deferred=bind();return false}
      if(stage==='late')return deferred?.()
      fault=stage
    },
    detail(mode:string){
      live()
      detail=mode;enabled=mode!=='disabled'
      if(enabled)map.publish(state)
      else map.stop()
    }}
  function dispose(){
    if(!fixture||ctx.signal.aborted)return
    if(!active)bind()()
    env.replacePins(id,null)
    movement.reset()
    shade=undefined;fixture=false;enabled=true;input={path:[]};geometry=true;connected=true
    air=env.current();start=backup!;backup=undefined;publish(start)
  }
  return {service,update,save,qa,adapter:{
    prepare(value:unknown,seed:number){
      const {letter,weather}=value as {letter:string,weather:string}
      return reset(letter,weather,seed)
    },
    async ready(name:string){if(name!=='committed')throw Error('Unknown ice gate');await ready()},
    observe:trace,dispose}}
}

export default {
  id:'ice-and-black-ice',version:1,scope:'world',accepts:valid,
  requires:['surface-weather-layer','temperature-and-comfort','game-clock','environment-state','ground-surfaces',
    'ground-material-behaviour','player-controller','vehicle-handling-physics','audio-system'],
  setup(ctx){
    const instance=install(ctx)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      local.set(ctx.city,instance.qa)
      ctx.onCleanup(()=>local.delete(ctx.city))
      if('__take' in window)ctx.onCleanup(registerCapture(id,instance.adapter))
    }
    return instance
  }
} satisfies Thing
