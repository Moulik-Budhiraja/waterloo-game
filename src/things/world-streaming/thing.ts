import type {Thing} from '../feature-modules/index.ts'
import {sessions} from './ground.ts'
export default {
  id:'world-streaming',
  async setup(ctx){
    const session=sessions.get(ctx.plan)
    if(!session)return {}
    const close=()=>session.stop()
    ctx.signal.addEventListener('abort',close,{once:true})
    ctx.onCleanup(()=>{ctx.signal.removeEventListener('abort',close);close()})
    const service=await session.adopt(ctx.player)
    return {service,update(frame){
      service.time=frame.elapsed
      void session.move(ctx.player,'move',false).catch(e=>{if(e.name!=='AbortError'){console.error(e);session.onAhead?.(e)}})
    }}
  }
} satisfies Thing
