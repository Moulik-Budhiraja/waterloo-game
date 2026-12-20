import type {Thing} from '../feature-modules/index.ts'
import type {CampusRegistry} from '../campus-building-registry/index.ts'
import {loadHeader} from '../campus-building-registry/directory.ts'
import {registerCost} from '../performance-budget/index.ts'
import {indexDetail,assignable} from './model.ts'
import {register,loadFile} from './index.ts'

export default {
 id:'campus-room-registry',
 requires:['campus-building-registry'],
 async setup(ctx){
  const parent=ctx.get<CampusRegistry>('campus-building-registry')
  const test=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&
   new URLSearchParams(location.search).has('qa')
  let active=()=>[] as string[]
  ctx.onCleanup(registerCost(ctx.id,{
   cases:['dc-1350'],peak:2,resources:['catalogue','buffers','detail','results'],batches:[],active:()=>active(),
   // The service has no frame output to suppress or replay.
   control:()=>()=>{},replay:()=>{}
  }))
  // The parent service has no public revision property. Check the same
  // validated directory header as its setup, without mutating its interface.
  const header=await loadHeader(ctx.signal).catch(()=>null)
  ctx.signal.throwIfAborted()
  const run=register(parent,header?.release??'',loadFile,test)
  active=()=>run.inspect().active
  ctx.signal.addEventListener('abort',run.stop,{once:true})
  ctx.onCleanup(()=>{ctx.signal.removeEventListener('abort',run.stop);run.stop()})
  await run.started
  if(test&&'__take' in window&&'roomProbe' in window&&typeof window.roomProbe==='function'){
   ctx.onCleanup(window.roomProbe({parent,run,register,loadFile,indexDetail,assignable}))
  }
  return {service:run.service}
 }
} satisfies Thing
