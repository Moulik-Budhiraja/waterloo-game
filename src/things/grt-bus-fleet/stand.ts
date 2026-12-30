import {Group} from 'three'
import type {Layover} from '../../terminal-plan.ts'
import type {ActionPoint} from '../../actions.ts'

// The legacy coach stays available until a complete replacement is ready.
// Keys belong to a particular site, including during host restarts.
export type Stand={fallback:Group,parent:Group,points:ActionPoint[],x:number,y:number,z:number}
const sites=new WeakMap<Group,Map<Layover,Stand>>()
export function stands(group:Group){
  let map=sites.get(group)
  if(!map)sites.set(group,map=new Map())
  return map
}

// Preserve the link to the original row when the pullout rebuilds its walls.
export const flipParts=new WeakMap<object,'left'|'right'>()
