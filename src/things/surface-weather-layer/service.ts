import {freeze,requireValid,type EnvironmentState,type Environment} from '../environment-state/index.ts'
import {ground,point,validId,type Point,type Correction} from '../environment-state/local.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {Film,catchment,distance,retention,supply,transmission,type Position,type Crown} from './film.ts'

export const id='surface-weather-layer'
type Vector=readonly [number,number,number]
export type Hit=Point & {normal?:Position|Vector,level?:string,part?:string,owner?:string,code?:number,
  family?:string,rest?:Vector,tree?:number,triangle?:string,run?:string}
type Notice={revision:number,oldRevision:number,instant:number,parts:string[],bounds:number[]|null,changed:string[]}
type Channel='wetness'|'snowDepthM'|'ice'|'frost'
const families:Record<number,string>={1:'vegetation',3:'concrete',4:'pavers',5:'asphalt',43:'concrete',44:'asphalt',45:'concrete',74:'concrete',168:'concrete',171:'concrete'}
function unit(n:Hit['normal']):Vector{
  if(!n)return [0,1,0]
  const [x,y,z]='x' in n?[n.x,n.y,n.z]:n
  const l=Math.hypot(x,y,z)
  requireValid(l>0&&Number.isFinite(l))
  return [x/l,y/l,z/l]
}

export function install(env:EnvironmentState,index:Surfaces,crowns:(p:Point)=>Iterable<Crown>,
  signal:AbortSignal,committed:()=>number,materialsReady:()=>Promise<void>){
  let city=env.current(),revision=1
  let history=new Film(city.instant,supply(city)),observed=false
  let active=history
  const failures=new Set<string>(),known=new Set<string>()
  const listeners=new Map<string,(event:Notice)=>void>()
  const report=(key:string)=>{
    if(!failures.has(key)){failures.add(key);console.warn(id,key)}
  }
  function model(p:Hit,s:Environment,film:Film){
    observed=true
    const {x,y,z}=p,level=p.level??'ground'
    const face=index.groundAt(x,z,level)
    const normal=unit(p.normal??face?.normal)
    const rest:Vector=p.rest?[...p.rest]:[x,y,z]
    requireValid(rest.length===3&&rest.every(Number.isFinite))
    const code=p.code??face?.code??0
    const tree=transmission(p,crowns(p),p.tree,row=>report('Invalid crown '+row))
    const E=s.exposure==='unknown'?1:s.exposure==='inside'||s.exposure==='covered'?0:tree
    const A=catchment(E,normal[1]),T=retention(distance(rest[0],rest[2]))
    const wetness=film.sample(A,T)
    const downhill=Math.hypot(normal[0],normal[2])||1
    const key=p.surface??s.surface??(level==='ground'?ground(x,z):level+'/'+(p.part??face?.part))
    return freeze({key,revision,instant:film.instant,rest,world:[x,y,z],normal,level,class:code,
      owner:p.owner??face?.owner??id,part:p.part??face?.part??key,triangle:p.triangle??face?.triangle??null,
      run:p.run??face?.run??null,family:p.family??(level.startsWith('deck-')?'wood':families[code]??null),
      exposure:s.exposure,E,throughfall:tree,crownSource:'inferred',drainage:[normal[0]/downhill,normal[2]/downhill],
      wetness,snowDepthM:s.snowDepthM,ice:s.ice,frost:0,dryingSeconds:wetness*T,T,
      activeOwner:id,provenance:{wetness:'estimate',snowDepthM:s.origins.snowDepthM,ice:s.origins.ice,frost:'legacy'}})
  }
  type Estimate=ReturnType<typeof model>
  type Contributor={owner:string,reader:(hit:Estimate)=>number|null}
  const writers=new Map<Channel,Contributor>()
  let reading=false
  function check(){signal.throwIfAborted();requireValid(!reading)}
  function replacements(hit:Estimate){
    const values:Partial<Record<Channel,number>>={}
    const sources:Partial<Record<Channel,string>>={}
    reading=true
    try{
      for(const [channel,{owner,reader}] of writers){
        try{
          const v=reader(hit)
          if(v===null)continue
          requireValid(Number.isFinite(v)&&v>=0&&v<=(channel==='snowDepthM'?20:1))
          values[channel]=v;sources[channel]=owner
        }catch{report('Invalid '+channel+' from '+owner)}
      }
    }finally{reading=false}
    return {values,sources}
  }
  function resolveHit(p:Hit,s:Environment){
    const hit=model(p,s,active)
    return {hit,...replacements(hit)}
  }
  // env.at strips geometric fields from Point. Carry the caller's face
  // across that synchronous read so each specialist sees it only once.
  type Query={p:Hit,result?:ReturnType<typeof resolveHit>}
  let query:Query|undefined
  function sample(p:Hit|null){
    check()
    if(!p)return null
    const q=point(p)
    if(p.normal)unit(p.normal)
    if(p.rest)requireValid(p.rest.length===3&&p.rest.every(Number.isFinite))
    const level=p.level??'ground'
    const face=index.groundAt(p.x,p.z,level)
    if(!face&&(!p.normal||(!p.part&&!p.surface)))return null
    if(level!=='ground'&&!q.surface&&!face&&!p.part)return null
    const surface=q.surface??(level==='ground'?ground(q.x,q.z):level+'/'+(p.part??face!.part))
    const request:Query={p:{...p,surface}}
    query=request
    let s:Environment
    try{s=env.at({...q,surface})}finally{query=undefined}
    const {hit,values,sources}=request.result??resolveHit(request.p,s)
    const provenance={...hit.provenance,...sources}
    const result={...hit,...values,provenance}
    for(const field of ['wetness','snowDepthM','ice'] as const){
      const origin=s.origins[field]
      if(origin==='pin'||origin==='durable'){
        result[field]=s[field];provenance[field]=origin
      }
    }
    result.dryingSeconds=result.wetness*hit.T
    result.activeOwner=provenance.wetness==='estimate'?id:provenance.wetness
    if(face&&s.exposure!=='unknown')known.add(surface)
    return freeze(result)
  }
  function publish(changed:string[],parts:string[]=[]){
    const event=freeze({oldRevision:revision,revision:++revision,instant:city.instant,parts:[...parts],bounds:null,changed:[...changed]})
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn)try{fn(event)}catch{report('Listener '+owner)}
  }
  const unsubscribe=env.subscribe(id,event=>{
    const prior=city
    city=env.current()
    // The automatic weather producer can join this same host setup
    // batch after us. Its initial front precedes any elapsed interval.
    if(!observed&&history.rows[0].from===city.instant&&prior.origins.precipitation!=='provider'&&
      city.origins.precipitation==='provider')history=new Film(city.instant,supply(city))
    active=city.instant===committed()?history:history.copy()
    active.set(city.instant,supply(city))
    publish(event.changed)
  })
  const groundOff=index.groundChanged((_,parts)=>publish(['geometry'],parts))
  const unregister=env.register(id,id,(s,p)=>{
    if(!p||!s.surface?.startsWith('ground/'))return
    const result=resolveHit(query?.p??p,s)
    if(query)query.result=result
    const {frost,...values}=result.values
    return {wetness:result.hit.wetness,...values}
  })
  const service={
    sample,
    contact(body:object){
      check()
      return sample(index.groundContact(body))
    },
    async ready(keys:string[]=[],version=revision){
      check()
      if(version!==revision)throw Error('Stale surface weather revision')
      const groundVersion=index.revision
      let cancel!:()=>void
      const interrupted=new Promise<never>((_,reject)=>{
        cancel=()=>reject(signal.reason);signal.addEventListener('abort',cancel,{once:true})
      })
      try{
        await Promise.race([Promise.all([index.groundReady(keys,groundVersion),materialsReady()]),interrupted])
        signal.throwIfAborted()
        if(groundVersion!==index.revision)throw Error('Ground changed during material preparation')
        return revision
      }finally{signal.removeEventListener('abort',cancel)}
    },
    subscribe(owner:string,fn:(event:Notice)=>void){
      check();requireValid(validId(owner)&&typeof fn==='function'&&!listeners.has(owner))
      listeners.set(owner,fn)
      return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
    },
    contribute(owner:string,channel:Channel,reader:Contributor['reader']){
      check();requireValid(validId(owner)&&typeof reader==='function'&&!writers.has(channel)&&
        ['wetness','snowDepthM','ice','frost'].includes(channel))
      const entry={owner,reader}
      writers.set(channel,entry);env.invalidate(id)
      return ()=>{
        if(writers.get(channel)===entry){check();writers.delete(channel);env.invalidate(id)}
      }
    },
    correct(rows:Correction[]){
      check()
      const saved=env.save().changes
      requireValid(Array.isArray(rows))
      for(const r of rows)requireValid(r&&(known.has(r.surface)||saved.some(s=>s.surface===r.surface)))
      env.change(id,rows)
    }
  }
  return {service,film:()=>active,failures,report,
    reset(){active=new Film(city.instant,supply(city))},
    restore(){active=history},
    stop(){unsubscribe();groundOff();unregister();listeners.clear();writers.clear();known.clear()}}
}
export type SurfaceWeather=ReturnType<typeof install>['service']
