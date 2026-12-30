import type {Thing} from './index.ts'
import {installSelfCheck} from './porter/index.ts'
import {installNotices} from './notices/index.ts'
import {installDoorControl} from './domtar/index.ts'
import {onApproach} from '../../room-assets.ts'

export default {
  id:'feature-modules',
  async setup(ctx){
    const rooms=ctx.rooms.group
    const floor=ctx.plan.layouts.find(l=>l.b.ref==='LIB')!.b.base+.025
    const notices=()=>installNotices(ctx.scene,rooms,ctx)
    const control=()=>installDoorControl(rooms,ctx)
    const library=installSelfCheck(rooms,floor,ctx)
    if(ctx.rooms.rendered){
      ctx.onCleanup(onApproach(ctx.rooms,b=>b.ref==='SLC',notices,ctx.signal))
      ctx.onCleanup(onApproach(ctx.rooms,b=>b.ref==='EIT',control,ctx.signal))
      await library
    }else{
      // Static scenes have no interior range notifications.
      await Promise.all([library,notices(),control()])
    }
    return {}
  }
} satisfies Thing
