import {names,type Line,type Pair,type Side,type State} from './families.ts'
import type {Ruleset} from './rulesets.ts'

/** Energy at which somebody asks to come off and at which they may go back on, metres from the bench, and milliseconds. */
export const turns={tired:.25,rested:.7,beside:3,shift:150000,early:60000} as const
/** How long a side has played since it last changed, and when each person came on. */
export type Shifts={since:Pair<number>,on:Record<string,number>}
export const newShifts=():Shifts=>({since:{a:0,b:0},on:{}})
export type Fit=(person:string)=>boolean
/** Whether a side may change at this moment. `beside` tells who stands near enough to the bench to change in play. */
export function allowed(r:Ruleset,s:State,scored:number,beside:boolean){
  // Whoever is left in a game of dodgeball plays it out.
  if(r.changes==='none'||s.extra?.kind==='elimination'&&s.extra.in)return false
  if(s.phase==='break')return true
  if(s.phase==='live')return r.changes==='fly'&&beside
  return s.phase==='dead'&&s.closing===null&&(r.changes!=='point'||!s.begun||s.stopped!==null&&s.stopped===scored)
}
/** Who sits longest among those fit to play, and else, when somebody has to come on, whoever sits longest. */
export const following=(l:Line,fit:Fit,must=false)=>l.bench.find(fit)??(must?l.bench[0]:undefined)
/** Whose turn it is to sit: the resident who has been on longest, once a side has played a whole shift without a change. */
export function longest(l:Line,shifts:Shifts,side:Side,fit:Fit){
  if(shifts.since[side]<turns.shift||!l.bench.some(fit))return
  return l.active.filter(p=>p!=='player').reduce<string|undefined>((m,p)=>m===undefined||(shifts.on[p]??0)<(shifts.on[m]??0)?p:m,undefined)
}
export function exchange(s:State,side:Side,off:string,on:string):State{
  const {active,bench}=s.line[side]
  return {...s,line:{...s.line,[side]:{active:active.map(p=>p===off?on:p),bench:[...bench.filter(p=>p!==on),off]}}}
}
/** Note that `on` came on at an instant, so that the side's next change is a whole shift away. */
export function changed(shifts:Shifts,side:Side,on:string,at:number){shifts.since[side]=0;shifts.on[on]=at}
export const benchOf=(s:State,person:string)=>names.find(k=>s.line[k].bench.includes(person))
