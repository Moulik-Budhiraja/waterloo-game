// When each person shows a trait. Pure: the world answers through `Eyes`.
import type {Trait} from './index.ts'
import {fading,motions,type Motion} from './tells.ts'

export const triggers=['bump','dog','meet','traffic','food','shop','mess','sit','wet','crowd','alone','green','early','late','idle'] as const
export type Trigger=typeof triggers[number]
const passing=new Set<string>(['bump','dog','meet'])
export type Point={x:number,z:number}
export type Tell={trait:string,motion:Motion,start:number,ended?:number}
export type Start={time:number,person:string,trait:string,motion:Motion,x:number,z:number}
export interface Eyes{
  /** Which gestures this body is free to make now, or undefined for none. */
  free(id:string):((motion:Motion)=>boolean)|undefined
  sees(id:string,trigger:Trigger):boolean
  at(id:string):Point
}
type State={due:number,
  /** Since when no trigger has been true, once the gesture is due. */
  quiet:number,shown:Map<string,number>,tell?:Tell}
const every=.5,most=3,perFrame=2,people=500,tiny=1e-6

export function schedule(draw:(id:string,n:number)=>number,traits:(id:string)=>readonly Trait[],eyes:Eyes){
  const held=new Map<string,State>(),used=new Map<string,number>(),forced=new Map<string,Trigger>()
  let origin=NaN,round=-1,queue:string[]=[],starts:Start[]=[]
  /** The next unused draw of this person, also after they left and came back. */
  function next(id:string){
    const n=used.get(id)??0
    used.delete(id);used.set(id,n+1)
    if(used.size>people)used.delete(used.keys().next().value!)
    return draw(id,n)
  }
  const sees=(id:string,t:Trigger)=>forced.has(id)?forced.get(id)===t:eyes.sees(id,t)
  function over(s:State,now:number){
    const {tell}=s
    if(tell&&(now>=tell.start+motions[tell.motion].length-tiny||now>=(tell.ended??Infinity)+fading-tiny))s.tell=undefined
  }
  function check(id:string,s:State,now:number,started?:(s:Start)=>void){
    const free=eyes.free(id)
    if(!free)return
    const able=traits(id).filter(t=>free(t.motion as Motion))
    const rank=(t:Trait)=>triggers.indexOf(t.trigger as Trigger),last=(t:Trait)=>s.shown.get(t.id)??-Infinity
    const least=(a:Trait,b:Trait)=>last(a)===last(b)?rank(a)-rank(b):last(a)-last(b)
    let trait:Trait|undefined=able.filter(t=>sees(id,t.trigger as Trigger)).sort(least)[0]
    if(trait)s.quiet=now
    else if(now>=s.quiet+10-tiny)trait=able.find(t=>!passing.has(t.trigger))
    if(!trait)return
    const motion=trait.motion as Motion,{x,z}=eyes.at(id)
    let playing=0
    for(const other of held.values())if(other.tell)playing++
    starts=starts.filter(p=>now-p.time<6)
    if(playing>=most||starts.some(p=>p.motion===motion&&Math.hypot(p.x-x,p.z-z)<8))return
    const start={time:now,person:id,trait:trait.id,motion,x,z}
    starts.push(start)
    s.tell={trait:trait.id,motion,start:now}
    s.shown.set(trait.id,now)
    s.due=s.quiet=now+35+20*next(id)
    started?.(start)
  }
  const self={
    forced,
    /** Everybody starts again. Gestures that should have played are dropped. */
    restart(now:number,fresh=false){
      held.clear();queue=[];starts=[];origin=now;round=-1
      if(fresh)used.clear()
    },
    /** One frame: `ids` are the selected people, nearest first. */
    step(now:number,ids:readonly string[],started?:(s:Start)=>void){
      if(Number.isNaN(origin))origin=now
      const here=new Set(ids)
      for(const id of held.keys())if(!here.has(id))held.delete(id)
      for(const id of here)if(!held.has(id)){
        const due=now+3+5*next(id)
        held.set(id,{due,quiet:due,shown:new Map()})
      }
      for(const s of held.values())over(s,now)
      const turn=Math.floor((now-origin)/every+tiny)
      if(turn!==round){
        round=turn
        // Anyone the last interval did not reach comes first.
        queue=[...new Set([...queue,...here])]
      }
      let left=perFrame
      while(queue.length&&left){
        const id=queue.shift()!,s=held.get(id)
        if(!s||s.tell||now<s.due-tiny)continue
        left--
        check(id,s,now,started)
      }
    },
    /** Someone else needs the body. The rest of the gesture is not made up for. */
    interrupt(id:string,now:number){
      const tell=held.get(id)?.tell
      if(tell)tell.ended??=now
    },
    /** What is on this body now, and how much of it is left after an interruption. */
    now(id:string,now:number){
      const tell=held.get(id)?.tell
      if(!tell)return
      const {trait,motion,start,ended}=tell,elapsed=now-start
      const share=ended===undefined?1:1-(now-ended)/fading
      if(elapsed>=motions[motion].length||share<=0)return
      return {trait,motion,elapsed,share}
    },
    due:(id:string)=>held.get(id)?.due,
    running:()=>[...held].filter(([,s])=>s.tell).map(([id])=>id),
    sees,
    clear(){held.clear();used.clear();forced.clear();queue=[];starts=[]}
  }
  return self
}
