import type {Thing} from '../feature-modules/index.ts'
import {createService} from './service.ts'
export default {
  id:'placement-data',
  setup(ctx){
    const service=createService(ctx)
    ctx.onCleanup(service.dispose)
    return {service}
  }
} satisfies Thing
