import {walls,type Building,type Outline} from './walls.ts'
import {freeze,requireValid,type Environment,type EnvironmentState} from '../environment-state/index.ts'
import {ground,validId,type Point} from '../environment-state/local.ts'
import type {GameClock} from '../game-clock/index.ts'
import {fixture,snapshot,type Fixture} from './field.ts'

export const id='wind-field'
export type WindField=ReturnType<typeof install>['service']
export type WindReading=ReturnType<WindField['sample']>
type Output=Float32Array|Float64Array|number[]
type Notice=Parameters<EnvironmentState['subscribe']>[1]
type Frame=ReturnType<typeof snapshot>
export function writeWind(out:Output,j:number,v:Environment['wind'],float:boolean){
  out[j]=v[0];out[j+1]=v[1]
  if(float&&v[0]*v[0]+v[1]*v[1]>624.99&&Math.hypot(Math.fround(v[0]),Math.fround(v[1]))>25){
    out[j]*=1-1.2e-7;out[j+1]*=1-1.2e-7
  }
}
export function install(clock:Pick<GameClock,'at'>,env:EnvironmentState,blocks:Building[]=[]){
  let geometry=walls([]),failure='',ready=false
  try{geometry=walls(blocks);ready=true}catch(error){failure=String(error)}
  let stopped=false,frame:Frame|undefined,input:Environment|undefined
  let params:Fixture=fixture(),detach:(()=>void)|undefined
  const subscriptions=new Set<()=>void>()
  const edits=new Map<number,number>()
  function live(){
    if(stopped)throw new DOMException('Wind field stopped','AbortError')
  }
  // The weather slot runs before this local slot, even when registered later.
  // Never query the environment from a provider. Covered points can carry
  // different cloud pins, so only reuse the frame for matching wind inputs.
  function resolve(s:Environment){
    if(frame&&input&&frame.revision===s.revision&&input.cloud===s.cloud&&
      input.wind[0]===s.wind[0]&&input.wind[1]===s.wind[1]&&input.origins.wind===s.origins.wind)return frame
    const next=snapshot(clock.at(s.instant),s,params,geometry)
    if(s.exposure!=='inside'){input=s;frame=next}
    return next
  }
  // When sample() enters the local slot, keep its diagnostics alongside
  // the authoritative value. Held captures can return a cached slot value.
  type Query={inferred:boolean,shelter:number,channel:number,mean?:Environment['wind'],gust?:number}
  let query:Query|undefined
  function attach(){
    live()
    if(detach)return
    function read(s:Environment,p?:Point){
      if(stopped||!p||s.origins.wind==='pin'||s.exposure==='inside')return
      const f=resolve(s)
      const gain=f.gain(p.x,p.y,p.z,query),gust=f.gust(p.x,p.z)
      if(query){query.mean=f.vector(0,gain);query.gust=gust}
      return {wind:f.vector(gust,gain)}
    }
    detach=env.register(id,id,Object.assign(read,{outdoorWind:true}))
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
    const report:Query={inferred:!ready,shelter:0,channel:0},previous=query
    let s:Environment
    try{query=report;s=env.at(p)}finally{query=previous}
    const {instant,revision,wind,exposure,surface}=s
    const speed=Math.hypot(...wind),unknown=exposure==='unknown'
    if(!report.mean&&exposure!=='inside'&&detach&&s.origins.wind==='provider'){
      const city=env.current(),f=resolve(city.cloud===s.cloud?city:{...city,cloud:s.cloud})
      report.mean=f.vector(0,f.gain(p.x,p.y,p.z,report))
      report.gust=f.gust(p.x,p.z)
    }
    const {mean=wind,gust=0,shelter,channel}=report
    return freeze({instant,revision,wind,mean,speed,excess:Math.max(0,speed-Math.hypot(...mean)),gust,
      exposure,surface,unknown,inferred:unknown||report.inferred,shelter,channel})
  }
  let hitRevision=-1,hits:Set<string>|undefined
  // A held clock preserves the gust even as unrelated environment fields
  // publish revisions. A steady fixture also survives advancing the clock.
  let placed:Frame|undefined
  function localPins(f:Frame){
    if(hitRevision!==f.revision){
      const locals=env.trace().local.filter(r=>r.values.wind||r.values.cloud!==undefined)
      hits=locals.length?new Set(locals.map(r=>r.surface)):undefined
      hitRevision=f.revision
    }
  }
  function placement(){
    const f=current()
    localPins(f)
    if(hits||!detach)return
    if(placed&&(placed.instant===f.instant||placed.steady&&f.steady)&&placed.walls===f.walls&&
      placed.still===f.still&&placed.mean[0]===f.mean[0]&&placed.mean[1]===f.mean[1])return placed
    return placed=f
  }
  function batch(points:ArrayLike<number>,out:Output){
    live()
    requireValid(points&&Number.isSafeInteger(points.length)&&points.length>=0&&points.length%3===0&&
      (Array.isArray(out)||out instanceof Float32Array||out instanceof Float64Array)&&out.length===points.length/3*2)
    for(let i=0;i<points.length;i++)requireValid(Number.isFinite(points[i]))
    const f=current()
    localPins(f)
    const unbound=detach?undefined:env.current().wind
    const input=ArrayBuffer.isView(points)&&ArrayBuffer.isView(out)&&points.buffer===out.buffer?Array.from(points):points
    const result=hits?new Float64Array(out.length):out
    for(let i=0,j=0;i<input.length;i+=3,j+=2){
      const x=input[i],z=input[i+2]
      const v=hits?.has(ground(x,z))?env.at({x,y:input[i+1],z}).wind:
        unbound??f.vector(f.gust(x,z),f.gain(x,input[i+1],z))
      writeWind(result,j,v,out instanceof Float32Array)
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
  function replaceBlock(block:number,revision:number,outline:Outline|null){
    live()
    requireValid(Number.isSafeInteger(block)&&Number.isSafeInteger(revision)&&revision>=0)
    if(revision<=(edits.get(block)??-1))return false
    try{geometry=geometry.replace(block,outline)}
    catch(error){failure=String(error);throw new RangeError('Invalid wind outline')}
    edits.set(block,revision)
    frame=input=undefined
    if(detach&&!env.trace().held)env.invalidate(id)
    return true
  }
  function prepare(raw?:unknown){
    live()
    const next=fixture(raw)
    params=next
    placed=undefined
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
    placed=undefined
    params=fixture()
    frame=input=undefined
  }
  attach()
  return {service:Object.freeze({sample,batch,subscribe,replaceBlock,current,placement}),prepare,stop,attach,disconnect,current,
    stats:()=>({registrations:Number(!!detach),subscriptions:subscriptions.size,edits:edits.size,blocks:geometry.count,ready,failure})}
}
