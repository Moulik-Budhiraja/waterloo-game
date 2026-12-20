import type {Conditions} from '../../weather.ts'
import type {Atmosphere} from '../../atmosphere.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Atmosphere as Sky} from '../sky-and-atmosphere/service.ts'
import type {RGB,Point} from '../sky-and-atmosphere/optics.ts'
import {locationOf,resolveLighting,type LightingSample,type MoonReader,type TimeOfDayLighting} from './index.ts'

export type Lights=Pick<Atmosphere,'sun'|'dome'|'air'|'lighting'>
type Source={
  environment:Pick<EnvironmentState,'current'|'at'>
  sky:Pick<Sky['service'],'frame'>
  instant:()=>number
  inside:()=>number
  player:Point
}

export function writeLights({sun,dome}:Lights,s:LightingSample,inside:number){
  const beam=s.D?s.sunRGB:s.moonRGB
  const power=s.D||s.moonStrength
  sun.intensity=power
  if(power)sun.color.setRGB(beam[0]/power,beam[1]/power,beam[2]/power)
  else sun.color.setRGB(0,0,0)
  sun.position.fromArray(s.activeDirection).setLength(116).add(sun.target.position)
  const vertical=Math.abs(s.activeDirection[1])>.999999
  sun.shadow.camera.up.set(0,vertical?0:1,vertical?1:0)
  dome.color.setRGB(...s.skyRGB).addScalar(s.flash)
  dome.groundColor.setRGB(...s.groundRGB).addScalar(s.flash)
  dome.intensity=1+.66*inside
}
const aligned=(a:RGB,b:RGB)=>a.every((v,i)=>Math.abs(v-b[i])<=1e-6)
const same=(a:RGB,b:RGB)=>a.every((v,i)=>v===b[i])
function unchanged(a:LightingSample,b:LightingSample){
  return a.instant===b.instant&&a.environmentRevision===b.environmentRevision&&a.skyGeneration===b.skyGeneration&&
    a.flash===b.flash&&a.point.x===b.point.x&&a.point.y===b.point.y&&a.point.z===b.point.z&&
    a.cloud===b.cloud&&a.snowDepthM===b.snowDepthM&&a.moonPhase===b.moonPhase&&
    a.providers.lunar===b.providers.lunar&&same(a.sun,b.sun)&&same(a.moonDirection,b.moonDirection)&&
    same(a.moonRGB,b.moonRGB)&&same(a.zenithRGB,b.zenithRGB)&&same(a.horizonRGB,b.horizonRGB)
}

export function bindLights(lights:Lights,{environment,sky,instant,inside,player}:Source){
  if(lights.lighting)throw Error('Duplicate lighting binding')
  const {sun,dome,air}=lights
  const prior={auto:sun.shadow.autoUpdate,sun:sun.color.clone(),intensity:sun.intensity,position:sun.position.clone(),up:sun.shadow.camera.up.clone(),
    sky:dome.color.clone(),ground:dome.groundColor.clone(),gain:dome.intensity}
  const listeners=new Map<string,(s:LightingSample)=>void>()
  const failures=new Map<string,number>()
  let main:LightingSample|undefined,flight:LightingSample|undefined
  let closed=false,reading=false,revision=0,version=0
  let moon:{owner:string,reader:MoonReader}|undefined
  function check(){
    if(closed)throw new DOMException('Lighting stopped','AbortError')
    if(reading)throw Error('Recursive lighting query')
  }
  function warn(owner:string,id:number){
    if(failures.get(owner)===id)return
    failures.set(owner,id)
    console.warn('Invalid lighting input',owner,id)
  }
  function sample(p:Point,flash:number,sequence:number,c?:Conditions){
    const point=locationOf(p),t=instant(),city=environment.current()
    const environmentRevision=city.revision
    const base={point,instant:t,flash,environmentRevision}
    reading=true
    try{
      // frame() resolves environment.at and the ephemeris at the physical
      // observer. No chase offset or shadow-target rounding enters the query.
      const frame=sky.frame({position:point},point)
      const {sun,moonDirection,moonPhase,cloud,generation,origin}=frame
      if(frame.instant!==t||frame.revision!==environmentRevision||generation<0||
        origin.x!==point.x||origin.y!==point.y||origin.z!==point.z||
        c&&(!aligned(sun,[c.east,c.up,c.south])||!aligned(moonDirection,[c.lunar.x,c.lunar.y,c.lunar.z])))
        throw RangeError('Stale sky')
      const snowDepthM=c?city.snowDepthM:environment.at(point).snowDepthM
      return resolveLighting({...base,sun,moonDirection,moonPhase,cloud,snowDepthM,skyGeneration:generation,
        zenithRGB:frame.zenith,horizonRGB:frame.horizon},sequence,moon?.reader)
    }catch(error){
      if(!c)throw error
      warn('sky-and-atmosphere',environmentRevision)
      // Atmosphere has just prepared the complete legacy sky for these
      // projected conditions. Never combine a stale sky with a new axis.
      return resolveLighting({...base,sun:[c.east,c.up,c.south],moonDirection:[c.lunar.x,c.lunar.y,c.lunar.z],
        moonPhase:c.moon,cloud:c.cloud,snowDepthM:c.snowDepthM??city.snowDepthM,skyGeneration:-1,
        zenithRGB:[air.highSky.value.r,air.highSky.value.g,air.highSky.value.b],
        horizonRGB:[air.lowSky.value.r,air.lowSky.value.g,air.lowSky.value.b]},sequence,moon?.reader)
    }finally{reading=false}
  }
  function apply(c:Conditions,flash:number,p?:Point){
    if(closed||reading)return false
    if(!p){
      sun.shadow.autoUpdate=prior.auto
      sun.shadow.camera.up.copy(prior.up)
      return false
    }
    const primary=p===player,previous=primary?main:flight
    const token=version
    let next:LightingSample
    try{
      next=sample(p,flash,primary?revision+1:revision,c)
      if(closed||version!==token||environment.current().revision!==next.environmentRevision||instant()!==next.instant||
        p.x!==next.point.x||p.y!==next.point.y||p.z!==next.point.z)return !!previous
    }catch{
      if(closed)return false
      let id=previous?.environmentRevision??-1
      try{id=environment.current().revision}catch{}
      warn('conditions',id)
      if(!previous)return false
      next=previous
      air.toSun.value.fromArray(next.sun);air.toMoon.value.fromArray(next.moonDirection)
      air.moonPhase.value=next.moonPhase;air.cloudiness.value=next.cloud
      air.twilight.value=next.twilight;air.flash.value=next.flash
      air.highSky.value.fromArray(next.zenithRGB);air.lowSky.value.fromArray(next.horizonRGB)
    }
    if(moon&&next.providers.lunar==='invalid')warn(moon.owner,next.environmentRevision)
    writeLights(lights,next,primary?inside():0)
    // A zero-power beam has no shadow contribution. Retain the allocated
    // texture across the axis change, honour explicit needsUpdate requests
    // and resume automatic updates on the first nonzero beam.
    sun.shadow.autoUpdate=prior.auto&&(!sun.shadow.map||sun.intensity>0)
    if(!primary){flight=next;return true}
    flight=undefined
    if(previous&&unchanged(previous,next))return true
    main=next
    revision=next.revision
    for(const [owner,fn] of [...listeners]){
      if(closed||main!==next)break
      if(listeners.get(owner)===fn)try{fn(next)}catch(error){console.warn('Lighting subscriber',owner,error)}
    }
    return true
  }
  function ownerFree(owner:string){
    check()
    if(typeof owner!=='string'||!owner.trim()||listeners.has(owner)||moon?.owner===owner)
      throw RangeError('Invalid or duplicate lighting owner')
  }
  const service:TimeOfDayLighting=Object.freeze({
    current(){
      check()
      if(!main)throw Error('No valid lighting sample')
      return main
    },
    at(p:Point){check();return sample(p,air.flash.value,revision)},
    subscribe(owner:string,fn:(s:LightingSample)=>void){
      ownerFree(owner)
      if(typeof fn!=='function')throw RangeError('Invalid lighting subscriber')
      const listener=(s:LightingSample)=>fn(s)
      listeners.set(owner,listener)
      return ()=>{if(listeners.get(owner)===listener)listeners.delete(owner)}
    },
    bindMoon(owner:string,reader:MoonReader){
      ownerFree(owner)
      if(moon||typeof reader!=='function')throw RangeError('Invalid or duplicate moon reader')
      const entry=moon={owner,reader}
      version++
      return ()=>{if(moon===entry){moon=undefined;version++}}
    }
  })
  function stop(){
    if(closed)return
    closed=true;version++
    listeners.clear();failures.clear()
    moon=main=flight=undefined
    if(lights.lighting!==apply)return
    lights.lighting=undefined
    sun.shadow.autoUpdate=prior.auto
    sun.position.copy(prior.position);sun.shadow.camera.up.copy(prior.up)
    sun.color.copy(prior.sun);sun.intensity=prior.intensity
    dome.color.copy(prior.sky);dome.groundColor.copy(prior.ground);dome.intensity=prior.gain
  }
  lights.lighting=apply
  return {service,stop}
}
