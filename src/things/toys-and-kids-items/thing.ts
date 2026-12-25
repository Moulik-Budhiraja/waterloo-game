import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {collection,collections} from './index.ts'
export default {
 id:'toys-and-kids-items',requires:['furniture-asset-contract','inventory-and-ownership'],
 setup(ctx){
  const furniture=ctx.get<Furniture>('furniture-asset-contract'),inventory=ctx.get<Inventory>('inventory-and-ownership')
  if(!furniture||!inventory)throw Error('Missing kids items owners')
  const service=collection(furniture,inventory,ctx.signal)
  collections.set(ctx.scene,service)
  ctx.onCleanup(()=>{collections.delete(ctx.scene);service.clear()})
  return {service}
 }
} satisfies Thing
