import type {Thing} from '../feature-modules/index.ts'
import {createStore} from './store.ts'
export type {SaveState,Snapshot,Image,Result} from './service.ts'

export default {
  id:'save-state',
  createStore,
  setup(ctx){
    const store=ctx.ownedStore as ReturnType<typeof createStore>
    return {service:store?.connect?.(ctx.signal)}
  }
} satisfies Thing
