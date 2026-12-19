import type {Thing} from './index.ts'
import {installSelfCheck} from './porter/index.ts'
import {installNotices} from './notices/index.ts'
import {installDoorControl} from './domtar/index.ts'

export default {
  id:'feature-modules',
  async setup(ctx){
    const rooms=ctx.rooms.group
    const floor=ctx.plan.layouts.find(l=>l.b.ref==='LIB')!.b.base+.025
    await Promise.all([
      installSelfCheck(rooms,floor,ctx),
      installNotices(ctx.scene,rooms,ctx),
      installDoorControl(rooms,ctx)
    ])
    return {}
  }
} satisfies Thing
