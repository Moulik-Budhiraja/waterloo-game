import {apertures,through} from '../night-light-rendering/occlusion.ts'
import type {Fixture,NightLights} from '../night-light-rendering/index.ts'
import type {Point} from '../interaction-arbitration/geometry.ts'
import type {Barrier} from '../../physics.ts'
import type {Pane} from '../audio-system/panes.ts'

export type Opening={wall:Barrier,pane:Pane,room:string,level:number,blocked:(from:Point,to:Point)=>boolean}
export function visible(lights:NightLights,opening:Opening,eye:Point,owners:Set<string>){
  const wall={...opening.wall,apertures:apertures(opening.wall,[opening.pane])}
  return Object.freeze(lights.current().sources.flatMap(s=>{
    if(!owners.has(s.owner)||s.level!==opening.level||!s.effectiveCandela)return []
    const transmission=through(s.position,eye,wall)
    return transmission&&!opening.blocked(s.position,eye)?[Object.freeze({key:s.key,level:s.level,transmission})]:[]
  }))
}
// A removed explicit record leaves a tombstone in Night Lights until the
// window owner takes over. Keep this handle alive independently of room LOD.
export function claimBay(lights:NightLights,owner:string,pane:Fixture){
  const handle=lights.register(owner)
  try{handle.replace(1,[{...pane,enabled:false,inferred:false}])}catch(e){handle.dispose();throw e}
  return {withdraw:(revision:number)=>handle.patch(revision,[],[pane.id]),dispose:handle.dispose}
}
