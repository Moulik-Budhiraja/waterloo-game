import type {Environment,EnvironmentState} from '../environment-state/index.ts'
import type {Point} from '../environment-state/local.ts'
import {anchors,checkDraw,curve} from './curve.ts'
import {derive,patch,readFront,type Front} from './air.ts'
import {resident,chooseWait,type ResidentDraw,type WaitOption} from './resident.ts'
import {film,filmThrough,type FilmStep,type FilmState,type FilmReading} from './film.ts'

export {resident,chooseWait,dailyDraw,type ResidentDraw,type WaitOption} from './resident.ts'
export {film,filmThrough,type FilmStep,type FilmState,type FilmReading} from './film.ts'
export {curve,anchors} from './curve.ts'
export {derive} from './air.ts'
export type {Front} from './air.ts'
export const id='temperature-and-comfort'
type Notice=Parameters<EnvironmentState['subscribe']>[1]
type Reading=ReturnType<typeof derive>
export type Comfort=ReturnType<typeof install>['service']

export function install(env:EnvironmentState,frontAt?:(instant:number)=>Front|null){
  let stopped=false,draw:number|null=null,fixture:Front|null=null
  let last:Environment|undefined,cached:Reading|undefined
  const subscriptions=new Set<()=>void>()
  function live(){
    if(stopped)throw new DOMException('Comfort stopped','AbortError')
  }
  function front(instant:number){
    if(fixture||!frontAt)return fixture
    try{return readFront(frontAt(instant))}catch{return null}
  }
  const detach=env.register(id,id,s=>{
    if(s.source==='manual')return
    return patch(s,curve(s.instant,draw),front(s.instant))
  })
  function stop(){
    if(stopped)return
    stopped=true
    for(const off of [...subscriptions].reverse())off()
    last=cached=undefined
    fixture=draw=null
    detach()
  }
  const service=Object.freeze({
    curve(instant:number){live();return curve(instant,draw)},
    anchors(date:string){live();return anchors(date,draw)},
    derive(sample:Environment){live();return derive(sample)},
    resident(sample:Environment,student:boolean,draw:ResidentDraw){live();return resident(sample,student,draw)},
    chooseWait<T extends WaitOption>(wait:ReturnType<typeof resident>['wait'],original:T,options:readonly T[]){
      live()
      return chooseWait(wait,original,options)
    },
    film(sample:Environment,step:FilmStep){live();return film(sample,step)},
    filmThrough(start:FilmState,through:number,read:(instant:number)=>FilmReading){
      live()
      return filmThrough(start,through,read)
    },
    at(point:Point){live();return derive(env.at(point))},
    current(){
      live()
      const sample=env.current()
      if(last===sample&&cached)return cached
      const next=derive(sample)
      last=sample
      return cached=next
    },
    subscribe(owner:string,fn:Notice){
      live()
      if(typeof owner!=='string'||!owner.trim()||typeof fn!=='function')throw RangeError('Invalid comfort subscriber')
      const remove=env.subscribe(id+'/'+owner,event=>{if(!stopped)fn(event)})
      function off(){if(subscriptions.delete(off))remove()}
      subscriptions.add(off)
      return off
    }
  })
  return {service,stop,
    setDraw(value:number|null){
      live()
      checkDraw(value)
      draw=value
      env.invalidate(id)
    },
    setFront(record:Front|null){
      live()
      fixture=readFront(record)
      env.invalidate(id)
    }}
}
