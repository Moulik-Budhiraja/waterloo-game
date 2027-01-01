import {over,pass,type Pair,type State} from '../sports-rules/families.ts'
import type {Ruleset} from '../sports-rules/rulesets.ts'
import type {Step} from '../sports-rules/model.ts'

export type Rates=Pair<number[]>
/** A stretch of a game that its seeds give again, from the state at match time `from` and the world instant `world`. */
export type Segment=Readonly<{from:number,world:number,rates?:Rates}>
export type Mark={at:number,state:State,event?:Step['event'],by?:Segment}
/** How a game that did not follow one script is kept: the scripted stretches by their length, and every other state as what it changed. */
export type Entry=readonly ['s',from:number,world:number,count:number,rates:Rates|null]|
  readonly ['m',at:number,changed:Partial<State>,dropped:readonly string[],event:Step['event']|null]
/** A game played by hand can have more to it than is worth keeping. */
export const longest=40000

/** Whether the seeds alone give this game again. */
export const plain=(log:readonly Mark[])=>log.length<2||log.every((m,i)=>!i||!!m.by&&m.by===log[1].by&&m.by.from===log[0].state.at)
/** How many scripted stretches there are. Each has dice of its own. */
export function stretches(log:readonly Mark[]){
  let n=0,last:Segment|undefined
  for(const {by} of log)if(by&&by!==last){n++;last=by}
  return n
}
export function pack(log:readonly Mark[]):Entry[]{
  const out:Entry[]=[]
  let last:Segment|undefined
  for(let i=1;i<log.length;i++){
    const {at,state,event,by}=log[i]
    if(by){
      if(by===last)out[out.length-1]=['s',by.from,by.world,(out.at(-1) as Extract<Entry,readonly ['s',...unknown[]]>)[3]+1,by.rates??null]
      else out.push(['s',by.from,by.world,1,by.rates??null])
      last=by
      continue
    }
    last=undefined
    const before=log[i-1].state as Record<string,unknown>,after=state as Record<string,unknown>
    out.push(['m',at,Object.fromEntries(Object.entries(after).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(before[k]))) as Partial<State>,
      Object.keys(before).filter(k=>!Object.hasOwn(after,k)),event??null])
  }
  return out
}
/** Play a packed game again. `run` gives the steps of one stretch with their world instants, and nothing when it cannot. */
export function unpack(rules:Ruleset,first:Mark,entries:readonly Entry[],run:(base:State,by:Segment,index:number)=>readonly Mark[]){
  const log=[first]
  let index=0
  for(const e of entries){
    const {state}=log.at(-1)!
    if(e[0]==='m'){
      const [,at,changed,dropped,event]=e,next={...state,...changed} as Record<string,unknown>
      for(const k of dropped)delete next[k]
      log.push({at,state:next as State,...(event?{event}:{})})
      continue
    }
    const [,from,world,count,rates]=e,by:Segment={from,world,...(rates?{rates}:{})}
    const steps=over(state.phase)?[]:run(pass(rules,state,from),by,index++)
    if(steps.length<count)return null
    for(const s of steps.slice(0,count))log.push({...s,by})
  }
  return log
}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
export const validRates=(v:unknown):v is Rates=>object(v)&&[v.a,v.b].every(a=>Array.isArray(a)&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=100))
export const validEntry=(v:unknown):v is Entry=>Array.isArray(v)&&v.length===5&&(
  v[0]==='s'?[v[1],v[2],v[3]].every(Number.isSafeInteger)&&v[1]>=0&&v[3]>0&&(v[4]===null||validRates(v[4])):
  v[0]==='m'&&Number.isSafeInteger(v[1])&&object(v[2])&&Array.isArray(v[3])&&v[3].every(k=>typeof k==='string')&&(v[4]===null||object(v[4])))
