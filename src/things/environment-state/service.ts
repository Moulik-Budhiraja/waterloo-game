import {outlook,waterlooSun,type Conditions,type Report,type Waterloo} from '../../weather.ts'
import type {GameClock} from '../game-clock/index.ts'
import {freeze,resolve,validate,requireValid,type Environment,type Pins} from './index.ts'

type Notice={oldRevision:number,revision:number,instant:number,changed:string[]}
export function createEnvironment(clock:Pick<GameClock,'at'|'now'>,local:()=>Conditions,w?:Waterloo){
  let published:Conditions,state:Environment,signature='',projecting=false,stopped=false,dirty=false
  let input:Report|null=null,held:Report|null|undefined,heldCached=false
  const listeners=new Map<string,(notice:Notice)=>void>()
  let layers=new Map<string,Pins>()
  const check=()=>{if(stopped)throw new DOMException('Environment stopped','AbortError')}
  function merged(map=layers){
    const pins:Pins={}
    for(const owner of [...map.keys()].sort((a,b)=>Number(a==='capture')-Number(b==='capture'))){
      const p=map.get(owner)!
      if(p.precipitation==='none')delete pins.rateMmH
      if(p.rateMmH&&pins.precipitation==='none')delete pins.precipitation
      Object.assign(pins,p)
    }
    return Object.fromEntries(Object.entries(pins).sort(([a],[b])=>a.localeCompare(b))) as Pins
  }
  function base(epoch:number,raw:Conditions){
    const report=held===undefined?w?.report??null:held
    return {raw:held===undefined?raw:outlook(waterlooSun(epoch),report,w?.choice.sky),report,
      cached:held===undefined?w?.status==='cached':heldCached,manual:w?!!w.choice.sky:true}
  }
  function project(epoch:number,raw:Conditions){
    check()
    if(projecting){dirty=true;return raw}
    projecting=true
    try{
      let conditions=raw
      do{
        dirty=false
        const b=base(epoch,raw),pins=merged()
        const key=JSON.stringify([epoch,b.raw,b.report,b.manual,b.cached,pins])
        if(signature===key)return published
        const result=resolve(b.raw,clock.at(epoch),b.report,b.manual,b.cached,pins)
        published=conditions=result.conditions
        const old=state
        signature=key
        input=b.report&&freeze({...b.report})
        state=freeze({...result.reading,revision:(old?.revision??0)+1})
        if(old&&listeners.size){
          const changed=(Object.keys(state) as (keyof Environment)[]).filter(k=>k!=='revision'&&JSON.stringify(old[k])!==JSON.stringify(state[k]))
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
    const patch=validate(value)
    next.delete(owner)
    const epoch=w?.projection?.()??clock.now().instant
    const b=base(epoch,w?outlook(waterlooSun(epoch),w.report,w.choice.sky):local())
    // Resolve aliases once so a later change in the feed cannot make a valid pin exceed 25 m/s.
    if(patch.windEast!==undefined||patch.windSouth!==undefined){
      const {windEast,windSouth,...rest}=patch
      const lower=owner==='capture'?next:new Map([...next].filter(([k])=>k!=='capture'))
      const wind=merged(lower).wind??[b.raw.windX,b.raw.windZ]
      next.set(owner,validate({...rest,wind:[windEast??wind[0],windSouth??wind[1]]}))
    }else next.set(owner,patch)
    return next
  }
  function replacePins(owner:string,value:unknown){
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
  function stop(){
    if(stopped)return
    stopped=true
    listeners.clear();layers.clear();held=undefined;input=null
    if(w?.environment===project){w.environment=undefined;w.project(w.projection?.()??state.instant,true)}
  }
  if(w){requireValid(!w.environment);w.environment=project}
  try{refresh()}catch(e){if(w)w.environment=undefined;throw e}
  return {current,refresh,subscribe,replacePins,clearPins:(owner:string)=>replacePins(owner,null),stop,
    trace(){check();return freeze({current:state,input,pins:merged()})},
    capture(global:unknown){
      check()
      requireValid(global!==null)
      layers=replacement('capture',global)
      held=w?.report?{...w.report}:null;heldCached=w?.status==='cached'
      return layers.get('capture')!
    },
    release(){if(!stopped&&layers.delete('capture')){held=undefined;refresh()}}}
}
