import {attach} from './presentation.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {register} from './index.ts'
import {loadHeader} from './directory.ts'

export default {
 id:'campus-building-registry',
 requires:['placement-data','world-streaming'],
 async setup(ctx){
  const placements=ctx.get<PlacementService>('placement-data')
  const stream=ctx.get<WorldStreaming>('world-streaming')
  for(const family of ['places','entrances'])ctx.onCleanup(placements.register(ctx.id,family))
  const header=await loadHeader(ctx.signal)
  ctx.signal.throwIfAborted()
  const registration=register(stream,placements,header,ctx.signal)
  ctx.onCleanup(registration.stop)
  await registration.started
  if(ctx.plan){
   ctx.onCleanup(attach(ctx.plan,registration.service))
   const refresh=()=>ctx.hud?.campusLabels?.(ctx.plan)
   refresh()
   ctx.onCleanup(stream.on('ready',refresh))
  }
  return {service:registration.service}
 }
} satisfies Thing
