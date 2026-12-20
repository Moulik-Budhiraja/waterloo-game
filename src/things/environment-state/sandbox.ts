import {Waterloo,type Report,type Sky} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {createStore} from '../save-state/store.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {createHost} from '../feature-modules/index.ts'
import {accepts} from './local.ts'
import {createEnvironment} from './service.ts'

class Detached extends Waterloo {
  async refresh(){}
}
const descriptor={id:'environment-state',version:1,accepts,setup:()=>({})}
export function sandbox(instant:number,config:{bytes?:string,denied?:boolean,sky?:Sky}={}){
  let bytes=config.bytes??null,writes=0
  const store=createStore([descriptor],()=>{
    if(config.denied)throw Error('Storage denied')
    return {getItem:()=>bytes,setItem(_,value){bytes=value;writes++}}
  })
  const open=checkpoints(store)
  function start(){
    const clock=createClock(instant),w=new Detached(true)
    let wall=instant
    w.choice={sky:config.sky}
    w.projection=()=>instant
    w.wall=()=>wall
    const {saved,write}=open(descriptor,()=>{})
    const flush=()=>write(service.save())
    const service=createEnvironment(clock,()=>w.value,w,{saved,checkpoint:flush})
    function stop(){service.stop();clock.stop()}
    return {...service,flush,stop,conditions(){service.current();return w.value},
      restart(){service.current();stop();return start()},
      bytes:()=>({bytes,writes,status:store.status(descriptor.id)}),
      deferred(owner:string){
        const revision=service.current().revision
        return ()=>{
          try{if(service.current().revision===revision)service.invalidate(owner)}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))throw e}
        }
      },
      async interrupt(){
        let callbacks=0
        const host=createHost([{...descriptor,async setup(ctx){
          const candidate=createEnvironment(clock,()=>w.value)
          ctx.onCleanup(candidate.stop)
          await Promise.resolve()
          if(!ctx.signal.aborted)callbacks++
          return {service:candidate}
        }}],{clock:{current:()=>w.value}} as Parameters<typeof createHost>[1],store)
        const ready=host.start()
        host.stop()
        try{await ready}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))throw e}
        return callbacks
      },
      inject(report:Report,now=instant,stale=false){
        service.current();wall=now
        w.accept({clock:now,report:{...report},stale})
        w.tick(true)
        return service.current()
      },
      advanceWall(now:number){
        service.current();wall=now;w.tick(true)
        return service.current()
      },
      fail(){service.current();w.status=w.report?'cached':'offline';w.tick(true)}
    }
  }
  return start()
}
