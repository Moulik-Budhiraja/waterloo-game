import type {PlacementService} from '../placement-data/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import {sessions} from '../world-streaming/ground.ts'
import {CityTerrain} from './index.ts'
import {controls,terrainQA} from './qa.ts'

export default {
  id:'city-terrain-elevation',requires:['ground-surfaces','placement-data','world-streaming','level-of-detail'],
  async setup(ctx){
    // The streaming bootstrap made the base before any plan read a height.
    const session=sessions.get(ctx.plan),service=session?.base??new CityTerrain(ctx.ground)
    if(session)ctx.onCleanup(service.connect(session.world))
    ctx.onCleanup(ctx.get<PlacementService>('placement-data').register(ctx.id,'surveys'))
    const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    if(local&&session){
      terrainQA.set(ctx.ground,controls(service,session,ctx))
      ctx.onCleanup(()=>terrainQA.delete(ctx.ground))
    }
    return {service}
  }
} satisfies Thing
