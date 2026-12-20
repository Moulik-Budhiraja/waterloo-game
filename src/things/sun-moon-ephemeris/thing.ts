import {createHost,type Context,type Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {createEphemeris,type Point} from './index.ts'

type Runtime=ReturnType<typeof createEphemeris>
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export const ephemerisQA=(city:object)=>probes.get(city)

function attach(ctx:Context){
  const runtime=createEphemeris(ctx.get<GameClock>('game-clock'),ctx.signal,ctx.id)
  ctx.onCleanup(runtime.stop)
  return runtime
}

// The production service stays available for point and day queries. Fixture
// publication and startup faults use a different listener on the real clock.
function probe(ctx:Context,live:Runtime){
  const clock=ctx.get<GameClock>('game-clock'),fixtureId=ctx.id+'-fixture'
  let host:ReturnType<typeof createHost>|undefined,fixture:Runtime|undefined
  function selected(){
    ctx.signal.throwIfAborted()
    return fixture??live
  }
  function stop(){
    host?.stop()
    fixture?.stop()
    host=fixture=undefined
  }
  async function restart(failAfterAttach=false){
    ctx.signal.throwIfAborted()
    stop()
    const test:Thing={id:fixtureId,requires:['game-clock'],setup(c){
      const instance=attach(c)
      if(failAfterAttach)throw Error('Injected ephemeris setup failure')
      fixture=instance
      c.onCleanup(()=>{if(fixture===instance)fixture=undefined})
      return {service:instance.service}
    }}
    host=createHost([{id:'game-clock',setup:()=>({service:clock})},test],ctx)
    await host.start()
  }
  return {service:()=>selected().service,stats:()=>selected().stats(),restart,stop,
    publish(point:Point,t:number){
      ctx.signal.throwIfAborted()
      if(fixture)return fixture.publish(point,t)
      fixture=createEphemeris(clock,ctx.signal,fixtureId,{point,instant:t})
      return fixture.service.current()
    }}
}

export default {
  id:'sun-moon-ephemeris',requires:['game-clock'],
  setup(ctx){
    const live=attach(ctx)
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      if(probes.has(ctx.city))throw Error('Duplicate ephemeris QA owner')
      const qa=probe(ctx,live)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.stop();probes.delete(ctx.city)})
    }
    return {service:live.service}
  }
} satisfies Thing
