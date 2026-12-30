import {exact,freeze} from '../localized-text-system/catalogue.ts'
import {resolve,type Reference} from '../localized-text-system/index.ts'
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
export type Slot='status'|'balance'
export type Reading=Readonly<{name:Reference,value:Reference,fraction?:number,
  urgency:'ordinary'|'warning',lifetime:'change'|'active'}>
export type Extension=Reading & Readonly<{owner:string,id:string,slot:Slot}>
export type HandLabel=Readonly<{id:string,name:Reference}>
type Group=`extension:${string}`|Gauge|Account|'conditions'|'hand'|'balances'
type Deadlines=Partial<Record<Group,number>>
export type State=Readonly<{
  generation:number,revision:number,health?:Meter,stamina?:Meter,
  conditions:readonly Effect[],suppressed:boolean,reviewHidden?:boolean,deadlines:Readonly<Deadlines>,
  extensions:readonly Extension[],aim?:Readonly<Rect>,balances?:Balances,hand?:Hand,status?:Readonly<Rect>,balance?:Readonly<Rect>
}>
export type Change=Readonly<{previous:State,current:State,reason:'commit'|'baseline'|'withdraw'|'expiry'|'visibility'|'layout',
  keys:readonly (keyof State)[]}>
const publishers={
  stamina:'sprint-and-stamina',cold:'weather-body-responses',wet:'wetness-dirt-and-washing',drunk:'food-and-drink-effects',hand:'held-item-wheel'
}
type Kind=keyof typeof publishers|Slot
type Publication=Record<Exclude<Effect,'injured'>,boolean> & {stamina:Sample,hand:HandLabel,status:Reading,balance:Reading}
export const rowKey=(owner:string,id:string)=>`extension:${JSON.stringify([owner,id])}` as const
function rank(a:Extension,b:Extension){
  if(a.urgency!==b.urgency)return a.urgency==='warning'?-1:1
  if(a.owner!==b.owner)return a.owner<b.owner?-1:1
  return a.id<b.id?-1:a.id>b.id?1:0
}
// Only detached catalogue references enter the model. No paths, handlers or arbitrary markup.
function validRef(r:Reference){
  if(!exact(r,['key','args'])||typeof r.key!=='string')return false
  const result=resolve(r,'en-CA')
  return !result.fallback&&result.channel==='interface'
}
function reading(input:Reading){
  const keys=['name','value','urgency','lifetime']
  if(!input)return
  if(Object.hasOwn(input,'fraction'))keys.push('fraction')
  if(!exact(input,keys))return
  const row=structuredClone(input)
  if(!validRef(row.name)||!validRef(row.value)||
     row.urgency!=='warning'&&row.urgency!=='ordinary'||row.lifetime!=='change'&&row.lifetime!=='active'||
     row.fraction!==undefined&&(!Number.isFinite(row.fraction)||row.fraction<0||row.fraction>1))return
  const {name,value,urgency,lifetime,fraction}=row
  return freeze({name,value,urgency,lifetime,fraction})
}
type Handle<T>={publish(revision:number,value:T):boolean,clear(revision:number):boolean,remove():void}
// Consumers require hud-core-readouts, then obtain this service via ctx.get.
// Bind once per (owner, id) and give handle.remove to ctx.onCleanup. Revisions
// start at zero. Only the committed hand ID can acquire a wheel label.
// Active rows persist until clear/remove. Change rows share the 3.2 s clock.
// Read status, balance and aim after a layout event for occupied CSS pixels.
export interface HudReadouts {
  read():State
  subscribe(listener:(event:Change)=>void):()=>void
  attach<K extends Kind>(owner:string,id:string,kind:K):Handle<Publication[K]>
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
  let state:State=Object.freeze({generation:++generation,revision:0,conditions:Object.freeze([]),extensions:Object.freeze([]),
    deadlines:Object.freeze({}),suppressed:false})
  const listeners=new Set<(event:Change)=>void>(),events:Change[]=[]
  let confirmed:Hand|undefined
  const handles=new Set<Group>(),reserved=new Set<Kind>(),blockers=new Set<symbol>()
  let busy=false,stopped=false,ambient=false
  let timer:{at:number,cancel:()=>void}|undefined

  function arm(){
    let at=Infinity
    for(const value of Object.values(state.deadlines))if(value!==undefined&&value<at)at=value
    if(timer?.at===at)return
    timer?.cancel()
    timer=undefined
    if(!Number.isFinite(at))return
    const wake={at,cancel:clock.after(Math.max(0,at-clock.now()),()=>{
      if(stopped||timer!==wake)return
      timer=undefined
      const deadlines={...state.deadlines},now=clock.now()
      for(const key of Object.keys(deadlines) as Group[])if(deadlines[key]!<=now)delete deadlines[key]
      const extensions=state.extensions.filter(e=>e.lifetime==='active'||deadlines[rowKey(e.owner,e.id)]!==undefined)
      commit('expiry',{deadlines,extensions:Object.freeze(extensions)})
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
    commit('visibility',{suppressed,reviewHidden,deadlines:{},status:undefined,balance:undefined,
      extensions:Object.freeze(state.extensions.filter(e=>e.lifetime==='active'))})
  }
  function attach<K extends Kind>(owner:string,id:string,kind:K){
    const slot=kind==='status'||kind==='balance'
    if(stopped||!validName(owner)||!validName(id)||typeof kind!=='string'||
      !slot&&(!Object.hasOwn(publishers,kind)||publishers[kind as keyof typeof publishers]!==owner||reserved.has(kind)))
      throw Error('Invalid or duplicate HUD provider')
    const key=rowKey(owner,id)
    if(handles.has(key))throw Error('Duplicate HUD channel')
    handles.add(key)
    if(!slot)reserved.add(kind)
    // Keep the last fact even after expiry so an unchanged revision cannot wake it again.
    let prior:Reading|undefined
    function extension(next?:Reading){
      if(JSON.stringify(prior)===JSON.stringify(next))return
      prior=next
      const deadlines={...state.deadlines}
      delete deadlines[key]
      const rows=state.extensions.filter(e=>e.owner!==owner||e.id!==id)
      if(next&&(next.lifetime==='active'||!state.suppressed)){
        if(next.lifetime==='change')deadlines[key]=clock.now()+hold
        rows.push(Object.freeze({...next,owner,id,slot:kind as Slot}))
        rows.sort(rank)
      }
      commit(next?'commit':'withdraw',{extensions:Object.freeze(rows),deadlines})
    }
    let last=-1,removed=false,baseline=true
    const accepts=(r:number)=>!removed&&!stopped&&Number.isSafeInteger(r)&&r>last
    function withdraw(){
      baseline=true
      if(slot)extension()
      else if(kind==='hand')commit('withdraw',{hand:confirmed})
      else if(kind==='stamina')sample('withdraw','stamina')
      else sample('withdraw',undefined,undefined,kind as Effect)
    }
    return {
      publish(r:number,value:Publication[K]){
        if(!accepts(r))return false
        const reason=baseline?'baseline':'commit'
        if(slot){
          let next
          try{next=reading(value as Reading)}catch{return false}
          if(!next)return false
          last=r;extension(next)
        }else if(kind==='hand'){
          let label
          try{
            label=structuredClone(value as HandLabel)
            if(!exact(label,['id','name'])||!validRef(label.name))return false
          }catch{return false}
          if(!confirmed||confirmed.id!==label.id)return false
          last=r
          commit('commit',{hand:freeze({...confirmed,name:label.name})})
        }else if(kind==='stamina'){
          if(!value||typeof value!=='object'||!('current' in value)||!('maximum' in value)||
            typeof value.current!=='number'||typeof value.maximum!=='number')return false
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
        removed=true;handles.delete(key);reserved.delete(kind);withdraw()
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
      if(JSON.stringify(confirmed)===JSON.stringify(hand))return
      confirmed=freeze(hand)
      const deadlines={...state.deadlines}
      if(!initial&&!state.suppressed&&state.hand){
        deadlines.hand=clock.now()+hold
        if(state.conditions.length)deadlines.conditions=deadlines.hand
      }else delete deadlines.hand
      commit(initial?'baseline':'commit',{hand:confirmed,deadlines})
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
    placed(status?:Rect,balance?:Rect,aim?:Rect){
      commit('layout',{aim:aim&&Object.freeze({...aim}),status:status&&Object.freeze({...status}),balance:balance&&Object.freeze({...balance})})
    },
    stop(){
      stopped=true
      timer?.cancel();timer=undefined
      confirmed=undefined;listeners.clear();handles.clear();reserved.clear();blockers.clear();events.length=0
      state=Object.freeze({generation:state.generation,revision:state.revision,conditions:Object.freeze([]),extensions:Object.freeze([]),
        deadlines:Object.freeze({}),suppressed:true})
    }
  }
}
export type Body=ReturnType<typeof createBody>
