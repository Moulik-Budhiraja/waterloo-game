import type {Reference} from '../localized-text-system/index.ts'
import type {Rect} from '../ui-framework/index.ts'

export const gauges=['health','stamina'] as const
export const effects=['injured','cold','wet','drunk'] as const
export type Gauge=typeof gauges[number]
export type Effect=typeof effects[number]
export type Sample=Readonly<{current:number,maximum:number}>
export type Health=Sample & {low:boolean,down:boolean}
export type Meter=Sample & Readonly<{fraction:number,low:boolean,empty:boolean}>
export const accounts=['cash','bank'] as const
export type Account=typeof accounts[number]
export type Balance=Readonly<{cents:number,delta?:number,sequence?:number}>
export type Balances=Readonly<Partial<Record<Account,Balance>>>
export type Hand=Readonly<{id:string,name:Reference,mark:'fists'|'cup'|'parcel'|'satchel'|'books'|'card'|'phone'|'food'|'person'}>
type Group=Gauge|Account|'conditions'|'hand'|'balances'
type Deadlines=Partial<Record<Group,number>>
export type State=Readonly<{
  generation:number,revision:number,health?:Meter,stamina?:Meter,
  conditions:readonly Effect[],suppressed:boolean,reviewHidden?:boolean,deadlines:Readonly<Deadlines>,
  balances?:Balances,hand?:Hand,status?:Readonly<Rect>,balance?:Readonly<Rect>
}>
export type Change=Readonly<{previous:State,current:State,reason:'commit'|'baseline'|'withdraw'|'expiry'|'visibility'|'layout',
  keys:readonly (keyof State)[]}>
const publishers={
  stamina:'sprint-and-stamina',cold:'weather-body-responses',wet:'wetness-dirt-and-washing',drunk:'food-and-drink-effects'
}
type Kind=keyof typeof publishers
type Handle<T>={publish(revision:number,value:T):boolean,clear(revision:number):boolean,remove():void}
export interface HudReadouts {
  read():State
  subscribe(listener:(event:Change)=>void):()=>void
  attach<K extends Kind>(owner:string,id:string,kind:K):Handle<K extends 'stamina'?Sample:boolean>
  suppress(owner:string,reason:string):()=>void
  review():readonly string[]
}
export type Clock={now():number,after(ms:number,fn:()=>void):()=>void}
const hold=3200
let generation=0
const validName=(s:string)=>typeof s==='string'&&s.trim().length>0

export function normalize(s:Sample,health?:Health):Meter|undefined{
  const {current,maximum}=s
  if(!Number.isFinite(current)||!Number.isFinite(maximum)||maximum<=0||current<0||current>maximum)return
  const fraction=current/maximum,empty=current===0
  const low=health?(empty?health.down:health.low):fraction<=.25
  return Object.freeze({current,maximum,fraction,empty,low})
}

export function createBody(clock:Clock,review:(s:State)=>readonly string[],resample:()=>void){
  let state:State=Object.freeze({generation:++generation,revision:0,conditions:Object.freeze([]),
    deadlines:Object.freeze({}),suppressed:false})
  const listeners=new Set<(event:Change)=>void>(),events:Change[]=[]
  const handles=new Set<Kind>(),blockers=new Set<symbol>()
  let busy=false,stopped=false,ambient=false
  let timer:{at:number,cancel:()=>void}|undefined

  function arm(){
    const at=Math.min(...Object.values(state.deadlines))
    if(timer?.at===at)return
    timer?.cancel()
    timer=undefined
    if(!Number.isFinite(at))return
    const wake={at,cancel:clock.after(Math.max(0,at-clock.now()),()=>{
      if(stopped||timer!==wake)return
      timer=undefined
      const deadlines={...state.deadlines},now=clock.now()
      for(const key of Object.keys(deadlines) as Group[])if(deadlines[key]!<=now)delete deadlines[key]
      commit('expiry',{deadlines})
      arm()
    })}
    timer=wake
  }
  function commit(reason:Change['reason'],patch:Partial<State>){
    if(stopped)return
    const previous=state
    const keys=(Object.keys(patch) as (keyof State)[]).filter(k=>JSON.stringify(previous[k])!==JSON.stringify(patch[k]))
    if(!keys.length)return
    state=Object.freeze({...previous,...patch,deadlines:Object.freeze(patch.deadlines??previous.deadlines),revision:previous.revision+1})
    arm()
    events.push(Object.freeze({previous,current:state,reason,keys:Object.freeze(keys)}))
    if(busy)return
    busy=true
    try{
      while(events.length){
        const change=events.shift()!
        for(const fn of [...listeners])if(listeners.has(fn)){
          try{fn(change)}catch{listeners.delete(fn)}
        }
      }
    }finally{busy=false}
  }
  // One damage commit can change both the heart and the bandage.
  function sample(reason:'baseline'|'commit'|'withdraw',gauge?:Gauge,meter?:Meter,effect?:Effect,on=false){
    const deadlines={...state.deadlines},now=clock.now()
    const conditions=effect?Object.freeze(effects.filter(k=>k===effect?on:state.conditions.includes(k))):state.conditions
    let changed=!!effect&&on!==state.conditions.includes(effect)
    if(gauge){
      const prior=state[gauge]
      if(!meter||!prior||meter.low||gauge==='stamina'&&meter.current===meter.maximum)delete deadlines[gauge]
      if(meter&&prior&&(meter.fraction!==prior.fraction||meter.low!==prior.low||meter.empty!==prior.empty)){
        changed=true
        if(!state.suppressed&&!meter.low&&!(gauge==='stamina'&&meter.current===meter.maximum))deadlines[gauge]=now+hold
      }
    }
    if(!conditions.length)delete deadlines.conditions
    else if(!state.suppressed&&changed&&reason==='commit')deadlines.conditions=now+hold
    commit(reason,{...(gauge?{[gauge]:meter}:{}),conditions,deadlines})
  }
  function visibility(){
    const suppressed=ambient||blockers.size>0
    if(stopped)return
    const reviewHidden=blockers.size>0
    if(suppressed===state.suppressed){
      if(!!state.reviewHidden!==reviewHidden)commit('visibility',{reviewHidden})
      return
    }
    if(!suppressed)resample()
    commit('visibility',{suppressed,reviewHidden,deadlines:{},status:undefined,balance:undefined})
  }
  function attach<K extends Kind>(owner:string,id:string,kind:K){
    if(stopped||!Object.hasOwn(publishers,kind)||publishers[kind]!==owner||!validName(id)||handles.has(kind))
      throw Error('Invalid or duplicate body provider')
    handles.add(kind)
    let last=-1,removed=false,baseline=true
    const accepts=(r:number)=>!removed&&!stopped&&Number.isSafeInteger(r)&&r>last
    function withdraw(){
      baseline=true
      if(kind==='stamina')sample('withdraw','stamina')
      else sample('withdraw',undefined,undefined,kind as Effect)
    }
    return {
      publish(r:number,value:Sample|boolean){
        if(!accepts(r))return false
        const reason=baseline?'baseline':'commit'
        if(kind==='stamina'){
          if(!value||typeof value!=='object'||typeof value.current!=='number'||typeof value.maximum!=='number')return false
          const meter=normalize(value)
          last=r;baseline=!meter
          sample(meter?reason:'withdraw','stamina',meter)
        }else{
          if(typeof value!=='boolean')return false
          last=r;baseline=false
          sample(reason,undefined,undefined,kind as Effect,value)
        }
        return true
      },
      clear(r:number){
        if(!accepts(r))return false
        last=r;withdraw();return true
      },
      remove(){
        if(removed||stopped)return
        removed=true;handles.delete(kind);withdraw()
      }
    }
  }
  const service:HudReadouts={
    read:()=>state,review:()=>Object.freeze(review(state)),
    subscribe(fn){if(!stopped)listeners.add(fn);return ()=>{listeners.delete(fn)}},
    attach,
    suppress(owner,reason){
      if(stopped||!validName(owner)||!validName(reason))throw Error('Invalid HUD suppression')
      const token=Symbol()
      blockers.add(token);visibility()
      return ()=>{if(blockers.delete(token))visibility()}
    }
  }
  return {service,
    damage(h:Health|undefined,injured:boolean,initial=false){
      const meter=h&&normalize(h,h)
      sample(initial?'baseline':'commit','health',meter,'injured',injured)
    },
    block(value:boolean){ambient=value;visibility()},
    hand(hand:Hand,initial=false){
      if(state.hand?.id===hand.id&&state.hand.mark===hand.mark&&state.hand.name.key===hand.name.key)return
      const deadlines={...state.deadlines}
      if(!initial&&!state.suppressed&&state.hand){
        deadlines.hand=clock.now()+hold
        if(state.conditions.length)deadlines.conditions=deadlines.hand
      }else delete deadlines.hand
      commit(initial?'baseline':'commit',{hand:Object.freeze(hand),deadlines})
    },
    money(balances:Balances,changed:Account[],reset:Account[]){
      const deadlines={...state.deadlines},now=clock.now()
      for(const k of reset)delete deadlines[k]
      if(reset.length===accounts.length||reset.length&&!accounts.some(k=>balances[k]?.delta))delete deadlines.balances
      if(!state.suppressed&&changed.length){
        deadlines.balances=now+hold
        for(const k of changed)deadlines[k]=now+1200
      }
      commit(changed.length?'commit':'baseline',{balances:Object.freeze({...balances}),deadlines})
    },
    placed(status?:Rect,balance?:Rect){
      commit('layout',{status:status&&Object.freeze({...status}),balance:balance&&Object.freeze({...balance})})
    },
    stop(){
      stopped=true
      timer?.cancel();timer=undefined
      listeners.clear();handles.clear();blockers.clear();events.length=0
      state=Object.freeze({generation:state.generation,revision:state.revision,conditions:Object.freeze([]),
        deadlines:Object.freeze({}),suppressed:true})
    }
  }
}
export type Body=ReturnType<typeof createBody>
