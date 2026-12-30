import {over} from './families.ts'
import type {Match,Snapshot} from './index.ts'
import type {Step} from './model.ts'
import type {Intent} from './spots.ts'

/** What a sport gets to draw a match with. `next` looks ahead in one that goes on by itself: 0 is what happens next. */
export type Stage=Readonly<{match:Match,next(n:number):Step|undefined}>
/** A sport's own bodies, ball and moves. Nothing here changes a result: that takes events of the match. */
export type Driver=Readonly<{
  /** Somebody is near enough to see this match. */
  start(stage:Stage):void
  /** The rules let play start again. */
  restart(match:Match):void
  /** Somebody should do something else, or somewhere else. */
  perform(target:Readonly<{person:string}>&Intent):void
  /** Nobody can see it any more, or it is over and done with. */
  stop(match:string):void
  /** The sport goes back to the stand-in, or to a match with no bodies. */
  clear():void}>
type Run={owner:string,sport:string,driver:Driver,on:Map<string,{stage:Stage,revision:number,ready:boolean,told:Map<string,string>}>}
/** One driver for each sport. A driver that throws is let go, so that a broken sport never stops the others. */
export function createDrivers(){
  const all=new Map<string,Run>()
  function attempt(r:Run,fn:()=>void){
    try{fn();return true}catch(error){
      console.error('sports-rules driver '+r.owner,error)
      if(all.get(r.sport)===r)all.delete(r.sport)
      try{r.driver.clear()}catch{/* It has already been let go. */}
      return false
    }
  }
  const of=(id:string)=>[...all.values()].find(r=>r.on.has(id))
  function stop(id:string){
    const r=of(id)
    if(!r)return
    r.on.delete(id);attempt(r,()=>r.driver.stop(id))
  }
  function release(r:Run){
    if(all.get(r.sport)!==r)return
    all.delete(r.sport)
    attempt(r,()=>{for(const id of r.on.keys())r.driver.stop(id);r.driver.clear()})
  }
  return {
    drive(owner:string,sport:string,driver:Driver){
      if(!owner||!sport||all.has(sport)||!driver||!(['start','restart','perform','stop','clear'] as const).every(k=>typeof driver[k]==='function'))
        throw Error('Invalid or duplicate sports driver '+owner+' '+sport)
      const r:Run={owner,sport,driver,on:new Map()}
      all.set(sport,r)
      return ()=>release(r)
    },
    has:(sport:string)=>all.has(sport),
    drives:(id:string)=>!!of(id),
    start(stage:Stage,{id,sport}:Snapshot){
      const r=all.get(sport)
      if(!r||r.on.has(id))return false
      r.on.set(id,{stage,revision:-1,ready:false,told:new Map()})
      return attempt(r,()=>r.driver.start(stage))
    },
    stop,
    /** Tell every driver what has changed in its matches. */
    update(){
      for(const r of [...all.values()])for(const [id,o] of [...r.on]){
        if(all.get(r.sport)!==r)break
        const s=o.stage.match.snapshot()
        if(over(s.phase))continue
        const ready=s.phase==='dead'&&s.closing===null&&!s.throws&&s.instant>=s.ready
        if(ready&&(!o.ready||s.revision!==o.revision)&&!attempt(r,()=>r.driver.restart(o.stage.match)))break
        const fresh=s.revision!==o.revision
        o.ready=ready;o.revision=s.revision
        if(fresh)for(const k of ['a','b'] as const)for(const person of [...s.line[k].active,...s.line[k].bench]){
          const i=o.stage.match.intent(person),key=JSON.stringify(i)
          if(!i||o.told.get(person)===key||!r.on.has(id))continue
          o.told.set(person,key)
          if(!attempt(r,()=>r.driver.perform({person,...i})))break
        }
      }
    },
    clear(){for(const r of [...all.values()])release(r)}
  }
}
