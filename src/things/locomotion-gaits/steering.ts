import {wrap} from '../../geo.ts'
import {cardinal,type Side} from '../character-animation/rig.ts'
import {mix} from './drive.ts'

export function weights(x:number,z:number,yaw:number){
  return x||z?cardinal(Math.atan2(x,-z)+yaw):[1,0,0,0]
}
export function span(speed:number,forward:number,normal:number){
  const m=mix(speed)
  return normal-(m.i===0?1-m.t:0)*.44*(1-forward)
}
const quarter=Math.PI/2
export const smooth=(v:number)=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)}
export type Arc={from:number,to:number,tick:number,ticks:number,side:Side,goal:number}
export function turn(previous:Arc|undefined,heading:number,goal:number,free:Side):Arc|undefined{
  if(previous&&previous.tick<previous.ticks){
    const transfer=previous.tick===Math.ceil(previous.ticks/2)
    if(!transfer||Math.abs(wrap(goal-previous.goal))<1e-9)return {...previous,tick:previous.tick+1}
  }
  let error=wrap(goal-heading)
  if(Math.abs(error)<=(previous?1e-9:quarter/3+1e-12))return
  if(Math.abs(Math.abs(error)-Math.PI)<1e-9)error=free==='R'?-Math.PI:Math.PI
  const angle=Math.max(-quarter,Math.min(quarter,error))
  return {from:heading,to:heading+angle,tick:1,ticks:Math.max(18,Math.round(54*Math.abs(angle)/quarter)),
    side:angle<0?'R':'L',goal}
}
export const bearing=(a:Arc)=>a.from+(a.to-a.from)*smooth(a.tick/a.ticks)
