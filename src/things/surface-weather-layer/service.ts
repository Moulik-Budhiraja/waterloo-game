import {freeze,requireValid,type EnvironmentState,type Environment,type GroundAir} from '../environment-state/index.ts'
import {ground,point,validId,type Point,type Correction} from '../environment-state/local.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {Film,catchment,distance,retention,supply,transmission,type Position,type Crown} from './film.ts'

import {surfaceAt,hash} from '../material-library/index.ts'
import {Winter,winter,dawn,slope} from './winter.ts'
import {Path} from './motion.ts'
import {fallingSnow} from './falling.ts'
import {Grid} from '../../geo.ts'

const around=Grid.prototype.around
export const id='surface-weather-layer'
type Vector=readonly [number,number,number]
export type Hit=Point & {normal?:Position|Vector,level?:string,part?:string,owner?:string,code?:number,
  family?:string,rest?:Vector,tree?:number,triangle?:string,run?:string,object?:object,face?:{a:number},seed?:number}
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

export function install(env:EnvironmentState,index:Surfaces,crowns:((p:Point)=>Iterable<Crown>)|{grid:Grid<Crown>},
  signal:AbortSignal,committed:()=>number,materialsReady:()=>Promise<void>){
  let city=env.current(),revision=1
  let history=new Film(city.instant,supply(city)),observed=false
  let active=history,solids=new Winter(city.instant,winter(city)),snow=solids
  let inferred=false
  const falling=fallingSnow(env,id+'/falling',committed,()=>observed)
  const paths=new Map<string,Path>()
  const pathKey=(key:string,rest:readonly number[])=>JSON.stringify([key,...rest])
  const failures=new Set<string>(),known=new Set<string>()
  const listeners=new Map<string,(event:Notice)=>void>()
  const report=(key:string)=>{
    if(!failures.has(key)){failures.add(key);console.warn(id,key)}
  }
  // A stationary root has a fixed half-metre key and drainage time.
  // Do not retain the point or hand any cached objects to contributors.
  type Root={x:number,z:number,key:string,T?:number,seed?:number,
    kept?:{state:unknown,y:number,up:number,south:number,values:Readonly<Record<Channel,number>>}}
  const roots=new WeakMap<Hit,Root>()
  function rootOf(p:Hit){
    const x=p.x,z=p.z,last=roots.get(p)
    if(last&&Object.is(last.x,x)&&Object.is(last.z,z))return last
    const root:Root={x,z,key:ground(x,z)}
    if(typeof x==='number'&&typeof z==='number')roots.set(p,root)
    return root
  }
  function drying(x:number,z:number,seed:number,root?:Root){
    if(!root||x!==root.x||z!==root.z||typeof seed!=='number')return retention(distance(x,z,seed))
    if(root.seed!==seed||root.T===undefined){
      root.T=retention(distance(x,z,seed))
      root.seed=seed
    }
    return root.T
  }
  const invalidCrown=(row:number)=>report('Invalid crown '+row)
  function throughfall(p:Hit){
    if(typeof crowns==='function')return transmission(p,crowns(p),p.tree,invalidCrown)
    const grid=crowns.grid,nearby=grid.around,x=p.x,z=p.z
    if(nearby!==around)return transmission(p,Reflect.apply(nearby,grid,[x,z,32])??[],p.tree,invalidCrown)
    // Visit exactly the live cells of Grid.around in the same order.
    // Carry the product across cells without regrouping the factors.
    const self=p.tree,s=grid.size
    let through=1
    for(let i=Math.floor((x-32)/s);i<=Math.floor((x+32)/s);i++){
      for(let j=Math.floor((z-32)/s);j<=Math.floor((z+32)/s);j++){
        const rows=grid.cells.get(i*16384+j)
        if(rows)through=transmission(p,rows,self,invalidCrown,through)
      }
    }
    return through
  }
  function exposureAt(p:Hit,exposure:Environment['exposure']){
    const tree=throughfall(p)
    const E=exposure==='unknown'?1:exposure==='inside'||exposure==='covered'?0:tree
    return {tree,E}
  }
  function model(p:Hit,s:Environment,film:Film,exposure=s.exposure,air:GroundAir=s,root?:Root){
    observed=true
    const {x,y,z}=p,level=p.level??'ground'
    const face=p.normal&&p.part&&p.owner&&p.code!==undefined&&p.run&&p.triangle?null:index.groundAt(x,z,level)
    const source=p.object?surfaceAt({object:p.object,face:p.face,groundClass:p.code}):null
    const normal=unit(p.normal??face?.normal)
    const rest:Vector=p.rest?[...p.rest]:[x,y,z]
    requireValid(rest.length===3&&rest.every(Number.isFinite))
    const code=p.code??face?.code??0
    const {tree,E}=exposureAt(p,exposure)
    const up=normal[1],A=catchment(E,up),B=E*slope(up)
    const seed=p.seed??(level==='ground'?17:hash(p.owner??source?.owner??level,p.part??source?.part??p.surface??level,p.family??source?.family??''))
    const T=drying(rest[0],rest[2],seed,root)
    const downhill=Math.hypot(normal[0],normal[2])||1
    const key=p.surface??s.surface??(level==='ground'?ground(x,z):level+'/'+(p.part??face?.part))
    const path=paths.size||typeof key!=='string'?paths.get(pathKey(key,rest)):undefined
    const deposits=path?.read(film,snow,T,{A,B,up})??
      {wetness:film.sample(A,T),...snow.sample(A,B)}
    const frost=A*dawn(s,air)
    // These numeric arrays belong only to the new estimate.
    const world=[x,y,z],drainage=[normal[0]/downhill,normal[2]/downhill]
    Object.freeze(rest);Object.freeze(normal);Object.freeze(drainage)
    if(typeof x==='number'&&typeof y==='number'&&typeof z==='number')Object.freeze(world)
    return freeze({key,revision,instant:film.instant,inferred,seed,A,B,rest,world,normal,level,class:code,
      owner:p.owner??source?.owner??face?.owner??id,part:p.part??source?.part??face?.part??key,triangle:p.triangle??face?.triangle??null,
      run:p.run??face?.run??null,family:p.family??source?.family??(level.startsWith('deck-')?'wood':families[code]??null),
      exposure,E,throughfall:tree,crownSource:'inferred',drainage,
      ...deposits,frost,celsius:s.celsius,dryingSeconds:deposits.wetness*T,T,
      activeOwner:id,provenance:{wetness:'estimate',snowDepthM:snow.rows.at(-1)!.measured?city.origins.snowDepthM:'estimate',ice:'estimate',frost:'estimate'}})
  }
  type Estimate=ReturnType<typeof model>
  type BareGround=(x:number,z:number,part:string)=>boolean
  // A bare field can leave a dry surface alone yet still replace rainwater.
  // Only a contributor which also leaves rain unchanged can opt into both.
  // A uniform film contributes a minimum wetness proportional to the
  // face's catchment, with no solid deposits. A local exception returns
  // undefined, so all the usual specialist readers receive the full hit.
  type RainFilm=(x:number,z:number,part:string,code:number)=>number|undefined
  type Contributor={owner:string,field?:boolean,reader:(hit:Estimate)=>number|null,bare?:BareGround,bareInRain?:boolean,rainFilm?:RainFilm,state?:()=>unknown}
  const writers=new Map<Channel,Contributor>()
  // Retain the result of real specialist contact reads for the matching
  // terrain or floor cell. Never invoke a JavaScript owner per fragment.
  const contacts=new Map<string,Partial<Record<Channel,number>>>()
  let contactRevision=0
  function clearContacts(){
    if(!contacts.size)return
    contacts.clear();contactRevision++
  }
  let reading=false,stopped=false
  function check(){
    signal.throwIfAborted()
    if(stopped)throw new DOMException('Surface weather stopped','AbortError')
    requireValid(!reading)
  }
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
    if(writers.size&&(hit.key.startsWith('ground/')||hit.key.startsWith('room/'))){
      // A material-mapped contributor already reaches unvisited fragments.
      // Echoing a point sample here would overwrite the whole half-metre cell.
      const cached={...values}
      for(const [channel,writer] of writers)if(writer.field)delete cached[channel]
      if(Object.keys(cached).length){
        contacts.set(hit.key,cached);contactRevision++
      }else if(contacts.delete(hit.key))contactRevision++
    }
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
    const level=p.level??(p.object?'object':p.surface&&!p.surface.startsWith('ground/')?p.surface.split('/')[0]:'ground')
    const face=index.groundAt(p.x,p.z,level)
    if(!face&&(!p.normal||(!p.part&&!p.surface)))return null
    if(level!=='ground'&&!q.surface&&!face&&!p.part)return null
    const surface=q.surface??(level==='ground'?ground(q.x,q.z):level+'/'+(p.part??face!.part))
    const request:Query={p:{...p,level,surface}}
    query=request
    let s:Environment
    try{s=env.at({...q,surface})}finally{query=undefined}
    const {hit,values,sources}=request.result??resolveHit(request.p,s)
    const provenance={...hit.provenance,...sources}
    const result={...hit,...values,provenance,baseIce:hit.ice}
    for(const field of ['wetness','snowDepthM','ice'] as const){
      const origin=s.origins[field]
      if(origin==='pin'||origin==='durable'){
        result[field]=s[field];provenance[field]=origin
      }
    }
    result.dryingSeconds=result.wetness*hit.T
    result.activeOwner=Object.values(provenance).find(v=>v==='pin')??
      Object.values(provenance).find(v=>v==='durable')??Object.values(sources)[0]??id
    if((level!=='ground'||surface===ground(p.x,p.z))&&(face||p.part&&p.normal)&&s.exposure!=='unknown')known.add(surface)
    return freeze(result)
  }
  let batch:{parts:string[],bounds:number[]|null,channels:string[]}|undefined
  function publish(changed:string[],parts:string[]=[]){
    const event=freeze({oldRevision:revision,revision:++revision,instant:city.instant,
      parts:batch?.parts??[...parts],bounds:batch?.bounds??null,changed:batch?.channels??[...changed]})
    batch=undefined
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn)try{fn(event)}catch{report('Listener '+owner)}
  }
  function settleAt(instant:number,s:Environment){
    snow.set(instant,winter(s))
    active.set(instant,supply(s))
  }
  // History is never saved. A planned past can be read again instead. Start
  // under the most that weather lays down, and look back until none of it is
  // left to matter. Snow on the ground then outlives a reload.
  const buried={depth:.05,measured:false,freeze:true,thaw:false}
  function recall(){
    const now=history.instant,before=history
    for(const days of [1,4,16,64]){
      const steps=env.replay(now-days*86400000,now)
      if(!steps)break
      const [{from,sample}]=steps
      history=active=new Film(from,supply(sample),1)
      solids=snow=new Winter(from,winter(sample),buried)
      for(const {from,sample} of steps)settleAt(from,sample)
      if(history.start()>=0&&solids.start()>=0)break
    }
    if(history!==before)env.invalidate(id)
  }
  const unsubscribe=env.subscribe(id,event=>{
    const prior=city
    city=env.current()
    // The automatic weather producer can join this same host setup
    // batch after us. Its initial front precedes any elapsed interval.
    if(!observed&&history.rows[0].from===city.instant&&prior.origins.precipitation!=='provider'&&
      city.origins.precipitation==='provider'){
      history=new Film(city.instant,supply(city));solids=new Winter(city.instant,winter(city))
    }
    const live=city.instant===committed()
    // The clock has reached a previewed instant. Its night already fell, under
    // the sky and pins of that moment. A later choice must not rewrite it, even
    // one made while another preview is already showing.
    if(active!==history&&prior.instant>history.instant&&prior.instant<=committed()){
      history=active;solids=snow
    }
    const from=history.instant
    snow=live?solids:solids.copy()
    active=live?history:history.copy()
    // Lay down what fell during a skip before the weather it ended in.
    // Without a plan the last input still stands for the whole gap.
    const gap=city.instant-from>1000,steps=gap?env.replay(from,city.instant):null
    inferred=gap&&!steps
    for(const {from,sample} of steps??[])settleAt(from,sample)
    settleAt(city.instant,city)
    publish(event.changed)
  })
  const groundOff=index.groundChanged((_,parts)=>publish(['geometry'],parts))
  const unregister=env.register(id,id,(s,p)=>{
    if(!p||(!query&&!s.surface?.startsWith('ground/')))return
    const result=resolveHit(query?.p??p,s)
    if(query)query.result=result
    const {frost,...values}=result.values
    const {wetness,snowDepthM,ice}=result.hit
    return {wetness,snowDepthM,ice,...values}
  })
  // The most this layer's own estimate leaves on any face. Its snow does not
  // count where another account answers for every face, as `state` tells.
  function peak(moving=false){
    const top=snow.sample(1,1)
    if(moving)top.snowDepthM=falling.depth(1,1)
    else if(writers.get('snowDepthM')?.state?.()!==undefined)top.snowDepthM=0
    return top
  }
  // The open horizontal face bounds all static deposits. A clear forecast
  // alone is insufficient: a puddle can outlast the rain by ten minutes.
  function bareGround(p:Hit,surface:string,air:GroundAir,root?:Root,moving=false){
    if(!known.has(surface)||paths.size||contacts.has(surface)||dawn(city,air)!==0)return
    const last=active.rows.length-1
    if(active.rows[last].supply!==0||active.start()!==last)return
    const top=peak(moving)
    if(top.ice!==0||top.snowDepthM!==0)return
    if(groundFilm(p,'bare',moving?writers.get('snowDepthM'):undefined)===undefined){
      const kept=root?.kept
      if(!kept||kept.state!==resting(p)||kept.y!==p.y)return
      const [,up,south]=unit(p.normal)
      return kept.up===up&&kept.south===south?kept.values:undefined
    }
    unit(p.normal)
    return {wetness:0,snowDepthM:0,ice:0,frost:0}
  }
  function groundFilm(p:Hit,mode:'bare'|'rain'|'impact',skip?:string|Contributor){
    let minimum=0
    let prior:RainFilm|undefined
    reading=true
    try{
      for(const writer of writers.values()){
        if(!writer.field)return
        if(writer===skip||writer.owner===skip)continue
        if(mode==='rain'&&!writer.bareInRain)return
        if(!writer.rainFilm||mode==='bare'||p.code===undefined){
          prior=undefined
          if(writer.bare?.(p.x,p.z,p.part!)!==true)return
          continue
        }
        // The same field can supply both ice and liquid water.
        if(writer.rainFilm===prior)continue
        prior=writer.rainFilm
        const amount=prior(p.x,p.z,p.part!,p.code)
        if(amount===undefined||!Number.isFinite(amount)||amount<0||amount>1)return
        minimum=Math.max(minimum,amount)
      }
    }finally{reading=false}
    return minimum
  }
  // Settled snow moves once in a few seconds. While every other field is
  // bare, a rooted plant keeps its reading until the snow does.
  function resting(p:Hit){
    let state:unknown
    reading=true
    try{
      for(const writer of writers.values())if(writer.bare?.(p.x,p.z,p.part!)!==true){
        if(state!==undefined||!writer.state)return
        state=writer.state()
      }
    }finally{reading=false}
    return state
  }
  function deposits(p:Hit,root?:Root,moving=false){
    const surface=root?.key??ground(p.x,p.z)
    return env.readGround({...p,surface},(s,exposure,air)=>{
      if(s!==city)return
      const at={...p,surface}
      // Read the live roof and canopy even between consecutive wet frames.
      // No frozen estimate is needed when nobody will read it.
      if(at.normal&&at.part&&at.code!==undefined&&
        at.level==='ground'&&!at.object&&!at.rest&&!paths.size&&!contacts.has(surface)&&dawn(s,air)===0){
        const top=peak(moving)
        const minimum=top.snowDepthM===0&&top.ice===0?groundFilm(at,'rain',moving?writers.get('snowDepthM'):undefined):undefined
        if(minimum!==undefined){
          observed=true
          const up=unit(at.normal)[1],{E}=exposureAt(at,exposure)
          const A=catchment(E,up),last=active.rows.length-1
          // A settled film has already reached its target for every
          // drying time. Moving tyres then need no drainage survey.
          const base=active.start()===last?active.rows[last].supply*A:
            active.sample(A,drying(at.x,at.z,at.seed??17,root))
          const wetness=Math.max(base,minimum*A)
          if(exposure!=='unknown')known.add(surface)
          return {wetness,snowDepthM:0,ice:0,frost:0}
        }
      }
      const hit=model(at,s,active,exposure,air,root)
      const {values}=replacements(hit)
      if(exposure!=='unknown')known.add(surface)
      const snowDepthM=moving?falling.depth(hit.A,hit.B):values.snowDepthM??hit.snowDepthM
      const result={wetness:values.wetness??hit.wetness,snowDepthM,
        ice:values.ice??hit.ice,frost:values.frost??hit.frost}
      if(root){
        const state=result.wetness||result.ice||result.frost?undefined:resting(at)
        root.kept=state===undefined?undefined:{state,y:p.y,up:hit.normal[1],south:hit.normal[2],values:freeze({...result})}
      }
      return result
    },(s,air)=>s===city?bareGround(p,surface,air,root,moving):undefined,
    city.celsius<=0&&city.humidityPct>80&&city.cloud<1)
  }
  const service={
    sample,
    // Ice reservoirs need the fraction of water caught by a face. Read
    // shelter and tree cover again on every visit, including the first.
    // Keep specialist contacts, corrections and held captures on sample().
    catchment(owner:string,p:Hit):Pick<Estimate,'A'|'exposure'>|null{
      check()
      if(p.level!=='ground'||!p.normal||!p.part||!p.owner||!p.run||!p.triangle||p.code===undefined||
        p.surface!==undefined||p.object||p.rest||paths.size)return sample(p)
      const surface=ground(p.x,p.z)
      if(contacts.has(surface))return sample(p)
      const top=peak()
      // When rebuilding the ice field, its own wetness and glaze do
      // not change the catchment. Other contributors still see contacts.
      const skip=writers.get('ice')?.owner===owner?owner:undefined
      if(top.snowDepthM||top.ice)return sample(p)
      const hit={...p,surface}
      return env.readGround(hit,(s,exposure)=>{
        if(s!==city||groundFilm(hit,'rain',skip)===undefined)return
        const up=unit(hit.normal)[1]
        observed=true
        const {E}=exposureAt(hit,exposure)
        if(exposure!=='unknown')known.add(surface)
        return {A:catchment(E,up),exposure}
      })??sample(p)
    },
    // Rain contacts need shelter and snow. Preserve the live specialists
    // and their contact records, without tracing lamps or sunlight.
    impact(p:Hit){
      check()
      if(!p.level||!p.part||!p.normal||p.surface||p.rest||p.object)return sample(p)
      const surface=p.level==='ground'?ground(p.x,p.z):p.level+'/'+p.part
      return env.readGround({...p,surface},(s,exposure,air)=>{
        if(s!==city)return
        // A wet face may still be free of snow. Only the open horizontal
        // maximum is needed when every field certifies this patch.
        if(p.level==='ground'&&!paths.size&&!contacts.has(surface)&&
          peak().snowDepthM===0&&groundFilm(p,'impact')!==undefined){
          unit(p.normal)
          observed=true
          if(exposure!=='unknown')known.add(surface)
          return {exposure,snowDepthM:0}
        }
        const hit=model({...p,surface},s,active,exposure,air)
        const {values}=replacements(hit)
        if(exposure!=='unknown')known.add(surface)
        return {exposure,snowDepthM:values.snowDepthM??hit.snowDepthM}
      },undefined,city.celsius<=0&&city.humidityPct>80&&city.cloud<1)??sample(p)
    },
    // Rooted plants need only the four deposits. Frost depends on the
    // local sun and wind even if the city centre has no frost.
    coating(p:Hit){
      check()
      if(p.level!=='ground'||!p.normal||!p.part||p.object||p.surface||p.rest)return sample(p)
      return deposits(p,rootOf(p))??sample(p)
    },
    // Feet, tyres and runners need the same deposits and temperature, never
    // the local illumination. Their snow is only what falls now. Moving
    // contacts have no stationary root to retain.
    traction(p:Hit){
      check()
      if(p.level==='ground'&&p.normal&&p.part&&!p.object&&!p.surface&&!p.rest){
        const film=deposits(p,undefined,true)
        if(film)return {wetness:film.wetness,snowDepthM:film.snowDepthM,ice:film.ice,celsius:city.celsius}
      }
      const hit=sample(p)
      if(!hit)return null
      const {wetness,ice,celsius}=hit,fixed=['pin','durable'].includes(hit.provenance.snowDepthM)
      return {wetness,snowDepthM:fixed?hit.snowDepthM:falling.depth(hit.A,hit.B),ice,celsius}
    },
    // Only a previously sampled, stationary patch can skip the full
    // environment query. The open horizontal surface bounds all winter ice.
    // The owner still has to check its own local ice before using this.
    baseIceFree(owner:string,p:Hit){
      check()
      if(p.level!=='ground'||p.object||p.surface||p.rest||writers.get('ice')?.owner!==owner)return false
      const surface=ground(p.x,p.z)
      if(!known.has(surface)||contacts.has(surface)||snow.sample(1,1).ice||env.hasIceOverride(surface))return false
      if(paths.size&&paths.has(pathKey(surface,[p.x,p.y,p.z])))return false
      for(const writer of writers.values())if(!writer.field)return false
      return true
    },
    // Called by a transform owner after motion, never by an observer.
    move(p:Hit,options:{parent?:string,fracture?:boolean}={}){
      check()
      requireValid(p.surface&&p.normal&&p.rest&&city.instant===committed())
      const hit=sample(p)
      if(!hit)return null
      const key=pathKey(hit.key,hit.rest)
      const path=paths.get(key)??new Path()
      const face={A:hit.A,B:hit.B,up:hit.normal[1]}
      const parent=options.parent&&paths.get(pathKey(options.parent,hit.rest))
      const start=options.fracture?{wetness:0,ice:0,snowDepthM:0}:
        parent&&parent.read(active,snow,hit.T,face)||hit
      path.commit(hit.instant,start,face)
      paths.set(key,path)
      env.invalidate(id)
      return sample(p)
    },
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
        check()
        if(groundVersion!==index.revision)throw Error('Ground changed during material preparation')
        return revision
      }finally{signal.removeEventListener('abort',cancel)}
    },
    subscribe(owner:string,fn:(event:Notice)=>void){
      check();requireValid(validId(owner)&&typeof fn==='function'&&!listeners.has(owner))
      listeners.set(owner,fn)
      return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
    },
    // A field may certify that it adds nothing at this ground location
    // for any slope or shelter. Otherwise its reader always runs, except
    // that plants may reuse a reading while the field names the same state.
    contribute(owner:string,channel:Channel,reader:Contributor['reader'],options?:{fullField?:boolean,bare?:BareGround,bareInRain?:boolean,rainFilm?:RainFilm,state?:()=>unknown}){
      check();requireValid(validId(owner)&&typeof reader==='function'&&!writers.has(channel)&&
        ['wetness','snowDepthM','ice','frost'].includes(channel))
      const entry={owner,reader,field:options?.fullField,bare:options?.bare,bareInRain:options?.bareInRain,rainFilm:options?.rainFilm,state:options?.state}
      writers.set(channel,entry);clearContacts();env.invalidate(id)
      return ()=>{
        if(writers.get(channel)===entry){check();writers.delete(channel);clearContacts();env.invalidate(id)}
      }
    },
    invalidate(){check();env.invalidate(id)},
    correct(rows:Correction[]){
      check()
      const saved=env.save().changes
      requireValid(Array.isArray(rows))
      for(const r of rows)requireValid(r&&(known.has(r.surface)||saved.some(s=>s.surface===r.surface)))
      const parts=rows.map(r=>r.surface)
      const channels=[...new Set([...saved.filter(r=>parts.includes(r.surface)),...rows].flatMap(r=>Object.keys(r.values??{})))]
      const bounds=parts.reduce<number[]|null>((a,key)=>{
        if(!a||!key.startsWith('ground/'))return null
        const [,i,j]=key.split('/').map(Number)
        if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j))return null
        return [Math.min(a[0],i/2),Math.min(a[1],j/2),Math.max(a[2],(i+1)/2),Math.max(a[3],(j+1)/2)]
      },[Infinity,Infinity,-Infinity,-Infinity])
      batch={parts,channels,bounds}
      try{env.change(id,rows)}finally{batch=undefined}
    }
  }
  return {service,recall,film:()=>active,solid:()=>snow,failures,report,
    contacts,contactRevision:()=>contactRevision,committed:()=>active===history,
    reset(){active=new Film(city.instant,supply(city));snow=new Winter(city.instant,winter(city));falling.reset()},
    restore(){active=history;snow=solids;falling.restore()},
    stop(){
      if(stopped)return
      stopped=true
      unsubscribe();falling.stop();groundOff();unregister();listeners.clear();writers.clear();known.clear();paths.clear();clearContacts()
    }}
}
export type SurfaceWeather=ReturnType<typeof install>['service']
