import {random} from '../../geo.ts'
import {key} from '../game-clock/calendar.ts'
import type {Environment} from '../environment-state/index.ts'
import {derive} from './air.ts'

// Only used when the wardrobe has no daily draw of its own. Use Toronto's
// service date, not the station date or the UTC date of the decision.
export function dailyDraw(residentId:string,serviceDate:string){
  if(typeof residentId!=='string'||!residentId.trim())throw RangeError('Invalid resident ID')
  key(serviceDate)
  let hash=2166136261
  for(const byte of new TextEncoder().encode(residentId+'/'+serviceDate))
    hash=Math.imul(hash^byte,16777619)>>>0
  return random(hash)()
}

export type ResidentDraw=number|{residentId:string,serviceDate?:string}
type Preference='sheltered'|'shade'|'indoors'
const ordinary=Object.freeze([] as const)
const shelter=Object.freeze(['sheltered'] as const)
const shade=Object.freeze(['shade'] as const)
const indoors=Object.freeze(['indoors','shade'] as const)

// Pass one resolved sample at the outdoor destination on departure, or at
// the discretionary stop on retry. Only the caller can commit a selection.
export function resident(sample:Environment,student:boolean,draw:ResidentDraw){
  const r=draw&&typeof draw==='object'?dailyDraw(draw.residentId,draw.serviceDate??sample.date):draw
  if(typeof student!=='boolean'||!Number.isFinite(r)||r<0||r>=1)throw RangeError('Invalid resident decision')
  const {apparent,instant,revision}=derive(sample)
  const target=apparent< -10?'parka':apparent<5?'coat':apparent<15?'jacket':apparent<24?'light':'summer'
  const shorts=student&&apparent>=8&&apparent<15&&r<.05
  const wait=apparent<=-10?shelter:apparent>=40?indoors:apparent>=30?shade:ordinary
  return Object.freeze({instant,revision,apparent,target,shorts,wait})
}

export type WaitOption={accessible:boolean,waitMs:number,sheltered?:boolean,shade?:boolean,indoors?:boolean}

// The scheduler supplies discretionary alternatives in its own order.
// A strict duration comparison keeps the first option on a tie.
export function chooseWait<T extends WaitOption>(wait:readonly Preference[],original:T,options:readonly T[]){
  for(const kind of wait){
    let best:T|undefined
    for(const option of options){
      if(!option.accessible||!option[kind])continue
      if(!Number.isFinite(option.waitMs)||option.waitMs<0)throw RangeError('Invalid wait duration')
      if(kind!=='sheltered')return option
      if(!best||option.waitMs<best.waitMs)best=option
    }
    if(best)return best
  }
  return original
}
