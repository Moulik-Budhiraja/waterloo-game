import {createClock} from '../game-clock/index.ts'
import {createRules,type PlayEvent,type Saved} from '../sports-rules/index.ts'
import {createCalendar} from '../sports-rules/fixtures.ts'
import {createResults,type Save} from './index.ts'
import {edition,stageEdition} from './edition.ts'
import {owner} from './profiles.ts'

type Trial='legacy'|'ohl'|'schools'|'all'
export type Live=ReturnType<typeof createResults>['service']
export function probe(live:Live,staged=stageEdition()){
  const trace:unknown[]=[]
  let generation=0,serial=0,trial:Trial='legacy',clock:ReturnType<typeof createClock>,engine:ReturnType<typeof createRules>
  let results:ReturnType<typeof createResults>,pending:(()=>Promise<boolean>)|undefined
  const record=<T>(type:string,value:T)=>{trace.push({type,value});return value}
  function stop(){
    generation++;staged.stop()
    results?.stop();engine?.stop();clock?.stop()
  }
  function start(at:number,saved?:{sports:Saved,results:Save}){
    stop()
    clock=createClock(at)
    const skill=()=>50,now=()=>clock.now().instant
    const rows=edition.games.filter(g=>trial==='all'||(trial==='legacy'?g.row==='warriors-9409':g.competition===(trial==='schools'?'oua':'ohl')))
    engine=createRules({now,skill,saved:saved?.sports,calendar:createCalendar({skill,rows:[]})})
    results=createResults(engine.service,now,{rows,equal:true,saved:saved?.results,intervene:(_,e)=>e.source===owner})
    engine.update(1/60)
    return record('generation',generation)
  }
  return {
    ready:true,live,edition:live.edition,
    reset(kind:Trial,at:number){trial=kind;trace.length=0;return start(at)},
    get service(){return results.service},
    advanceTo(untilMs:number){
      const result=clock.skip({owner,id:String(++serial),untilMs,reason:'sports replay'})
      if(result.status!=='complete')throw Error(result.status)
      engine.update(1/60)
      return record('committed',clock.now().instant)
    },
    bind(fn:(e:unknown)=>void){return engine.service.subscribe(owner+'/recording',fn)},
    feed(id:string,event:PlayEvent|{alias:string}|{generation:number}){
      if('alias' in event)return record('alias',results.alias(id,event.alias))
      if('generation' in event)return record('accepted',event.generation===generation)
      return record('play',engine.service.match(id)?.event(event)??'unavailable')
    },
    async fault(kind:'checksum'|'late'){
      if(!staged.current())await staged.load(async()=>edition)
      if(kind==='late'){
        let release!:(data:typeof edition)=>void
        const read=new Promise<typeof edition>(resolve=>{release=resolve})
        const accepted=staged.load(()=>read)
        pending=()=>{release(edition);return accepted}
        return
      }
      return record('replacement',await staged.load(async()=>({...edition,fingerprint:'damaged'})))
    },
    reload(){
      const image=structuredClone({sports:engine.save(),results:results.save()})
      return start(clock.now().instant,image)
    },
    async drain(id:string){
      if(pending){const fn=pending;pending=undefined;record('late',await fn())}
      const snapshot=results.service.snapshot(id)
      return record('read',{snapshot,plays:results.service.plays(id),finals:engine.service.finals(),clock:clock.now().instant})
    },
    trace:()=>structuredClone(trace),stop
  }
}
export const probes=new WeakMap<object,ReturnType<typeof probe>>()
