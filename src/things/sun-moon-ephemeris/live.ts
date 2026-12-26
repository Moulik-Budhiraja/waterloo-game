import type {Conditions,Waterloo} from '../../weather.ts'
import {fetchRun} from '../../park-plan.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Point as Site,Reader} from '../environment-state/local.ts'
import type {GameClock} from '../game-clock/index.ts'
import {campus,observer,type Ephemeris,type Point,type createEphemeris} from './index.ts'
import {solarMinutes} from './events.ts'

type Minutes=ReturnType<typeof solarMinutes>
type Sky=ReturnType<EnvironmentState['skyAt']>
type Runtime=ReturnType<typeof createEphemeris>
export const owner='sun-moon-ephemeris'
export function orbitalReader(service:Ephemeris,record?:(local:boolean)=>void):Reader{
  return (input,p)=>{
    const {sun,moonDirection,moonPhase}=service.at(p??campus,input.instant)
    record?.(!!p)
    return {sun,moonDirection,moonPhase}
  }
}

export function project(raw:Conditions,sky:Sky,times:Minutes):Conditions{
  const {sun:[east,up,south],altitude,moonDirection:[x,y,z],moonPhase:moon}=sky
  return {...raw,...times,east,up,south,altitude,moon,lunar:{...raw.lunar,x,y,z,phase:moon}}
}
export function open(minute:number,{sunrise,sunset}:Minutes){
  return minute>=Math.max(360,sunrise)&&minute<Math.min(1380,sunset)
}

// One observer and one stationary fetch run, independent of explicit day
// queries. Walking changes the first entry without filling the day LRU.
export function minutes(clock:GameClock){
  let last:{x:number,z:number,date:string,revision:string,times:Minutes}|undefined
  return (p:Point,date:string)=>{
    const revision=clock.now().dataRevision
    if(last&&last.x===p.x&&last.z===p.z&&last.date===date&&last.revision===revision)return last.times
    const {latitude,longitude}=observer(p)
    const times=solarMinutes(clock,date,latitude,longitude)
    last={x:p.x,z:p.z,date,revision,times}
    return times
  }
}

export const sunlight=new WeakMap<object,(p:Site)=>Sky>()
export const views=new WeakMap<object,ReturnType<typeof createView>>()
export function createView(w:Waterloo,player:Site,set:(value:Conditions,observer:Site)=>void){
  let binding:ReturnType<typeof bind>|undefined
  let skyGeneration=0
  function bind(clock:GameClock,env:EnvironmentState,runtime:Runtime,signal:AbortSignal,record?:(p:Site,t:number)=>void){
    if(binding)throw Error('Duplicate sky view')
    const here=minutes(clock),park=minutes(clock)
    const previous=w.onChange
    let anchor:Site|undefined
    let last:{x:number,y:number,z:number,t:number,revision:number,skyGeneration:number,raw:Conditions,value:Conditions}|undefined
    function apply(){
      if(signal.aborted||binding!==session)return
      const p=anchor??player,t=w.projection!()
      const {x,y,z}=p,{revision}=env.current(),raw=w.value
      // A committed wait can refresh the panel, bridge and snap at the
      // same instant. Reapply the uniforms (the shadow target may move)
      // without republishing or repeating either calculation.
      if(last&&last.raw===raw&&last.t===t&&last.revision===revision&&last.x===x&&last.y===y&&last.z===z){
        last.skyGeneration=skyGeneration
        set(last.value,p)
        return false
      }
      const sample=runtime.publish(p,t)
      const times=here(p,sample.date)
      const value=project(raw,env.current().instant===t?env.skyAt(p):sample,times)
      const changed=!last||value.sunrise!==last.value.sunrise||value.sunset!==last.value.sunset
      last={x,y,z,t,revision,skyGeneration,raw,value}
      set(value,p)
      record?.(p,t)
      return changed
    }
    function refresh(){
      if(signal.aborted||binding!==session)return
      apply()
      previous()
    }
    const session={
      draw(p?:Site){
        anchor=p
        if(apply()&&!p)previous()
      },
      // A roof change or a sky retry can occur while simulation is paused.
      // Reapply the held observer only if an ordinary draw has not done so.
      sync(instant:number,revision:number){
        if(!last||last.t!==instant||last.revision!==revision||last.skyGeneration!==skyGeneration)apply()
      },
      times:()=>last?.value??w.value,
      westOpen(){
        const city=env.current(),t=w.projection!()
        return open(w.value.minute,park(fetchRun,city.instant===t?city.date:clock.at(t).date))
      },
      stop(){
        if(binding!==session)return
        binding=undefined
        if(w.onChange===refresh)w.onChange=previous
        set(w.value,player)
        previous()
      }
    }
    binding=session
    w.onChange=refresh
    return session
  }
  return {bind,weather:w,draw(p?:Site){if(binding)binding.draw(p);else set(w.value,p??player)},
    setSkyGeneration(generation:number){skyGeneration=generation},
    sync(instant:number,revision:number){binding?.sync(instant,revision)},
    times:()=>binding?.times()??w.value,westOpen:()=>binding?.westOpen()??open(w.value.minute,w.value)}
}
