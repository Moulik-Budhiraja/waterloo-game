import {registerCapture} from '../capture-harness/thing.ts'
import {registerOwners} from './live.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import {createActivity} from './index.ts'

function bind(ctx:Context){
  const {controls,player:p,city,signal}=ctx
  if(controls.binding?.signal===signal)return controls.binding
  const service=createActivity(()=>controls.clear())
  registerOwners(service)
  const update=()=>{sample();controls.reconcile?.()}
  const sample=()=>{
    if(!signal.aborted&&!controls.synthetic)service.sync('walker',{physical:p.mantle?'climbing':p.swimming?'swimming':
      !p.grounded?'airborne':!p.moving?'idle':p.running?'running':'walking'})
  }
  const binding={signal,service,sample,update,teardown(){
    if(controls.binding!==binding)return
    service.dispose()
    city.satchels.activity=undefined
    city.satchels.move=undefined
    city.strike=-10
    city.strikeToken=undefined
    ctx.people.encounters.swing=undefined
    controls.binding=undefined
    if(controls.activity===service)controls.activity=undefined
    if(city.activity===service)city.activity=undefined
    controls.synthetic=false
    controls.onClear=undefined
  }}
  ctx.onCleanup(binding.teardown)
  controls.binding=binding
  controls.activity=city.activity=city.satchels.activity=service
  controls.onClear=()=>p.clearEdges()
  window.addEventListener('pagehide',()=>service.suspend(true),{signal})
  window.addEventListener('pageshow',()=>{service.suspend(false);update()},{signal})
  if(city.open)service.sync('phone',{focus:{owner:'phone',page:city.panel.querySelector('strong')?.textContent??'phone'}})
  const test=controls.capture
  if(test&&'__take' in window){
    ctx.onCleanup(registerCapture('player-activity-state',{
      prepare(params){
        const isolated=(params as {isolate?:boolean})?.isolate??true
        test.isolate(isolated)
        return {isolated}
      },
      async ready(){signal.throwIfAborted()},
      observe:()=>JSON.parse(JSON.stringify(test.inspect())),
      dispose:()=>test.isolate(false)
    }))
  }
  update()
  return binding
}
export default {id:'player-activity-state',setup:bind} satisfies Thing
