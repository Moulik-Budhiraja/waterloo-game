import type {Thing,Context} from '../feature-modules/index.ts'
import {createActivity} from './index.ts'

function bind(ctx:Context){
  const {controls,player:p,city,signal}=ctx
  if(controls.binding?.signal===signal)return controls.binding
  const service=createActivity(()=>controls.clear())
  service.register('walker',{look:0,move:0,run:0,jump:0,grab:0,dive:0,interact:0})
  for(const owner of ['phone','map','lift'])service.register(owner,{openMenu:0,menuChoice:0,closeMenu:0})
  service.register('world',{})
  const sample=()=>{
    if(!signal.aborted&&!controls.synthetic)service.sync('walker',{physical:p.mantle?'climbing':p.swimming?'swimming':
      !p.grounded?'airborne':!p.moving?'idle':p.running?'running':'walking'})
  }
  const binding={signal,service,sample,update:sample,teardown(){
    if(controls.binding!==binding)return
    service.dispose()
    controls.binding=undefined
    if(controls.activity===service)controls.activity=undefined
    if(city.activity===service)city.activity=undefined
    controls.synthetic=false
    controls.onClear=undefined
  }}
  ctx.onCleanup(binding.teardown)
  controls.binding=binding
  controls.activity=city.activity=service
  controls.onClear=()=>p.clearEdges()
  window.addEventListener('pagehide',()=>service.suspend(true),{signal})
  window.addEventListener('pageshow',()=>{service.suspend(false);sample()},{signal})
  if(city.open)service.sync('phone',{focus:{owner:'phone',page:city.panel.querySelector('strong')?.textContent??'phone'}})
  sample()
  return binding
}
export default {id:'player-activity-state',setup:bind} satisfies Thing
