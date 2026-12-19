import type {Thing} from '../feature-modules/index.ts'
import {AudioService} from './index.ts'

export default {
  id:'audio-system',
  setup({sound,player,camera,onCleanup}){
    const service=new AudioService()
    onCleanup(sound.bind(service))
    const update=()=>sound.pose(player,camera)
    update()
    return {service,update}
  }
} satisfies Thing
