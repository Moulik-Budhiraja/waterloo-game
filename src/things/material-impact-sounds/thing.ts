import type {Thing} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {MaterialImpacts} from './index.ts'
import {install} from './qa.ts'

export default {
  id:'material-impact-sounds',requires:['physics-and-ragdoll','audio-system','sound-asset-pipeline'],
  setup(ctx){
    const audio=ctx.get<import('../audio-system/index.ts').AudioService>('audio-system')
    const service=new MaterialImpacts(audio,ctx.get('sound-asset-pipeline'),
      ()=>ctx.sound.engine?.ctx.currentTime??0,()=>ctx.city.damage)
    ctx.onCleanup(()=>service.dispose())
    const connect=()=>service.connect(ctx.get<PhysicsService>('physics-and-ragdoll'))
    connect()
    const lab=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')?install(ctx,service):undefined
    return {service,update({dt}){
      if(dt>0&&!lab?.disconnected&&!ctx.signal.aborted){connect();service.flush()}
    }}
  }
} satisfies Thing
