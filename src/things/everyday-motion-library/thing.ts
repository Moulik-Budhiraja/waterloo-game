import {releaseSlots} from './rhythm.ts'
import type {Thing} from '../feature-modules/index.ts'
import * as motions from './index.ts'
import * as sessions from './session.ts'
import {court} from './court.ts'

export default {
  id:'everyday-motion-library',requires:['character-animation'],
  setup(ctx){
    ctx.onCleanup(()=>{sessions.disposeSessions();releaseSlots();motions.dispose()})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      ctx.onCleanup(court(ctx))
    return {service:{...motions,...sessions}}
  }
} satisfies Thing
