import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import {families,layersFor} from './index.ts'

export default {
  id:'street-furniture-survey',
  requires:['placement-data'],
  setup(ctx){
    const service=ctx.get<PlacementService>('placement-data')
    for(const family of families)ctx.onCleanup(service.register(ctx.id,family))
    return {service:{families,layersFor}}
  }
} satisfies Thing
