import {boundary,iso,key,offset} from '../game-clock/calendar.ts'

/** The storms over the two cities. `next` gives the edge of one within the Toronto day of `after`. */
export type Weather=Readonly<{simulated():boolean,storm(at:number):boolean,next(after:number,through:number):number|null}>
export type Edge=readonly [at:number,storm:boolean]
/** Play goes on after this long without a storm. */
export const quiet=30*60000
export const dateOf=(t:number)=>iso(Math.floor((t+offset(t)*60000)/86400000))

/** When storms begin and end. Simulated weather knows that for any day. Otherwise only what has been seen since counts,
 *  so that the weather of this minute is never taken for that of a week ago. */
export function createSky(weather:Weather|undefined,saved:readonly Edge[]=[]){
  let edges=[...saved],simulated=false
  const seen=(t:number)=>edges.filter(e=>e[0]<=t).at(-1)
  const state=(t:number)=>simulated?weather!.storm(t):edges.length?seen(t)?.[1]??!edges[0][1]:false
  function change(t:number){
    if(!simulated)return edges.find(e=>e[0]>t)?.[0]??Infinity
    for(let i=0,from=t;i<4;i++){
      const end=boundary(iso(key(dateOf(from))+1),0),edge=weather!.next(from,end)
      if(edge!==null)return edge
      from=end
    }
    return Infinity
  }
  return {state,change,
    /** Look at the sky now. Says whether anything that was planned has to be planned again. */
    look(now:number){
      if(!weather)return false
      const was=simulated
      simulated=weather.simulated()
      if(simulated){edges=[];return !was}
      const storm=weather.storm(now)
      // A clear sky is where this begins, and is nothing new.
      if((edges.at(-1)?.[1]??false)===storm)return was
      edges=[...edges,[now,storm] as const].slice(-16)
      return true
    },
    /** When a game that stopped at an instant may go on. */
    clearance(since:number){
      let clear=state(since)?change(since):since
      for(let i=0;i<99&&clear<Infinity;i++){
        const storm=change(clear)
        if(storm-clear>=quiet)return clear+quiet
        clear=change(storm)
      }
      return Infinity
    },
    save:()=>simulated?[]:edges
  }
}
