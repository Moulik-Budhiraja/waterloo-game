import {terminal} from './terminal.ts'
import {replay} from './replay.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {GRT,Pack} from './index.ts'
import {owner,read} from './owner.ts'

export const labs=new WeakMap<object,unknown>()
function controls(clock:GameClock,live:ReturnType<typeof owner>){
  let test=owner(clock),elapsed=0
  const gates=new Map<string,(data:Pack[])=>void>()
  function reset(){
    test.stop()
    test=owner(clock)
    gates.clear()
    elapsed=0
  }
  return {reset,get:()=>test.current,
    query(name:keyof GRT,args:never[],production=false){
      const service=(production?live:test).current
      if(!service)throw Error('No timetable')
      return Reflect.apply(service[name],service,args)
    },
    inject:(id:string,data:Pack[])=>test.refresh(id,async()=>data),
    advanceTo(ms:number){test.advance(ms-elapsed);elapsed=ms},
    async gate(id:string){
      const done=test.refresh(id,()=>new Promise(resolve=>gates.set(id,resolve)))
      await Promise.resolve()
      return !!done
    },
    async release(id:string,data:Pack[]){
      gates.get(id)!(data)
      gates.delete(id)
      await Promise.resolve()
    },
    async drain(){await Promise.resolve();await Promise.resolve()},
    stop:()=>test.stop(),restart(){test.stop();test=owner(clock);elapsed=0},
    trace:()=>test.trace(),stats:(production=false)=>(production?live:test).stats()}
}
export default {
  id:'grt-network-and-timetables',requires:['game-clock','navigation','world-streaming','grt-bus-fleet'],
  version:1,accepts:(v:unknown)=>!!v&&typeof (v as {revision:string}).revision==='string',
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    for(const id of ['navigation','world-streaming','grt-bus-fleet'])ctx.get(id)
    const live=owner(clock)
    const qa=controls(clock,live)
    const manual=typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa')
    const bus=terminal(ctx,clock,()=>live.current,manual)
    function stop(){bus.stop();labs.delete(ctx.city);qa.stop();live.stop()}
    ctx.onCleanup(stop)
    ctx.signal.addEventListener('abort',stop,{once:true})
    if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))labs.set(ctx.city,{...qa,...replay(ctx,qa.get,bus.display)})
    const refresh=()=>live.refresh('published',read)
    live.on(state=>{if(state==='ready')bus.start()})
    const ready=refresh()
    const service={assignment:bus.assignment,queue:bus.queue,cancelIntent:bus.cancelIntent,ready,refresh,stats:live.stats,on:live.on,
      calendar:(...args:Parameters<GRT['calendar']>)=>live.current?.calendar(...args),
      station:(...args:Parameters<GRT['station']>)=>live.current?.station(...args),
      trip:(...args:Parameters<GRT['trip']>)=>live.current?.trip(...args),
      patterns:(...args:Parameters<GRT['patterns']>)=>live.current?.patterns(...args),
      stops:(...args:Parameters<GRT['stops']>)=>live.current?.stops(...args),
      arrivals:(...args:Parameters<GRT['arrivals']>)=>live.current?.arrivals(...args),
      departures:(...args:Parameters<GRT['departures']>)=>live.current?.departures(...args)}
    return {service,update({dt}){bus.publish();if(!document.hidden)live.advance(dt*1000)},
      save(){
        // A pending load or an isolated replay does not own the saved trip.
        if(!bus.enabled||!live.current)return ctx.saved??{revision:live.revision}
        const block=bus.save(),revision=live.revision
        return block?{revision,block}:{revision}
      },teardown:stop}
  }
} satisfies Thing
