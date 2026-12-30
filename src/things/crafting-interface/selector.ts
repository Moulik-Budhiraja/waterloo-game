import type {Crafting} from '../crafting-system/index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'

// A specialist owns the original target. Keep the resolver view that won it,
// and return to that owner only when the player backs out of inspection.
type Selector=(station:string,handle:Handle,back:()=>void)=>boolean
export const selectors=new WeakMap<Crafting,Selector>()
