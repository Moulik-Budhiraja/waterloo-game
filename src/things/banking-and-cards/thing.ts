import type {Thing} from '../feature-modules/index.ts'
import {createBanking,accepts} from './index.ts'
import {campus,player} from './campus.ts'

export default {
  id:'banking-and-cards',version:1,scope:'world',accepts,requires:['save-state','economy','inventory-and-ownership'],
  setup(ctx){
    const instance=createBanking(ctx)
    instance.service.register('campus',1,campus)
    instance.service.register('player',1,{people:[player]})
    return instance
  }
} satisfies Thing
