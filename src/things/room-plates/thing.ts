import type {Thing} from '../feature-modules/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {createPlates} from './index.ts'
import type {Library} from './render.ts'
import {install} from './qa.ts'

export default {
  id:'room-plates',
  // Asset-pipeline has no host service. Its dependency supplies the static
  // manifest reader, cost and loading functions imported by render.ts.
  requires:['campus-room-registry','asset-pipeline','material-library'],
  setup(ctx){
    const bridge=graphics.get(ctx.gfx)
    if(!bridge)return {}
    const rooms=ctx.get<CampusRooms>('campus-room-registry')
    const library=ctx.get<Library>('material-library')
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const env={ctx,renderer:bridge.renderer,library,qa}
    const owner=createPlates(env,rooms)
    if(qa)install(env,owner)
    return {service:owner.service}
  }
} satisfies Thing
