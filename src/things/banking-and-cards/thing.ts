import type {Thing} from '../feature-modules/index.ts'
import {createBanking,accepts} from './index.ts'
import {campus,player} from './campus.ts'
import {assign,coverage} from './coverage.ts'
import type {Residents} from '../resident-model/index.ts'

export default {
  id:'banking-and-cards',version:1,scope:'world',accepts,requires:['save-state','economy','inventory-and-ownership','resident-model'],
  setup(ctx){
    const residents=ctx.get<Residents>('resident-model')
    // People outside the town's own list, such as drivers, get a bank by the same rule on first use.
    const instance=createBanking(ctx,{resident(id){
      const p=residents.get(id)
      return p&&assign(id,p.age)
    }})
    instance.service.register('campus',2,campus)
    instance.service.register('coverage',1,coverage)
    instance.service.register('player',1,{people:[player]})
    return instance
  }
} satisfies Thing
