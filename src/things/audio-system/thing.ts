import type {Thing} from '../feature-modules/index.ts'
import {AudioService} from './index.ts'

export default {
  id:'audio-system',
  setup({sound,player,camera,onCleanup,physics,rooms,plan}){
    const service=new AudioService()
    service.geometry.world={sound,physics,rooms,plan}
    onCleanup(sound.bind(service))
    const update=()=>sound.pose(player,camera)
    update()
    return {service,update}
  }
} satisfies Thing
