import type {Thing} from '../feature-modules/index.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {onPresent} from '../level-of-detail/thing.ts'
import {registerCost} from '../performance-budget/index.ts'
import {sessions} from '../world-streaming/ground.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {StreetProps} from './index.ts'
import {PropBatch} from './batch.ts'
import {families} from './families.ts'
import {pages} from './pages.ts'
import {controls} from './qa.ts'

export default {
  id:'street-prop-instancing',requires:['world-streaming','level-of-detail','asset-pipeline','performance-budget'],
  async setup(ctx){
    const local=sessions.get(ctx.plan)?.local
    if(!local)return {}
    const world=ctx.get<WorldStreaming>('world-streaming')
    const batch=new PropBatch(ctx.gfx)
    const service=new StreetProps({world:'waterloo',ground:ctx.ground,outdoor:ctx.physics.outdoor,batch,
      detail:ctx.get<Detail>('level-of-detail')})
    ctx.onCleanup(()=>service.dispose())
    for(const family of families)service.registerFamily(family)
    ctx.onCleanup(registerCost('street-prop-instancing',{cases:['district'],peak:1024,resources:['geometry','instances','table'],batches:families.map(f=>f.id),
      active:()=>service.ids(),replay(){},control(){
        const {visible}=batch.group
        batch.group.visible=false
        return ()=>{batch.group.visible=visible}
      }}))
    ctx.onCleanup(onPresent(ctx.scene,({site},renderer)=>batch.attach(ctx.scene,site.group,ctx.camera,renderer.domElement)))
    const owner={
      source:pages(service,world,local,ctx.signal),
      async replace(map?:Parameters<typeof pages>[4]){
        owner.source.stop()
        owner.source=pages(service,world,local,ctx.signal,map)
        await owner.source.ready
        service.flush()
      }
    }
    ctx.onCleanup(()=>owner.source.stop())
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      ctx.onCleanup(controls(service,batch,owner,ctx))
    await owner.source.ready
    service.flush()
    return {service,update(frame){service.tick=frame.tick}}
  }
} satisfies Thing
