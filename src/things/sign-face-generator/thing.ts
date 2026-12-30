import type {Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import type {LibraryService} from './finish.ts'
import {createFaces} from './index.ts'
import {comparison} from './qa.ts'
import {simulation} from './faults.ts'
import {registerCapture} from '../capture-harness/thing.ts'

export default {
  id:'sign-face-generator',
  requires:['asset-pipeline','material-library'],
  setup(ctx){
    const bridge=graphics.get(ctx.gfx)
    if(!bridge)return {}
    const local=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const sim=local?simulation():undefined
    const service=createFaces(ctx.scene,ctx.camera,bridge.renderer,ctx.get<LibraryService>('material-library'),sim?.driver,
      ()=>({wetness:ctx.gfx.air.wetness.value,snow:ctx.gfx.air.snowpack.value}))
    ctx.onCleanup(service.dispose)
    if(sim){
      const qa=comparison(ctx,bridge,service,sim)
      const host=window as unknown as {faceQA?:typeof qa}
      host.faceQA=qa
      const unregister='__take' in window?registerCapture(ctx.id,qa.adapter):()=>{}
      ctx.onCleanup(()=>{unregister();qa.dispose();if(host.faceQA===qa)delete host.faceQA})
    }
    return {service}
  }
} satisfies Thing
