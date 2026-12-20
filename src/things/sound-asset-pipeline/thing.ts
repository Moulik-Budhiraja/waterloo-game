import type {Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {SoundAssets} from './index.ts'

export default {
  id:'sound-asset-pipeline',
  requires:['audio-system'],
  setup(ctx){
    const {sound,signal}=ctx
    if(ctx.get<AudioService>('audio-system')!==sound.service||sound.assets)throw Error('Sound catalogue binding')
    const service=new SoundAssets(signal)
    sound.assets=service
    if(sound.enabled)sound.enable(true)
    ctx.onCleanup(()=>{if(sound.assets===service)sound.assets=undefined})
    return {service}
  }
} satisfies Thing
