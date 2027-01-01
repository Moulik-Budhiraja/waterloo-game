import {freeze,offset} from '../game-clock/calendar.ts'
import {literal,ref,type Reference} from '../localized-text-system/index.ts'
import type {Ruleset,Snapshot as Live} from '../sports-rules/index.ts'
import {over,type State} from '../sports-rules/families.ts'
import {part,reading} from '../sports-rules/line.ts'
import type {Fixture} from './edition.ts'
import type {Decision} from './standings.ts'
import {waits} from './messages.ts'

export type Channel='radio'|'television'|'web'|'phone'|'conversation'
export type Status='scheduled'|'live'|'delayed'|'replay'|'final'|'corrected'|'postponed'|'cancelled'|'unconfirmed'|'abandoned'|'archived'
/** One game at one instant, as the results service gives it. */
export type Facts=Readonly<{fixture:Fixture,attempt:number,revision:number,instant:number,phase:string,score:readonly [number,number]|null,
  period:number|null,remaining:number|null,extra:State['extra']|null,ball:State['ball'],overtime:boolean,shootout:State['shootout'],
  serial:number,winner:State['winner'],decision:Decision|'abandoned'|null,reason:string|null,corrected:boolean,attended:boolean}>
export type Report=Readonly<{id:string,channel:Channel,status:Status,instant:number,revision:number,play:string|null,facts:Facts
  /** How the game ended, where the account itself is older than that. */
  final:Readonly<{score:readonly [number,number],decision:Decision,revision:number}>|null
  text:readonly Reference[]}>
const english=(s:string)=>literal(s,'en-CA')
export const minuteOf=(t:number)=>Math.floor((t/60000+offset(t))%1440)
export const sidesOf=(f:Facts)=>({home:english(f.fixture.names[0]),a:f.score?.[0]??0,away:english(f.fixture.names[1]),b:f.score?.[1]??0})
/** A snapshot as the score strip reads one, so that every clock and inning is worded in one place. */
const strip=(f:Facts)=>({phase:f.phase,period:f.period,clock:f.remaining,extra:f.extra??undefined,ball:f.ball,overtime:f.overtime?{a:0,b:0}:null,shootout:f.shootout,
  foul:null,instant:0,score:{a:0,b:0}}) as unknown as Live
/** The period and clock, the inning or the set of a game in play. */
export const clock=(f:Facts,r:Ruleset)=>f.period===null||over(f.phase as State['phase'])?undefined:reading({ref},r,strip(f))?.name as Reference|undefined
const stateOf=(f:Facts)=>(waits as readonly string[]).includes(f.phase)?f.phase==='provisional'?'projected':f.phase as typeof waits[number]:f.phase==='provisional'?'projected':'scheduled'
export function ahead(f:Fixture,state:typeof waits[number]=f.status==='provisional'?'projected':(waits as readonly string[]).includes(f.status)?f.status as typeof waits[number]:'scheduled'){
  return ref('simulated-local-sports-results.phone.next',{state,home:english(f.names[0]),away:english(f.names[1]),date:f.start,time:minuteOf(f.start)})
}
/** One line for a page. */
export function line(f:Facts,status:Status):Reference{
  if(!f.score||f.phase==='abandoned')return ahead(f.fixture,stateOf(f))
  const state=status==='replay'?'replay':status==='delayed'?'late':status==='corrected'?'corrected':f.decision?f.decision==='regulation'?'final':f.decision==='default'?'award':f.decision as 'overtime'|'shootout':
    f.phase==='break'?'rest':f.phase==='suspended'?'stopped':'live'
  return ref('simulated-local-sports-results.phone.game',{state,...sidesOf(f)})
}
export const why=(reason:string|null)=>ref('simulated-local-sports-results.phone.reason',{why:reason==='storm'||reason==='venue'||reason==='danger'?reason:'other'})
/** What is said of a game on the air. */
function said(f:Facts,status:Status,r:Ruleset):Reference[]{
  const {home,away}=sidesOf(f)
  if(!f.score||f.phase==='abandoned'){
    const state=stateOf(f)
    return [state==='scheduled'||state==='projected'?ref('simulated-local-sports-results.report.ahead',{home,away,date:f.fixture.start,time:minuteOf(f.fixture.start)}):
      ref('simulated-local-sports-results.report.off',{state,home,away})]
  }
  const kind=ref('simulated-local-sports-results.report.kind',{kind:status==='replay'||status==='delayed'||status==='corrected'||status==='final'?status:'live'}),score=sidesOf(f)
  if(f.decision)return [kind,ref('simulated-local-sports-results.report.final',{how:f.decision as Decision,...score})]
  if(f.extra?.kind==='innings')return [kind,ref('simulated-local-sports-results.report.inning',{half:f.ball==='a'?'bottom':'top',n:f.period!,...score})]
  // An account that is not of now always says which part of the game it is from.
  if(f.phase==='break')return [kind,ref('simulated-local-sports-results.report.break',{n:f.period!,...score})]
  const p=part(r,strip(f))
  return [kind,ref('simulated-local-sports-results.report.during',{part:p,...score})]
}
/** Somebody in a conversation names the winner first. */
function told(f:Facts):Reference[]{
  if(!f.score)return []
  const level=f.score[0]===f.score[1],i=f.score[1]>f.score[0]?1:0,name=(i:number)=>english(f.fixture.names[i])
  if(!f.decision||f.decision==='abandoned')return [ref('sports-rules.talk.part',{a:f.score[0],b:f.score[1]})]
  return [ref(level?'sports-rules.talk.level':'sports-rules.talk.heard',{winner:name(i),loser:name(1-i),a:f.score[i],b:f.score[1-i]})]
}
export function describe(channel:Channel,f:Facts,latest:Facts,play:string|null,rules:Ruleset,at:number,now:number):Report{
  const ended=!!latest.decision&&latest.decision!=='abandoned',playing=!!f.score&&!f.decision
  const status:Status=f.decision&&f.decision!=='abandoned'?f.corrected?'corrected':at<now&&latest.corrected?'replay':'final':
    playing?at<now?ended?'replay':'delayed':'live':f.phase==='provisional'||f.phase==='scheduled'?'scheduled':f.phase as Status
  const older=ended&&(playing||f.revision!==latest.revision&&!!f.score)
  const text=channel==='conversation'?told(f):channel==='radio'||channel==='television'?said(f,status,rules):[line(f,status),...playing?[clock(f,rules)??[]].flat():[]]
  return freeze({id:f.fixture.id,channel,status,instant:f.instant,revision:f.revision,play,facts:f,
    final:older?{score:latest.score!,decision:latest.decision as Decision,revision:latest.revision}:null,text})
}
