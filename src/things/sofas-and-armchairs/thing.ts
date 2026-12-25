import type {setup} from '../furniture-interactions/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type * as Library from '../material-library/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {seating,family} from './index.ts'
import {laboratory} from './qa.ts'

import {accepts,type History} from './history.ts'
export const labs=new WeakMap<object,ReturnType<typeof laboratory>>()
export default {
 id:'sofas-and-armchairs',scope:'world',version:1,accepts,requires:['furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
  const interactions=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
  const service=seating(ctx.get<Furniture>('furniture-asset-contract'),ctx.saved as [string,History][]|undefined,ctx.checkpoint,interactions.arbitration)
  const library=ctx.get<typeof Library>('material-library')
  ctx.onCleanup(service.clear)
  if(library){
   let remove:(()=>void)|undefined
   function registration(enabled:boolean){
    remove?.()
    remove=enabled?library.registerFinish('soft-leather','fabric',{roughness:.48}):undefined
   }
   registration(true)
   ctx.onCleanup(()=>registration(false))
   if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
    const qa=laboratory(ctx,service,registration)
    labs.set(ctx.city.life,qa)
    ctx.onCleanup(registerCapture(family,{observe:()=>qa.inspect(),dispose:qa.reset}))
    ctx.onCleanup(()=>{labs.delete(ctx.city.life);qa.dispose()})
   }
  }
  return {service,save:service.save,update:({dt})=>service.stream.advance(dt*1000)}
 }
} satisfies Thing
