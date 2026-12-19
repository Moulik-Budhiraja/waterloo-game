import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import {createLandmarks,load} from './index.ts'

export default {
  id:'landmark-register',
  requires:['placement-data','game-clock','save-state','resident-model'],
  async setup(ctx){
    const placements=ctx.get<PlacementService>('placement-data')
    const {data,count}=await load(ctx.signal)
    ctx.signal.throwIfAborted()
    const service=createLandmarks(placements,data,count,ctx.signal)
    ctx.onCleanup(placements.register(ctx.id,'sites'))
    return {service}
  }
} satisfies Thing
