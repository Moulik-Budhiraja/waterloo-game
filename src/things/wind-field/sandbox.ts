import type {Building} from './walls.ts'
import {Waterloo} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {integer} from '../game-clock/calendar.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {install,type WindField} from './index.ts'
import {fixture} from './field.ts'

class Detached extends Waterloo {
  async refresh(){}
}

// Same clock, projection, slot and local resolver with no city or persistence.
export function sandbox(instant:number,blocks:Building[]=[]){
  const clock=createClock(integer(instant)),weather=new Detached(true)
  weather.projection=()=>instant
  const env=createEnvironment(clock,()=>weather.value,weather)
  let generation=0,closed=false,lastFailure=''
  let active:ReturnType<typeof install>|undefined
  function current(){
    if(!active)throw new DOMException('Wind sandbox stopped','AbortError')
    return active
  }
  function abort(){
    active?.stop()
    active=undefined
  }
  function start(raw:unknown={},fail=false){
    if(closed)throw new DOMException('Wind sandbox closed','AbortError')
    const next=fixture(raw)
    abort()
    generation++
    env.clearPins('test')
    const run=install(clock,env,blocks)
    try{
      if(fail)throw Error('Injected failure after wind registration')
      run.prepare(next)
      active=run
      return run.service
    }catch(e){
      lastFailure=String(e)
      run.stop()
      throw e
    }
  }
  function late(){
    const owner=generation
    return (fn:(service:WindField)=>void)=>{
      if(owner!==generation||!active)return false
      fn(active.service)
      return true
    }
  }
  function stepTo(t:number){
    if(closed)throw new DOMException('Wind sandbox closed','AbortError')
    instant=integer(t)
    env.refresh()
  }
  function trace(){
    return {generation,instant,...active?.stats(),registrations:active?.stats().registrations??0,lastFailure,failures:env.trace().failures}
  }
  return {start,restart:start,abort,stepTo,late,trace,environment:env,
    prepare:(raw:unknown)=>current().prepare(raw),
    sample:(...args:Parameters<WindField['sample']>)=>current().service.sample(...args),
    batch:(...args:Parameters<WindField['batch']>)=>current().service.batch(...args),
    replaceBlock:(...args:Parameters<WindField['replaceBlock']>)=>current().service.replaceBlock(...args),
    pins:(pins:unknown)=>env.replacePins('test',pins),
    clearPins:()=>env.clearPins('test'),
    dispose(){if(!closed){closed=true;abort();env.stop();clock.stop()}}}
}
