import {readonlyGuard,reusableRow} from '../feature-modules/storage.ts'
import {freeze,exact} from '../localized-text-system/catalogue.ts'
import {rulesets,valid,dated,type Ruleset} from './rulesets.ts'
import {initial,advance,next,reduce,order,over,pass,pastHalf,gather,suspend,resume,reopened,without,shorten,names,phases,kinds,grades,
  other,replay,forfeit,sideSize,overtimeLine,settle as finished,
  type State,type Grade,type Side,type Pair,type Line,type PlayEvent,type Phase} from './families.ts'
import {fresh,validBook,type Book} from './queue.ts'
import {validExtra} from './play.ts'
import {spot,type Intent} from './spots.ts'
import {createDrivers,type Driver,type Stage} from './drivers.ts'
import {note,receipt,sight,spectator,validDue,validPeople,type Due,type People,type Topic} from './crew.ts'
import type {SkillKey} from './skills.ts'
import {random} from '../../geo.ts'
import {seed} from '../resident-model/index.ts'
import {accepts as admits,add as grieve,bounds,callsIt,calm,fade,grade,grief,judge,stage,validTemper,type Contact,type Official,type Temper} from './officials.ts'
import {allowed,benchOf,changed,exchange,following,longest,newShifts,turns,type Fit,type Shifts} from './bench.ts'
import {modelled,playOn,strength,type Step} from './model.ts'
import {clean,playoffs,rating,validCards,window as rates,type Cards} from './spirit.ts'
import {campusPoints,last,opener,schedule,semis,table,type Game,type Points,type Result,type Row} from './league.ts'
import {campusPlace,elsewhere,longest as whole,seasonOf,tableOf,type Calendar} from './fixtures.ts'
import {athleteOf} from './skills.ts'
import {iso,key as dayKey} from '../game-clock/calendar.ts'
import {createSurfaces,validSurface,type Surface} from './surfaces.ts'
export type {Ruleset,State,Side,PlayEvent,Phase,Row,Result,Game,Topic,Intent,Driver,Stage,Surface}

export type Status='committed'|'duplicate'|'stale'|'late'|'invalid'|'disposed'
/** A level rectangle around the playing area. `length` runs along `yaw`'s local x axis, as in src/park-plan.ts. */
export type Place=Readonly<{world:string,x:number,y:number,z:number,yaw:number,length:number,width:number}>
export type MatchDef=Readonly<{id:string,rules:string
  /** The world instant of the first restart. */
  start:number,place:Place,sides:Pair<Readonly<{name:string,players:readonly string[]}>>
  /** The match goes on by itself at its own time whenever the player has no part in it. Says who is at home. */
  background?:Side|'neutral'}>
export type Snapshot=Omit<State,'at'> & Readonly<{id:string,rules:string,sport:string,start:number,place:Place,names:Pair<string>
  /** The match's own time in milliseconds. New events carry this. */
  instant:number,revision:number
  /** The last serial taken from each source. The next event of a source is one higher. */
  serials:Readonly<Record<string,number>>
  /** The last foul that was called, or argument that cost something, dated from its contact. */
  foul:Readonly<{person:string,kind:Grade,at:number}>|null
  /** Who comes off at the next moment their side may change. */
  asks:readonly string[]
  /** Who speaks for each side of an organised game: the first on its roster, or else the most skilled person here. */
  captains:Pair<string|null>
  /** Each side's Spirit of Competition rating as it stands, in a campus game. */
  spirit:Pair<number>|null}>
/** `match` is the league for a change of its table. */
export type Notice=Readonly<{type:'opened'|'score'|'foul'|'argument'|'period'|'substitution'|'suspended'|'final'|'table',match:string,instant:number,revision:number}>
export interface Match {
  snapshot():Snapshot
  event(e:PlayEvent):Status
  /** `queued` when the game is full and its court has a queue. */
  join(person:string,side?:Side):Status|'queued'
  leave(person:string,reason:string):Status
  /** Where there are no officials, the person fouled says so. `disputed` when the other side will not have it. */
  call(by:string,against:string,kind:string):Status|'disputed'
  /** Speak to an official about the last whistle, which never changes. */
  argue(person:string):Answer
  substitute(off:string,on?:string):Status
  /** Somebody would like to sit down at the next moment the rules allow, or takes that back. */
  ask(person:string):Status|'waiting'|'cancelled'
  /** After the final a captain rates the other side, and may change it for a minute. */
  rate(captain:string,opponent:0|1|2):Status
  suspend(reason:string):Status
  resume():Status
  /** Where somebody in this match should be now, and what for. */
  intent(person:string):Intent|null
}
/** The whistle of an official who is not one of the engine's own. */
export interface Whistle {
  /** Blow for the last contact of this person, or for nothing at all. The call can be looked up once the game is over. */
  call(person:string,kind:'foul'|Grade):{status:Status,call:string|null}
  /** See the last contact and let play go on. */
  advantage():Status
  /** Stop play where it is. */
  time():Status
  /** The second caution of a game sends somebody off. */
  caution(person:string):Status
  eject(person:string):Status
  /** Hand in the sheet after the game, once: calls that were right, calls that were not, and fouls that went unseen. */
  file():{status:Status,right:number,wrong:number,missed:number}
  /** Whether a call was right. Nobody learns that before the game is over. */
  truth(call:string):boolean|null
  /** Give the whistle back to the engine's officials. */
  release():void
}
export type Answer='heard'|'technical'|'out'|'ignored'
/** A finished game as it is kept. */
export type Final=Readonly<{id:string,rules:string,start:number,at:number,phase:Phase,score:readonly [number,number],
  names:readonly [string,string],winner:State['winner']
  /** The two spirit ratings of a campus game. */
  spirit?:readonly [number,number]
  /** It needed more than the normal time. */
  overtime?:true
  /** It made a champion. After a draw the table says who that is. */
  title?:true}>
export type Team=Readonly<{id:string,name:string,players:readonly string[]}>
export type LeagueDef=Readonly<{id:string,rules:string
  /** The day of the first round, as YYYY-MM-DD. The others follow a week apart. */
  first:string,teams:readonly Team[],places:readonly Place[]
  /** Minutes after midnight at which games start, earliest first. */
  minutes:readonly number[]
  /** Varsity athletes may only play in the highest division. */
  division:'highest'|'open',points:Points
  /** The first four play on, or five, of whom the last two meet first. */
  playoffs:boolean|'five'
  /** How often each pair meets, and the days between rounds. Once and a week apart unless it says otherwise. */
  cycles?:number,every?:number
  /** Rules of the rounds in turn, where a league plays several sports. The playoffs use those of the league. */
  rotation?:readonly string[]}>
/** What a league needs to be given. Everything else has a campus default. */
export type LeagueInput=Pick<LeagueDef,'id'|'rules'|'first'>&Partial<LeagueDef>
/** A result from somewhere else than a match of this engine. */
export type Report=Readonly<{game:string,score:readonly [number,number],winner?:Side|'draw',spirit?:readonly [number,number],overtime?:true
  short?:readonly Side[],absent?:readonly Side[]}>
/** A finished game as others ask for it. An estimated one was never played out. */
export type Outcome=Readonly<{id:string,league?:string,sport:string,rules:string,at:number,teams:readonly [string,string],names:readonly [string,string]
  score:readonly [number,number],winner:State['winner'],overtime?:true,estimated?:true,title?:true}>
export type CompetitionProfile={
  seed?:number,ratings?:Pair<number>,timeline?:(base:State,steps:readonly Step[])=>number[]
  /** Dice of its own, for a replay in which only the events it is fed may score. */
  rng?:()=>number
}
/** What a competition may do with its own matches, each at the world instant at which it happens. */
export interface Desk {
  suspend(id:string,at:number):Status
  resume(id:string,at:number):Status
  /** Stop a match for good. Its attempt has no result. */
  abandon(id:string,at:number):Status
  /** The league has awarded the game against this side. */
  forfeit(id:string,side:Side,at:number):Status
  /** A table that changed without another final. */
  table(league:string,revision:number,at:number):void
}
export interface Competition {
  owns(id:string):boolean
  canonical(id:string):string
  due(until:number):readonly {id:string,start:number}[]
  definition(id:string):MatchDef
  profile(id:string):CompetitionProfile
  inputs(id:string,rates:Pair<number[]>,base:State,world:number):void
  /** `scripted` when the seeds give this state again. */
  reached(id:string,at:number,state:State,event?:Step['event'],scripted?:boolean):void
  /** Gives the table that a final changes, whose notice follows that of the final. */
  receipt(final:Final):Readonly<{league:string,revision:number}>|void
  recorded(id:string):Final|undefined
  archive():readonly Final[]
  intervene?(id:string,event:PlayEvent):boolean
  results(from:number,until:number):readonly Outcome[]
  /** Rank 0 where too few of a league's games are known to put anybody in a place. */
  table(id:string):readonly Row[]
  attach?(desk:Desk):void
  /** When it next acts by itself, and do that. It comes before any play of the same instant. */
  next?():number
  act?(at:number):void
  /** Whether the ground is free. Otherwise the game is due again later. */
  clear?(id:string,at:number):boolean
  /** Whether only the league or whoever runs the ground may let a stopped match go on. */
  held?(id:string):boolean
  /** The score strip shows this match to somebody who can see it, or no match any more. */
  sighted?(id:string|null):void
}
export interface SportsRules {
  bindCompetition(owner:string,provider:Competition):()=>void
  rules(id:string):Ruleset|null
  /** Add a row for as long as its owner lives. Throws when the row is malformed or its ID is taken. */
  define(owner:string,row:Ruleset):()=>void
  /** `invalid` for a place in the game's world that is on no surface. */
  open(owner:string,def:MatchDef):{status:Status,id:string}
  match(id:string):Match|null
  /** Where people can play, and on what. */
  surfaces(filter?:Readonly<{sport?:string,world?:string}>):readonly Surface[]
  /** Add a surface for as long as the place it is in stands. Throws when the row is malformed or its ID is taken. */
  ground(owner:string,row:Surface):()=>void
  /** Matches within so many metres of their boundary, nearest first. */
  near(world:string,x:number,y:number,z:number,metres:number):Match[]
  finals():readonly Final[]
  /** Start a league. `invalid` when a roster has more varsity athletes than it may, and `late` once its first game would have begun. */
  league(owner:string,def:LeagueInput):{status:Status,id:string}
  /** Enter the result of a league game that was not played here. A second one for the same game is a `duplicate`. */
  report(owner:string,leagueId:string,result:Report):Status
  /** The games of a league that are known so far. Those of the playoffs follow from the table. */
  schedule(leagueId:string):readonly Game[]
  /** A campus league by its ID, or an Ontario one such as `oua/mens-basketball/2026`. */
  table(leagueId:string):readonly Row[]
  /** Finished games that ended after one instant and not after another, in order. */
  results(from:number,until:number,filter?:Readonly<{sport?:string,team?:string,person?:string}>):readonly Outcome[]
  subscribe(owner:string,fn:(e:Notice)=>void):()=>void
  /** At most three things that somebody truly knows, newest first: games they played, watched or heard of, and how their team stands. */
  talk(person:string):readonly Topic[]
  /** Draw a sport. Its cleanup returns it to the stand-in or, without one, to a match with no bodies. Throws where it is taken. */
  drive(owner:string,sport:string,driver:Driver):()=>void
  /** Take the place of the officials of an organised match, or `null` where that cannot be. */
  officiate(owner:string,matchId:string):Whistle|null
  /** How good somebody is at a sport, or how quick they are, from 0 to 100. */
  skill(person:string,key:SkillKey):number
}
/** A match that goes on by itself is kept as the state its list of events began from. The list itself can be made again. */
type Origin={from:number,world:number,rates:Pair<number[]>}
type Record_={def:MatchDef,serials:Record<string,number>,revision:number,half:boolean,state:State,temper?:Temper,cards?:Pair<Cards>,list?:Origin,people?:People}
/** A league with its receipts. Once it is a season old only the rows and the champion stay. */
type League={id:string,def?:LeagueDef,results:Result[],champion?:string|null,rows?:Row[]}
/** `since` is when this world began to play the calendar's games, and `through` how far it has come. */
type Seen={since:number,through:number}
export type Saved={matches:Record_[],finals:Final[],courts?:Record<string,Book>,leagues?:League[],calendar?:Seen
  /** Results that nobody remembers yet, oldest first, and the player's own games. */
  due?:Due[],mine?:Own[]}
/** A game the player was in, and on which side. A resident keeps their own. */
type Own=Readonly<{id:string,side:Side}>
/** Whoever runs a court with a queue. `next` is the person who goes on when somebody leaves. */
export type Host={join(match:string,person:string):boolean,leave(match:string,person:string):boolean,next(match:string):string|undefined,
  saveBook?(court:string):Book|undefined}
type Live={def:MatchDef,rules:Ruleset,total:number,now:number,revision:number,serials:Record<string,number>
  /** The state before the events of `state.at`, which are sorted again whenever another arrives. */
  base:State,batch:PlayEvent[],state:State,mark:Record_|null,handle:Match
  contacts:Touch[],temper:Temper,whistle:Blown|null,foul:Snapshot['foul'],replay:Side|null,quarrels:Quarrel[],scored:Record<Side,number>,rng:()=>number
  cards:Pair<Cards>,asks:Set<string>,shifts:Shifts,
  /** Milliseconds since the final, its captains, and what each side was given by the other. */
  after:number,captains:Pair<string|null>|null,given:Pair<0|1|2|null>
  /** Everything that will happen in a match nobody plays by hand. `i` is the next step. */
  list:Origin&{base:State,steps:readonly Step[],times?:number[],i:number}|null
  /** Seconds the player has been in a match that nobody draws. */
  alone:number
  /** Who has played and who has looked on, once it has begun. */
  people:People|null,knownLine?:Pair<readonly string[]>
  /** Somebody else's whistle, and what became of each call. */
  umpire:Umpire|null}
type Umpire={owner:string,calls:Map<string,boolean>,missed:number,cautions:Record<string,number>,filed:boolean}
/** What whoever draws an organised match knows about its people. */
export type Floor=Readonly<{energy(person:string):number,here(person:string):boolean,beside(person:string):boolean}>
type Touch=Contact&{real:Grade|null,seen:readonly Official[],judged:boolean,called:boolean,ball:Side|null}
/** `at` is when it blew, and `judge` who blew it. */
type Blown={at:number,judge:string|null,argued:string[]}
/** Two people with something to say. `with` is null for whichever official is nearest. */
export type Quarrel=Readonly<{person:string,with:string|null,until:number}>
/** Varsity teams have a coach. In a campus league only the captain speaks to an official. */
const campus=(r:Ruleset)=>r.organised&&!r.id.includes('varsity')

const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const text=(v:unknown,most=120):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=most
const finite=(v:unknown):v is number=>Number.isFinite(v)
const count=(v:unknown):v is number=>Number.isSafeInteger(v)&&(v as number)>=0
const people=(v:unknown)=>Array.isArray(v)&&v.length<=60&&v.every(p=>text(p))&&new Set(v).size===v.length
const mark=10000,bytes=256000,kept=1200,shelf=64000,owed=200
/** Matches are opened this long before they start, and a day at a time after a skip. */
const lead=45*60000,day=86400000,year=366*day

function validPlace(p:unknown){
  return object(p)&&exact(p,['world','x','y','z','yaw','length','width'])&&text(p.world)&&
    [p.x,p.y,p.z,p.yaw].every(finite)&&finite(p.length)&&p.length>0&&finite(p.width)&&p.width>0
}
function validDef(d:unknown):d is MatchDef{
  if(!object(d)||!exact(d,['id','rules','start','place','sides',...(d.background===undefined?[]:['background'])])||
    d.background!==undefined&&!['a','b','neutral'].includes(d.background as string)||!text(d.id)||!text(d.rules)||!Number.isSafeInteger(d.start)||
    !validPlace(d.place)||!object(d.sides)||!exact(d.sides,names))return false
  const {a,b}=d.sides as Record<Side,unknown>
  return [a,b].every(s=>object(s)&&exact(s,['name','players'])&&text(s.name)&&people(s.players))&&
    people([...(a as {players:string[]}).players,...(b as {players:string[]}).players])
}
const validOrigin=(l:unknown,d:MatchDef)=>object(l)&&exact(l,['from','world','rates'])&&count(l.from)&&Number.isSafeInteger(l.world)&&
  object(l.rates)&&exact(l.rates,names)&&names.every(k=>{const v=(l.rates as Pair<unknown>)[k];return Array.isArray(v)&&v.length===d.sides[k].players.length&&v.every(finite)})
const slug=/^[a-z0-9][a-z0-9_.-]{0,79}$/i,minute=(v:unknown)=>count(v)&&v<1440
const validPoints=(p:unknown)=>object(p)&&exact(p,['win','draw','loss','default',...(p.overtime===undefined?[]:['overtime'])])&&
  [p.win,p.draw,p.loss,p.default,...(Array.isArray(p.overtime)?p.overtime:[])].every(n=>Number.isSafeInteger(n))&&(p.overtime===undefined||Array.isArray(p.overtime)&&p.overtime.length===2)
function validDate(v:unknown):v is string{
  try{return typeof v==='string'&&dayKey(v)>=0}catch{return false}
}
function validLeague(d:unknown):d is LeagueDef{
  if(!object(d)||!exact(d,['id','rules','first','teams','places','minutes','division','points','playoffs',...optional(d,'rotation','cycles','every')])||![d.cycles??1,d.every??7].every(n=>count(n)&&n>0&&n<15)||d.rotation!==undefined&&!(Array.isArray(d.rotation)&&d.rotation.length>0&&d.rotation.length<=8&&d.rotation.every(r=>text(r)))||typeof d.id!=='string'||!slug.test(d.id)||!text(d.rules)||
    !validDate(d.first)||!Array.isArray(d.teams)||d.teams.length<2||d.teams.length>16||!Array.isArray(d.places)||!d.places.length||d.places.length>8||!d.places.every(validPlace)||
    !Array.isArray(d.minutes)||!d.minutes.length||d.minutes.length>12||!d.minutes.every(minute)||!d.minutes.every((m,i,all)=>!i||m>all[i-1])||
    !['highest','open'].includes(d.division as string)||!validPoints(d.points)||typeof d.playoffs!=='boolean'&&d.playoffs!=='five')return false
  const teams=d.teams as Team[]
  return teams.every(t=>object(t)&&exact(t,['id','name','players'])&&typeof t.id==='string'&&slug.test(t.id)&&text(t.name)&&people(t.players))&&
    new Set(teams.map(t=>t.id)).size===teams.length&&new Set(teams.flatMap(t=>t.players)).size===teams.reduce((n,t)=>n+t.players.length,0)&&
    d.places.length*d.minutes.length>=Math.floor(teams.length/2)
}
const sidesOf=(v:unknown)=>v===undefined||Array.isArray(v)&&v.length<=2&&v.every(k=>k==='a'||k==='b')&&new Set(v).size===v.length
const pairOf=(v:unknown)=>Array.isArray(v)&&v.length===2&&v.every(count)
const optional=(r:Record<string,unknown>,...names:string[])=>names.filter(n=>r[n]!==undefined)
const validResult=(r:unknown)=>object(r)&&exact(r,['id','a','b','score','winner','at',...optional(r,'overtime','short','absent','spirit','totals')])&&(r.totals===undefined||pairOf(r.totals))&&
  text(r.id)&&text(r.a)&&text(r.b)&&r.a!==r.b&&pairOf(r.score)&&[null,'a','b','draw'].includes(r.winner as null)&&finite(r.at)&&
  (r.overtime===undefined||r.overtime===true)&&sidesOf(r.short)&&sidesOf(r.absent)&&(r.spirit===undefined||pairOf(r.spirit))
const validRow=(r:unknown)=>object(r)&&exact(r,['rank','team','name','played','won','lost','drawn','overtime','for','against','points','spirit',...optional(r,'toss','champion')])&&
  text(r.team)&&text(r.name)&&[r.rank,r.played,r.won,r.lost,r.drawn,r.overtime,r.for,r.against].every(count)&&Number.isSafeInteger(r.points)&&(r.spirit===null||finite(r.spirit))
const validRecord=(l:unknown)=>object(l)&&exact(l,['id','results',...optional(l,'def','champion','rows')])&&text(l.id)&&
  (l.def===undefined||validLeague(l.def)&&l.def.id===l.id)&&Array.isArray(l.results)&&l.results.every(validResult)&&
  new Set(l.results.map(r=>r.id)).size===l.results.length&&(l.champion===undefined||l.champion===null||text(l.champion))&&
  (l.rows===undefined||Array.isArray(l.rows)&&l.rows.every(validRow))
function validState(s:unknown){
  if(!object(s))return false
  const pair=(v:unknown,fn:(x:unknown)=>boolean)=>object(v)&&exact(v,names)&&names.every(k=>fn(v[k]))
  const maybe=(v:unknown,fn:(x:unknown)=>boolean)=>v===null||fn(v),side=(v:unknown)=>v==='a'||v==='b'
  return exact(s,[...Object.keys(initial({a:{active:[],bench:[]},b:{active:[],bench:[]}})),...optional(s,'extra','flagged','conversion')])&&
    (s.conversion===undefined||side(s.conversion))&&
    (s.extra===undefined||validExtra(s.extra))&&(s.flagged===undefined||people(s.flagged))&&phases.includes(s.phase as Phase)&&!over(s.phase as Phase)&&
    count(s.at)&&count(s.period)&&s.period>0&&maybe(s.clock,count)&&maybe(s.shot,count)&&typeof s.begun==='boolean'&&pair(s.score,count)&&
    maybe(s.ball,side)&&count(s.ready)&&maybe(s.stopped,count)&&maybe(s.flight,side)&&maybe(s.closing,count)&&
    maybe(s.throws,v=>object(v)&&side(v.side)&&count(v.left))&&pair(s.team,count)&&object(s.fouls)&&Object.values(s.fouls).every(count)&&
    people(s.out)&&pair(s.line,v=>object(v)&&exact(v,['active','bench'])&&people(v.active)&&people(v.bench))&&
    maybe(s.overtime,v=>pair(v,count))&&maybe(s.shootout,v=>pair(v,x=>object(x)&&count(x.taken)&&count(x.made)))&&
    maybe(s.resume,v=>phases.includes(v as Phase))&&maybe(s.limit,count)&&(s.phase!=='suspended'||s.limit!==null&&s.resume!==null)&&
    s.winner===null&&Array.isArray(s.short)
}
/** A ruleset this build does not know is accepted, because a refused record could never be written again. */
export const accepts=readonlyGuard((data:unknown)=>{
  // Records from before milestone 3 have no courts.
  if(!object(data)||!exact(data,['matches','finals',...optional(data,'courts','leagues','calendar','due','mine')])||
    // And those from before milestone 8 know nothing about who played.
    data.due!==undefined&&!(Array.isArray(data.due)&&data.due.every(validDue))||
    data.mine!==undefined&&!(Array.isArray(data.mine)&&data.mine.every(o=>object(o)&&exact(o,['id','side'])&&text(o.id)&&(o.side==='a'||o.side==='b')))||
    // Nor do those from before milestone 7 have leagues.
    data.leagues!==undefined&&!(Array.isArray(data.leagues)&&data.leagues.every(validRecord)&&new Set(data.leagues.map(l=>l.id)).size===data.leagues.length)||
    data.calendar!==undefined&&!(object(data.calendar)&&exact(data.calendar,['since','through'])&&finite(data.calendar.since)&&finite(data.calendar.through))||
    data.courts!==undefined&&(!object(data.courts)||!Object.entries(data.courts).every(([k,b])=>text(k)&&validBook(b)))||!Array.isArray(data.matches)||!Array.isArray(data.finals))return false
  return data.matches.every(m=>object(m)&&exact(m,['def','serials','revision','half','state',...(m.temper===undefined?[]:['temper']),...(m.cards===undefined?[]:['cards']),...(m.list===undefined?[]:['list']),...(m.people===undefined?[]:['people'])])&&(m.people===undefined||validPeople(m.people))&&
      // Records from before milestone 4 have no tempers.
      (m.temper===undefined||validTemper(m.temper))&&(m.cards===undefined||validCards(m.cards))&&validDef(m.def)&&(m.list===undefined||validOrigin(m.list,m.def))&&object(m.serials)&&
      Object.values(m.serials).every(count)&&count(m.revision)&&typeof m.half==='boolean'&&validState(m.state))&&
    data.finals.every(f=>object(f)&&exact(f,['id','rules','start','at','phase','score','names','winner',...optional(f,'spirit','overtime','title')])&&
      (f.overtime===undefined||f.overtime===true)&&(f.title===undefined||f.title===true)&&
      (f.spirit===undefined||Array.isArray(f.spirit)&&f.spirit.length===2&&f.spirit.every(count))&&text(f.id)&&text(f.rules)&&
      finite(f.start)&&finite(f.at)&&over(f.phase as Phase)&&Array.isArray(f.score)&&f.score.length===2&&f.score.every(count)&&
      Array.isArray(f.names)&&f.names.length===2&&f.names.every(n=>text(n))&&[null,'a','b','draw'].includes(f.winner as null))&&
    new Set([...data.matches,...data.finals].map(m=>(m as Final).id??(m as Record_).def.id)).size===data.matches.length+data.finals.length
})

/** Metres from a point to the edge of a place, and zero on it. */
export function distance(p:Place,x:number,z:number){
  const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-p.length/2),Math.max(0,Math.abs(dx*s+dz*c)-p.width/2))
}

export function createRules(options:{now:()=>number,saved?:unknown,
  /** Keep what `save` gives. False means that it did not work and should be tried again. */
  checkpoint?:()=>boolean|void,skill?:SportsRules['skill'],
  /** From 0 to 1, how firmly somebody stands their ground, and their age. */
  person?:(id:string)=>{resolve:number,age:number}
  /** The two schools' home games, which the engine opens as their time comes. */
  calendar?:Calendar
  /** Who signs up for a campus league that comes without rosters. */
  pool?:readonly string[]
  /** The surfaces of the map. Without them a match can be anywhere, as a test wants it. */
  surfaces?:readonly Surface[]
  /** The same time of day a week later. */
  week?:(start:number)=>number}){
  const book=new Map(rulesets.map(r=>[r.id,r])),live=new Map<string,Live>(),waiting=new Map<string,Record_>()
  type Listener=(e:Notice)=>void
  type Group={members:Set<Listener>,ordered?:Listener[]}
  const listeners=new Map<string,Group>(),queue:Notice[]=[]
  let recipients:Group[]|undefined
  const courts=new Map<string,Book>(),land=createSurfaces(options.surfaces??[])
  const stands=(p:Place)=>!options.surfaces||p.world!=='waterloo'||land.under(p).length>0
  let host:Host|undefined
  /** Whoever draws a match says which officials could see a contact. */
  const sights=new Map<string,(c:Contact)=>readonly Official[]>()
  const floors=new Map<string,Floor>()
  const nature=(id:string)=>id==='player'?{resolve:.5,age:20}:options.person?.(id)??{resolve:.5,age:20}
  /** A final never changes, so its size in the save is worked out once. */
  const sized=new WeakMap<Final,number>()
  let finals:Final[]=[],stopped=false,telling=false,dirty=false,settled=false
  const leagues=new Map<string,League>(),unsaved=new Set<string>(),plans=new Map<string,readonly Game[]>(),{calendar}=options
  /** `wake` is when the agenda has to be looked at again, and `retry` the seconds until a failed save is tried again. */
  let seen:Seen|undefined,wake=-Infinity,retry=0,failures=0
  /** While days of a skip are still to come, no game goes on beyond those that have been opened. */
  let horizon=Infinity
  let due:Due[]=[],mine:Own[]=[]
  const drivers=createDrivers()
  let provider:Competition|undefined
  /** The instant a competition is at while the world catches up. */
  let moment:number|undefined
  const present=()=>moment??options.now()
  const attached=(id:string)=>provider?.owns(id)?provider:undefined
  /** What residents remember. Whoever keeps their memories answers for them. */
  let recall:{played(person:string,id:string):boolean,talk(person:string):readonly Topic[]}|undefined

  const tell=(m:Live,type:Notice['type'])=>say({type,match:m.def.id,instant:m.state.at,revision:m.revision})
  function say(notice:Notice){
    let e:Notice|undefined=Object.freeze(notice)
    if(telling||queue.length){
      queue.push(e)
      if(telling)return
      e=queue.shift()
    }
    telling=true
    try{
      while(e){
        // Owners are snapshotted per notice. Each owner's listeners are snapshotted when their turn comes.
        const groups=recipients??=[...listeners.values()]
        for(let i=0;i<groups.length;i++){
          const group=groups[i],members=group.members,ordered=group.ordered??=[...members]
          for(let j=0;j<ordered.length;j++){
            const fn=ordered[j]
            if(stopped||!members.has(fn))continue
            try{fn(e)}catch(error){console.error('sports-rules listener',error)}
          }
        }
        e=queue.shift()
      }
    }finally{telling=false}
  }
  const image=(m:Live):Record_=>({def:m.def,serials:{...m.serials},revision:m.revision,half:pastHalf(m.rules,m.state),
    state:m.list?m.list.base:pass(m.rules,m.state,m.now),...(m.list?{list:{from:m.list.from,world:m.list.world,rates:m.list.rates}}:{}),...(JSON.stringify(m.temper)===JSON.stringify({...calm(),at:m.temper.at})?{}:{temper:structuredClone(m.temper)}),
    ...(JSON.stringify(m.cards)===JSON.stringify(clean())?{}:{cards:structuredClone(m.cards)}),...(m.people?{people:structuredClone(m.people)}:{})})
  /** The captain is the first on the roster, or else the most skilled resident who is here. */
  function captain(m:Live,side:Side){
    const {active,bench}=m.state.line[side],here=[...active,...bench],first=m.def.sides[side].players[0]
    if(here.includes(first))return first
    const skill=(p:string)=>options.skill?.(p,`sport/${m.rules.sport}`)??50
    return here.filter(p=>p!=='player').reduce<string|null>((b,p)=>b===null||skill(p)>skill(b)?p:b,null)
  }
  const spirit=(m:Live)=>({a:rating(m.cards.a,m.given.a),b:rating(m.cards.b,m.given.b)})
  function sameLine(a:readonly string[],b:readonly string[]){
    if(a===b)return true
    if(a.length!==b.length)return false
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false
    return true
  }
  // Only reuse a lineup after recording it made no changes. Keep a copy
  // of the IDs since a competition can hold the original arrays.
  function noteLine(m:Live,state:State){
    const {a,b}=state.line
    if(m.knownLine&&sameLine(a.active,m.knownLine.a)&&sameLine(b.active,m.knownLine.b))return
    const next=note(m.people,state)
    m.knownLine=next&&next===m.people?{a:a.active.slice(),b:b.active.slice()}:undefined
    m.people=next
  }
  /** Make `state` the present one, and say what changed. */
  function commit(m:Live,state:State,steps=1,at=present(),event?:Step['event']){
    const was=m.state
    let league:League|undefined,changed:ReturnType<Competition['receipt']>=undefined
    m.state=state;m.revision+=steps
    noteLine(m,state)
    const source=attached(m.def.id)
    if(source&&state.phase!=='gathering'&&state.phase!=='planned')source.reached(m.def.id,at,state,event,!!m.list)
    if(over(state.phase)){
      m.mark=null;m.batch=[]
      finals.push(freeze(reusableRow({id:m.def.id,rules:m.rules.id,start:m.def.start,at,phase:state.phase,
        score:[state.score.a,state.score.b] as const,names:[m.def.sides.a.name,m.def.sides.b.name] as const,winner:state.winner,
        ...(campus(m.rules)&&state.phase!=='abandoned'?{spirit:[spirit(m).a,spirit(m).b] as const}:{}),
        ...(state.overtime||state.shootout?{overtime:true as const}:{})})))
      if(source)changed=source.receipt(finals.at(-1)!)
      else league=receive(m)
      remember(m)
      m.captains=m.rules.organised?{a:captain(m,'a'),b:captain(m,'b')}:null
      m.asks.clear();dirty=true
    }else if(!m.list&&state.phase!=='live'&&state.phase!=='planned'&&state.phase!=='gathering'){m.mark=image(m);dirty=true}
    const scoredA=state.score.a!==was.score.a,scoredB=state.score.b!==was.score.b
    if(scoredA)m.scored.a=state.at
    if(scoredB)m.scored.b=state.at
    // A possession that is being replayed ends with a score or with the other side's ball.
    if(m.replay&&(state.ball&&state.ball!==m.replay||scoredA||scoredB))m.replay=null
    if(scoredA||scoredB)tell(m,'score')
    if(state.team.a+state.team.b>was.team.a+was.team.b)tell(m,'foul')
    if(state.period!==was.period||state.phase==='break'&&was.phase!=='break')tell(m,'period')
    if(state.line!==was.line&&(!sameLine(state.line.a.active,was.line.a.active)||!sameLine(state.line.b.active,was.line.b.active)||
      JSON.stringify(state.line)!==JSON.stringify(was.line)))tell(m,'substitution')
    if((state.phase==='suspended')!==(was.phase==='suspended')&&!over(state.phase))tell(m,'suspended')
    if(over(state.phase))tell(m,'final')
    if(league)say({type:'table',match:league.id,instant:at,revision:league.results.length})
    if(changed)say({type:'table',match:changed.league,instant:at,revision:changed.revision})
    // A campus game that was stopped for good in its first half is played again a week later.
    if(state.phase==='abandoned'&&was.phase==='suspended'&&campus(m.rules)&&!stopped)
      service.open('sports-rules',{...m.def,id:(m.def.id+'/replay').slice(-120),start:options.week?.(m.def.start)??m.def.start+7*86400000})
  }
  /** Owe everybody who played or looked on their memory of the game that is over. */
  function remember(m:Live){
    const f=finals.at(-1)!,row=receipt(m.people,m.state,{id:f.id,at:f.at,place:m.def.place,sport:m.rules.sport,now:m.now,
      big:!!f.title||m.cards.a.out+m.cards.b.out>0})
    if(!row)return
    const side=names.find(k=>m.people![k].includes('player'))
    if(side)mine=[...mine,{id:f.id,side}].slice(-owed)
    if(row.a.length+row.b.length+row.saw.length)due=[...due,reusableRow(row)].slice(-owed)
  }
  /** What a league game of this engine leaves in its table. A game that was stopped for good leaves nothing. */
  function receive(m:Live){
    const {state:s}=m,id=m.def.id.replace(/(\/replay)+$/,''),l=ownerOf(id)
    if(!l||s.phase==='abandoned')return
    const f=finals.at(-1)!,{score,winner,at}=f
    // The two sides are in the order of the schedule.
    const g=l.def?games(l).find(g=>g.id===id):undefined,c=l.def?undefined:calendar!.find(id)
    const [a,b]=g?[g.a,g.b]:[c!.home,c!.away],absent=s.short.filter(k=>!s.line[k].active.length)
    const status=keep(l,{id:g?.id??c!.id,a,b,score,winner,at,...(f.overtime?{overtime:true as const}:{}),...(s.short.length?{short:[...s.short]}:{}),
      ...(absent.length?{absent}:{}),...(f.spirit?{spirit:f.spirit}:{}),...totals(s)})
    if(status!=='committed')return
    if(g?.stage==='final'&&l.champion)finals[finals.length-1]=freeze({...f,title:true as const})
    return l
  }
  /** The rally points of a game that is scored in sets. */
  const totals=({extra:x}:State)=>x?.kind==='rally'?{totals:x.sets.reduce<[number,number]>(([a,b],s)=>[a+s[0],b+s[1]],[0,0])}:{}
  /** The league a game belongs to. The Ontario tables begin with their first receipt. */
  function ownerOf(id:string){
    for(const l of leagues.values())if(l.def&&id.startsWith(l.id+'/'))return games(l).some(g=>g.id===id)?l:undefined
    const f=calendar?.find(id),to=f&&tableOf(f)
    if(!to)return
    let l=leagues.get(to)
    if(!l)leagues.set(to,l={id:to,results:[]})
    return l.rows?undefined:l
  }
  /** Every result counts once. */
  function keep(l:League,r:Result):Status{
    if(l.results.some(x=>x.id===r.id))return 'duplicate'
    l.results.push(freeze(r));unsaved.add(r.id);dirty=true;wake=-Infinity
    if(!l.def)return 'committed'
    const all=games(l)
    if(!all.every(g=>l.results.some(r=>r.id===g.id)))return 'committed'
    // Nothing is left to play, so there is a champion or there never will be. A final without a winner goes to the better team of the season.
    const end=l.results.find(r=>r.id===l.id+'/final')
    l.champion=end?end.winner==='a'||end.winner==='b'?end[end.winner]:end.winner==='draw'?standing(l).find(r=>r.team===end.a||r.team===end.b)!.team:null:!l.def.playoffs?standing(l)[0].team:eligible(l)[0]??null
    return 'committed'
  }
  const planOf=(d:LeagueDef)=>({id:d.id,first:d.first,teams:d.teams.map(t=>t.id),minutes:d.minutes,courts:d.places.length,cycles:d.cycles,every:d.every})
  function regular(l:League){
    let all=plans.get(l.id)
    if(!all)plans.set(l.id,all=freeze(schedule(planOf(l.def!))))
    return all
  }
  /** The table of the rounds, which the playoffs do not change. */
  function standing(l:League){
    const d=l.def!,all=new Set(regular(l).map(g=>g.id)),results=l.results.filter(r=>all.has(r.id))
    return table(d.teams.map(t=>t.id),results,{id:l.id,worth:d.points,ties:'campus',names:t=>d.teams.find(x=>x.id===t)!.name,champion:l.champion,pending:waitingFor(results)})
  }
  const waitingFor=(results:readonly Result[])=>new Set(results.filter(r=>unsaved.has(r.id)).flatMap(r=>[r.a,r.b]))
  /** Teams that may play on, best first: those with a spirit average of at least five. */
  function eligible(l:League){
    const all=new Set(regular(l).map(g=>g.id))
    const spirits=(t:string)=>l.results.flatMap(r=>all.has(r.id)&&r.spirit?r.a===t?[r.spirit[0]]:r.b===t?[r.spirit[1]]:[]:[])
    return standing(l).map(r=>r.team).filter(t=>{const s=spirits(t);return !s.length||playoffs(s)})
  }
  /** The rounds, and the playoffs as far as they follow from what has been played. */
  function games(l:League):readonly Game[]{
    const all=regular(l),d=l.def!,result=(g:Game)=>l.results.find(r=>r.id===g.id)
    if(!d.playoffs||!all.every(result))return all
    const p=planOf(d),seeds=eligible(l),done=(list:readonly Game[])=>Math.max(...list.map(g=>result(g)!.at))
    /** The first evening after everything before it is over. */
    const after=(from:number,at:number,make:(week:number)=>Game[])=>{let week=from;while(make(week)[0].start<=at)week++;return make(week)}
    const weeks=all.at(-1)!.round
    if(seeds.length<2)return all
    if(seeds.length<4)return [...all,...after(weeks,done(all),w=>last(p,w,seeds[0],seeds[1]))]
    const five=d.playoffs==='five'&&seeds.length>4,early=five?after(weeks,done(all),w=>opener(p,w,seeds[3],seeds[4])):[]
    if(!early.every(result))return [...all,...early]
    const four=five?[...seeds.slice(0,3),result(early[0])!.winner==='b'?early[0].b:early[0].a]:seeds,first=[...all,...early]
    const half=after(early[0]?.round??weeks,done(first),w=>semis(p,w,four))
    if(!half.every(result))return [...first,...half]
    // Without a winner the better team of the season goes on.
    const [a,b]=half.map(g=>result(g)!.winner==='b'?g.b:g.a)
    return [...first,...half,...after(half[0].round,done(half),w=>last(p,w,a,b))]
  }
  /** A game of a league as a match. The calendar's booking of a court wins, and the league then plays somewhere nobody can see. */
  function fixture(l:League,g:Game):MatchDef{
    const d=l.def!,own=d.places[g.court],side=(id:string)=>{const {name,players}=d.teams.find(t=>t.id===id)!;return {name,players}}
    const taken=calendar?.between(g.start-3*3600000,g.start+2*3600000).some(f=>{const p=calendar.def(f).place;return p.world===own.world&&Math.hypot(p.x-own.x,p.z-own.z)<1})
    const rules=g.stage==='round'&&d.rotation?d.rotation[(g.round-1)%d.rotation.length]:d.rules
    return {id:g.id,rules,start:g.start,place:taken||!stands(own)?elsewhere(book.get(rules)!.sport):own,background:'neutral',sides:{a:side(g.a),b:side(g.b)}}
  }
  /** Open what begins soon. After a skip that is one day at a time, so that results come in order. Says whether more is waiting. */
  function agenda(){
    const now=options.now(),until=now+lead
    horizon=Infinity
    if(until<wake||!calendar&&!leagues.size)return false
    if(calendar)seen??={since:now-whole,through:now-whole}
    const due:{id:string,start:number,def:()=>MatchDef}[]=(calendar?.between(seen!.through,until)??[]).filter(f=>!attached(f.id)&&!attached(f.row)).map(f=>({id:f.id,start:f.start,def:()=>calendar!.def(f)}))
    let later=until+3600000
    for(const l of leagues.values()){
      if(!l.def||l.champion!==undefined||![l.def.rules,...l.def.rotation??[]].every(r=>book.has(r)))continue
      const open=[...live.values()].filter(m=>!over(m.state.phase)).map(m=>m.def.id.replace(/(\/replay)+$/,''))
      for(const g of games(l)){
        if(l.results.some(r=>r.id===g.id)||open.includes(g.id))continue
        if(g.start<=until)due.push({id:g.id,start:g.start,def:()=>fixture(l,g)})
        else later=Math.min(later,g.start)
      }
    }
    due.sort((a,b)=>a.start-b.start||(a.id<b.id?-1:1))
    const end=due.length?due[0].start+day:Infinity,more=due.some(d=>d.start>end)
    for(const d of due)if(d.start<=end&&service.open('sports-rules',d.def()).status==='invalid')console.error('sports-rules cannot open',d.id)
    if(seen)seen.through=more?end:until
    wake=more?-Infinity:later
    if(more)horizon=end
    if(due.length)shelve(now)
    return more
  }
  /** Leagues more than a season old keep only their final table and champion. */
  function shelve(now:number){
    const season=seasonOf(iso(Math.floor((now-5*3600000)/day)))
    for(const l of leagues.values()){
      const t=calendar?.parse(l.id),old=t?t.season<season-1:!!l.def&&l.champion!==undefined&&Math.max(...l.results.map(r=>r.at))<now-year
      if(l.rows||!old)continue
      const mine=new Set(l.results.map(r=>r.id)),rows=service.table(l.id)
      const {pending:_,...first}=rows[0]??{}
      if(t)l.champion=(first as Row).team??null
      l.rows=rows.map(({pending:_,...r},i)=>t&&!i?{...r,champion:true as const}:r)
      l.results=[];delete l.def;plans.delete(l.id)
      finals=finals.filter(f=>!mine.has(f.id.replace(/(\/replay)+$/,'')));dirty=true
    }
    const size=()=>JSON.stringify([...leagues.values()]).length
    for(const l of [...leagues.values()].filter(l=>l.rows))if(size()>shelf)leagues.delete(l.id)
  }
  /** The games of an Ontario table: those played here, and a worked out score for every other one that is over. */
  function ontario(id:string){
    const now=options.now(),kept=new Map(leagues.get(id)?.results.map(r=>[r.id,r])),since=seen?.since??now-whole
    return [...calendar!.games(id).flatMap(f=>kept.get(f.id)??(f.start<since&&f.start+whole<=now?calendar!.estimate(f):[])),
      ...calendar!.others(id).filter(r=>r.at<=now)].sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))
  }
  /** Bring a match up to an instant. Only a rule that acts by itself is a commit. */
  function reach(m:Live,to:number){
    if(next(m.rules,m.state)>=to)return
    const {state,crossed}=advance(m.rules,m.state,to)
    if(!crossed)return
    m.batch=[]
    commit(m,state,crossed)
    m.base=m.state
  }
  const place=(m:Live)=>m.def.background==='neutral'?null:m.def.background??null
  const inside=(m:Live)=>names.some(k=>m.state.line[k].active.includes('player')||m.state.line[k].bench.includes('player'))
  /** Work out the rest of a match from where it stands. The same match, moment and people give the same rest. */
  function foresee(m:Live,world:number,rates?:Origin['rates']){
    m.state=pass(m.rules,m.state,m.now)
    const from=m.state.at,{sides}=m.def
    const source=attached(m.def.id),profile=source?.profile(m.def.id)
    rates??={a:[],b:[]}
    for(const k of names)if(rates[k].length!==sides[k].players.length)
      rates[k]=sides[k].players.map(p=>profile?.ratings?.[k]??Math.round(100*strength(options.skill?.(p,`sport/${m.rules.sport}`)??50,options.skill?.(p,'sport/pace')??50))/100)
    const known=new Map<string,number>(),steps:Step[]=[]
    for(const k of names){
      const {players}=sides[k]
      for(let i=0;i<players.length;i++)known.set(players[i],rates[k][i])
    }
    playOn(m.rules,m.state,newShifts(),{rng:profile?.rng??random(profile?.seed??seed('sports-rules/'+m.def.id+(from?'/'+from:''))),until:Infinity,home:place(m),steps,
      forecast:true,rate:p=>known.get(p)??50,fit:p=>!m.state.out.includes(p)})
    source?.inputs(m.def.id,rates,m.state,world)
    m.list={from,world,rates,base:m.state,steps,times:profile?.timeline?.(m.state,steps),i:0}
    Object.assign(m,{batch:[],contacts:[],whistle:null,quarrels:[],replay:null,base:m.state})
    m.temper.leaving=null;m.asks.clear()
    m.mark=image(m);dirty=true
  }
  /** From here on what people do decides, and not the list. */
  function byHand(m:Live){
    if(!m.list)return
    m.list=null;m.base=m.state;m.batch=[];m.shifts=newShifts();m.total=m.now
    m.mark=image(m);dirty=true
  }
  /** Start a match that goes on by itself, or take it up again once the player has no part in it. */
  function begin(m:Live){
    const {phase}=m.state,now=present(),{start}=m.def
    if(m.list||phase==='suspended')return
    if(phase!=='planned'&&phase!=='gathering'){if(!inside(m))foresee(m,now);return}
    if(now<start)return
    // A player who is not here at the start is not in the first line. They join the bench when they come.
    const away=!floors.get(m.def.id)?.here('player')
    const line=Object.fromEntries(names.map(k=>{
      const all=[...m.state.line[k].active,...m.state.line[k].bench].filter(p=>p!=='player'||!away),full=m.rules.players[1]
      return [k,{active:all.slice(0,full),bench:all.slice(full)}]
    })) as Pair<Line>
    const state=gather(m.rules,{...m.state,line},now,start)
    if(state.phase==='planned'||state.phase==='gathering')return
    commit(m,state,1,over(state.phase)?Math.min(now,start+10*60000):attached(m.def.id)?start:now);m.base=m.state
    if(!over(m.state.phase)&&!inside(m))foresee(m,start)
  }
  /** What the list has up to an instant. */
  function follow(m:Live,to:number,one=false){
    const list=m.list!
    while(m.list===list&&list.i<list.steps.length&&list.steps[list.i].at<=to){
      const x=list.steps[list.i++]
      m.now=Math.max(m.now,x.at)
      if(x.event?.kind==='contact')m.foul={person:x.event.actor,kind:x.event.data!.foul!,at:x.at-bounds.shown}
      commit(m,x.state,1,list.world+(list.times?.[list.i-1]??(x.at-list.from)),x.event)
      if(one)break
    }
    m.now=Math.max(m.now,to);m.total=Math.max(m.total,m.now);m.base=m.state
    if(over(m.state.phase))m.list=null
  }
  /** Merge starts and reached events by world instant. A long skip holds only the
   * scripts that overlap. Observing a covered game never drives its clock. */
  function advanceCompetition(source:Competition,now:number){
    let due=source.due(now)
    // Only a few matches overlap. Scan the array in place instead of creating a Set iterator for every play.
    const active=[...live.values()].filter(m=>source.owns(m.def.id)&&m.def.background&&!over(m.state.phase))
    let index=0
    /** Starts that follow from what has just happened, such as a playoff round or a freed ground. Those of the same instant keep the order that their source gave them. */
    const more=()=>{
      const fresh=source.due(now)
      if(fresh.length){due=[...due.slice(index),...fresh].sort((a,b)=>a.start-b.start);index=0}
    }
    while(true){
      const d=due[index]
      let at=d?.start??Infinity,id=d?.id??'',selected=-1
      for(let i=0;i<active.length;i++){
        const m=active[i],l=m.list
        let t:number
        if(l){
          const step=l.steps[l.i]
          t=step?l.world+(l.times?.[l.i]??(step.at-l.from)):Infinity
        }else t=m.state.phase==='planned'||m.state.phase==='gathering'?m.def.start:Infinity
        if(t<at||t===at&&m.def.id<id){selected=i;at=t;id=m.def.id}
      }
      const own=source.next?.()??Infinity
      if(own<=now&&own<=at){
        source.act!(own)
        for(let i=active.length;i--;)if(over(active[i].state.phase))active.splice(i,1)
        more()
        continue
      }
      if(at>now)break
      if(selected<0){
        index++
        if(source.clear?.(id,at)===false)continue
        if(!live.has(id)&&service.open('sports-rules',source.definition(id)).status==='invalid')throw Error('Invalid competition game '+id)
        const m=live.get(id)
        if(m&&!over(m.state.phase)&&!active.includes(m))active.push(m)
        continue
      }
      const next=active[selected],list=next.list
      if(list)follow(next,list.steps[list.i].at,true)
      else begin(next)
      const idle=!list&&!next.list,done=over(next.state.phase)
      if(idle||done)active.splice(selected,1)
      if(done&&now-at>whole&&!sights.has(id)&&!floors.has(id))live.delete(id)
      if(done)more()
    }
    for(const m of active){
      if(m.list)elapse(m,now)
      else if(!inside(m)&&m.state.phase!=='suspended')begin(m)
    }
  }
  /** Let a list's match reach an instant that lies before its next step. */
  function elapse(m:Live,to:number){
    const l=m.list
    if(!l)return
    const prev=l.i?l.steps[l.i-1].at:l.from
    const elapsed=to-l.world-(l.i?l.times?.[l.i-1]??(prev-l.from):0)
    const scale=l.times&&m.state.phase==='live'?1.9:1
    m.now=Math.max(m.now,prev+Math.floor(elapsed/scale))
    m.total=m.now
  }
  const desk:Desk={
    suspend:(id,at)=>decide(id,at,m=>change(m,s=>suspend(s,year))),
    resume:(id,at)=>decide(id,at,m=>change(m,resume)),
    abandon:(id,at)=>decide(id,at,m=>change(m,s=>finished(s,'abandoned',null))),
    forfeit(id,side,at){
      // The league can award a game that never began.
      if(!live.has(id)&&attached(id))service.open('sports-rules',provider!.definition(id))
      return decide(id,at,m=>change(m,s=>forfeit(m.rules,{...s,short:[side]},side)))
    },
    table:(league,revision,at)=>say({type:'table',match:league,instant:at,revision})
  }
  /** What the league of a match has decided, dated at that instant. */
  function decide(id:string,at:number,fn:(m:Live)=>Status):Status{
    const m=live.get(id)
    if(stopped||!m||!attached(id))return 'invalid'
    const was=moment
    moment=at
    try{
      elapse(m,at)
      const status=fn(m),{phase}=m.state
      // What is left is worked out from here.
      if(status==='committed'&&!m.list&&!inside(m)&&(phase==='live'||phase==='dead'||phase==='break'))foresee(m,at)
      return status
    }finally{moment=was}
  }
  /** Something other than a play event changes the state now. */
  function change(m:Live,fn:(s:State)=>State|'late'|'invalid'):Status{
    if(stopped)return 'disposed'
    if(over(m.state.phase))return 'late'
    // What the rules refuse leaves the script as it is.
    if(m.list){const test=fn(pass(m.rules,m.state,m.now));if(typeof test==='string')return test}
    byHand(m)
    reach(m,m.now)
    if(over(m.state.phase))return 'late'
    const state=fn(pass(m.rules,m.state,m.now))
    if(typeof state==='string')return state
    m.batch=[]
    commit(m,state)
    m.base=m.state
    return 'committed'
  }
  function event(m:Live,e:PlayEvent):Status{
    if(stopped)return 'disposed'
    const {source,serial,instant,kind,actor,target,data}=e??{}
    if(!text(source)||!count(serial)||serial<1||!count(instant)||!kinds.includes(kind)||!text(actor)||
      target!==undefined&&!text(target)||data!==undefined&&!object(data))return 'invalid'
    if(over(m.state.phase))return 'late'
    const last=Object.hasOwn(m.serials,source)?m.serials[source]:0
    if(serial<=last)return 'duplicate'
    if(serial>last+1)return 'stale'
    // Only a bound match operator can interrupt a script. Reject a bad
    // action before discarding any part of the plan.
    const interrupt=!!m.list
    if(instant>m.now)return 'invalid'
    if(interrupt){
      if(instant!==m.now||!attached(m.def.id)?.intervene?.(m.def.id,e))return 'invalid'
      const test=reduce(m.rules,pass(m.rules,m.state,instant),e)
      if(typeof test==='string')return test
      byHand(m)
    }
    // From here on the serial is spent, whatever becomes of the event.
    m.serials[source]=serial
    reach(m,instant)
    if(instant<m.state.at||over(m.state.phase))return 'late'
    // Nothing starts again while somebody who was sent off is still here.
    if(m.temper.leaving&&(kind==='restart'||data?.free))return 'invalid'
    const same=instant===m.state.at&&m.batch.length>0
    const base=same?m.base:pass(m.rules,m.state,instant),arrived=same?m.batch:[]
    const row:PlayEvent=freeze({source,serial,instant,kind,actor,...(target===undefined?{}:{target}),...(data?{data:structuredClone(data)}:{})})
    let state=base,answer:Status='committed'
    for(const x of [...arrived,row].sort((a,b)=>order(a)-order(b))){
      const result=reduce(m.rules,state,x)
      if(typeof result!=='string')state=result
      else if(x===row)answer=result
    }
    if(answer!=='committed')return answer
    // Play that begins at this instant follows what ended before it, so the order starts again.
    const fresh=kind==='restart'||kind==='ready'
    m.base=fresh?state:base;m.batch=fresh?[]:[...arrived,row]
    if(kind==='contact')noted(m,row)
    commit(m,state,1,options.now(),row)
    if(interrupt&&!over(state.phase))foresee(m,options.now())
    return 'committed'
  }
  /** Keep a contact until it has been judged and can no longer be called. */
  function noted(m:Live,{actor,target,instant,data={}}:PlayEvent){
    const {foul,speed,shooting=false,set=false,points,since=0}=data
    if(foul){
      m.foul={person:actor,kind:foul,at:instant-since}
      // What an argument costs is not another whistle to argue about.
      if(m.rules.organised&&foul!=='technical')m.whistle={at:instant,judge:null,argued:[]}
      const side=teamOf(m,actor)
      if(side&&(foul==='technical'||foul==='flagrant'))m.cards[side][foul]++
      if(foul==='flagrant'&&m.rules.organised)eject(m,actor,instant)
      return
    }
    if(!finite(speed)||!target)return
    const c={by:actor,against:target,at:instant,speed,shooting,set,...(points===undefined?{}:{points})}
    m.contacts=m.contacts.filter(x=>instant-x.at<=bounds.call)
    m.contacts.push({...c,real:grade(c),seen:sights.get(m.def.id)?.(c)??[],judged:false,called:false,ball:m.state.ball})
  }
  const eject=(m:Live,person:string,at:number)=>{const side=teamOf(m,person);if(side)m.cards[side].out++;m.temper.leaving={person,until:at+bounds.leave};dirty=true}
  /** An event the engine makes by itself. */
  const own=(m:Live,actor:string,target:string|undefined,data:PlayEvent['data'],instant=m.now)=>
    event(m,{source:'officials',serial:(m.serials.officials??0)+1,instant:Math.max(instant,m.state.at),kind:'contact',actor,...(target?{target}:{}),data})
  function whistle(m:Live,c:Touch,kind:Grade,instant:number){
    const side=lineOf(m,c.against)
    // A basket that has gone in since leaves a single throw.
    const points=c.shooting&&side&&m.scored[side]>=c.at?1:c.points
    c.called=true
    return own(m,c.by,c.against,{foul:kind,shooting:c.shooting,since:Math.max(0,Math.max(instant,m.state.at)-c.at),...(points===undefined?{}:{points})},instant)
  }
  function call(m:Live,by:string,against:string,kind:string):Status|'disputed'{
    if(stopped)return 'disposed'
    if(over(m.state.phase))return 'late'
    if(!text(by)||!text(against)||kind!=='foul'&&!['common','hard'].includes(kind)||m.rules.organised)return 'invalid'
    const mine=m.contacts.filter(c=>c.against===by&&c.by===against)
    const c=mine.filter(c=>!c.called&&m.now-c.at<=bounds.call).at(-1)
    if(!c)return mine.length?'late':'invalid'
    const agrees=against==='player'||m.rng()<admits(!!c.real,nature(against).resolve)
    if(agrees)return whistle(m,c,c.real??'common',m.now)
    c.called=true
    const attack=c.ball??lineOf(m,by)!,again=m.replay===attack
    const status=change(m,s=>replay(s,again?other(attack):attack,bounds.dispute))
    if(status!=='committed')return status
    m.replay=again?null:attack
    m.quarrels=[{person:by,with:against,until:m.now+bounds.dispute},{person:against,with:by,until:m.now+bounds.dispute}]
    tell(m,'argument')
    return 'disputed'
  }
  /** What an argument costs: nothing, a technical foul, or the rest of the game. */
  function punish(m:Live,person:string,step:1|2|3){
    m.quarrels=[{person,with:null,until:m.now+(step===3?1500:bounds.dispute)}]
    if(step===1){
      if(m.state.phase==='dead')change(m,s=>({...s,ready:Math.max(s.ready,s.at+bounds.dispute)}))
    }else if(step===2)own(m,person,undefined,{foul:'technical'})
    else{
      m.foul={person,kind:'flagrant',at:m.now-bounds.shown}
      change(m,s=>{
        const stopped=s.phase==='live'?replay(s,s.ball??'a',bounds.restart):s
        return typeof stopped==='string'?stopped:without(m.rules,stopped,person,true)
      })
      if(!over(m.state.phase))eject(m,person,m.now)
    }
    tell(m,'argument')
  }
  function argue(m:Live,person:string):Answer{
    const w=m.whistle,t=m.temper,side=names.find(k=>[...m.state.line[k].active,...m.state.line[k].bench].includes(person))
    if(stopped||over(m.state.phase)||!m.rules.organised||!side||!w||m.now-w.at>bounds.argue||w.argued.includes(person)||m.state.out.includes(person))return 'ignored'
    w.argued.push(person)
    if(campus(m.rules)&&captain(m,side)!==person&&!t.told.includes(person)){t.told.push(person);return 'ignored'}
    const step=Math.min(3,(t.heard[person]??0)+1) as 1|2|3
    t.heard[person]=step;dirty=true
    punish(m,person,step)
    return step===1?'heard':step===2?'technical':'out'
  }
  /** Everything about people that waits for time to pass: whistles, calls, tempers and those who should be gone. */
  function officiate(m:Live){
    const t=m.temper
    if(m.umpire){for(const c of m.contacts){
      if(c.judged)continue
      // Whoever has the whistle has three seconds to blow it.
      if(!c.called&&m.now-c.at<=bounds.call)continue
      c.judged=true
      if(c.called||!c.real||over(m.state.phase))continue
      m.umpire.missed++;grieve(t,c.against,grief.missed)
    }}else for(const c of [...m.contacts])if(!c.judged&&m.now-c.at>=bounds.whistle){
      c.judged=true
      const at=c.at+bounds.whistle
      if(over(m.state.phase))return
      if(!m.rules.organised){
        if(c.against!=='player'&&c.real&&!c.called&&m.state.phase==='live'&&(c.real!=='common'||m.rng()<callsIt(nature(c.against).resolve)))call(m,c.against,c.by,'foul')
        continue
      }
      const v=judge(!!c.real,c.seen,m.rng)
      if(!v.by)continue
      if(v.called){
        if(whistle(m,c,c.real??'common',at)!=='committed')continue
        if(m.whistle)m.whistle.judge=v.by
        grieve(t,c.by,c.real?grief.right:grief.wrong)
      }else if(c.real)grieve(t,c.against,grief.missed)
    }
    m.contacts=m.contacts.filter(c=>m.now-c.at<=bounds.call+1000)
    m.quarrels=m.quarrels.filter(q=>m.now<q.until)
    if(!m.rules.organised||over(m.state.phase))return
    fade(t,m.now)
    const {state:s}=m,win=s.score.a===s.score.b?null:s.score.a>s.score.b?'a':'b',last=m.rules.periods
    if(win&&last&&s.period>=last.count&&!s.overtime&&s.phase!=='break'&&s.clock!==null&&s.clock<=120000&&!t.trailed.length){
      const side=other(win)
      t.trailed.push(side)
      for(const p of [...s.line[side].active,...s.line[side].bench])grieve(t,p,grief.trailing)
    }
    if(t.leaving){
      const {person,until}=t.leaving
      // Nobody has to be waited for in a match that is not drawn.
      if(m.now>=until||person!=='player'&&!sights.has(m.def.id)){
        t.leaving=null
        // Residents always go. A player who will not costs the side its game.
        if(person==='player'){
          const side=names.find(k=>m.def.sides[k].players.includes(person))
          if(side)change(m,x=>forfeit(m.rules,x,side))
        }
      }
      return
    }
    if(s.phase!=='dead'||!s.begun||m.quarrels.length)return
    for(const k of names)for(const p of s.line[k].active){
      const g=t.grievance[p]
      if(!g||p==='player')continue
      const {resolve,age}=nature(p),next=stage(g,resolve)
      if(age<16||next<=(t.stage[p]??0))continue
      t.stage[p]=next
      punish(m,p,next as 1|2|3)
      return
    }
  }
  /** Somebody else judges from here on. A game that goes on by itself is then decided by its people. */
  function umpire(m:Live,owner:string):Whistle|null{
    if(stopped||!m.rules.organised||over(m.state.phase)||m.umpire)return null
    const u:Umpire=m.umpire={owner,calls:new Map(),missed:0,cautions:{},filed:false}
    const off=():Status|undefined=>stopped||m.umpire!==u?'disposed':over(m.state.phase)?'late':undefined
    const log=(right:boolean)=>{const id=m.def.id+'/call/'+(u.calls.size+1);u.calls.set(id,right);return id}
    const recent=(by?:string)=>m.contacts.filter(c=>!c.called&&m.now-c.at<=bounds.call&&(by===undefined||c.by===by)).at(-1)
    return Object.freeze({
      call(person:string,kind:'foul'|Grade){
        const no=off(),side=text(person)&&lineOf(m,person)
        if(no||!side||kind!=='foul'&&!grades.includes(kind))return {status:no??'invalid',call:null}
        const c=recent(person),right=!!c?.real,grade=kind==='foul'?c?.real??'common':kind
        // The same goes for a call, and a script has no contact that it could be about.
        const test=m.list&&reduce(m.rules,pass(m.rules,m.state,m.now),{source:owner,serial:1,instant:m.now,kind:'contact',actor:person,data:{foul:grade}})
        if(typeof test==='string')return {status:test,call:null}
        byHand(m)
        const status=c?whistle(m,c,grade,m.now):own(m,person,undefined,{foul:grade})
        if(status!=='committed')return {status,call:null}
        if(c)c.judged=true
        if(m.whistle)m.whistle.judge=owner
        // Nobody minds a call that is right for long.
        grieve(m.temper,person,right?grief.right:grief.wrong);dirty=true
        return {status,call:log(right)}
      },
      advantage(){
        const no=off(),c=recent()
        if(no||!c)return no??'invalid'
        c.called=c.judged=true
        return 'committed'
      },
      time(){return off()??change(m,s=>s.phase!=='live'?'invalid':s.extra?{...s,phase:'dead',stopped:s.at,ready:s.at}:replay(s,s.ball??'a',0))},
      caution(person:string){
        const no=off()
        if(no||!text(person)||!lineOf(m,person))return no??'invalid'
        u.cautions[person]=(u.cautions[person]??0)+1
        if(u.cautions[person]>1)punish(m,person,3)
        else{m.foul={person,kind:'technical',at:m.now-bounds.shown};m.revision++;tell(m,'foul')}
        return 'committed'
      },
      eject(person:string){
        const no=off()
        if(no||!text(person)||!lineOf(m,person))return no??'invalid'
        punish(m,person,3)
        return 'committed'
      },
      file(){
        const right=[...u.calls.values()].filter(Boolean).length,sheet={right,wrong:u.calls.size-right,missed:u.missed}
        if(!over(m.state.phase)||u.filed)return {status:u.filed?'duplicate':'invalid',right:0,wrong:0,missed:0}
        u.filed=true
        return {status:'committed',...sheet}
      },
      truth:(id:string)=>over(m.state.phase)?u.calls.get(id)??null:null,
      release(){if(m.umpire===u)m.umpire=null}
    } satisfies Whistle)
  }
  const teamOf=(m:Live,person:string)=>lineOf(m,person)??names.find(k=>m.def.sides[k].players.includes(person))
  const lineOf=(m:Live,person:string)=>names.find(k=>[...m.state.line[k].active,...m.state.line[k].bench].includes(person))
  function join(m:Live,person:string,want?:Side):Status|'queued'{
    if(!text(person)||want!==undefined&&!names.includes(want))return 'invalid'
    if(!stopped&&!over(m.state.phase)&&lineOf(m,person))return 'duplicate'
    if(!stopped&&!m.rules.organised&&host&&!over(m.state.phase)&&!m.state.out.includes(person)){
      const {active:a}=m.state.line.a,{active:b}=m.state.line.b,full=m.rules.players[0]
      if(m.state.phase==='live'||(want?m.state.line[want].active.length:Math.min(a.length,b.length))>=full)return host.join(m.def.id,person)?'queued':'duplicate'
    }
    return change(m,s=>{
      if(s.out.includes(person))return 'invalid'
      const size=(k:Side)=>s.line[k].active.length+s.line[k].bench.length
      const side=want??(size('b')<size('a')?'b':'a'),line=s.line[side],full=sideSize(m.rules,s)
      // A short side fills up at once unless the ball is in play. Only an organised side has a bench.
      const straight=line.active.length<full&&s.phase!=='live'
      if(!straight&&!m.rules.organised)return 'invalid'
      const grown=straight?{...line,active:[...line.active,person]}:{...line,bench:[...line.bench,person]}
      return {...s,line:{...s.line,[side]:grown}}
    })
  }
  function leave(m:Live,person:string):Status{
    if(!text(person))return 'invalid'
    if(!stopped&&!over(m.state.phase)&&!lineOf(m,person))return host?.leave(m.def.id,person)?'committed':'invalid'
    return change(m,s=>{
      const side=names.find(k=>s.line[k].active.includes(person)),on=side&&!m.rules.organised?host?.next(m.def.id):undefined
      if(!side||on===undefined)return without(m.rules,s,person)
      // The next in the queue goes on in the same place, and the game does not stop for it.
      const active=s.line[side].active.map(p=>p===person?on:p)
      return {...s,line:{...s.line,[side]:{...s.line[side],active}}}
    })
  }
  function substitute(m:Live,off:string,on?:string):Status{
    const at=names.find(k=>m.state.line[k].active.includes(off)),next=on??(at&&m.state.line[at].bench[0])
    const status=change(m,s=>{
      const side=names.find(k=>s.line[k].active.includes(off)),changes=m.rules.changes
      if(!side||changes==='none'||s.phase==='live'&&changes!=='fly'||s.phase==='suspended')return 'invalid'
      const {active,bench}=s.line[side],next=on??bench[0]
      if(next===undefined?active.length<=m.rules.minimum:!bench.includes(next)||s.out.includes(next))return 'invalid'
      const line=next===undefined?{active:active.filter(p=>p!==off),bench:[...bench,off]}:
        {active:active.map(p=>p===off?next:p),bench:[...bench.filter(p=>p!==next),off]}
      return shorten(m.rules,{...s,line:{...s.line,[side]:line}},side)
    })
    // The side has changed, so its next turn is a whole shift away.
    if(status==='committed'&&at){m.asks.delete(off);if(next)changed(m.shifts,at,next,m.now)}
    return status
  }
  const fit=(m:Live):Fit=>p=>{
    const f=floors.get(m.def.id)
    return !m.state.out.includes(p)&&(!f||f.here(p)&&(p==='player'||f.energy(p)>=turns.rested))
  }
  const may=(m:Live,person:string)=>allowed(m.rules,m.state,Math.max(m.scored.a,m.scored.b),floors.get(m.def.id)?.beside(person)??true)
  function ask(m:Live,person:string):Status|'waiting'|'cancelled'{
    if(stopped)return 'disposed'
    if(over(m.state.phase))return 'late'
    if(m.asks.delete(person))return 'cancelled'
    const side=names.find(k=>m.state.line[k].active.includes(person))
    if(!m.rules.organised||m.rules.changes==='none'||!side||!m.state.line[side].bench.length)return 'invalid'
    m.asks.add(person)
    return 'waiting'
  }
  /** Those who are tired or have played a whole shift sit down, and whoever has sat longest goes on. */
  function rotate(m:Live,ms:number){
    const f=floors.get(m.def.id),r=m.rules
    if(!r.organised||r.changes==='none'||!f&&!m.asks.size||over(m.state.phase))return
    const ready=fit(m)
    for(const k of names){
      if(m.state.phase==='live'||m.state.phase==='dead')m.shifts.since[k]+=ms
      const line=m.state.line[k]
      if(f){
        for(const p of line.active)if(p!=='player'&&line.bench.some(ready)&&f.energy(p)<turns.tired)m.asks.add(p)
        const off=line.active.some(p=>m.asks.has(p))?undefined:longest(line,m.shifts,k,ready)
        if(off)m.asks.add(off)
        // A side that is short takes back whoever can play as soon as it may.
        const extra=line.active.length<sideSize(r,m.state)?following(line,ready):undefined
        if(extra&&may(m,extra)&&change(m,s=>({...s,line:{...s.line,[k]:{active:[...s.line[k].active,extra],bench:s.line[k].bench.filter(p=>p!==extra)}}}))==='committed')
          changed(m.shifts,k,extra,m.now)
      }
    }
    for(const p of [...m.asks]){
      const side=names.find(k=>m.state.line[k].active.includes(p))
      if(!side){m.asks.delete(p);continue}
      if(!may(m,p))continue
      // Nobody has to stay on because the others are out of breath.
      const on=following(m.state.line[side],ready,p==='player')
      if(on===undefined||change(m,s=>exchange(s,side,p,on))!=='committed')continue
      m.asks.delete(p);changed(m.shifts,side,on,m.now)
    }
  }
  /** What a game does while the player sits: the same dice from the same moment, for as long as it takes. */
  const ahead=(m:Live,until:number,before?:string,steps?:Step[])=>playOn(m.rules,pass(m.rules,m.state,m.now),m.shifts,{rng:random(seed('bench/'+m.def.id+'/'+m.revision)),until,before,steps,
    rate:p=>strength(options.skill?.(p,`sport/${m.rules.sport}`)??50,options.skill?.(p,'sport/pace')??50),fit:p=>!m.state.out.includes(p)})
  function rate(m:Live,by:string,points:0|1|2):Status{
    if(stopped)return 'disposed'
    const side=m.captains&&names.find(k=>m.captains![k]===by)
    if(!over(m.state.phase)||!campus(m.rules)||m.state.phase==='abandoned'||!side||![0,1,2].includes(points))return 'invalid'
    if(m.after>=rates)return 'late'
    const rated=other(side)
    m.given[rated]=points
    finals=finals.map(f=>f.id===m.def.id?freeze({...f,spirit:[spirit(m).a,spirit(m).b] as const}):f)
    const id=m.def.id.replace(/(\/replay)+$/,''),l=ownerOf(id),i=l?l.results.findIndex(r=>r.id===id):-1
    if(l&&i>=0){
      l.results[i]=freeze({...l.results[i],spirit:[spirit(m).a,spirit(m).b] as const});unsaved.add(id)
      say({type:'table',match:l.id,instant:options.now(),revision:l.results.length})
    }
    m.revision++;dirty=true
    return 'committed'
  }
  function add(def:MatchDef,rules:Ruleset,state:State,serials:Record<string,number>={},revision=0,temper=calm(),cards=clean(),people:People|null=null){
    const m:Live={def,rules,total:state.at,now:state.at,revision,serials,base:state,batch:[],state,mark:null,handle:null!,
      contacts:[],temper,whistle:null,foul:null,replay:null,quarrels:[],scored:{a:-1,b:-1},rng:random(seed('officials/'+def.id+'/'+revision)),
      cards,asks:new Set(),shifts:newShifts(),after:0,captains:null,given:{a:null,b:null},list:null,alone:0,people,knownLine:undefined,umpire:null}
    m.handle=Object.freeze({
      snapshot(){
        // What the rules will do at this very instant is not done yet, so later events of the instant can still count.
        const {at,...rest}=pass(m.rules,m.state,over(m.state.phase)?m.state.at:m.now)
        return freeze(structuredClone({...rest,id:def.id,rules:m.rules.id,sport:m.rules.sport,start:def.start,place:def.place,
          names:{a:def.sides.a.name,b:def.sides.b.name},instant:at,revision:m.revision,serials:m.serials,foul:m.foul,asks:[...m.asks],
          captains:m.captains??(rules.organised?{a:captain(m,'a'),b:captain(m,'b')}:{a:null,b:null}),spirit:campus(rules)?spirit(m):null}))
      },
      event:(e:PlayEvent)=>event(m,e),
      join:(p:string,side?:Side)=>join(m,p,side),
      leave:(p:string,_reason:string)=>leave(m,p),
      call:(by:string,against:string,kind:string)=>call(m,by,against,kind),
      argue:(p:string)=>argue(m,p),
      substitute:(off:string,on?:string)=>substitute(m,off,on),
      ask:(p:string)=>ask(m,p),
      rate:(by:string,points:0|1|2)=>rate(m,by,points),
      // A storm may hold up a ball game on grass for half an hour. On a street a car goes by whenever it does.
      suspend:(_reason:string)=>change(m,s=>suspend(s,attached(m.def.id)?year:m.rules.sport==='slo-pitch'?30*60000:m.rules.sport==='ball-hockey'&&!m.rules.organised?year:undefined)),
      resume:()=>attached(m.def.id)?.held?.(m.def.id)?'invalid':change(m,resume),
      intent(p:string){
        const {x,y,z,yaw,length,width}=def.place,o=spot(m.rules,m.state,p,length,width),c=Math.cos(yaw),s=Math.sin(yaw)
        return o&&freeze({match:def.id,side:o.side,act:o.act,x:x+o.u*c+o.v*s,y,z:z-o.u*s+o.v*c})
      }
    } satisfies Match)
    live.set(def.id,m)
    return m
  }
  function restore(r:Record_,rules:Ruleset){
    const state=overtimeLine(rules,structuredClone(r.state),true)
    if(r.list){
      const m=add(freeze(structuredClone(r.def)),rules,freeze(state),{...r.serials},r.revision+1,r.temper&&structuredClone(r.temper),r.cards&&structuredClone(r.cards),r.people?structuredClone(r.people):null)
      foresee(m,r.list.world,structuredClone(r.list.rates))
      return
    }
    const m=add(freeze(structuredClone(r.def)),rules,reopened(state),{...r.serials},r.revision+1,r.temper&&structuredClone(r.temper),r.cards&&structuredClone(r.cards),r.people?structuredClone(r.people):null)
    m.mark=image(m)
  }
  /** Rows of other items arrive while features start. What is still unknown at the first update never will. */
  function settle(){
    settled=true
    for(const r of waiting.values()){
      const {a,b}=r.state.score
      if(r.half)finals.push(freeze({id:r.def.id,rules:r.def.rules,start:r.def.start,at:options.now(),phase:'final',score:[a,b],
        names:[r.def.sides.a.name,r.def.sides.b.name],winner:a===b?'draw':a>b?'a':'b'}))
    }
    if(waiting.size)dirty=true
    waiting.clear()
  }
  if(options.saved!==undefined&&accepts(options.saved)){
    const data=structuredClone(options.saved) as Saved
    finals=data.finals.map(f=>freeze(f))
    for(const [id,b] of Object.entries(data.courts??{}))courts.set(id,b)
    // Both schools' rows of one game were matches of their own in an old save. The row of whoever owns the ground stays.
    const same=<T extends {id:string}>(list:readonly T[])=>{
      const own=new Set(list.filter(f=>calendar!.canonical(f.id)===f.id).map(f=>f.id))
      return list.flatMap(f=>{const id=calendar!.canonical(f.id);return id===f.id?[f]:own.has(id)?[]:(own.add(id),[{...f,id}])})
    }
    if(calendar)finals=same(finals)
    for(const l of data.leagues??[])leagues.set(l.id,{...l,results:calendar?same(l.results):l.results})
    seen=data.calendar;due=data.due?.map(reusableRow)??[];mine=data.mine??[]
    for(const r of data.matches){
      const id=calendar?.canonical(r.def.id)??r.def.id
      if(id!==r.def.id){
        if(finals.some(f=>f.id===id)||data.matches.some(x=>x.def.id===id))continue
        r.def={...r.def,id}
      }
      const rules=book.get(dated(r.def.rules,r.def.start))
      if(rules)restore(r,rules);else waiting.set(r.def.id,r)
    }
  }

  /** Seven teams of whoever signs up, on Thursday evenings or whichever day comes first. */
  function defaults(rules:Ruleset,input:LeagueInput):Omit<LeagueDef,'id'|'rules'|'first'>{
    const size=Math.max(...[rules,...(input.rotation??[]).map(r=>book.get(r)??rules)].map(r=>r.players[1]))+3,names=['Blue','Gold','Red','Green','Orange','Purple','Grey'],pool=(options.pool??[]).filter(p=>!athleteOf(p))
    const teams=input.teams??names.map((name,i)=>{
      const own=Array.from({length:size},(_,n)=>pool[i+n*names.length]).filter(Boolean)
      return {id:name.toLowerCase(),name,players:[...own,...Array.from({length:size-own.length},(_,n)=>`guest/${input.id}-${name.toLowerCase()}/campus/${own.length+n+1}`)]}
    })
    const places=input.places??[campusPlace(rules.sport)],each=Math.max(1,Math.ceil(Math.floor((teams.length??0)/2)/Math.max(1,places.length??1)))
    // The last game of the evening starts at nine.
    return {teams,places,minutes:Array.from({length:Math.min(12,each)},(_,i)=>1260-60*(Math.min(12,each)-1-i)),division:'open',points:campusPoints,playoffs:true}
  }
  /** One current varsity athlete of the sport while a season of theirs is on and two outside it, in the highest division alone. */
  function allowedTeams(d:LeagueDef,sport:string){
    const end=schedule(planOf(d)).at(-1)!.round-1+(d.playoffs==='five'?3:d.playoffs?2:0),until=iso(dayKey(d.first)+(d.every??7)*end)
    return d.teams.every(t=>{
      const all=t.players.map(athleteOf).filter(a=>a!==null).filter(a=>a.sport===sport)
      if(!all.length)return true
      const on=all.some(a=>calendar?.inSeason(a.team,a.key,d.first,until))
      return d.division==='highest'&&all.length<=(on?1:2)
    })
  }
  const service:SportsRules={
    bindCompetition(owner,source){
      if(stopped||provider||!text(owner))throw Error('Competition unavailable')
      provider=source
      wake=-Infinity
      source.attach?.(desk)
      for(const f of finals)if(source.owns(f.id))source.receipt(f)
      // The save may have been read before its provider was attached.
      for(const m of live.values())if(source.owns(m.def.id)){
        const final=source.recorded(m.def.id)
        if(final){
          live.delete(m.def.id)
          if(!finals.some(f=>f.id===final.id))finals.push(final)
        }else if(m.list)foresee(m,m.list.world,m.list.rates)
      }
      return ()=>{if(provider===source){provider=undefined;wake=-Infinity}}
    },
    rules:id=>book.get(id)??null,
    define(owner,row){
      if(stopped||!text(owner)||!valid(row)||book.has(row.id))throw Error('Invalid or duplicate ruleset '+owner+' '+row?.id)
      const mine=freeze(structuredClone(row))
      book.set(mine.id,mine)
      for(const r of [...waiting.values()])if(r.def.rules===mine.id){waiting.delete(r.def.id);restore(r,mine)}
      return ()=>{if(book.get(mine.id)===mine)book.delete(mine.id)}
    },
    open(owner,def){
      const id=text(def?.id)?def.id:''
      if(stopped)return {status:'disposed',id}
      if(!text(owner)||!validDef(def)||!stands(def.place))return {status:'invalid',id}
      const old=live.get(id)
      if(old)return {status:JSON.stringify(old.def)===JSON.stringify(def)?'duplicate':'invalid',id}
      const one=attached(id)?.canonical(id)??calendar?.canonical(id)??id
      if(attached(id)&&(owner!=='sports-rules'||id!==one))return {status:'invalid',id}
      if(attached(id)?.recorded(id)||waiting.has(id)||finals.some(f=>f.id===one)||one!==id&&live.has(one))return {status:'duplicate',id}
      const rules=book.get(dated(def.rules,def.start))
      if(!rules||rules.unconfirmed?.length||def.background&&!(rules.organised&&modelled(rules)))return {status:'invalid',id}
      const line=(k:Side):Line=>{
        const {players}=def.sides[k],full=rules.players[1]
        return {active:players.slice(0,full),bench:players.slice(full)}
      }
      if(!rules.organised&&names.some(k=>def.sides[k].players.length>rules.players[1]))return {status:'invalid',id}
      const m=add(freeze(structuredClone(def)),rules,initial({a:line('a'),b:line('b')},rules))
      // One that goes on by itself starts at its own time, however late it is opened.
      const first=def.background?m.state:gather(rules,m.state,options.now(),def.start)
      if(first!==m.state){commit(m,first);m.base=m.state}
      tell(m,'opened')
      return {status:'committed',id}
    },
    match:id=>(live.get(id)??live.get(attached(id)?.canonical(id)??calendar?.canonical(id)??id))?.handle??null,
    league(owner,input){
      const id=typeof input?.id==='string'?input.id:''
      if(stopped)return {status:'disposed',id}
      const rules=book.get(input?.rules),invalid={status:'invalid' as const,id},fit=(r?:Ruleset|null)=>!!r&&r.organised&&!r.unconfirmed?.length&&modelled(r)
      if(!text(owner)||!rules||!fit(rules)||Array.isArray(input.rotation)&&!input.rotation.every(r=>fit(book.get(r))))return invalid
      const old=leagues.get(id),def=structuredClone({...defaults(rules,input),...input})
      if(!validLeague(def)||calendar?.parse(id))return invalid
      if(old)return {status:JSON.stringify(old.def)===JSON.stringify(def)?'duplicate':'invalid',id}
      if(!def.places.every(stands)||[rules.id,...def.rotation??[]].some(r=>!allowedTeams(def,book.get(r)!.sport)))return invalid
      if(JSON.stringify([...leagues.values(),def]).length>shelf)return invalid
      const l:League={id,def:freeze(def),results:[]}
      if(regular(l)[0].start<options.now()){plans.delete(id);return {status:'late',id}}
      leagues.set(id,l);dirty=true;wake=-Infinity
      return {status:'committed',id}
    },
    report(owner,id,r){
      if(stopped)return 'disposed'
      const l=leagues.get(id)
      if(!text(owner)||!l||!object(r)||!exact(r,['game','score',...optional(r,'winner','spirit','overtime','short','absent')]))return 'invalid'
      if(l.rows)return 'late'
      const g=l.def&&games(l).find(g=>g.id===r.game)
      if(!g)return 'invalid'
      if(l.results.some(x=>x.id===g.id))return 'duplicate'
      // A game that is being played here has its own final.
      if([...live.values()].some(m=>!over(m.state.phase)&&m.def.id.replace(/(\/replay)+$/,'')===g.id))return 'invalid'
      const [x,y]=pairOf(r.score)?r.score:[0,0],winner=r.winner??(r.short?.length===2?null:x===y?'draw':x>y?'a':'b')
      const row:Result=structuredClone({id:g.id,a:g.a,b:g.b,score:r.score,winner,at:options.now(),...(r.overtime?{overtime:r.overtime}:{}),
        ...(r.short?{short:r.short}:{}),...(r.absent?{absent:r.absent}:{}),...(r.spirit?{spirit:r.spirit}:{})})
      if(!validResult(row)||r.absent?.some(k=>!r.short?.includes(k))||r.spirit?.some(n=>n>8))return 'invalid'
      const status=keep(l,row)
      if(status==='committed')say({type:'table',match:id,instant:options.now(),revision:l.results.length})
      return status
    },
    schedule(id){const l=leagues.get(id);return l?.def?games(l):[]},
    table(id){
      const l=leagues.get(id)
      if(l?.rows)return l.rows
      if(l?.def)return standing(l)
      if(attached(id))return provider!.table(id)
      if(!calendar?.parse(id))return []
      const all=calendar.games(id),results=ontario(id),order=calendar.order(id)
      const rows=table(calendar.teams(id),results,{...order,pending:waitingFor(results)})
      // The first of the table is the champion once nothing is left to play (chosen).
      return all.length&&results.length===all.length+calendar.others(id).length?rows.map((r,i)=>i?r:{...r,champion:true as const}):rows
    },
    results(from,until,filter={}){
      if(![from,until].every(finite))return []
      const played=(p:string,id:string)=>p==='player'?mine.some(o=>o.id===id):!!recall?.played(p,id)
      const out:Outcome[]=[],sportOf=(rules:string)=>book.get(rules)?.sport??rules,taken=new Set<string>(),{sport,team,person}=filter
      const add=(o:Outcome,also:string|undefined,squads?:()=>readonly (readonly string[])[])=>{
        if(taken.has(o.id)||o.at<=from||o.at>until||sport!==undefined&&o.sport!==sport&&also!==sport||team!==undefined&&!o.teams.includes(team)||
          person!==undefined&&!played(person,o.id)&&!squads?.().some(s=>s.includes(person)))return
        taken.add(o.id);out.push(Object.freeze(o))
      }
      if(provider)for(const o of provider.results(from,until)){
        const d=()=>provider!.definition(o.id)
        add(o,o.league?.split('/')[1],()=>[d().sides.a.players,d().sides.b.players])
      }
      for(const f of finals){
        if(f.phase==='abandoned'||attached(f.id))continue
        const id=f.id.replace(/(\/replay)+$/,''),c=calendar?.find(id),l=c?undefined:[...leagues.values()].find(l=>l.def&&id.startsWith(l.id+'/')),g=l&&games(l).find(g=>g.id===id)
        const league=c?tableOf(c):l?.id,m=live.get(f.id)
        const squads=()=>{const d=c?calendar!.def(c):g?fixture(l!,g):m?.def;return d?[d.sides.a.players,d.sides.b.players]:[]}
        add({id:f.id,...(league?{league}:{}),sport:sportOf(f.rules),rules:f.rules,at:f.at,teams:c?[c.home,c.away]:g?[g.a,g.b]:f.names,names:f.names,score:f.score,winner:f.winner,
          ...(f.overtime?{overtime:f.overtime}:{}),...(f.title?{title:f.title}:{})},c?.sport,squads)
      }
      if(calendar){
        const day0=(t:number)=>seasonOf(iso(Math.floor((t-5*3600000)/day))),first=Math.max(2000,day0(Math.max(from,options.now()-2*year)))
        const known=new Set<string>()
        for(let s=first;s<=day0(Math.min(until,options.now()));s++)for(const y of [s,s+1])for(const f of calendar.year(y).matches){const t=tableOf(f);if(t)known.add(t)}
        for(const id of known){
          const l=leagues.get(id)
          if(l?.rows||attached(id))continue
          const {names}=calendar.order(id),t=calendar.parse(id)!,rules=calendar.games(id)[0].rules
          for(const r of ontario(id))add({id:r.id,league:id,sport:sportOf(rules),rules,at:r.at,teams:[r.a,r.b],names:[names(r.a),names(r.b)],score:r.score,winner:r.winner,
            ...(r.overtime?{overtime:r.overtime}:{}),...(r.estimated?{estimated:r.estimated}:{})},t.sport,()=>{const f=calendar.find(r.id),d=f&&calendar.def(f);return d?[d.sides.a.players,d.sides.b.players]:[]})
        }
      }
      return out.sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))
    },
    surfaces:filter=>land.list(filter),
    ground(owner,row){
      if(stopped||!text(owner)||!validSurface(row)||!validPlace(row.place)||land.has(row.id))throw Error('Invalid or duplicate surface '+owner+' '+row?.id)
      return land.add(freeze(structuredClone(row)))
    },
    near(world,x,y,z,metres){
      if(![x,y,z,metres].every(finite))return []
      return [...live.values()].filter(m=>m.def.place.world===world)
        .map(m=>({m,d:Math.hypot(distance(m.def.place,x,z),Math.max(0,Math.abs(y-m.def.place.y)-1))}))
        .filter(o=>o.d<=metres).sort((a,b)=>a.d-b.d||(a.m.def.id<b.m.def.id?-1:1)).map(o=>o.m.handle)
    },
    finals(){
      if(!provider)return [...finals]
      const all=finals.filter(f=>!attached(f.id))
      return all.concat(provider.archive()).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))
    },
    talk:person=>text(person)?recall?.talk(person)??[]:[],
    skill:(person,key)=>options.skill?.(person,key)??50,
    drive:(owner,sport,driver)=>{if(stopped)throw Error('Sports are over');return drivers.drive(owner,sport,driver)},
    officiate:(owner,id)=>{const m=live.get(id);return m&&text(owner)?umpire(m,owner):null},
    subscribe(owner,fn){
      if(!text(owner)||typeof fn!=='function')throw Error('Invalid sports subscriber')
      if(stopped)return ()=>{}
      let group=listeners.get(owner)
      if(!group){
        group={members:new Set()}
        listeners.set(owner,group);recipients=undefined
      }
      group.members.add(fn);group.ordered=undefined
      return ()=>{
        group.members.delete(fn);group.ordered=undefined
        if(!group.members.size&&listeners.get(owner)===group){listeners.delete(owner);recipients=undefined}
      }
    }
  }
  return {service,
    /** The queue and respect of one court, which its host changes and then keeps. */
    court(id:string){let b=courts.get(id);if(!b)courts.set(id,b=fresh());return b},
    keep(){dirty=true},
    host(h:Host|undefined){host=h},
    recall(r:typeof recall){recall=r},
    /** Results that nobody remembers yet, oldest first. Each is struck off once its people have it. */
    owed:():readonly Due[]=>due,
    settled(id:string){const n=due.length;due=due.filter(d=>d.id!==id);if(due.length<n)dirty=true},
    /** The player's own games. */
    own:():readonly Own[]=>mine,
    /** The score strip has this match, or none any more. */
    sighted(id:string|null){provider?.sighted?.(id!==null&&provider.owns(id)?id:null)},
    /** These people have looked at the ball for so many seconds more. */
    looked(id:string,persons:Iterable<string>,seconds:number){
      const m=live.get(id)
      if(!m?.people||over(m.state.phase)||m.state.phase==='suspended')return
      const were=m.people.saw,here=[...persons].filter(p=>!teamOf(m,p))
      m.people=sight(m.people,here,seconds,m.now,m.state.score)
      // The save of a game that goes on by itself is otherwise not renewed until its end.
      if(m.list&&here.some(p=>(were[p]?.[0]??0)<spectator.seconds&&m.people!.saw[p]?.[0]>=spectator.seconds))dirty=true
    },
    /** Leagues that are still being played. */
    leagues:()=>[...leagues.values()].flatMap(l=>l.def&&l.champion===undefined?[l.def]:[]),
    /** Whoever draws a match reports who sees each contact, and asks what its people are doing about it. */
    officials(id:string,sees:(c:Contact)=>readonly Official[],floor?:Floor){
      sights.set(id,sees);if(floor)floors.set(id,floor)
      return ()=>{if(sights.get(id)===sees)sights.delete(id);if(floors.get(id)===floor)floors.delete(id)}
    },
    /** How many milliseconds somebody on the bench can skip: to a minute before their turn, or to the end of the period. */
    waits(id:string,person:string){
      const m=live.get(id)
      if(!m||over(m.state.phase)||m.state.phase==='suspended'||m.temper.leaving||!benchOf(m.state,person)||m.rules.changes!=='dead'||m.rules.sport!=='basketball')return 0
      return Math.ceil(ahead(m,m.now+3600000,person).state.at-m.now)
    },
    /** The game goes on by itself for so many milliseconds, which the world has just skipped. */
    skip(id:string,ms:number){
      const m=live.get(id)
      if(stopped||!m||m.list||!count(ms)||!ms||over(m.state.phase))return false
      const steps:Step[]=[],{state,shifts,events}=ahead(m,m.now+ms,undefined,steps)
      for(const x of steps)noteLine(m,x.state)
      m.now+=ms;m.total=m.now;m.shifts=shifts;m.batch=[];m.asks.clear()
      Object.assign(m,{contacts:[],whistle:null,foul:null,quarrels:[],replay:null})
      commit(m,state,Math.max(1,events));m.base=m.state;m.scored={a:-1,b:-1}
      if(!over(m.state.phase)){m.mark=image(m);dirty=true}
      return true
    },
    /** Everybody who signed up for a match, side by side. */
    roster:(id:string)=>{const m=live.get(id);return m?{a:m.def.sides.a.players,b:m.def.sides.b.players}:null},
    desk(id:string){
      const m=live.get(id)
      if(!m)return null
      return {now:m.now,contacts:m.contacts as readonly Touch[],whistle:m.whistle as Readonly<Blown>|null,quarrels:m.quarrels as readonly Quarrel[],temper:m.temper as Readonly<Temper>,shifts:m.shifts as Readonly<Shifts>,after:m.after}
    },
    /** Somebody who was sent off is off the playing area. */
    gone(id:string,person:string){
      const m=live.get(id)
      if(m?.temper.leaving?.person===person){m.temper.leaving=null;dirty=true}
    },
    /** What is still to come in a match that goes on by itself, next first, or null where people decide. */
    script(id:string){
      const list=live.get(id)?.list
      return list?{at:(n:number)=>list.steps[list.i+n] as Step|undefined}:null
    },
    drivers,
    /** What whoever draws a match gets. */
    stage(id:string):Stage|null{
      const m=live.get(id)
      return m?{match:m.handle,next:n=>m.list?.steps[m.list.i+n]}:null
    },
    /** Whether somebody draws the people of a match now. */
    drawn:(id:string)=>sights.has(id),
    /** Matches of a world that go on by themselves, or could, and are not over. */
    background:(world:string)=>[...live.values()].filter(m=>m.def.background&&m.def.place.world===world&&!over(m.state.phase)).map(m=>m.handle),
    update(dt:number){
      if(stopped||!(dt>0)||!Number.isFinite(dt))return
      if(!settled)settle()
      const more=agenda()
      if(provider)advanceCompetition(provider,options.now())
      // After a long skip results arrive in the order in which the games ended.
      const mine=[...live.values()].filter(m=>m.def.background&&!attached(m.def.id)&&!over(m.state.phase))
      for(const m of mine)begin(m)
      const ends=(m:Live)=>m.list?m.list.world+m.list.steps.at(-1)!.at-m.list.from:Infinity
      for(const m of mine.filter(m=>m.list).sort((a,b)=>ends(a)-ends(b)||(a.def.id<b.def.id?-1:1))){
        // The world's clock dates it. In sight it also moves with the picture, because that clock can stand still.
        const list=m.list!
        follow(m,Math.floor(Math.max(m.now,list.from+Math.min(options.now(),horizon)-list.world,sights.has(m.def.id)?m.total+=dt*1000:0)+1e-6))
      }
      for(const m of [...live.values()]){
        if(m.list||mine.includes(m)&&over(m.state.phase))continue
        if(m.state.phase==='suspended'&&attached(m.def.id))continue
        if(over(m.state.phase)){
          m.after=Math.min(rates,m.after+dt*1000)
          // Its result stays, but nobody can do anything with the match itself any more.
          if(m.def.background&&m.after>=rates&&!sights.has(m.def.id)&&!floors.has(m.def.id))live.delete(m.def.id)
          continue
        }
        if(m.state.phase==='planned'||m.state.phase==='gathering'){
          const now=options.now(),here=floors.get(m.def.id)?.here
          if(m.def.background&&now>=m.def.start)continue
          // Whoever is not here at the start is not in the first line. They join the bench when they come.
          const present=here&&m.rules.organised&&now>=m.def.start?{...m.state,line:Object.fromEntries(names.map(k=>{
            const all=[...m.state.line[k].active,...m.state.line[k].bench].filter(here),full=m.rules.players[1]
            return [k,{active:all.slice(0,full),bench:all.slice(full)}]
          })) as Pair<Line>}:m.state
          const state=gather(m.rules,present,now,m.def.start)
          if(state.phase!==m.state.phase){commit(m,state.phase==='gathering'?{...state,line:m.state.line}:state);m.base=m.state}
          if(m.state.phase==='gathering'&&now>=m.def.start&&m.rules.organised)
            for(const k of names)if(present.line[k].active.length<m.rules.minimum&&!m.cards[k].late){m.cards[k].late=true;dirty=true}
          continue
        }
        m.total+=dt*1000;m.now=Math.floor(m.total+1e-6)
        reach(m,m.now)
        // A player whose game nobody draws has left it.
        if(m.def.background&&!over(m.state.phase)&&!floors.has(m.def.id)&&inside(m)&&(m.alone+=dt)>=10)leave(m,'player')
        else if(floors.has(m.def.id))m.alone=0
        officiate(m)
        rotate(m,dt*1000)
        // At most ten seconds of a game are lost with the page.
        if(!over(m.state.phase)&&m.now-(m.mark?.state.at??0)>=mark){m.mark=image(m);dirty=true}
      }
      if(unsaved.size&&!dirty&&(retry-=dt)<=0)dirty=true
      if(dirty&&!more){
        dirty=false
        if(options.checkpoint?.()!==false){unsaved.clear();failures=0}
        // A second at first, and at most a minute where nothing can be saved at all.
        retry=Math.min(60,2**failures++)
      }
    },
    save():Saved{
      const matches=[...waiting.values(),...[...live.values()].filter(m=>!over(m.state.phase)).map(m=>
        // Its list gives the same game again. Only those who looked on are not in it.
        m.mark?m.list&&m.people&&Object.keys(m.people.saw).length?{...m.mark,people:m.people}:m.mark:image(m))]
      const encoder=new TextEncoder(),size=(v:unknown)=>encoder.encode(JSON.stringify(v)).length+1
      // Old results go first. The tables have their own receipts.
      const books=Object.fromEntries([...courts].map(([id,b])=>[id,host?.saveBook?.(id)??b] as const)
        .filter(([,b])=>JSON.stringify(b)!==JSON.stringify(fresh())))
      const extra={...(Object.keys(books).length?{courts:books}:{}),...(leagues.size?{leagues:[...leagues.values()]}:{}),...(seen?{calendar:seen}:{}),...(due.length?{due}:{}),...(mine.length?{mine}:{})}
      let room=bytes-size(matches)-size(extra)-40,from=finals.length
      while(from>0&&finals.length-from<kept){
        const f=finals[from-1];let n=sized.get(f)
        if(n===undefined)sized.set(f,n=size(f))
        room-=n
        if(room<0)break
        from--
      }
      if(from)finals=finals.slice(from)
      // Delivery removes one receipt at a time. Keep the same byte budget
      // and key order, but only copy the list of immutable receipts when
      // saving the rest of the queue after each successful delivery.
      if(extra.due)extra.due=[]
      const snapshot=structuredClone({matches,...extra})
      if(snapshot.due)snapshot.due=due.slice()
      return {...snapshot,finals:[...finals]}
    },
    stop(){drivers.clear();stopped=true;listeners.clear();recipients=undefined;queue.length=0;live.clear();waiting.clear()}
  }
}
