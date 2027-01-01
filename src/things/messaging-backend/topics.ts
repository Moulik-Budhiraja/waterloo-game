import type {Offer} from './plans.ts'
import type {GameClock} from '../game-clock/index.ts'
import {natural,text,distinct} from './channels.ts'
import type {Phrase} from './voice.ts'

const minute=60000
type Candidate={id:string,eligible:boolean,qualified:boolean,available:boolean,freeAt:number}
type Slot={activity:string,place:string,start:number,end:number,route:boolean,liked:boolean}
type Detail=
 | {kind:'room'|'floor'|'practice'|'cancel'|'task',group:string,detail:string}
 | {kind:'dishes',offer?:Offer,used:number,object:string,responsible?:string,group?:string}
 | {kind:'shift',site:string,job:string,start:number,end:number,group?:string,workers:Candidate[]}
 | {kind:'social',offer?:Offer,requested?:boolean,group?:string,slots:Slot[]}
 | {kind:'attendance',plan?:number,group?:string,start:number,place:string,guest:string}
 | {kind:'handoff',item:string,party:string}
 | {kind:'delay'|'withdraw'|'arrive'|'thanks'|'apology'|'attention'|'parting',detail:string,party:string,group?:string}
// An owner publishes only its shareable projection for this speaker and
// audience. Evidence about the recipient is fetched separately at read time.
export type Topic=Detail&{source:string,key:string,revision:number,speaker:string,observed:number,until:number,
  evidence:string,audience:string[],resolved?:boolean}
export type AnswerFacts={identified?:boolean,responsible?:boolean,willing?:boolean,freeAt?:number,
  understands?:boolean,eta?:number,late?:boolean,place?:string,conflict?:boolean,danger?:boolean,urgent?:boolean,eligible?:boolean}
export type Opening={fact:Topic,due:number,sent?:number,retired?:boolean}
export const factKey=(f:Pick<Topic,'source'|'key'>)=>JSON.stringify([f.source,f.key])
export const invitation=(f?:Topic)=>f?.kind==='shift'||f?.kind==='social'
export const urgent=(f:Topic|undefined,t:number)=>!!f&&(f.kind==='attendance'&&f.start<=t||f.kind==='shift'&&f.start-t<=60*minute&&t<f.start)
export const priority=(f:Topic)=>f.kind==='cancel'?0:f.kind==='shift'?1:
  ['dishes','handoff','attendance'].includes(f.kind)?3:f.kind==='social'?5:4
export const quarter=(t:number)=>(Math.floor(t/900000)+1)*900000
export function due(f:Topic){
  switch(f.kind){
    case 'dishes':return Math.max(f.observed,f.used+30*minute)
    case 'attendance':return Math.max(f.observed,f.start+5*minute)
    case 'social':return f.requested?f.observed:quarter(f.observed)
    default:return f.observed
  }
}
export function validFact(f:Topic,t:number){
  if(!f||![f.source,f.key,f.evidence,f.speaker].every(text)||!natural(f.revision)||!f.revision||
    !natural(f.observed)||f.observed>t||!natural(f.until)||f.until<=f.observed||!distinct(f.audience)||!f.audience.length||
    f.audience.includes(f.speaker)||f.resolved!==undefined&&typeof f.resolved!=='boolean'||
    'group' in f&&f.group!==undefined&&!text(f.group))return false
  switch(f.kind){
    case 'room':case 'floor':case 'practice':case 'cancel':case 'task':return text(f.group)&&text(f.detail)
    case 'attendance':return natural(f.start)&&text(f.place)&&f.audience.includes(f.guest)
    case 'handoff':return text(f.item)&&f.audience.includes(f.party)
    case 'delay':case 'withdraw':case 'arrive':case 'thanks':case 'apology':case 'attention':case 'parting':return text(f.detail)&&f.audience.includes(f.party)
    case 'dishes':return natural(f.used)&&f.used<=f.observed&&text(f.object)&&
      (f.responsible!==undefined?f.audience.includes(f.responsible):text(f.group))
    case 'shift':return text(f.site)&&text(f.job)&&natural(f.start)&&natural(f.end)&&f.start>=f.until&&f.end>f.start&&
      Array.isArray(f.workers)&&f.workers.every(w=>w&&natural(w.freeAt)&&[w.qualified,w.eligible,w.available].every(x=>typeof x==='boolean'))&&
      distinct(f.workers.map(w=>w.id))
    case 'social':return Array.isArray(f.slots)&&f.slots.length>0&&f.slots.every(s=>s&&text(s.activity)&&text(s.place)&&
      natural(s.start)&&natural(s.end)&&s.end>s.start&&typeof s.route==='boolean'&&typeof s.liked==='boolean')
    default:return false
  }
}
const order=(a:string,b:string)=>a<b?-1:a>b?1:0
export function slot(f:Extract<Topic,{kind:'social'}>,t:number){
  return f.slots.filter(s=>s.liked&&s.route&&s.start>t).sort((a,b)=>a.start-b.start||order(a.place,b.place)||order(a.activity,b.activity))[0]
}
export function eligible(f:Topic){
  if(f.kind==='shift')return f.workers.filter(w=>w.eligible&&w.qualified&&w.available&&w.freeAt<=f.start&&f.audience.includes(w.id))
    .sort((a,b)=>a.freeAt-b.freeAt||order(a.id,b.id)).map(w=>w.id)
  if(f.kind==='dishes'&&f.responsible)return [f.responsible]
  if(f.kind==='attendance')return [f.guest]
  if('party' in f)return [f.party]
  return f.audience
}
function time(clock:GameClock,t:number){
  const m=clock.at(t).minuteOfDay
  return [Math.floor(m/60),m%60].map(x=>String(x).padStart(2,'0')).join(':')
}
export function opening(f:Topic,t:number,clock:GameClock):Phrase|undefined{
  switch(f.kind){
    case 'room':return {purpose:'change',detail:f.detail}
    case 'practice':case 'floor':case 'task':return {purpose:'reminder',detail:f.detail}
    case 'dishes':return {purpose:'chore',detail:f.responsible?f.object:'the dishes'}
    case 'handoff':return {purpose:'handoff',detail:f.item}
    case 'attendance':return {purpose:'attendance',detail:f.place}
    case 'shift':return {purpose:'shift',detail:f.job+' at '+f.site+', '+clock.at(f.start).date+' '+time(clock,f.start)+'–'+time(clock,f.end)}
    case 'social':{
      const s=slot(f,t)
      if(s)return {purpose:'invite',detail:s.activity+' at '+s.place+' on '+clock.at(s.start).date+' '+time(clock,s.start)+'–'+time(clock,s.end)}
      return
    }
    default:return {purpose:f.kind,detail:f.detail}
  }
}
export function answer(f:Topic,a:AnswerFacts,t:number,clock:GameClock,likes:boolean):Phrase|undefined{
  if(a.understands===false)return
  const willing=a.willing!==false&&!a.conflict
  switch(f.kind){
    case 'handoff':case 'attendance':
      if(a.late)return {purpose:'delay',detail:a.eta!==undefined&&a.eta>=t?'I expect to arrive at '+time(clock,a.eta):'I don’t know when I’ll arrive'}
      if(a.place)return {purpose:'arrive',detail:a.place}
      return {purpose:'no',detail:'sharing my location'}
    case 'dishes':
      if(!a.identified)return {purpose:'clarify',detail:'item'}
      return {purpose:willing&&a.responsible&&(a.freeAt??t)<f.until?'yes':'no',detail:'the washing up'}
    case 'shift':return {purpose:willing?'yes':'no',detail:'the shift'}
    case 'attention':return {purpose:willing&&likes?'yes':'no',detail:f.detail}
    case 'social':{
      const s=slot(f,t)
      if(s)return {purpose:willing&&likes&&(a.freeAt??t)<=s.start?'yes':'no',detail:s.activity}
    }
  }
}
