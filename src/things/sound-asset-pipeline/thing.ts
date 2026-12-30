import type {Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {SoundAssets} from './index.ts'
import directory from '../../../public/assets/things/sound-asset-pipeline/areas.json' with {type:'json'}

export default {
  id:'sound-asset-pipeline',
  requires:['audio-system'],
  setup(ctx){
    const {sound,signal}=ctx
    if(ctx.get<AudioService>('audio-system')!==sound.service||sound.assets)throw Error('Sound catalogue binding')
    const service=new SoundAssets(signal,Object.keys(directory.cells),()=>{
      const {x,z}=ctx.player,room=ctx.rooms.active
      return {x,z,layout:room&&String(room.l.b.id),level:room?.level}
    })
    if(service.revision!==directory.revision)throw Error('Stale sound area index')
    sound.assets=service
    if(sound.enabled)sound.enable(true)
    ctx.onCleanup(()=>{if(sound.assets===service)sound.assets=undefined})
    return {service,update:()=>{if(sound.engine?.active)service.update()}}
  }
} satisfies Thing
