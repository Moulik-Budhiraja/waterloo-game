import {Waterloo,type Report} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {createEnvironment} from './service.ts'

class Detached extends Waterloo {
  async refresh(){}
}
export function sandbox(instant:number){
  const clock=createClock(instant)
  const w=new Detached(true)
  let wall=instant
  w.projection=()=>instant
  w.wall=()=>wall
  const service=createEnvironment(clock,()=>w.value,w)
  return {...service,
    inject(report:Report,now=instant,stale=false){
      service.current()
      wall=now
      w.accept({clock:now,report:{...report},stale})
      w.tick(true)
      return service.current()
    },
    advanceWall(now:number){
      service.current()
      wall=now
      w.tick(true)
      return service.current()
    },
    fail(){
      service.current()
      w.status=w.report?'cached':'offline'
      w.tick(true)
    },
    stop(){service.stop();clock.stop()}
  }
}
