import type {Person} from '../../people.ts'
import type {Traffic} from '../../traffic.ts'
import type {Crowd} from '../../crowd.ts'

// Models can finish loading before the feature host starts, or after a room exits.
export type Source=[namespace:string,slot:string|number,name?:string,duty?:string,home?:number]
export const actors=new Set<WeakRef<Person>>()
export const worlds=new WeakMap<Crowd,{traffic:Traffic,care:import('../../care.ts').State,sync?:()=>void}>()
