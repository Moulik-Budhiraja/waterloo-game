import type {Thing} from '../feature-modules/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {createPlates} from './index.ts'
import type {Library} from './render.ts'
import {sheets,pins,type Book} from './campus.ts'
import {install} from './qa.ts'

export default {
  id:'room-plates',
  // Asset-pipeline has no host service. Its dependency supplies the static
  // manifest reader, cost and loading functions imported by render.ts.
  requires:['campus-room-registry','asset-pipeline','material-library'],
  async setup(ctx){
    const bridge=graphics.get(ctx.gfx)
    if(!bridge)return {}
    const rooms=ctx.get<CampusRooms>('campus-room-registry')
    const library=ctx.get<Library>('material-library')
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    // The surveyed sidecar contains public model positions and captions only.
    // Never fetch or bind this partial schedule on the production path.
    if(qa&&rooms.status==='ready'&&!rooms.coverage().manifest.complete){
      const response=await fetch('/assets/things/room-plates/sites.json',{signal:ctx.signal}).catch(()=>null)
      const book:Book|undefined=response?.ok?await response.json().catch(()=>undefined):undefined
      ctx.signal.throwIfAborted()
      if(book?.revision===rooms.coverage().revision&&Array.isArray(book.floors)&&Array.isArray(book.pins)){
        sheets.set(ctx.gfx,new Map(book.floors.map(s=>[s.block+'/'+s.level,s])))
        pins.set(ctx.gfx,book.pins)
      }
    }
    const env={ctx,renderer:bridge.renderer,library,qa}
    const owner=createPlates(env,rooms)
    if(qa)install(env,owner)
    return {service:owner.service}
  }
} satisfies Thing
