import type {Waterloo,Report} from '../../weather.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {draw,unsigned} from './climate.ts'
import {forced,type Fixture} from './sandbox.ts'
import type {install} from './world.ts'

export function controls(w:Waterloo,env:EnvironmentState,instance:ReturnType<typeof install>){
  const {service:s,control}=instance
  let prior:Waterloo['choice']|undefined,held=false,taking=false,automatic=false
  let origin=0,previous=0
  function select(rows:ReturnType<typeof forced>,seed:number,auto:boolean){
    s.stats()
    prior={...w.choice}
    control.reset(seed,(k,i)=>(rows.get(k)??rows.get('*'))?.[i]??draw(seed,k,i))
    if(auto)w.set({...prior,sky:undefined},false,false)
    env.invalidate('weather-system')
  }
  function unbind(){
    if(!prior)return
    const choice=prior
    prior=undefined
    control.reset()
    w.set(choice,false,false)
    env.invalidate('weather-system')
  }
  function dispose(){
    if(!taking)return
    taking=false
    try{unbind()}finally{if(held)env.release();held=false}
  }
  function published(){
    const pair=s.current()
    if(pair.effective.instant!==w.projection?.()||automatic&&!env.trace().simulated)
      throw RangeError('Unresolved weather projection')
    return pair
  }
  const capture={
    prepare(params:unknown,caseSeed:number){
      if(!params||Object.getPrototypeOf(params)!==Object.prototype||prior||
        Object.keys(params).some(k=>!['seed','draws','automatic'].includes(k)))throw RangeError('Invalid weather fixture')
      const {seed=caseSeed,draws={},automatic:auto=false}=params as {seed?:number,draws?:Fixture,automatic?:boolean}
      unsigned(seed)
      if(typeof auto!=='boolean')throw RangeError('Expected automatic flag')
      const rows=forced(draws)
      taking=true;automatic=auto
      try{
        held=!env.trace().held
        if(held)env.capture({})
        select(rows,seed,auto)
        const p=published()
        origin=p.revision
        previous=p.natural.instant
        return {seed,draws,automatic}
      }catch(error){dispose();throw error}
    },
    async ready(name:string){
      if(!taking||name!=='published')throw RangeError('Missing weather fixture or readiness')
      published()
    },
    observe(){
      if(!taking)return {}
      const pair=published(),revision=pair.revision-origin+1
      const {instant,date}=pair.natural
      const events=instant>previous?[...s.between(previous,instant)]:[]
      previous=instant
      return {plan:s.plan(date),current:{...pair,revision,effective:{...pair.effective,revision}},events}
    },dispose
  }
  return {capture,unbind,snapshotOverrides:s.snapshotOverrides,
    bind(draws:Fixture){
      if(prior)throw RangeError('Weather fixture already active')
      const rows=forced(draws)
      try{select(rows,s.save().seed,true)}catch(error){unbind();throw error}
    },
    packet(report:Report){
      s.stats()
      w.accept({clock:w.wall(),report,stale:false})
      env.refresh()
    }}
}
