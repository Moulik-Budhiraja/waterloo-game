import type {Unit} from './service.ts'
import type {Actor,operator} from './operator.ts'

export type Plan={activity:'read'|'study'|'work'|'meal'|'cook'|'gather'|'general',lux?:number,twilight:number,explicit?:boolean}
export function needsLight(p:Plan){
  const task=['read','study','work'].includes(p.activity)
  return p.explicit||(p.lux===undefined?p.twilight>=.5:p.lux<(task?100:50))
}
// The planner supplies a reachable task group (and separate decoration
// groups for a gathering). Only the last user can retire an unchanged flip.
export function activities(work:ReturnType<typeof operator>){
  function start(actor:Actor,u:Unit,p:Plan,serial:number){
    if(!u.permitted(actor.id))return 'denied'
    u.use(actor.id,true)
    const state=u.read()
    if(state.on||!needsLight(p))return 'skip'
    return work.request(actor,u,true,state.revision,serial)
  }
  function leave(actor:Actor,u:Unit,serial:number){
    const state=u.read()
    if(!u.use(actor.id,false)||!state.on||state.by!==actor.id)return 'skip'
    return work.request(actor,u,false,state.revision,serial)
  }
  return {start,leave}
}
