import type {Thing} from '../feature-modules/index.ts'
import type {PlacementService} from '../placement-data/index.ts'
import {connect,load} from './index.ts'

import {accepts} from './history.ts'
export default {
  version:1,accepts,
  id:'landmark-register',
  requires:['placement-data','game-clock','save-state','resident-model'],
  async setup(ctx){
    const placements=ctx.get<PlacementService>('placement-data')
    const {data,count}=await load(ctx.signal)
    ctx.signal.throwIfAborted()
    ctx.onCleanup(placements.register(ctx.id,'sites'))
    return connect(placements,data,count,ctx.signal,{clock:ctx.get('game-clock'),residents:ctx.get('resident-model'),
      store:ctx.get('save-state'),saved:ctx.saved,checkpoint:ctx.checkpoint,cleanup:ctx.onCleanup})
  }
} satisfies Thing
