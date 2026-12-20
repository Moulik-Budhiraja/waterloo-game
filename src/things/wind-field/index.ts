import type {Block} from '../../data.ts'
import {freeze,requireValid,type Environment,type EnvironmentState} from '../environment-state/index.ts'
import {ground,validId,type Point} from '../environment-state/local.ts'
import type {GameClock} from '../game-clock/index.ts'
import {fixture,snapshot,type Fixture} from './field.ts'

export const id='wind-field'
export type WindField=ReturnType<typeof install>['service']
export type WindReading=ReturnType<WindField['sample']>
type Outline=Pick<Block,'p'|'holes'|'base'|'h'|'lifted'>
type Output=Float32Array|Float64Array|number[]
type Notice=Parameters<EnvironmentState['subscribe']>[1]
type Frame=ReturnType<typeof snapshot>
export function install(clock:Pick<GameClock,'at'>,env:EnvironmentState){
  let stopped=false,frame:Frame|undefined,input:Environment|undefined
  let params:Fixture=fixture(),detach:(()=>void)|undefined
  const subscriptions=new Set<()=>void>()
  const edits=new Map<number,{revision:number,outline:Outline|null}>()
  function live(){
    if(stopped)throw new DOMException('Wind field stopped','AbortError')
  }
  // The weather slot runs before this local slot, even when registered later.
  // Never query the environment from a provider. Covered points can carry
  // different cloud pins, so only reuse the frame for matching wind inputs.
  function resolve(s:Environment){
    if(frame&&input&&frame.revision===s.revision&&input.cloud===s.cloud&&
      input.wind[0]===s.wind[0]&&input.wind[1]===s.wind[1]&&input.origins.wind===s.origins.wind)return frame
    const next=snapshot(clock.at(s.instant),s,params)
    if(s.exposure!=='inside'){input=s;frame=next}
    return next
  }
  function attach(){
    live()
    if(detach)return
    detach=env.register(id,id,(s,p)=>{
      if(stopped||!p||s.origins.wind==='pin'||s.exposure==='inside')return
      const f=resolve(s)
      return {wind:f.vector(f.gust(p.x,p.z))}
    })
  }
  function disconnect(){
    const off=detach
    detach=undefined
    off?.()
  }
  function current(){
    live()
    return resolve(env.current())
  }
  function sample(p:Point){
    live()
    const s=env.at(p)
    const {instant,revision,wind,exposure,surface}=s
    const speed=Math.hypot(...wind),city=env.current()
    const fixed=exposure==='inside'||!detach||s.origins.wind!=='provider'
    const f=fixed?undefined:resolve(city.cloud===s.cloud?city:{...city,cloud:s.cloud})
    const mean=f?.mean??wind,gust=f?.gust(p.x,p.z)??0
    return freeze({instant,revision,wind,mean,speed,excess:f?Math.max(0,speed-f.m):0,gust,
      exposure,surface,unknown:exposure==='unknown',inferred:exposure==='unknown',shelter:0,channel:0})
  }
  let hitRevision=-1,hits:Set<string>|undefined
  function batch(points:ArrayLike<number>,out:Output){
    live()
    requireValid(points&&Number.isSafeInteger(points.length)&&points.length>=0&&points.length%3===0&&
      (Array.isArray(out)||out instanceof Float32Array||out instanceof Float64Array)&&out.length===points.length/3*2)
    for(let i=0;i<points.length;i++)requireValid(Number.isFinite(points[i]))
    const f=current()
    // Rooted outdoor batches have no room owner. Only exact hit overrides
    // require the full site query (including the height test for ground).
    if(hitRevision!==f.revision){
      const locals=env.trace().local.filter(r=>r.values.wind||r.values.cloud!==undefined)
      hits=locals.length?new Set(locals.map(r=>r.surface)):undefined
      hitRevision=f.revision
    }
    const unbound=detach?undefined:env.current().wind
    const input=ArrayBuffer.isView(points)&&ArrayBuffer.isView(out)&&points.buffer===out.buffer?Array.from(points):points
    const result=hits?new Float64Array(out.length):out
    for(let i=0,j=0;i<input.length;i+=3,j+=2){
      const x=input[i],z=input[i+2]
      const v=hits?.has(ground(x,z))?env.at({x,y:input[i+1],z}).wind:
        unbound??f.vector(f.gust(x,z))
      result[j]=v[0];result[j+1]=v[1]
      if(out instanceof Float32Array&&v[0]*v[0]+v[1]*v[1]>624.99&&Math.hypot(Math.fround(v[0]),Math.fround(v[1]))>25){
        result[j]*=1-1.2e-7;result[j+1]*=1-1.2e-7
      }
    }
    if(result!==out)for(let j=0;j<out.length;j++)out[j]=result[j]
    return out
  }
  function subscribe(owner:string,fn:Notice){
    live()
    requireValid(validId(owner))
    const remove=env.subscribe(id+'/'+owner,fn)
    function off(){if(subscriptions.delete(off))remove()}
    subscriptions.add(off)
    return off
  }
  // M1 records validated owner revisions only. Lateral H and C remain zero.
  function replaceBlock(block:number,revision:number,outline:Outline|null){
    live()
    requireValid(Number.isSafeInteger(block)&&Number.isSafeInteger(revision)&&revision>=0)
    if(revision<=(edits.get(block)?.revision??-1))return false
    if(outline!==null){
      requireValid(outline&&[outline.h,outline.base,outline.lifted??0].every(Number.isFinite)&&outline.h>0&&
        (outline.lifted??0)>=0&&(!outline.holes||Array.isArray(outline.holes)))
      for(const ring of [outline.p,...outline.holes??[]]){
        requireValid(Array.isArray(ring)&&ring.length>=3)
        for(const v of ring)requireValid(Array.isArray(v)&&v.length===2&&Number.isFinite(v[0])&&Number.isFinite(v[1]))
      }
    }
    edits.set(block,{revision,outline:freeze(structuredClone(outline))})
    if(detach&&!env.trace().held)env.invalidate(id)
    return true
  }
  function prepare(raw?:unknown){
    live()
    const next=fixture(raw)
    params=next
    frame=input=undefined
    if(detach&&!env.trace().held)env.invalidate(id)
    return params
  }
  function stop(){
    if(stopped)return
    stopped=true
    for(const off of subscriptions)off()
    disconnect()
    edits.clear();hits=undefined
    params=fixture()
    frame=input=undefined
  }
  attach()
  return {service:Object.freeze({sample,batch,subscribe,replaceBlock}),prepare,stop,attach,disconnect,current,
    stats:()=>({registrations:Number(!!detach),subscriptions:subscriptions.size,edits:edits.size})}
}
