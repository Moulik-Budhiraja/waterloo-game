import {accepts,compare,merge,point,receipt,slots,validId,type Row,type Correction,type Point,type Site,type Slot,type Reader,type Kind} from './local.ts'
import {light,type Scene} from '../perception/senses.ts'
type Options={hits?:Scene['hits'],saved?:unknown,checkpoint?:()=>void,site?:(p:Point,s:Environment)=>Site,
  shelter?:(p:Point)=>Site,shadow?:(p:Point,sun:Environment['sun'])=>boolean,version?:()=>number}
type Layer={global:Pins,local:Map<string,Pins>}
import {outlook,waterlooSun,type Conditions,type Presentation,type Report,type Waterloo} from '../../weather.ts'
import type {GameClock} from '../game-clock/index.ts'
import {freeze,resolve,validate,requireValid,type Environment,type GroundAir,type Pins} from './index.ts'
import {createReplay} from './replay.ts'

type Notice={oldRevision:number,revision:number,instant:number,changed:string[]}
function changedField(old:Environment,next:Environment,key:keyof Environment){
  const a=old[key],b=next[key]
  if(a===b||key==='revision')return false
  if(key==='origins'){
    // Compare field order as well as labels, just like the serialized notice.
    const names=Object.keys(old.origins),other=Object.keys(next.origins)
    if(names.length!==other.length)return true
    for(let i=0;i<names.length;i++){
      const name=names[i]
      if(name!==other[i]||old.origins[name]!==next.origins[name])return true
    }
    return false
  }
  if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]))return false
  return JSON.stringify(a)!==JSON.stringify(b)
}
function freezeReading(sample:Environment){
  if(Object.isFrozen(sample))return sample
  // These two collections hold only field names and source labels. Freeze
  // them directly before the recursive pass over provider values.
  Object.freeze(sample.origins)
  Object.freeze(sample.estimates)
  return freeze(sample)
}
export function createEnvironment(clock:Pick<GameClock,'at'|'now'>,local:()=>Conditions,w?:Waterloo,options:Options={}){
  let published:Conditions,state:Environment,signature='',projecting=false,stopped=false,dirty=false
  let input:Report|null=null,held:Report|null|undefined,heldCached=false
  const listeners=new Map<string,(notice:Notice)=>void>()
  let layers=new Map<string,Layer>(),active:Layer[]=[]
  let rows=accepts(options.saved)?structuredClone((options.saved as {changes:Row[]}).changes):[]
  let version=0,reading=false,heldVersion=0
  const supplied=new Map<string,Site>()
  let sites=new Map(supplied)
  type Present=(input:Environment)=>Presentation
  const producers=new Map<Slot,{owner:string,reader:Reader,appearance?:Present}>()
  let live=new Map(producers),deposits=rows
  const failures=new Set<string>(),consumers=new Map<Kind,ReturnType<typeof receipt>>()
  const check=()=>{
    if(stopped)throw new DOMException('Environment stopped','AbortError')
    requireValid(!reading)
  }
  const ordered=(map:Map<string,Layer>)=>map.size?[...map].sort(([a],[b])=>Number(a==='capture')-Number(b==='capture')).map(([,l])=>l):[]
  const merged=(surface?:string,list=active):Pins=>list.length?merge(...list.flatMap(l=>[l.global,l.local.get(surface??'')??{}])):{}
  const describe=(list:Layer[])=>list.length?[...new Set(list.flatMap(l=>[...l.local.keys()]))].sort().map(surface=>({surface,values:merged(surface,list)})):[]
  // Keep the appearance and the physical patch together, including held takes.
  const presentations=new WeakMap<Pins,Presentation>()
  const captured=new Map<string,Pins>()
  function produce(slot:Slot,s:Environment,p?:Point):Pins{
    if(held===undefined)return read(slot,s,p)
    const key=JSON.stringify([slot,s.instant,p])
    const prior=captured.get(key)
    if(prior)return prior
    const value=read(slot,s,p)
    if(!failures.has(live.get(slot)?.owner??''))captured.set(key,value)
    return value
  }
  function read(slot:Slot,s:Environment,p?:Point,failed=failures):Pins{
    const entry=live.get(slot)
    if(!entry)return {}
    reading=true
    try{
      const patch=entry.reader(freezeReading(s),p)
      if(patch===undefined)return {}
      if(patch&&'lamps' in patch){
        requireValid(slot==='light'&&p&&Object.keys(patch).length===1&&Array.isArray(patch.lamps))
        for(const lamp of patch.lamps)requireValid([lamp.x,lamp.y,lamp.z,lamp.output??1,lamp.radius??10].every(Number.isFinite)&&
          (lamp.radius??10)>0&&(lamp.output??1)>=0&&(lamp.output??1)<=1)
        return {light:light({lamps:patch.lamps,hits:options.hits??(()=>[])},p)}
      }
      const v=validate(patch)
      requireValid(Object.keys(v).every(k=>slots[slot].includes(k)))
      if(entry.appearance){
        const pair=entry.appearance(s)
        requireValid(pair&&Object.keys(pair).length===2&&[pair.gain,pair.dryMist].every(n=>Number.isFinite(n)&&n>=0&&n<=1))
        presentations.set(v,freeze({gain:pair.gain,dryMist:pair.dryMist}))
      }
      return v
    }catch{failed.add(entry.owner);return {}}
    finally{reading=false}
  }
  let basis:ReturnType<typeof base>,provided:Pins={},presentation:Presentation|undefined
  function resolveAt(b:ReturnType<typeof base>,epoch:number,provider:Pins,pins:Pins,shown=presentation){
    const combined=Object.keys(pins).length?merge(provider,pins):provider
    const result=resolve(b.raw,clock.at(epoch),b.report,b.manual,b.cached,combined,
      pins.precipitation===undefined&&pins.rateMmH===undefined?shown:undefined,pins.sky!==undefined,pins)
    const {origins}=result.reading
    for(const k of Object.keys(provider))if(!Object.hasOwn(pins,k))origins[k]='provider'
    origins.altitude=origins.sun
    if(provider.precipitation!==undefined&&!pins.precipitation&&pins.rateMmH===undefined)
      origins.rain=origins.snow=origins.mist='provider'
    return result
  }
  function base(epoch:number,raw:Conditions){
    const report=held===undefined?w?.report??null:held
    return {raw:held===undefined?raw:outlook(waterlooSun(epoch),report,w?.choice.sky),report,
      cached:held===undefined?w?.status==='cached':heldCached,manual:w?!!w.choice.sky:true}
  }
  // The city readers run in order, each on the fields resolved before it.
  function gather(b:ReturnType<typeof base>,epoch:number,pins:Pins,revision:number,get:typeof produce){
    const provider:Pins={}
    let shown:Presentation|undefined
    for(const slot of ['weather-system','temperature-and-comfort','sun-moon-ephemeris'] as const){
      if(!live.has(slot)||slot==='weather-system'&&b.manual)continue
      const prior=resolveAt(b,epoch,provider,slot==='weather-system'?{}:pins,shown)
      const patch=get(slot,{...prior.reading,revision})
      if(slot==='weather-system')shown=presentations.get(patch)
      // Only the weather slot can change precipitation or its rate, so no
      // lower layer needs clearing.
      Object.assign(provider,patch)
    }
    return {provider,shown}
  }
  // What this service would have published at another instant, under the
  // present report, sky choice and pins. Null where no plan reaches.
  const walk=createReplay(epoch=>{
    const b=base(epoch,outlook(waterlooSun(epoch),w!.report,w!.choice.sky)),pins=merged(),failed=new Set<string>()
    const {provider,shown}=gather(b,epoch,pins,state.revision,(slot,s)=>read(slot,s,undefined,failed))
    return shown?freezeReading({...resolveAt(b,epoch,provider,pins,shown).reading,revision:state.revision}):null
  })
  // The weather of a gap that was never published, oldest first. Nothing is
  // published here either: owners integrate it, then take current() last.
  function replay(from:number,through:number){
    check()
    const edges=live.get('weather-system')?.reader.edges
    if(!w||!presentation||!edges||!(from<through))return null
    const inputs=JSON.stringify([w.choice.sky,held===undefined?w.report:held,held===undefined?w.status:heldCached,merged(),held===undefined?version:heldVersion])
    try{return walk(inputs,from,through,edges(from,through))}catch{return null}
  }
  function project(epoch:number,raw:Conditions){
    check()
    if(projecting){dirty=true;return raw}
    projecting=true
    try{
      let conditions=raw
      do{
        dirty=false
        const b=base(epoch,raw),list=ordered(layers),pins=merged(undefined,list)
        const key=JSON.stringify([epoch,b.raw,b.report,b.manual,b.cached,pins,describe(list),held===undefined?version:heldVersion,options.version?.()])
        if(signature===key)return published
        active=list
        if(held===undefined){live=new Map(producers);deposits=rows;sites=new Map(supplied)}
        failures.clear();consumers.clear()
        basis=b
        provided={};presentation=undefined
        const revision=(state?.revision??0)+1
        const city=gather(b,epoch,pins,revision,produce)
        provided=city.provider;presentation=city.shown
        const result=resolveAt(b,epoch,provided,pins)
        if(presentation||b.manual&&live.get('weather-system')?.appearance)result.conditions.simulated=true
        published=conditions=result.conditions
        const old=state
        signature=key
        input=b.report&&freeze({...b.report})
        state=freezeReading({...result.reading,revision:(old?.revision??0)+1})
        if(old&&listeners.size){
          const changed=(Object.keys(state) as (keyof Environment)[]).filter(k=>changedField(old,state,k))
          if(!changed.length)changed.push('surface')
          const event=freeze({oldRevision:old.revision,revision:state.revision,instant:epoch,changed})
          for(const [id,fn] of [...listeners])if(listeners.get(id)===fn)try{fn(event)}catch{}
        }
      }while(dirty&&!stopped)
      return conditions
    }finally{projecting=false}
  }
  function refresh(){
    check()
    if(projecting){dirty=true;return}
    const epoch=w?.projection?.()??clock.now().instant
    if(w)w.project(epoch,true)
    else project(epoch,local())
  }
  function replacement(owner:string,value:unknown){
    check()
    requireValid(typeof owner==='string'&&owner.trim())
    const next=new Map(layers)
    if(value===null){next.delete(owner);return next}
    const batch=typeof value==='object'&&('global' in value||'local' in value)
    const data=value as {global?:Pins,local?:{surface:string,values:Pins}[]}
    if(batch)requireValid(Object.keys(data).every(k=>k==='global'||k==='local'))
    const patch=validate(batch?data.global===undefined?{}:data.global:value)
    next.delete(owner)
    const lower=ordered(new Map([...next].filter(([k])=>owner==='capture'||k!=='capture')))
    function aliases(p:Pins,wind:Environment['wind']){
      if(p.windEast===undefined&&p.windSouth===undefined)return p
      const {windEast,windSouth,...rest}=p
      return validate({...rest,wind:[windEast??wind[0],windSouth??wind[1]]})
    }
    const wind=provided.wind??[basis.raw.windX,basis.raw.windZ]
    const global=aliases(patch,merged(undefined,lower).wind??wind)
    const local=new Map<string,Pins>()
    if(batch&&data.local!==undefined){
      requireValid(Array.isArray(data.local))
      for(const row of data.local){
        requireValid(row&&Object.keys(row).length===2&&validId(row.surface)&&!local.has(row.surface))
        local.set(row.surface,aliases(validate(row.values),global.wind??merged(row.surface,lower).wind??wind))
      }
    }
    next.set(owner,{global,local})
    return next
  }
  function replacePins(owner:string,value:unknown){
    if(owner==='capture'&&value===null){check();held=undefined;captured.clear()}
    layers=replacement(owner,value)
    refresh()
  }
  const current=()=>{check();return state}
  function subscribe(owner:string,fn:(notice:Notice)=>void){
    check()
    requireValid(typeof owner==='string'&&owner.trim()&&typeof fn==='function'&&!listeners.has(owner))
    listeners.set(owner,fn)
    return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
  }
  const orbits=(p:Point)=>live.has('sun-moon-ephemeris')?produce('sun-moon-ephemeris',state,p):{}
  // The view and perception need directions without a second pass through
  // exposure, lamp rays, wind and deposits. Sight rays already know their layer.
  function skyPins(p:Point,locate=true){
    const surface=p.surface??(locate&&p.enclosure?.exposure!=='inside'&&active.some(l=>l.local.size)
      ?options.site?.(p,state).surface:undefined)
    return merged(surface)
  }
  function directions(p:Point,pins:Pins){
    const patch=orbits(p)
    const sun=pins.sun??patch.sun??state.sun
    return {sun,altitude:Math.asin(Math.max(-1,Math.min(1,sun[1])))*180/Math.PI,
      moonDirection:pins.moonDirection??patch.moonDirection??state.moonDirection,
      moonPhase:pins.moonPhase??patch.moonPhase??state.moonPhase}
  }
  function skyAt(arg:Point,locate=true){
    check()
    const p=point(arg)
    return directions(p,skyPins(p,locate))
  }
  function atmosphereAt(arg:Point){
    check()
    // Captures hold each reader's first response at the point. Preserve
    // that order even when only the air column is needed for this draw.
    if(held!==undefined)return at(arg)
    const p=point(arg),pins=skyPins(p)
    // Wind, ground, shelter and lamps cannot change either of these fields.
    return {...directions(p,pins),instant:state.instant,revision:state.revision,
      cloud:pins.cloud??state.cloud,visibilityM:pins.visibilityM??state.visibilityM}
  }
  function hasIceOverride(surface:string){
    check()
    // Use the same published layers and saved changes as at(), including
    // the frozen set during a capture. An explicit zero still takes priority.
    for(const entry of active)if(entry.global.ice!==undefined||entry.local.get(surface)?.ice!==undefined)return true
    return deposits.some(r=>r.surface===surface&&r.values.ice!==undefined)
  }
  // Ground deposits need the live roof test, but not lamp or shadow rays.
  // Only frost needs the local sun and wind. Readers that need the full
  // point environment, captures and local edits still go through at().
  function readGround<T>(arg:Point,read:(s:Environment,exposure:Environment['exposure'],air:GroundAir)=>T,
    independent?:(s:Environment,air:GroundAir)=>T|undefined,localAir=false){
    check()
    const {surface}=arg
    if(!surface||held!==undefined||active.some(l=>l.local.has(surface))||
      deposits.some(r=>r.surface===surface)||state.origins.wetness==='pin'||
      state.origins.ice==='pin'||state.origins.snowDepthM==='pin')return
    const p=point(arg)
    let air:GroundAir=state
    if(localAir&&state.precipitation==='none'){
      const field=live.get('wind-field')
      if(field&&!field.reader.outdoorWind)return
      const sun=state.origins.sun==='pin'?state.sun:orbits(p).sun??state.sun
      const wind=field?produce('wind-field',state,p).wind??state.wind:state.wind
      const altitude=Math.asin(Math.max(-1,Math.min(1,sun[1])))*180/Math.PI
      air={sun,altitude,wind}
    }
    // Only skip the roof test when all exposures give the same answer.
    // Apply capture, edit and point validation to both paths.
    if(independent){
      reading=true
      try{
        const result=independent(state,air)
        if(result!==undefined)return result
      }finally{reading=false}
    }
    const site=sites.get(surface)??options.shelter?.(p)??options.site?.(p,state)
    reading=true
    try{return read(state,p.enclosure?.exposure??site?.exposure??'unknown',air)}
    finally{reading=false}
  }
  function at(arg:Point):Environment{
    check()
    const p=point(arg),site:Site=(p.surface&&sites.get(p.surface)||options.site?.(p,state))??{exposure:'unknown'}
    const exposure=p.enclosure?.exposure??site.exposure
    const surface=p.surface??(p.enclosure?.exposure==='inside'?undefined:site.surface)
    const pins=merged(surface)
    const covered=exposure==='covered'||exposure==='inside'
    const overrides=covered?merge({precipitation:'none'},pins):pins
    const r=resolveAt(basis,state.instant,{...provided,...orbits(p)},overrides).reading
    const origins={...r.origins}
    if(covered&&pins.precipitation===undefined&&!pins.rateMmH){
      for(const k of ['precipitation','rateMmH','rain','snow','mist'])origins[k]='exposure'
    }
    if(exposure==='inside'&&!pins.wind)origins.wind='exposure'
    if(origins.light!=='pin')origins.light='exposure'
    const clear=p.enclosure?p.enclosure.clearSky:site.clearSky
    const shade=covered&&!clear||(site.shadow??(site.exposure==='open'&&options.shadow?.(p,r.sun)))
    const daylight=r.light*(exposure==='inside'&&!clear?0:shade?.5:1)
    let sample:Environment={...r,origins,exposure,surface:surface??null,revision:state.revision,
      cloud:pins.cloud??state.cloud,wind:pins.wind??(exposure==='inside'?[0,0]:r.wind),
      light:pins.light??Math.max(daylight,live.has('light')?0:site.light??0)}
    function apply(patch:Pins,source:string){
      const fields={...sample.origins}
      // The reader still runs for every point. Its validated patch can be
      // applied directly unless an override masks one of the returned fields.
      let effective=patch
      for(const k of Object.keys(patch) as (keyof Pins)[]){
        if(!Object.hasOwn(pins,k))fields[k]=source
        else{
          if(effective===patch)effective={...patch}
          delete effective[k]
        }
      }
      const estimates=sample.estimates.filter(k=>!Object.hasOwn(patch,k))
      // Live readers already received a deep-frozen snapshot. Their patches
      // are validated and frozen, so only the two new collections need work.
      // A held capture can reuse a patch without visiting a live reader.
      const frozen=Object.isFrozen(sample)
      sample={...sample,...effective,origins:fields,estimates}
      if(frozen){
        Object.freeze(fields)
        Object.freeze(estimates)
        Object.freeze(sample)
      }
    }
    for(const slot of ['wind-field','surface-weather-layer','light'] as const){
      if(live.has(slot)){
        const patch=produce(slot,sample,p)
        if(patch.light!==undefined)apply({light:Math.max(daylight,patch.light)},'provider')
        else apply(patch,'provider')
      }
      if(slot==='surface-weather-layer'&&surface)for(const row of deposits)if(row.surface===surface)apply(row.values,'durable')
    }
    return freezeReading(sample)
  }
  function probe(kind:Kind,arg:Point){
    const s=at(arg),result=receipt(kind,point(arg),s,state)
    consumers.set(kind,result)
    return result
  }
  function supply(id:string,site?:Site){
    check();requireValid(validId(id))
    if(site===undefined){if(!supplied.delete(id))return}
    else{
      requireValid(site&&['open','covered','inside'].includes(site.exposure)&&
        (site.light===undefined||Number.isFinite(site.light)&&site.light>=0&&site.light<=1)&&
        [site.clearSky,site.shadow].every(v=>v===undefined||typeof v==='boolean'))
      const value={exposure:site.exposure,clearSky:site.clearSky,light:site.light,shadow:site.shadow}
      if(JSON.stringify(supplied.get(id))===JSON.stringify(value))return
      supplied.set(id,value)
    }
    version++;refresh()
  }
  function invalidate(owner:string){
    check();requireValid([...producers.values()].some(e=>e.owner===owner))
    version++;refresh()
  }
  function register(owner:string,slot:Slot,reader:Reader,appearance?:Present){
    check();requireValid(validId(owner)&&Object.hasOwn(slots,slot)&&!producers.has(slot)&&typeof reader==='function')
    requireValid(appearance===undefined||slot==='weather-system'&&typeof appearance==='function')
    const entry={owner,reader,appearance}
    producers.set(slot,entry)
    try{invalidate(owner)}catch(error){producers.delete(slot);throw error}
    return ()=>{if(producers.get(slot)===entry){producers.delete(slot);version++;refresh()}}
  }
  function change(owner:string,batch:Correction[]){
    check()
    requireValid(producers.get('surface-weather-layer')?.owner===owner&&validId(owner)&&Array.isArray(batch)&&batch.length)
    requireValid(state.instant===clock.now().instant&&held===undefined)
    const seen=new Set<string>()
    const next=rows.slice()
    for(const row of batch){
      requireValid(row&&Object.keys(row).length===2&&validId(row.surface)&&!seen.has(row.surface))
      seen.add(row.surface)
      const i=next.findIndex(r=>r.surface===row.surface&&r.owner===owner)
      if(i>=0)next.splice(i,1)
      if(row.values!==null)next.push({owner,surface:row.surface,values:validate(row.values)})
    }
    next.sort(compare)
    requireValid(accepts({changes:next}))
    if(JSON.stringify(rows)===JSON.stringify(next))return
    rows=next;version++;options.checkpoint?.();refresh()
  }
  function save(){check();return structuredClone({changes:rows})}
  function stop(){
    if(stopped)return
    stopped=true
    listeners.clear();layers.clear();captured.clear();producers.clear();live.clear();supplied.clear();sites.clear();consumers.clear();active=[];deposits=rows=[];held=undefined;input=null
    if(w?.environment===project){w.environment=undefined;w.project(w.projection?.()??state.instant,true)}
  }
  if(w){requireValid(!w.environment);w.environment=project}
  try{refresh()}catch(e){if(w)w.environment=undefined;throw e}
  return {current,replay,at,skyAt,atmosphereAt,hasIceOverride,readGround,supply,probe,register,invalidate,change,save,refresh,subscribe,replacePins,clearPins:(owner:string)=>replacePins(owner,null),stop,
    trace(){check();return freeze({current:state,input,simulated:!!presentation,held:held!==undefined,pins:merged(),local:describe(active),failures:[...failures],consumers:[...consumers.values()]})},
    capture(global:unknown,local:unknown=[]){
      check()
      requireValid(global!==null)
      layers=replacement('capture',{global,local});heldVersion=version;captured.clear()
      held=w?.report?{...w.report}:null;heldCached=w?.status==='cached'
      return layers.get('capture')!.global
    },
    release(){if(!stopped&&layers.delete('capture')){held=undefined;captured.clear();refresh()}}}
}
