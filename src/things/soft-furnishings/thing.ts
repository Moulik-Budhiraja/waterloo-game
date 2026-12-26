import {stress} from './batch.ts'
import {windowQA} from './window-qa.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {accepts,family,furnishings} from './index.ts'
import {laboratory} from './qa.ts'

export default {
 id:'soft-furnishings',requires:['furniture-asset-contract','material-library'],version:1,scope:'world',accepts,
 setup(ctx){
  const library=ctx.get<{open:()=>Materials}>('material-library')
  const service=furnishings(ctx.get<Furniture>('furniture-asset-contract'),library.open,ctx.signal,
   accepts(ctx.saved)?ctx.saved:[],ctx.checkpoint)
  ctx.onCleanup(service.clear)
  if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=laboratory(ctx,service),windowLab=windowQA(ctx,service)
   Object.assign(window,{textileQA:qa,windowLab:Object.assign(windowLab,{stress:(renderer:Parameters<typeof stress>[3])=>stress(ctx.get<Furniture>('furniture-asset-contract'),library.open(),ctx.signal,renderer),empty:()=>service.joinSlots([])})})
   const off=registerCapture(family,qa)
   ctx.onCleanup(()=>{off();qa.reset();windowLab.reset();Reflect.deleteProperty(window,'windowLab');Reflect.deleteProperty(window,'textileQA')})
  }
  return {service,save:service.save}
 }
} satisfies Thing
