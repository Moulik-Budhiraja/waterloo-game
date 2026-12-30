import type {GameClock} from '../game-clock/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bind,hosts} from './binding.ts'
import {controls} from './qa.ts'

export default {
  id:'exposure-and-tonemapping',requires:['time-of-day-lighting','game-clock'],
  setup(ctx){
    const host=hosts.get(ctx.city)
    if(!host)return {}
    const run=bind(host,ctx.get<TimeOfDayLighting>('time-of-day-lighting'))
    ctx.onCleanup(run.stop)
    ctx.onCleanup(ctx.get<GameClock>('game-clock').subscribe(ctx.id,event=>{
      if(!('kind' in event)&&event.reason!=='tick'&&event.reached!==event.old)host.lens.exposure?.cut()
    }))
    const canvas=host.renderer.domElement
    const qa='__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa')
    let release:(()=>void)|undefined
    function attach(){
      if(ctx.signal.aborted)return
      run.resume()
      if(qa&&!release){
        const adapter=controls(run,ctx.camera)
        const off=registerCapture(ctx.id,adapter)
        Object.assign(window,{exposureQA:adapter})
        release=()=>{off();adapter.dispose();Reflect.deleteProperty(window,'exposureQA')}
      }
    }
    function detach(){
      release?.();release=undefined
      run.suspend()
    }
    ctx.onCleanup(detach)
    canvas.addEventListener('webglcontextlost',detach,{signal:ctx.signal})
    canvas.addEventListener('webglcontextrestored',attach,{signal:ctx.signal})
    attach()
    return {service:run.service,update({dt}){if(!document.hidden)run.advance(dt)}}
  }
} satisfies Thing
