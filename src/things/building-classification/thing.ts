import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {buildings} from './index.ts'

export default {
 id:'building-classification',
 requires:['placement-data','world-streaming'],
 setup(ctx){
  const placement=ctx.get<PlacementService>('placement-data')
  const stream=ctx.get<WorldStreaming>('world-streaming')
  const {service,provider}=buildings(stream,ctx.signal)
  ctx.onCleanup(placement.register(ctx.id,'footprints'))
  ctx.onCleanup(stream.register(provider))
  ctx.onCleanup(stream.on('ready',()=>{
   for(const key of stream.current()?.keys??[])if(!service.inArea(key))throw Error('Missing buildings '+key)
  }))
  return {service}
 }
} satisfies Thing
