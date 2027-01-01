import type {GameClock} from '../game-clock/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {minute} from './edition.ts'
import {createSchedule} from './index.ts'
import {draw} from './league.ts'
import {owners} from './consumers.ts'
type Consumer=Exclude<Parameters<ReturnType<typeof createSchedule>['bind']>[1],Function>
// An invented town of adults for replays only. Nobody here enters the running city.
export function town(t:number,size=24){
 const people=Array.from({length:size},(_,i)=>({id:'adult-'+String(i+1).padStart(3,'0'),name:'Adult '+(i+1),household:'home-'+(i+1),role:'adult',
  languages:['en'],duty:'between jobs',age:30,work:null,shift:null,appearance:{numeric:1}}))
 return createResidents(Math.floor(t/minute),{people,households:people.map((p,i)=>({id:p.household,members:[p.id],incomeBand:1,home:i+1,vehicles:[]})),edges:[],fleet:[]})
}
export function replay(clock:GameClock,options:Omit<Parameters<typeof createSchedule>[1]&{},'people'>&{people?:ReturnType<typeof town>}={}){
 const people=options.people??town(clock.now().instant),service=createSchedule(clock,{...options,people})
 const log:{owner:string,kind:string,value:unknown}[]=[]
 // Every named venue is still to be built, so each gets a consumer that only records.
 for(const owner of Object.keys(owners)){
  const note=(kind:string)=>(...value:unknown[])=>{log.push({owner,kind,value:structuredClone(value)})}
  const consumer:Consumer={change:c=>note('change')({cause:c.cause,instant:c.instant,grounds:c.next.sessions.map(r=>[r.ground,r.sport,r.status])}),
   ...owner.startsWith('feridun')?{applyBooking:note('booking')}:{},...owner.startsWith('public')?{announce:note('cue')}:{}}
  service.bind(owner,consumer)
 }
 return {service,people,log}
}
export {draw}
