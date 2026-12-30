import {createHost,type Context,type Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {createEphemeris,type Point} from './index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Point as Site} from '../environment-state/local.ts'
import type {Conditions} from '../../weather.ts'
import {minutes,orbitalReader,owner,project,sunlight,views} from './live.ts'

type Runtime=ReturnType<typeof createEphemeris>
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export const ephemerisQA=(city:object)=>probes.get(city)

function attach(ctx:Context,projected=false){
  const runtime=createEphemeris(ctx.get<GameClock>('game-clock'),ctx.signal,ctx.id,undefined,projected)
  ctx.onCleanup(runtime.stop)
  return runtime
}

// The production service stays available for point and day queries. Fixture
// publication and startup faults use a different listener on the real clock.
function probe(ctx:Context,live:Runtime,env:EnvironmentState){
  const clock=ctx.get<GameClock>('game-clock'),fixtureId=ctx.id+'-fixture'
  const solar=minutes(clock),view=views.get(ctx.city)
  const applied:{x:number,y:number,z:number,instant:number}[]=[]
  let city=0,local=0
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
    count(point:boolean){if(point)local++;else city++},
    record({x,y,z}:Site,instant:number){
      if(applied.length>=32)applied.shift()
      applied.push({x,y,z,instant})
    },
    trace(){ctx.signal.throwIfAborted();return {city,local,applied:structuredClone(applied)}},
    flight(point?:Site){ctx.signal.throwIfAborted();view!.draw(point)},
    register(target:EnvironmentState){
      ctx.signal.throwIfAborted()
      return target.register(owner,owner,orbitalReader(live.service))
    },
    effective(point:Point&Partial<Site>,target:EnvironmentState&{conditions?:()=>Conditions}=env){
      ctx.signal.throwIfAborted()
      const raw=target.conditions?.()??view!.weather.value
      return project(raw,target.skyAt({...point,y:point.y??0}),solar(point,target.current().date))
    },
    publish(point:Point,t:number){
      ctx.signal.throwIfAborted()
      if(fixture)return fixture.publish(point,t)
      fixture=createEphemeris(clock,ctx.signal,fixtureId,{point,instant:t})
      return fixture.service.current()
    }}
}

export default {
  id:'sun-moon-ephemeris',requires:['game-clock','environment-state'],
  setup(ctx){
    const env=ctx.get<EnvironmentState>('environment-state'),view=views.get(ctx.city)
    const live=attach(ctx,!!view)
    let qa:ReturnType<typeof probe>|undefined
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      if(probes.has(ctx.city))throw Error('Duplicate ephemeris QA owner')
      qa=probe(ctx,live,env)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa!.stop();probes.delete(ctx.city)})
    }
    const remove=env.register(owner,owner,orbitalReader(live.service,qa?.count))
    let restore:(()=>void)|undefined
    ctx.onCleanup(()=>{try{remove()}finally{restore?.()}})
    if(view){
      const session=view.bind(ctx.get<GameClock>('game-clock'),env,live,ctx.signal,qa?.record)
      restore=session.stop
      sunlight.set(ctx.city,p=>env.skyAt(p,false))
      ctx.onCleanup(()=>sunlight.delete(ctx.city))
      session.draw()
    }
    return {service:live.service}
  }
} satisfies Thing
