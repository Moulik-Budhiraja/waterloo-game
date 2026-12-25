import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {plumbing} from './index.ts'
import {fixture} from './qa.ts'
export const labs=new WeakMap<object,ReturnType<typeof fixture>>()
export default {id:'plumbing-fixtures',requires:['furniture-asset-contract','furniture-interactions'],
 setup(ctx){
  const service=plumbing(ctx.get<Furniture>('furniture-asset-contract'),ctx.signal)
  ctx.onCleanup(service.dispose)
  if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=fixture(ctx,service)
   labs.set(ctx.city.life,qa)
   ctx.onCleanup(()=>{qa.dispose();labs.delete(ctx.city.life)})
  }
  return {service}
 }
} satisfies Thing
