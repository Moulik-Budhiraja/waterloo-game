import type {GameClock} from '../game-clock/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {annual,projection,type Annual,type AnchorReader,type Departures,type Snapshot} from './calendar.ts'
import {declarations} from './catalogue.ts'
import {dates,difference,lifecycle,sample,type Condition,type Plant} from './curves.ts'
import {identities,type Identity} from './identify.ts'
import {identifier,resolveRecords,valid,type Declaration,type Profile} from './profiles.ts'

export type {Profile,Declaration,Form,Triple} from './profiles.ts'
export type {Snapshot,DatePair,AnchorReader} from './calendar.ts'
export type {Plant,Condition} from './curves.ts'
export type {Identity} from './identify.ts'
export type Phenology=ReturnType<typeof install>['service']
type Clock=Pick<GameClock,'at'|'resolve'|'now'|'subscribe'>
type Options={environment?:Pick<EnvironmentState,'current'|'subscribe'>,anchors?:AnchorReader,signal?:AbortSignal}
type Listener=(snapshot:Snapshot)=>void
const id='seasonal-phenology'

export function install(clock:Clock,{environment,anchors,signal}:Options={}){
  signal?.throwIfAborted()
  const profiles=resolveRecords('',declarations(),new Map())
  let identify=identities(profiles)
  const cleanup:(()=>void)[]=[],listeners=new Map<string,Listener>()
  const notifications:{snapshot:Snapshot,recipients:[string,Listener][]}[]=[]
  const years=new Map<number,Annual>()
  const samples=new Map<Profile,{life:ReturnType<typeof lifecycle>,result:Plant}>()
  let stopped=false,override:Departures|undefined,current:Snapshot,revision=0
  let historical:Snapshot|undefined,probe:{profile:Profile,life:ReturnType<typeof lifecycle>,result:Plant}|undefined
  function live(){
    if(stopped||signal?.aborted)throw new DOMException('Phenology stopped','AbortError')
  }
  function shifts(year:number){
    const known=years.get(year)
    if(known)return known
    const value=annual(year,anchors,override)
    if(years.size===3){
      for(const key of years.keys())if(key!==current.year){years.delete(key);break}
    }
    years.set(year,value)
    return value
  }
  const project=projection(clock,shifts)
  const instant=()=>environment?environment.current().instant:clock.now().instant
  function publish(epoch:number,force=false){
    if(stopped||signal?.aborted||!force&&epoch===current?.instant)return
    current=project(epoch,++revision)
    samples.clear()
    historical=probe=undefined
    if(!listeners.size)return
    // A listener may register another profile. Finish the current delivery
    // before the next revision so later observers see both exactly once.
    notifications.push({snapshot:current,recipients:[...listeners]})
    if(notifications.length>1)return
    while(notifications.length){
      const {snapshot,recipients}=notifications[0]
      for(const [owner,fn] of recipients)if(listeners.get(owner)===fn){
        try{fn(snapshot)}catch{/* Isolate observer failures. */}
      }
      notifications.shift()
    }
  }
  function refreshProvider(epoch:number){
    if(stopped||signal?.aborted)return
    // A temperature override can invalidate the environment at a pinned
    // instant. Ignore weather-only revisions unless the annual inputs changed.
    if(epoch===current.instant&&anchors&&!override){
      const next=annual(current.year,anchors)
      years.clear()
      years.set(current.year,next)
      historical=probe=undefined
      if(next.march.mean!==current.march.mean||next.september.mean!==current.september.mean||
         next.march.source!==current.march.source||next.september.source!==current.september.source)
        publish(epoch,true)
    }else publish(epoch)
  }
  function set(value?:Departures){
    live()
    if(value)valid(value.every(Number.isFinite),'departure')
    if(value?.[0]===override?.[0]&&value?.[1]===override?.[1])return
    override=value
    years.clear()
    publish(current.instant,true)
  }
  function at(epoch:number){
    live()
    if(current.instant===epoch)return current
    if(historical?.instant!==epoch){
      historical=project(epoch,revision)
      probe=undefined
    }
    return historical
  }
  function profile(key:string){
    live()
    const p=profiles.get(key)
    valid(p,'unknown key '+key)
    return p
  }
  function register(owner:string,records:readonly Declaration[]){
    live()
    identifier(owner)
    const added=resolveRecords(owner,records,profiles)
    for(const [key,p] of added)profiles.set(key,p)
    identify=identities(profiles)
    publish(current.instant,true)
    let removed=false
    return ()=>{
      if(removed||stopped)return
      removed=true
      for(const [key,p] of added)if(profiles.get(key)===p)profiles.delete(key)
      identify=identities(profiles)
      publish(current.instant,true)
    }
  }
  function plant(key:string,snapshot=current,condition:Condition={}){
    const p=profile(key),life=lifecycle(p,condition)
    valid(snapshot&&Number.isFinite(snapshot.position)&&Number.isInteger(snapshot.year)&&
      Number.isInteger(snapshot.spring)&&Number.isInteger(snapshot.autumn),'snapshot')
    const cached=snapshot===current?samples.get(p):snapshot===historical&&probe?.profile===p?probe:undefined
    const prior=cached?.life
    if(cached&&prior&&prior.absent===life.absent&&prior.juvenile===life.juvenile&&
       prior.seeds===life.seeds&&prior.inferred===life.inferred)return cached.result
    const result=sample(p,cached?.result.dates??dates(p,snapshot),snapshot.position,life)
    if(snapshot===current)samples.set(p,{life,result})
    else if(snapshot===historical)probe={profile:p,life,result}
    return result
  }
  const service=Object.freeze({
    current(){live();return current},at,plant,profile,register,
    identify(query:Identity){live();return identify(query)},
    keys(){live();return Object.freeze([...profiles.keys()])},
    between(key:string,from:number,through:number,condition:Condition={}){
      live()
      valid(from<=through,'reversed interval')
      const p=profile(key)
      return difference(p,plant(key,at(from),condition),plant(key,at(through),condition))
    },
    subscribe(owner:string,fn:Listener){
      live()
      valid(typeof owner==='string'&&owner.trim()&&!listeners.has(owner)&&typeof fn==='function','listener')
      listeners.set(owner,snapshot=>fn(snapshot))
      let removed=false
      return ()=>{
        if(!removed)listeners.delete(owner)
        removed=true
      }
    }
  })
  function stop(){
    if(stopped)return
    stopped=true
    listeners.clear()
    notifications.length=0
    years.clear()
    profiles.clear()
    identify=identities(profiles)
    samples.clear()
    historical=probe=override=undefined
    for(const off of cleanup.reverse())off()
    cleanup.length=0
  }
  try{
    publish(instant())
    cleanup.push(clock.subscribe(id,event=>{
      if(!stopped&&!signal?.aborted&&'reached' in event)publish(instant())
    }))
    if(environment)cleanup.push(environment.subscribe(id,event=>refreshProvider(event.instant)))
  }catch(error){stop();throw error}
  return {service,stop,setDepartures:(march:number,september:number)=>set([march,september]),clearOverrides:()=>set()}
}
