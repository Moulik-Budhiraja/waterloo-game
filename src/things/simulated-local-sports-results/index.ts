import {random} from '../../geo.ts'
import {seed} from '../resident-model/index.ts'
import {boundary,freeze} from '../game-clock/calendar.ts'
import {elsewhere,placeOf,squad,createCalendar} from '../sports-rules/fixtures.ts'
import {grounds} from '../sports-rules/grounds.ts'
import {createSurfaces} from '../sports-rules/surfaces.ts'
import {table} from '../sports-rules/league.ts'
import {advance,cross,gather,initial,names as sideNames,next as due,over,pass,reduce,resume,suspend,type Pair,type Side} from '../sports-rules/families.ts'
import {playOn,type Step} from '../sports-rules/model.ts'
import {newShifts} from '../sports-rules/bench.ts'
import type {Competition,Desk,Final,MatchDef,Outcome,PlayEvent,Row as Basic,SportsRules,State,Status} from '../sports-rules/index.ts'
import {edition,league,matches,matchId,category,validate,type Filter,type Fixture} from './edition.ts'
import {hockeyTimeline,modelVersion,owner,profiles,rating} from './profiles.ts'
import {formats,divisionOf,conferenceOf} from './formats.ts'
import {form,rank,share,type Decision,type Played,type Row} from './standings.ts'
import {days,hosts,pairings,rested,type Series} from './postseason.ts'
import {createFeed,validFeed,type Change,type Full,type Saved as FeedSave} from './feed.ts'
import {createSky,dateOf,type Edge,type Weather} from './sky.ts'
import {longest,pack,plain,stretches,unpack,validEntry,validRates,type Entry,type Mark,type Rates,type Segment} from './tape.ts'
import {describe,type Channel,type Report} from './report.ts'
export type {Change,Full,Row,Report,Channel}

type RecordRow=[string,number,number,number,Final['winner'],Final['phase'],boolean,number]
/** What a final's score does not say: that a shootout decided it, which sides were too few, and the rally points. */
type Note=Readonly<{shootout?:true,short?:readonly Side[],absent?:readonly Side[],totals?:readonly [number,number]}>
/** What became of a fixture since the edition: its attempt, how far its revisions have moved on, and a new date or state. */
type Ledger={attempt:number,offset:number,status?:string,reason?:string,date?:string,minute?:number,start?:number
  voided?:readonly Voided[],before?:readonly Before[]}
/** What a fixture was until an instant: its day and state, and how far its revisions had moved on. */
type Before=Readonly<{until:number,offset:number,fixture:Pick<Fixture,'status'|'reason'|'date'|'minute'|'start'>}>
/** An attempt that was stopped for good, with everything in it. */
type Voided=Before&Readonly<{attempt:number,final:Final,note:Note,size:number,tape:readonly Entry[],seen?:Attendance}>
/** A final that a correction replaced: until when it stood, the play it went wrong at, and everything from there on. */
type Version={until:number,final:Final,note:Note,from:number,tail:readonly Entry[],offset:number,receipt:string,reason:string,source:string}
type Hold={cause:'storm'|'danger'|'operator',since:number,reason?:string
  /** It had not begun. */
  early?:true
  /** The league stopped it, and not whoever runs the ground. */
  league?:true}
type Look=readonly [revision:number,instant:number]
export type Attendance=Readonly<{first:Look,last:Look}>
type Shelf=readonly [id:string,champion:string|null,rows:readonly Row[],ended?:number]
/** The pairings of a season, those that a correction took back, and since when the league has to decide. */
type Bracket={series:Series[],gone?:readonly Readonly<{series:Series,until:number}>[],disputed?:string,since?:number}
export type Save={version:1,fingerprint:string,seed:number,cursor:number,model:number,finals:RecordRow[],inputs:[string,Rates][],aliases:[string,string][]
  /** Everything below came with the second milestone. */
  through?:number,notes?:[string,Note][],tapes?:[string,readonly Entry[]][],ledger?:[string,Ledger][],versions?:[string,readonly Version[]][],
  receipts?:string[],attended?:[string,Attendance][],holds?:[string,Hold][],brackets?:[string,Bracket][],shelf?:Shelf[],sky?:readonly Edge[],feed?:FeedSave}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const rows=(v:unknown,fn:(x:unknown)=>boolean)=>v===undefined||Array.isArray(v)&&v.every(p=>Array.isArray(p)&&p.length>=2&&typeof p[0]==='string'&&fn(p[1]))
const whole=(...v:unknown[])=>v.every(Number.isSafeInteger)
const words=(...v:unknown[])=>v.every(x=>x===undefined||typeof x==='string')
const validFinal=(f:unknown)=>object(f)&&typeof f.id==='string'&&whole(f.start,f.at)&&over(f.phase as State['phase'])&&Array.isArray(f.score)&&f.score.length===2&&whole(...f.score)
const validLook=(a:unknown)=>object(a)&&[a.first,a.last].every(l=>Array.isArray(l)&&l.length===2&&whole(...l))
const validBefore=(v:unknown)=>object(v)&&whole(v.until,v.offset)&&object(v.fixture)&&typeof v.fixture.status==='string'&&typeof v.fixture.date==='string'&&words(v.fixture.reason)&&
  whole(v.fixture.minute,v.fixture.start)
const validVoided=(v:unknown)=>object(v)&&validBefore(v)&&whole(v.attempt,v.size)&&validFinal(v.final)&&object(v.note)&&Array.isArray(v.tape)&&v.tape.every(validEntry)&&(v.seen===undefined||validLook(v.seen))
const validSeries=(x:unknown)=>object(x)&&whole(x.slot,x.round,x.best)&&[x.high,x.low,x.first].every(y=>typeof y==='string')&&Array.isArray(x.after)&&(x.known===undefined||whole(x.known))
export function accepts(value:unknown):value is Save{
  const v=value as Save
  return !!v&&v.version===1&&v.model===modelVersion&&typeof v.fingerprint==='string'&&/^[0-9a-f]{64}$/.test(v.fingerprint)&&Number.isSafeInteger(v.seed)&&Number.isSafeInteger(v.cursor)&&
    Array.isArray(v.finals)&&v.finals.every(r=>Array.isArray(r)&&r.length===8&&typeof r[0]==='string'&&[r[1],r[2],r[3],r[7]].every(Number.isSafeInteger)&&
      r[2]>=0&&r[3]>=0&&r[7]>=0&&typeof r[6]==='boolean'&&over(r[5])&&[null,'a','b','draw'].includes(r[4]))&&
    Array.isArray(v.inputs)&&v.inputs.every(pair=>Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string'&&validRates(pair[1]))&&
    Array.isArray(v.aliases)&&v.aliases.every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'))&&
    (v.through===undefined||whole(v.through))&&rows(v.notes,object)&&rows(v.tapes,t=>Array.isArray(t)&&t.every(validEntry))&&
    rows(v.ledger,l=>object(l)&&whole(l.attempt,l.offset)&&Number(l.attempt)>0&&Number(l.offset)>=0&&words(l.status,l.reason,l.date)&&[l.minute,l.start].every(n=>n===undefined||whole(n))&&
      [l.voided,l.before].every(x=>x===undefined||Array.isArray(x)))&&
    rows(v.versions,l=>Array.isArray(l)&&l.every(x=>object(x)&&whole(x.until,x.from,x.offset)&&validFinal(x.final)&&object(x.note)&&Array.isArray(x.tail)&&x.tail.every(validEntry)&&typeof x.receipt==='string'))&&
    (v.receipts===undefined||Array.isArray(v.receipts)&&v.receipts.every(r=>typeof r==='string'))&&
    rows(v.attended,validLook)&&
    rows(v.holds,h=>object(h)&&whole(h.since)&&['storm','danger','operator'].includes(h.cause as string))&&
    rows(v.brackets,b=>object(b)&&Array.isArray(b.series)&&b.series.every(validSeries)&&(b.since===undefined||whole(b.since))&&
      (b.gone===undefined||Array.isArray(b.gone)&&b.gone.every(x=>object(x)&&whole(x.until)&&validSeries(x.series))))&&
    (v.shelf===undefined||Array.isArray(v.shelf)&&v.shelf.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&Array.isArray(x[2])&&(x.length===3||x.length===4&&whole(x[3]))))&&
    (v.sky===undefined||Array.isArray(v.sky)&&v.sky.every(x=>Array.isArray(x)&&whole(x[0])&&typeof x[1]==='boolean'))&&(v.feed===undefined||validFeed(v.feed))
}

/** What a league or a ground's operator decides. `expected` is the revision it was decided on. */
export type Amendment=Readonly<{provider:string,receipt:string,expected:number,id:string,reason:string,source?:string}&(
  {action:'move'|'replay',date:string,minute:number}|{action:'postpone'|'cancel'|'suspend'|'resume'|'abandon'}|{action:'forfeit',side:Side}|
  /** The play that should have been recorded in place of one. The rules work out the score again. */
  {action:'correct',serial:number,event:Readonly<Pick<PlayEvent,'kind'|'actor'|'target'|'data'>>})>
export type Gate=Readonly<{
  /** Somebody is where a game can be watched from. Before the start it counts once play begins with them still there. */
  admission(match:string,person:string):boolean
  departure(match:string,person:string):boolean
  closure(reason:string):boolean
  clearance():boolean}>
/** Whoever runs a ground. Their closures take the place of the storm rule. */
export type Venue=Readonly<{venue:string,connect(gate:Gate):void|(()=>void)}>
const scoring=(s:State)=>[s.score.a,s.score.b] as const
const when=(a:{at:number,id:string},b:{at:number,id:string})=>a.at-b.at||a.id.localeCompare(b.id)
const calendar=createCalendar({rows:[],skill:()=>50}),land=createSurfaces(grounds)
export const roofed=(place:MatchDef['place'])=>land.under(place).some(s=>s.room)
const repeat=/(\/replay)+$/
/** Grounds in the two cities that are not on the map. */
const parks=/^(Jack Couch Park|Bechtel Park|Hillside)/
const plays=['scheduled','provisional','delayed'],day=86400000
export function createResults(sports:SportsRules,now:()=>number,options:{
  rows?:readonly Fixture[],saved?:Save,seed?:number,equal?:boolean,intervene?:Competition['intervene'],fit?:(id:string)=>boolean
  weather?:Weather
  /** Whether the player, to whom a match is in sight, is on its level or in the open with it. */
  level?:(place:MatchDef['place'])=>boolean
  /** Dice for a replay in which only the events it is fed may score. */
  quiet?:()=>()=>number
}={}){
  const draw=options.rows??edition.games
  validate(draw)
  const saved=options.saved,world=saved?.seed??options.seed??12345
  const byId=new Map<string,Fixture>(),groups=new Map<string,Set<string>>(),aliases=new Map<string,string>()
  const logs=new Map<string,Mark[]>(),finals=new Map<string,Final>(),sizes=new Map<string,number>(),inputs=new Map<string,Rates>()
  const cache=new Map<string,ReturnType<typeof read>>()
  const recent=new Set<string>()
  const ledger=new Map<string,Ledger>(saved?.ledger??[]),versions=new Map<string,readonly Version[]>(saved?.versions??[])
  const notes=new Map<string,Note>(saved?.notes??[]),tapes=new Map<string,readonly Entry[]>(saved?.tapes??[])
  // At first only the last score was kept of them. One that cannot be read does not cost the rest of the record.
  for(const b of ledger.values()){
    if(b.voided)b.voided=b.voided.filter(validVoided)
    if(b.before)b.before=b.before.filter(validBefore)
  }
  const receipts=new Set<string>(saved?.receipts??[]),attended=new Map<string,Attendance>(saved?.attended??[])
  const holds=new Map<string,Hold>(saved?.holds??[]),brackets=new Map<string,Bracket>(saved?.brackets??[])
  const shelf=new Map((saved?.shelf??[]).map(s=>[s[0],s] as const))
  /** Finals of a save that did not say yet how they were decided. */
  const unsaid=new Set(saved&&!saved.notes?saved.finals.map(f=>f[0]):[])
  /** What is being played, the stretch of each script that is running, and what each ground is taken by. */
  const open=new Set<string>(),running=new Map<string,Segment>(),taken=new Map<string,string>(),queues=new Map<string,string[]>()
  const tables=new Map<string,number>(),touched=new Set<string>(),gates=new Map<string,Set<string>>()
  const venues=new Map<string,{owner:string,closed:string|null}>(),exempt=new Set<string>()
  const sky=createSky(options.weather,saved?.sky)
  // The model can reconstruct a completed, uninterrupted script. Retain
  // only the last few read histories, not every old lineup in the city.
  function trim(id:string){
    recent.add(id)
    if(recent.size<=12)return
    const first=recent.values().next().value!
    recent.delete(first);logs.delete(first)
  }
  const conflicts:{id:string,kept:string,rejected:string}[]=[]
  let cursor=saved?.cursor??now(),next=0,dirty=false,stopped=false,starts:{id:string,start:number}[]=[],listing:readonly Fixture[]|undefined
  /** How far the matches themselves have come, and what had been announced when this world was saved. */
  let through=saved?.through??saved?.cursor??-Infinity,plan:number|undefined,sight:string|null=null,desk:Desk|undefined
  const told=through
  /** A school game also goes by its day, and every day that it has had leads to it. */
  const names=(f:Fixture)=>{
    const b=ledger.get(f.id)
    return [f.id,f.row,matchId(f),...f.aliases,...[...b?.before??[],...b?.voided??[]].map(x=>matchId({...f,date:x.fixture.date}))]
  }
  function put(f:Fixture){
    for(const id of names(f))byId.set(id,f)
    listing=undefined;cache.delete(f.id)
    return f
  }
  function enter(f:Fixture){
    put(f)
    const l=league(f)
    if(!groups.has(l))groups.set(l,new Set())
    groups.get(l)!.add(f.id)
  }
  function revise(f:Fixture,patch:Partial<Fixture>){
    const old=byId.get(f.id)!
    byId.delete(matchId(old))
    return put(freeze({...old,...patch}))
  }
  /** Put a start among those to come. */
  function insert(id:string,start:number){
    let i=next
    while(i<starts.length&&(starts[i].start<start||starts[i].start===start&&starts[i].id<id))i++
    starts.splice(i,0,{id,start})
  }
  for(const f of draw)enter(f)
  const fixture=(id:string)=>byId.get(id)??byId.get(id.replace(repeat,''))??null
  const book=(id:string)=>{let b=ledger.get(id);if(!b)ledger.set(id,b={attempt:1,offset:0});return b}
  const attempt=(f:Fixture)=>ledger.get(f.id)?.attempt??1
  /** The match of an attempt, which is the present one unless another is asked for. */
  const current=(f:Fixture,n=attempt(f))=>matchId(f)+'/replay'.repeat(n-1)
  function alias(id:string,other:string){
    const f=fixture(id)
    if(!f||!other||byId.has(other)||stopped)return false
    revise(f,{aliases:[...f.aliases,other]})
    aliases.set(other,f.id);dirty=true
    return true
  }
  for(const [id,rates] of saved?.inputs??[])if(byId.has(id))inputs.set(id,rates)

  // ---- One match: its people, its dice and everything that has happened in it.
  function definition(id:string):MatchDef{
    const f=fixture(id)!,school=f.competition==='oua'
    const team=(t:string,i:number)=>({name:f.names[i],players:school?squad(t,f.sport,!i,options.fit):
      Array.from({length:f.competition==='ohl'?18:16},(_,j)=>'guest/'+t+'/'+f.sport+'/'+(j+1))})
    return {id:current(f),rules:f.rules,start:f.start,background:f.neutral?'neutral':'a',
      place:school?placeOf(f.venue,f.rules):elsewhere(f.competition==='ohl'?'hockey':'baseball'),
      sides:{a:team(f.home,0),b:team(f.away,1)}}
  }
  /** What a stretch of a game is worked out from. Each has dice of its own, so that a stop does not repeat the start. */
  function dice(f:Fixture,index:number,n=attempt(f)){
    const school=f.competition==='oua',prior=(team:string)=>options.equal?50:rating(edition.priors[f.competition+'/'+f.season+'/'+team])
    return {seed:school&&matchId(f)!==f.id?undefined:seed(JSON.stringify([world,f.id,n,modelVersion,...(index?[index]:[])])),
      ratings:school&&!options.equal?undefined:{a:prior(f.home),b:prior(f.away)},timeline:f.competition==='ohl'?hockeyTimeline:undefined,
      ...(options.quiet?{rng:options.quiet()}:{})}
  }
  function profile(id:string){
    const f=fixture(id)!
    return dice(f,logs.has(f.id)||tapes.has(f.id)?stretches(history(f)):0)
  }
  function run(f:Fixture,base:State,by:Segment,index:number,n=attempt(f)):Mark[]{
    const d=definition(f.id),r=sports.rules(f.rules)!,p=dice(f,index,n),rates=by.rates??inputs.get(f.id),steps:Step[]=[]
    const known=new Map(sideNames.flatMap(k=>d.sides[k].players.map((id,i)=>[id,rates?.[k][i]??p.ratings?.[k]??50] as const)))
    playOn(r,base,newShifts(),{rng:p.rng??random(p.seed??seed('sports-rules/'+current(f,n)+(base.at?'/'+base.at:''))),until:Infinity,home:f.neutral?null:'a',steps,
      forecast:true,rate:id=>known.get(id)??50,fit:id=>!base.out.includes(id)})
    const times=p.timeline?.(base,steps)
    return steps.map((s,i)=>({...s,at:by.world+(times?.[i]??s.at-by.from)}))
  }
  function opening(f:Fixture):Mark{
    const d=definition(f.id),r=sports.rules(f.rules)!
    const line=(k:Side)=>({active:d.sides[k].players.slice(0,r.players[1]),bench:d.sides[k].players.slice(r.players[1])})
    return {at:f.start,state:gather(r,initial({a:line('a'),b:line('b')},r),f.start,f.start)}
  }
  /** A game that was worked out again, if it is the one that was played. One that never began is only its end. */
  function proved(all:Mark[],final:Final,size:number|undefined){
    const log=size===1?all.slice(-1):all,last=log.at(-1)
    return last?.at===final.at&&last.state.score.a===final.score[0]&&last.state.score.b===final.score[1]&&log.length===size?log:[]
  }
  // Recover an unchanged historical script lazily. Never expose the suffix.
  function history(f:Fixture):Mark[]{
    let log=logs.get(f.id)
    if(log)return log
    const final=finals.get(f.id),tape=tapes.get(f.id)
    if(final?!sizes.get(f.id):!open.has(f.id))return []
    const first=opening(f)
    if(!final&&!tape){
      // The match was saved after the results were. What it stands at is all that is known.
      const s=sports.match(current(f))?.snapshot()
      if(s?.phase!=='suspended')return []
      const keys=Object.keys(first.state) as (keyof State)[]
      log=[first,{at:holds.get(f.id)?.since??through,state:{...Object.fromEntries(keys.map(k=>[k,s[k as keyof typeof s]])),at:s.instant} as State}]
    }else log=tape?unpack(sports.rules(f.rules)!,first,tape,(base,by,i)=>run(f,base,by,i))??[]:[first,...run(f,first.state,{from:first.state.at,world:f.start},0)]
    if(final){
      log=proved(log,final,sizes.get(f.id))
      if(!log.length)return []
      trim(f.id)
    }
    logs.set(f.id,log)
    return log
  }
  /** The attempt that counted at an instant, where the game has been booked again since. */
  const past=(f:Fixture,t:number)=>ledger.get(f.id)?.voided?.find(v=>t<v.until)
  /** The fixture as it was before that. */
  function booked(f:Fixture,v:Before|undefined):Fixture{
    if(!v)return f
    const {reason:_,...rest}=f
    return freeze({...rest,...v.fixture})
  }
  /** What has been changed since an instant: the day or state of a fixture, its attempt or its final, whichever came first. */
  function earlier(f:Fixture,t:number):Before|Version|undefined{
    const v=version(f,t),b=ledger.get(f.id)?.before?.find(b=>t<b.until)
    return b&&(!v||b.until<v.until)?b:v
  }
  /** The fixture as it stood at an instant. */
  function asOf(f:Fixture,t:number){
    const old=earlier(f,t)
    return old&&'fixture' in old?booked(f,old):f
  }
  /** Whether a playoff game had its pairing by then. */
  function drawn(f:Fixture,t:number){
    const s=f.series&&brackets.get(league(f))?.series.find(s=>s.slot===f.series!.slot)
    return !f.series||(s?s.known:f.start)<=t
  }
  /** What the game looked like at an instant, before whatever was corrected or played again later. */
  function logAt(f:Fixture,t:number){
    const v=past(f,t)
    if(v){
      const id=f.id+'/'+v.attempt,g=booked(f,v)
      let log=logs.get(id)
      if(!log){
        log=v.size?unpack(sports.rules(f.rules)!,opening(g),v.tape,(base,by,i)=>run(g,base,by,i,v.attempt))??[]:[]
        logs.set(id,log=proved(log,v.final,v.size));trim(id)
      }
      return log
    }
    let log=history(f)
    for(const v of [...versions.get(f.id)??[]].reverse()){
      if(t>=v.until||!log.length)break
      log=[...log.slice(0,v.from),...unpack(sports.rules(f.rules)!,log[v.from-1],v.tail,()=>[])!.slice(1)]
    }
    return log
  }
  const version=(f:Fixture,t:number)=>past(f,t)??versions.get(f.id)?.find(v=>t<v.until)
  function finalAt(f:Fixture,t:number){
    const final=version(f,t)?.final??finals.get(f.id)
    return final&&final.at<=t?final:null
  }
  const offsetAt=(f:Fixture,t:number)=>earlier(f,t)?.offset??ledger.get(f.id)?.offset??0
  /** How a final came about. Older saves do not say, so their games are looked at once. */
  function noteOf(f:Fixture,t=Infinity):Note{
    const old=version(f,t)
    if(old)return old.note
    if(unsaid.delete(f.id)&&(finals.get(f.id)?.overtime||f.sport.endsWith('volleyball')))remark(f,history(f).at(-1)?.state)
    return notes.get(f.id)??{}
  }
  function remark(f:Fixture,s:State|undefined){
    if(!s)return
    const absent=s.short.filter(k=>!s.line[k].active.length),sets=s.extra?.kind==='rally'&&f.sport.endsWith('volleyball')?s.extra.sets:undefined
    const note:Note={...(s.shootout?{shootout:true}:{}),...(s.short.length?{short:[...s.short]}:{}),...(absent.length?{absent}:{}),
      ...(sets?{totals:sets.reduce<[number,number]>(([a,b],x)=>[a+x[0],b+x[1]],[0,0])}:{})}
    if(Object.keys(note).length)notes.set(f.id,freeze(note));else notes.delete(f.id)
  }
  const decision=(final:Final,note:Note):Decision=>final.phase==='defaulted'||note.short?.length?'default':note.shootout?'shootout':final.overtime?'overtime':'regulation'

  // ---- Grounds, storms and whoever runs a venue.
  const outside=new Map<string,boolean>()
  /** Whether a storm over the cities reaches this ground. Nothing is known of the weather anywhere else. */
  function exposed(f:Fixture){
    let yes=outside.get(f.id)
    if(yes===undefined){
      const place=f.competition==='oua'?placeOf(f.venue,f.rules):undefined
      outside.set(f.id,yes=parks.test(f.venue)||place?.world==='waterloo'&&!roofed(place))
    }
    return yes&&!venues.has(f.venue)
  }
  /** A ground of the map, or the one that a league names. The schools only name a town, where just two legs between the same teams are sure to be in one place. */
  function ground(f:Fixture){
    const place=f.competition==='oua'?placeOf(f.venue,f.rules):undefined
    return place?.world==='waterloo'?[place.x,place.z].join():[f.competition,f.sport,f.venue,...f.competition==='oua'?[f.home,f.away].sort():[]].join('/')
  }
  const timing=({status,reason,date,minute,start}:Fixture)=>({status,...(reason?{reason}:{}),date,minute,start})
  function schedule(f:Fixture,patch:Partial<Fixture>,at=cursor){
    const b=book(f.id),fixture=timing(byId.get(f.id)!)
    // Of several changes at once only the first was ever seen, and an attempt that was stopped for good keeps its own.
    if(at>Math.max(...[b.before,b.voided].map(l=>l?.at(-1)?.until??-Infinity)))b.before=[...b.before??[],{until:at,offset:b.offset,fixture}].slice(-20)
    const next=revise(f,patch)
    b.offset++;b.status=next.status;b.reason=next.reason;b.date=next.date;b.minute=next.minute;b.start=next.start
    dirty=true
    feed.stage({type:'schedule',fixture:f.id,revision:revisionOf(next),instant:Math.max(cursor,0),receipt:f.id+'/schedule/'+b.offset})
    touched.add(f.id)
    return next
  }
  /** Let a game begin as soon as it may, if it is still waiting. */
  function free(id:string,at:number){
    const f=byId.get(id)
    if(finals.has(id)||open.has(id)||f?.status!=='delayed')return false
    const start=Math.max(at,f.start)
    if(start!==f.start)schedule(f,{start},at)
    insert(id,start)
    return true
  }
  /** Give a ground that nobody has to whoever has waited longest for it. */
  function admit(key:string,at:number){
    const queue=queues.get(key)??[]
    if(!taken.has(key))while(queue.length&&!free(queue.shift()!,at));
  }
  function hold(f:Fixture,cause:Hold['cause'],at:number,reason?:string,league?:true){
    holds.set(f.id,{cause,since:at,...(reason?{reason}:{}),...(league?{league}:{})});plan=undefined
    if(desk?.suspend(current(f),at)==='committed')return true
    holds.delete(f.id);exempt.add(f.id)
    return false
  }
  function release(f:Fixture,at:number){
    const h=holds.get(f.id)
    holds.delete(f.id);plan=undefined;dirty=true
    return h?.early?(free(f.id,at),true):desk?.resume(current(f),at)==='committed'
  }

  // ---- Everybody hears of a commit once it is whole.
  const feed=createFeed<NonNullable<ReturnType<typeof snapshot>>,Filter>(saved?.feed,{
    matches:(id,q)=>{const f=fixture(id);return !!f&&matches(f,q)},
    full:q=>({instant:cursor,games:list().filter(f=>f.start>cursor-3*day&&f.start<cursor+day&&matches(f,q)).map(f=>snapshot(f.id)!)})
  })
  const stageOf=(s:State)=>s.phase==='live'||s.phase==='dead'?'play/'+!!s.shootout:s.phase
  function announce(f:Fixture,at:number,was:State|undefined,state:State,n:number){
    if(at<=told)return
    const base=f.id+'/'+attempt(f)+'/',revision=n+(ledger.get(f.id)?.offset??0),play=base+n
    if(was&&(was.score.a!==state.score.a||was.score.b!==state.score.b))feed.stage({type:'play',fixture:f.id,revision,instant:at,receipt:play,play})
    if(!over(state.phase)&&(!was||stageOf(was)!==stageOf(state)||was.period!==state.period))feed.stage({type:'phase',fixture:f.id,revision,instant:at,receipt:base+'phase/'+n})
    touched.add(f.id)
  }
  function publish(f:Fixture,at:number){
    touched.delete(f.id)
    const revision=revisionOf(f)
    feed.stage({type:'publication',fixture:f.id,revision,instant:at,receipt:f.id+'/'+attempt(f)+'/revision/'+revision})
  }
  function flush(){
    for(const id of [...touched])publish(byId.get(id)!,cursor)
    feed.commit()
  }

  // ---- Finals and what follows from them.
  const counting=(f:Fixture)=>f.counts&&f.stage==='regular'
  const bump=(l:string)=>{const n=(tables.get(l)??0)+1;tables.set(l,n);return n}
  const same=(a:Final,b:Final)=>a.at===b.at&&a.score[0]===b.score[0]&&a.score[1]===b.score[1]
  function receipt(final:Final){
    const f=fixture(final.id)
    // A stopped attempt, a final that was corrected since and a season on the shelf have been dealt with.
    if(!f||stopped||(final.id.match(repeat)?.[0].length??0)/7!==attempt(f)-1||versions.get(f.id)?.some(v=>same(v.final,final))||
      shelf.has(league(f))&&!finals.has(f.id))return
    const earlier=finals.get(f.id)
    if(earlier){
      if(same(earlier,final))return
      // A match-owner receipt takes precedence over the read projection.
      // Between old reciprocal receipts, retain the home ground's record.
      const authored=final.id===current(f)
      conflicts.push({id:f.id,kept:authored?final.id:earlier.id,rejected:authored?earlier.id:final.id})
      if(!authored)return
    }
    const log=logs.get(f.id),kept=freeze({...final,id:current(f)}),{at}=final
    finals.set(f.id,kept)
    sizes.set(f.id,log?.length??0)
    if(log){
      remark(f,log.at(-1)!.state)
      if(log.length>1&&plain(log))tapes.delete(f.id)
      else{
        // An award before the start is kept as what it changed.
        const tape=pack(log.length>1?log:[opening(f),...log])
        if(JSON.stringify(tape).length<=longest)tapes.set(f.id,tape);else{tapes.delete(f.id);sizes.set(f.id,0)}
      }
      trim(f.id)
    }
    open.delete(f.id);running.delete(f.id);holds.delete(f.id);exempt.delete(f.id)
    plan=undefined;cache.delete(f.id);dirty=true;through=Math.max(through,at)
    if(here(f.id))witness(f.id,at)
    const key=ground(f)
    if(taken.get(key)===f.id){taken.delete(key);admit(key,at)}
    const base=f.id+'/'+attempt(f)+'/',revision=revisionOf(f),fresh=at>told
    if(fresh)feed.stage({type:'final',fixture:f.id,revision,instant:at,receipt:base+'final'})
    const counted=counting(f)&&kept.phase!=='abandoned',l=league(f),n=counted||f.series?bump(l):0
    if(fresh&&counted)feed.stage({type:'table',fixture:f.id,revision,instant:at,receipt:base+'table',league:l})
    if(fresh)publish(f,at)
    if(counted)shelve(f)
    follow(l,at)
    return counted?{league:l,revision:n}:undefined
  }
  /** Seasons before the last one keep their table, their champion and the games that somebody saw or that were put right. */
  function shelve(f:Fixture){
    for(const [l,ids] of groups){
      const [competition,sport,season]=l.split('/')
      if(competition!==f.competition||sport!==f.sport||Number(season)>f.season-2||shelf.has(l)||![...ids].some(id=>counting(byId.get(id)!)))continue
      shelf.set(l,freeze([l,championOf(l),standing(l,Infinity),Math.max(0,...[...ids].flatMap(id=>finals.get(id)?.at??[]))] as Shelf))
      for(const id of ids){
        for(const m of [sizes,inputs,tapes,logs,cache] as Map<string,unknown>[])m.delete(id)
        delete ledger.get(id)?.voided;delete ledger.get(id)?.before
        if(!attended.has(id)&&!versions.has(id)){finals.delete(id);notes.delete(id)}
      }
      brackets.delete(l)
    }
  }
  const played=new Map<string,{revision:number,rows:Played[]}>()
  /** The finals of one stage of a season as they stood at an instant, by when they ended. */
  function results(l:string,stage:string,t:number):readonly Played[]{
    const key=l+'/'+stage,revision=tables.get(l)??0
    let all=t>=cursor?played.get(key):undefined
    if(all?.revision!==revision){
      const rows=[...groups.get(l)??[]].flatMap(id=>{
        const f=byId.get(id)!,final=f.stage===stage&&(f.counts||f.series)?finalAt(f,t):null
        if(!final||final.phase==='abandoned')return []
        const {shootout:_,...note}=noteOf(f,t)
        return [{id,a:f.home,b:f.away,score:final.score,winner:final.winner,at:final.at,...(final.overtime?{overtime:true as const}:{}),...note,decision:decision(final,noteOf(f,t))}]
      }).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1))
      all={revision,rows}
      if(t>=cursor)played.set(key,all)
    }
    return all.rows
  }
  const ranked=new Map<string,{revision:number,rows:readonly Row[]}>()
  /** Of the other schools only the games against the two local ones are known, so that nobody's place among them means anything. */
  const partial=(competition:string)=>competition==='oua'
  /** What is kept of a season on the shelf. Nothing is known of it from before its end. */
  const kept=(l:string,t:number)=>{const s=shelf.get(l);return s&&(s[3]??-Infinity)<=t?s:undefined}
  /** The table of a regular season. A guest from another league is never in it. */
  function standing(l:string,t:number):readonly Row[]{
    if(shelf.has(l))return kept(l,t)?.[2]??[]
    const revision=tables.get(l)??0,old=ranked.get(l)
    if(t>=cursor&&old?.revision===revision)return old.rows
    const group=[...groups.get(l)??[]].map(id=>byId.get(id)!).filter(counting)
    if(!group.length)return []
    const names=new Map(group.flatMap(f=>[[f.home,f.names[0]],[f.away,f.names[1]]] as const)),name=(t:string)=>names.get(t)??t
    const games=results(l,'regular',t),format=formats[group[0].competition]
    let rows:readonly Row[]
    if(format)rows=rank([...names.keys()].filter(t=>!format.divisions||divisionOf(format,t)),games,format,name)
    else{
      const order=calendar.order(l)
      if(group[0].sport.endsWith('soccer'))order.worth={...order.worth,win:3}
      rows=table([...names.keys()],games,order).map(r=>{
        const mine=games.filter(g=>g.a===r.team||g.b===r.team),count=(how:Decision,won:boolean)=>mine.filter(g=>(g.decision===how||how==='regulation'&&g.decision==='default')&&
          (g.winner==='a'||g.winner==='b')&&g[g.winner]===r.team===won).length
        return {...r,name:name(r.team),rank:null,regulationWins:count('regulation',true),overtimeWins:count('overtime',true),shootoutWins:count('shootout',true),
          overtimeLosses:count('overtime',false),shootoutLosses:count('shootout',false),share:share(r.won,r.drawn,r.played),...(r.toss?{inferred:true as const}:{})}
      })
    }
    freeze(rows)
    if(t>=cursor)ranked.set(l,{revision,rows})
    return rows
  }
  /** A season is over once no game with a date is left. One that waits for a date leaves its table provisional. */
  function left(l:string,t=Infinity){
    let dated=0,undated=0
    for(const id of groups.get(l)??[]){
      const f=asOf(byId.get(id)!,t)
      if(!counting(f)||finalAt(f,t)||f.status==='cancelled')continue
      if(plays.includes(f.status))dated++;else undated++
    }
    return {dated,undated}
  }

  // ---- Playoffs follow from the table, one round after another.
  const games=(l:string,slot:number)=>[...groups.get(l)??[]].map(id=>byId.get(id)!).filter(f=>f.series?.slot===slot).sort((a,b)=>a.series!.game-b.series!.game)
  function wins(l:string,s:Series,t=Infinity){
    const won={high:0,low:0}
    for(const f of games(l,s.slot)){
      const final=finalAt(f,t),team=final?.winner==='a'?f.home:final?.winner==='b'?f.away:undefined
      if(team&&final!.phase!=='abandoned')won[team===s.high?'high':'low']++
    }
    return won
  }
  function winner(l:string,slot:number,t=Infinity){
    const s=brackets.get(l)?.series.find(s=>s.slot===slot)
    if(!s)return null
    const {high,low}=wins(l,s,t),need=(s.best+1)/2
    return high>=need?s.high:low>=need?s.low:null
  }
  const championOf=(l:string,t=Infinity)=>{
    const kind=formats[l.split('/')[0]]?.playoffs
    return kept(l,t)?.[1]??(kind?winner(l,kind==='ohl'?15:4,t):null)
  }
  const begun=(f:Fixture)=>finals.has(f.id)||open.has(f.id)
  function stageGames(l:string,s:Series){
    const [competition,sport,season]=l.split('/'),format=formats[competition],all=[...groups.get(l)!].map(id=>byId.get(id)!).filter(f=>f.stage==='regular')
    const home=(t:string)=>all.filter(f=>f.home===t),most=<T>(list:readonly T[])=>{
      const n=new Map<T,number>()
      for(const x of list)n.set(x,(n.get(x)??0)+1)
      return [...n].reduce<[T,number]|undefined>((b,x)=>b&&b[1]>=x[1]?b:x,undefined)?.[0]
    }
    const minute=most(home(s.high).map(f=>f.minute))??format.evening,host=(n:number)=>s.best===1||hosts[n]==='h'?s.high:s.low
    const venue=(t:string)=>most(home(t).map(f=>f.venue))??t,name=(t:string)=>all.map(f=>f.names[[f.home,f.away].indexOf(t)]).find(Boolean)??t
    const busy=new Set(list().filter(f=>f.status!=='cancelled'&&!(f.series?.slot===s.slot&&league(f)===l)).map(f=>f.venue+'/'+f.date))
    for(const [n,date] of days(s,(date,n)=>!busy.has(venue(host(n))+'/'+date)).entries()){
      const home=host(n),away=home===s.high?s.low:s.high,number=s.slot*10+n+1,start=boundary(date,minute)
      const f:Fixture=freeze({id:l+'/playoffs/'+number,row:[competition,season,'playoffs',number].join('-'),aliases:[],competition,season:Number(season),stage:'playoffs',sport,
        rules:format.rules!,home,away,names:[name(home),name(away)],venue:venue(home),neutral:false,counts:false,date,start,minute,scheduled:start,inferred:true,leg:1,
        status:'provisional',number,series:{slot:s.slot,round:s.round,game:n+1,best:s.best}})
      enter(f);restate(f)
      const row=byId.get(f.id)!
      if(!finals.has(f.id)&&plays.includes(row.status))insert(f.id,row.start)
    }
  }
  /** What was decided about a fixture before the save. */
  function restate(f:Fixture){
    const b=ledger.get(f.id)
    if(b?.status)revise(f,{status:b.status,reason:b.reason,date:b.date!,minute:b.minute!,start:b.start!})
  }
  /** When the last game ended that a pairing follows from. */
  const settled=(l:string,after:readonly number[])=>Math.max(...(after.length?after.flatMap(slot=>games(l,slot)):[...groups.get(l)!].map(id=>byId.get(id)!).filter(counting))
    .flatMap(f=>finals.get(f.id)?.at??[]))
  function follow(l:string,at:number){
    const format=formats[l.split('/')[0]]
    if(!format?.playoffs||shelf.has(l)||left(l).dated)return
    const rows=standing(l,Infinity),b:Bracket=brackets.get(l)??{series:[]},on=Math.max(at,through)
    if(!rows.length||b.disputed)return
    // The rest of a decided pairing is not played.
    for(const s of b.series)if(winner(l,s.slot))for(const f of games(l,s.slot))if(!begun(f)&&f.status!=='cancelled')schedule(f,{status:'cancelled',reason:'clinched'},on)
    const wanted=pairings(format,rows,slot=>winner(l,slot))
    for(const s of [...b.series]){
      const w=wanted.find(w=>w.slot===s.slot)
      if(w&&w.high===s.high&&w.low===s.low)continue
      const all=games(l,s.slot)
      if(all.some(begun)){
        // What was played stays. The league has to say who goes on.
        b.disputed=String(s.slot);b.since=on;dirty=true
        console.warn('sports results: playoff pairing',l,s.slot,'no longer follows from the table')
        return
      }
      b.series=b.series.filter(x=>x!==s);b.gone=[...b.gone??[],{series:s,until:on}]
      for(const f of all){for(const id of names(f))byId.delete(id);groups.get(l)!.delete(f.id);ledger.delete(f.id);cache.delete(f.id)}
      listing=undefined
    }
    for(const s of b.series){
      // A correction can open a pairing again. If a day has gone by meanwhile, the games left begin after a day of rest.
      const back=winner(l,s.slot)?[]:games(l,s.slot).filter(f=>!begun(f)&&f.status==='cancelled'&&f.reason==='clinched')
      const dates=back.some(f=>f.start<=at)?days({best:back.length,first:rested(dateOf(at))},()=>true):back.map(f=>f.date)
      for(const [i,f] of back.entries()){
        const date=dates[i],start=boundary(date,f.minute)
        schedule(f,{status:'provisional',reason:undefined,date,start},on);insert(f.id,start)
      }
    }
    for(const w of wanted){
      if(b.series.some(s=>s.slot===w.slot))continue
      const last=settled(l,w.after)
      if(last<0)continue
      // A decision can come later than the last of them.
      const known=Math.max(at,last),s:Series=freeze({...w,first:rested(dateOf(known)),known})
      b.series.push(s);brackets.set(l,b);dirty=true
      stageGames(l,s)
      if(at>told)for(const f of games(l,s.slot))feed.stage({type:'schedule',fixture:f.id,revision:0,instant:at,receipt:f.id+'/schedule/0'})
    }
  }

  // ---- Who was there.
  const here=(id:string)=>sight===id&&(options.level?.(definition(id).place)??true)||!!gates.get(id)?.size
  function witness(id:string,at:number){
    const f=byId.get(id)!,look:Look=[revisionOf(f,at),at],old=attended.get(id)
    attended.set(id,freeze({first:old?.first??look,last:look}));cache.delete(id);dirty=true
  }
  function sighted(id:string|null){
    const f=id===null?null:fixture(id),was=sight
    if(was&&was!==f?.id&&open.has(was)&&here(was))witness(was,cursor)
    sight=f?.id??null
    if(sight&&open.has(sight)&&here(sight))witness(sight,cursor)
  }

  const outcomes=(from:number,until:number,filter:Filter={},t=until)=>{
    if(until<from)throw RangeError('Inverted range')
    const out:Outcome[]=[]
    for(const key of finals.keys()){
      const g=byId.get(key)!,f=finalAt(g,Math.max(t,cursor))!
      if(!f||f.at<=from||f.at>until||f.phase==='abandoned'||!matches(g,filter))continue
      out.push(freeze({id:f.id,...(g.counts?{league:league(g)}:{}),sport:sports.rules(g.rules)?.sport??g.sport,rules:f.rules,at:f.at,
        teams:[g.home,g.away] as const,names:f.names,score:f.score,winner:f.winner,...(f.overtime?{overtime:true as const}:{})}))
    }
    return Object.freeze(out.sort(when))
  }
  const provider:Competition={
    owns:id=>byId.has(id)||groups.has(id)||repeat.test(id)&&!!fixture(id),
    canonical:id=>{const f=fixture(id);return f?current(f):id},
    definition,profile,receipt,results:outcomes,intervene:options.intervene,sighted,
    held:id=>{const f=fixture(id);return !!f&&(holds.get(f.id)?.cause==='operator'||!!venues.get(f.venue)?.closed)},
    attach(d){desk=d},
    archive:()=>[...finals.values()],
    recorded:id=>finals.get(fixture(id)?.id??''),
    due(until){
      if(until>cursor)cursor=until
      if(sky.look(until))plan=undefined
      const out=[]
      while(next<starts.length&&starts[next].start<=until){
        const {id,start}=starts[next++],f=byId.get(id)
        if(f&&f.start===start&&plays.includes(f.status)&&!finals.has(id)&&!shelf.has(league(f)))out.push({id:current(f),start})
      }
      if(next>1000){starts=starts.slice(next);next=0}
      return out
    },
    next(){
      if(plan!==undefined)return plan
      plan=Infinity
      for(const id of open)if(!holds.has(id)&&!exempt.has(id)&&exposed(byId.get(id)!)){plan=sky.state(through)?through:sky.change(through);break}
      for(const [id,h] of holds)if(h.cause!=='operator'&&!venues.get(byId.get(id)!.venue)?.closed)plan=Math.min(plan,Math.max(through,sky.clearance(h.since)))
      return plan
    },
    act(at){
      plan=undefined;through=Math.max(through,at);exempt.clear()
      if(sky.state(at))for(const id of [...open]){const f=byId.get(id)!;if(!holds.has(id)&&exposed(f))hold(f,'storm',at)}
      for(const [id,h] of [...holds]){
        const f=byId.get(id)!
        if(h.cause!=='operator'&&!venues.get(f.venue)?.closed&&sky.clearance(h.since)<=at)release(f,at)
      }
    },
    clear(id,at){
      const f=fixture(id)!,key=ground(f),other=taken.get(key),closed=venues.get(f.venue)?.closed
      through=Math.max(through,at)
      // A long skip asks for all its starts at once, and this one has been called off or moved since.
      if(!plays.includes(f.status)||f.start>at||finals.has(f.id))return false
      const wait=(reason:string)=>{if(f.status!=='delayed'||f.reason!==reason)schedule(f,{status:'delayed',reason},at);return false}
      if(closed){holds.set(f.id,{cause:'operator',since:at,early:true});return wait(closed)}
      if(other&&other!==f.id&&!finals.has(other)){
        const queue=queues.get(key)??[]
        if(!queue.includes(f.id))queues.set(key,[...queue,f.id])
        return wait('venue')
      }
      if(exposed(f)&&sky.state(at)){holds.set(f.id,{cause:'storm',since:at,early:true});plan=undefined;return wait('storm')}
      // What held up its start before a load does not any more.
      if(holds.get(f.id)?.early)holds.delete(f.id)
      taken.set(key,f.id)
      return true
    },
    inputs(id,rates,base,world){
      const f=fixture(id)!
      if(!logs.has(f.id)){const log=history(f);logs.set(f.id,log.length?log:[{at:world,state:base}])}
      open.add(f.id)
      if(f.competition==='oua'&&!options.equal&&!inputs.has(f.id))inputs.set(f.id,rates)
      const first=inputs.get(f.id)
      running.set(f.id,{from:base.at,world,...(first&&JSON.stringify(first)!==JSON.stringify(rates)?{rates}:{})})
    },
    reached(id,at,state,event,scripted){
      const f=fixture(id)!
      let log=logs.get(f.id)
      if(!log)logs.set(f.id,log=[...history(f)])
      const was=log.at(-1)?.state,by=scripted?running.get(f.id):undefined
      log.push({at,state,...(event?{event}:{}),...(by?{by}:{})});cache.delete(f.id)
      if(at>through)through=at
      if(log.length===1){
        dirty=true;open.add(f.id);plan=undefined
        // An award can reach a game that waits for another one to end.
        if(!taken.has(ground(f)))taken.set(ground(f),f.id)
        if(here(f.id))witness(f.id,at)
      }
      if(state.phase==='suspended'){
        // Somebody at the ground has stopped it. It waits like any other game that nobody there speaks for.
        if(!holds.has(f.id)){holds.set(f.id,{cause:'danger',since:at});plan=undefined}
        dirty=true
      }else if(was?.phase==='suspended'&&holds.delete(f.id)){plan=undefined;dirty=true}
      // What people do cannot be worked out again, and the dice of everything after it depend on it.
      if(!scripted)dirty=true
      announce(f,at,was,state,log.length)
    },
    table(id){return standing(id,Infinity).map((r,i)=>({...r,rank:partial(id.split('/')[0])?0:i+1})) as readonly Basic[]}
  }

  // ---- What was saved comes back before anything else is played.
  for(const [other,id] of saved?.aliases??[])alias(id,other)
  for(const f of draw)restate(f)
  for(const [id,at,a,b,winner,phase,overtime,size] of saved?.finals??[]){
    const f=fixture(id)
    if(!f&&!id.includes('/playoffs/'))continue
    const named=f?.names??['',''],rules=f?.rules??formats[id.split('/')[0]]?.rules??''
    finals.set(id,freeze({id:f?current(f):id,rules,start:f?.start??at,at,score:[a,b],names:[named[0],named[1]],winner,phase,...(overtime?{overtime:true}:{})} as Final))
    sizes.set(id,size)
  }
  for(const [l,b] of [...brackets]){
    if(!groups.has(l)){brackets.delete(l);continue}
    for(const s of b.series)stageGames(l,s)
    // At first a save did not say when they were decided.
    b.series=b.series.map(s=>freeze({...s,known:s.known??Math.max(0,settled(l,s.after))}))
  }
  for(const [id,final] of [...finals]){
    const f=byId.get(id)
    if(!f)finals.delete(id)
    else if(f.series)finals.set(id,freeze({...final,start:f.start,names:[f.names[0],f.names[1]] as const}))
  }
  starts=[...new Set(byId.values())].map(f=>({id:f.id,start:f.start})).sort((a,b)=>a.start-b.start||(a.id<b.id?-1:1))
  // The stretch that was being played is worked out again by its match.
  for(const [id,tape] of tapes)if(!finals.has(id)){
    if(tape.at(-1)?.[0]==='s')tapes.set(id,tape.slice(0,-1))
    open.add(id)
  }
  for(const [id,h] of holds)if(!byId.has(id))holds.delete(id);else if(!h.early)open.add(id)
  const remove=sports.bindCompetition(owner,provider)
  const off=profiles(sports)
  // An older save does not say which games were stopped, and a match can have been stopped after the results were saved.
  for(const {id,start} of starts)if(start<=now()&&!finals.has(id)&&sports.match(current(byId.get(id)!))?.snapshot().phase==='suspended')open.add(id)
  for(const id of [...open]){
    const m=sports.match(current(byId.get(id)!))?.snapshot()
    if(!m||over(m.phase)){open.delete(id);holds.delete(id);tapes.delete(id);logs.delete(id)}
    else{
      taken.set(ground(byId.get(id)!),id)
      if(m.phase==='suspended'){if(!holds.has(id))holds.set(id,{cause:'danger',since:cursor})}else holds.delete(id)
    }
  }
  // A season that ended before this milestone has its playoffs still to come, on the days on which they would have been.
  if(saved)for(const l of groups.keys())follow(l,-Infinity)

  function check(t:number){if(t>cursor||!Number.isSafeInteger(t))throw RangeError('Beyond committed time')}
  function revisionOf(f:Fixture,t=cursor){
    // A game that is over and stands as it is does not have to be played again to be counted.
    if(finals.has(f.id)&&finals.get(f.id)!.at<=t&&!version(f,t))return (sizes.get(f.id)||1)+(ledger.get(f.id)?.offset??0)
    const log=logAt(f,t),final=finalAt(f,t)
    let n=log.length
    while(n&&log[n-1].at>t)n--
    return (n||Number(!!final))+offsetAt(f,t)
  }
  function read(f:Fixture,t:number){
    const ended=finalAt(f,t)
    const log=logAt(f,t)
    let n=log.length
    while(n&&log[n-1].at>t)n--
    const mark=n?log[n-1]:undefined,s=mark?.state
    const live=!ended&&t===cursor&&t>=f.start?sports.match(current(f))?.snapshot():null
    const factor=f.competition==='ohl'&&s?.phase==='live'?1.9:1
    const state=live&&live.phase!=='planned'&&live.phase!=='gathering'?live:s&&!ended?pass(sports.rules(f.rules)!,s,s.at+Math.floor((t-mark!.at)/factor)):s
    const v=past(f,t),g=asOf(f,t),seen=v?v.seen:attended.get(f.id),put=versions.get(f.id),hold=v?undefined:holds.get(f.id),stop=hold&&hold.since<=t?hold:undefined
    // Whoever left later was still there.
    const there=!seen||seen.first[1]>t?null:seen.last[1]<=t?seen:{first:seen.first,last:seen.first}
    return freeze({fixture:g,attempt:v?.attempt??attempt(f),revision:(n||Number(!!ended))+offsetAt(f,t),instant:ended?.at??t,
      phase:ended?.phase??state?.phase??(shelf.has(league(f))&&f.start<t?'archived':g.status),score:ended?.score??(state?[state.score.a,state.score.b] as const:null),
      period:state?.period??null,remaining:state?.clock??null,extra:state?.extra??null,ball:state?.ball??null,line:state?.line??null,
      overtime:!!state?.overtime,shootout:state?.shootout??null,
      serial:n,winner:ended?.winner??null,decision:ended?ended.phase==='abandoned'?'abandoned' as const:decision(ended,noteOf(f,t)):null,
      reason:(state?.phase==='suspended'?stop?.reason??stop?.cause:undefined)??g.reason??null,
      corrected:!!ended&&!!put?.some(v=>v.until<=t),attended:!!there,attendance:there,provenance:f.row})
  }
  function snapshot(id:string,t=cursor){
    check(t)
    const f=fixture(id)
    if(!f||!drawn(f,t))return null
    // What was read last says nothing of a time before the game was put right.
    const old=t===cursor||!versions.has(f.id)?cache.get(f.id):undefined
    if(old&&(old.instant===t||finals.get(f.id)?.at===old.instant&&old.instant<=t))return old
    const row=read(f,t)
    if(t===cursor){
      if(cache.size>200)cache.clear()
      cache.set(f.id,row)
    }
    return row
  }
  function playsOf(id:string,after=0,t=cursor){
    check(t)
    const f=fixture(id)
    if(!f)return Object.freeze([])
    const log=logAt(f,t),put=versions.get(f.id)?.filter(v=>v.until<=t)??[],offset=offsetAt(f,t),n=past(f,t)?.attempt??attempt(f)
    return freeze(log.flatMap(({state,at,event},i)=>{
      // A play that was put right is another fact than the one before it.
      const again=put.filter(v=>v.from<=i).length
      return i<after||at>t?[]:[{id:f.id+'/'+n+'/'+(i+1)+(again?'/c'+again:''),serial:i+1,at,period:state.period,
        type:event?.kind??(i?state.phase:'start'),actor:event?.actor??null,before:i?scoring(log[i-1].state):[0,0] as const,after:scoring(state),revision:i+1+offset}]
    }))
  }
  function list(){return listing??=Object.freeze([...byId].flatMap(([id,f])=>id===f.id?[f]:[]).sort((a,b)=>a.start-b.start||(a.id<b.id?-1:1)))}

  // ---- Tables and teams for whoever asks.
  /** `ohl`, `oua/football`, or nothing where a competition has several sports and none is named. */
  function leagueOf(competition:string,season:number){
    if(competition.includes('/'))return groups.has(competition+'/'+season)?competition+'/'+season:null
    const all=[...groups.keys()].filter(l=>{const [c,,s]=l.split('/');return c===competition&&Number(s)===season})
    return all.length===1?all[0]:null
  }
  function bracket(l:string,t:number){
    const b=brackets.get(l),format=formats[l.split('/')[0]]
    if(!format?.playoffs)return {status:'unresolved' as const,gap:'No published playoff format',series:[],champion:null}
    // A pairing that was taken back has no games any more.
    const gone=(b?.gone??[]).filter(g=>t<g.until).map(g=>g.series),disputed=!!b?.disputed&&(b.since??-Infinity)<=t
    const series=[...b?.series??[],...gone].filter(s=>s.known<=t).sort((x,y)=>x.known-y.known||x.slot-y.slot)
      .map(s=>{const {known:_,...row}=s;return {...row,won:wins(l,s,t),winner:winner(l,s.slot,t),games:gone.includes(s)?[]:games(l,s.slot).map(f=>f.id)}})
    return {status:disputed?'disputed' as const:championOf(l,t)?'decided' as const:series.length?'playing' as const:'waiting' as const,
      ...(disputed?{gap:'The played pairing in slot '+b!.disputed+' no longer follows from the table'}:{}),series,champion:championOf(l,t)}
  }
  function standings(competition:string,season:number,stage='regular',t=cursor){
    check(t)
    const l=leagueOf(competition,season)
    if(!l)return null
    const format=formats[l.split('/')[0]],rest=left(l,t),rows=stage==='regular'?standing(l,t):[]
    return freeze({league:l,season,stage,instant:t,partial:partial(l.split('/')[0]),provisional:!kept(l,t)&&rest.dated+rest.undated>0,inferred:rows.some(r=>r.rank&&r.inferred),sources:format?.sources??[],rows,
      playoffs:bracket(l,t)})
  }
  function team(id:string,t=cursor){
    check(t)
    const [,competition,sport,year,key]=/^([^/]+)\/([^/]+)\/(?:(\d{4})\/)?([^/]+)$/.exec(id)??[]
    const mine=key?list().filter(f=>f.competition===competition&&f.sport===sport&&(f.home===key||f.away===key)&&(!year||f.season===Number(year))&&drawn(f,t))
      .map(f=>asOf(f,t)).sort((a,b)=>a.start-b.start||(a.id<b.id?-1:1)):[]
    if(!mine.length)return null
    const past=mine.filter(f=>f.start<=t),counted=past.filter(f=>f.counts||f.series),{season}=counted.at(-1)??past.at(-1)??mine[0]
    const l=[competition,sport,season].join('/'),rows=standing(l,t),at=rows.findIndex(r=>r.team===key),row=rows[at]??null,rest=left(l,t)
    // The playoffs begin with a clean sheet.
    const stage=past.some(f=>f.series&&f.season===season)?'playoffs':'regular',games=results(l,stage,t),own=form(key,games)
    const ended=past.flatMap(f=>{const final=finalAt(f,t);return final&&final.phase!=='abandoned'?[{f,final}]:[]}).sort((a,b)=>a.final.at-b.final.at||(a.f.id<b.f.id?-1:1))
    const name=(f:Fixture)=>f.names[f.home===key?0:1],format=formats[competition]
    return freeze({id:[competition,sport,key].join('/'),team:key,name:name(past.at(-1)??mine[0]),competition,sport,season,league:l,stage,instant:t,
      row,partial:partial(competition),rank:row?.rank??null,of:rows.length,division:row?.division??null,divisionRank:row?.divisionRank??null,divisionOf:rows.filter(r=>r.division&&r.division===row?.division).length,
      conference:conferenceOf(format,key)??null,...own,live:past.find(f=>!finalAt(f,t)&&(t===cursor?open.has(f.id):logAt(f,t)[0]?.at<=t))?.id??null,previous:ended.length?read(byId.get(ended.at(-1)!.f.id)!,t):null,
      next:mine.find(f=>f.start>t&&plays.includes(f.status))??null,provisional:!kept(l,t)&&rest.dated+rest.undated>0,inferred:!!row?.rank&&!!row.inferred})
  }
  function report(id:string,channel:Channel,t=cursor):Report|null{
    check(t)
    const f=fixture(id)
    return f&&drawn(f,t)?describe(channel,read(f,t),read(f,cursor),playsOf(id,0,t).at(-1)?.id??null,sports.rules(f.rules)!,t,cursor):null
  }

  // ---- Decisions of a league or of whoever runs a ground.
  /** Work the game out again with another play in the place of one. Nothing if the rules or what came after do not allow it. */
  function rerun(f:Fixture,log:readonly Mark[],i:number,event:NonNullable<Mark['event']>):Mark[]|null{
    const r=sports.rules(f.rules)!,out=log.slice(0,i)
    let s=log[i-1].state
    for(let j=i;j<log.length;j++){
      const m=log[j],to=m.state.at,e=j===i?event:m.event
      if(over(s.phase))return null
      if(e){
        const x=reduce(r,advance(r,s,to).state,{source:owner,serial:1,instant:to,...e})
        if(typeof x==='string')return null
        s=x
      }else if(m.state.phase==='suspended'||s.phase==='suspended'){
        const x=s.phase==='suspended'?resume(s):suspend(pass(r,s,to),m.state.limit!-to)
        if(typeof x==='string')return null
        s=x
      }else s=due(r,s)===to?cross(r,pass(r,s,to)):{...pass(r,s,to),line:m.state.line}
      out.push({at:m.at,state:s,...(e?{event:e}:{})})
    }
    return s.phase==='final'?out:null
  }
  function correct(f:Fixture,a:Amendment&{action:'correct'}):Status{
    const old=finals.get(f.id),log=history(f),b=book(f.id),i=a.serial-1,l=league(f)
    if(!old||old.phase==='abandoned'||shelf.has(l))return 'late'
    if(!Number.isSafeInteger(i)||i<1||!log[i]?.event)return 'invalid'
    const again=rerun(f,log,i,a.event)
    if(!again||JSON.stringify(again[i].state)===JSON.stringify(log[i].state))return 'invalid'
    const s=again.at(-1)!.state,{overtime:_,...rest}=old
    versions.set(f.id,[...versions.get(f.id)??[],{until:cursor,final:old,note:noteOf(f),from:i,tail:pack(log.slice(i-1).map(({by:_,...m})=>m)),offset:b.offset,
      receipt:a.receipt,reason:a.reason,source:a.source??a.provider}])
    b.offset+=1+Math.max(0,log.length-again.length)
    finals.set(f.id,freeze({...rest,score:[s.score.a,s.score.b] as const,winner:s.winner,...(s.overtime||s.shootout?{overtime:true as const}:{})}))
    sizes.set(f.id,again.length);logs.set(f.id,again);tapes.set(f.id,pack(again));remark(f,s);cache.clear()
    const n=versions.get(f.id)!.length,base=f.id+'/'+attempt(f)+'/',revision=revisionOf(f),changed=counting(f)
    const count=bump(l)
    feed.stage({type:'correction',fixture:f.id,revision,instant:cursor,receipt:base+'correction/'+n,play:f.id+'/'+attempt(f)+'/'+a.serial+'/c'+n})
    if(changed)feed.stage({type:'table',fixture:f.id,revision,instant:cursor,receipt:base+'table/'+n,league:l})
    publish(f,cursor)
    follow(l,cursor)
    if(changed)desk?.table(l,count,cursor)
    return 'committed'
  }
  function decide(f:Fixture,a:Amendment):Status{
    const final=finals.get(f.id),playing=open.has(f.id)
    switch(a.action){
      case 'correct':return correct(f,a)
      case 'move':case 'postpone':case 'cancel':{
        if(final||playing)return 'late'
        let to:Partial<Fixture>={status:a.action==='cancel'?'cancelled':'postponed'}
        if(a.action==='move'){
          const start=boundary(a.date,a.minute)
          if(start<=cursor)return 'late'
          to={date:a.date,minute:a.minute,start,status:f.inferred?'provisional':'scheduled'}
        }
        // It was to have the ground as soon as the storm or the closure was over, or has just been given it.
        const first=holds.delete(f.id)||f.status==='delayed'&&![...queues.values()].some(ids=>ids.includes(f.id))
        for(const [key,ids] of queues)queues.set(key,ids.filter(id=>id!==f.id))
        if(first)admit(ground(f),cursor)
        const row=schedule(f,{...to,reason:a.reason})
        if(a.action==='move')insert(f.id,row.start)
        else follow(league(f),cursor)
        return 'committed'
      }
      case 'suspend':return !playing?final?'late':'invalid':holds.has(f.id)?'duplicate':hold(f,'operator',cursor,a.reason,true)?'committed':'invalid'
      case 'resume':return !playing||!holds.has(f.id)?final?'late':'invalid':venues.get(f.venue)?.closed?'invalid':release(f,cursor)?'committed':'invalid'
      case 'abandon':return !playing?final?'late':'invalid':desk!.abandon(current(f),cursor)
      case 'forfeit':return final?'late':!['a','b'].includes(a.side)||f.start>cursor+day?'invalid':desk!.forfeit(current(f),a.side,cursor)
      case 'replay':{
        const start=boundary(a.date,a.minute),b=book(f.id)
        if(final?.phase!=='abandoned'||start<=cursor)return final||playing?'late':'invalid'
        const tape=tapes.get(f.id),rates=inputs.get(f.id)??null,seen=attended.get(f.id)
        const all:Voided[]=[...b.voided??[],{until:cursor,attempt:b.attempt,offset:b.offset,fixture:timing(f),final,note:noteOf(f),
          size:tape?sizes.get(f.id)??0:0,tape:(tape??[]).map(e=>e[0]==='s'?['s',e[1],e[2],e[3],e[4]??rates] as const:e),...(seen?{seen}:{})}]
        // As much is kept of all of them as of one game that was played by hand. The first go first.
        while(all.length>1&&JSON.stringify(all).length>longest)all.shift()
        b.voided=all
        b.offset+=Math.max(1,sizes.get(f.id)??0);b.attempt++
        for(const m of [finals,sizes,tapes,logs,notes,attended,inputs] as Map<string,unknown>[])m.delete(f.id)
        // It is not an old game any more.
        recent.delete(f.id)
        schedule(f,{date:a.date,minute:a.minute,start,status:'scheduled',reason:a.reason})
        insert(f.id,start)
        return 'committed'
      }
    }
  }
  /** Nothing that only shows results may call this. Every decision counts once, and only against the revision it was made on. */
  function amend(a:Amendment):{status:Status,revision:number}{
    const f=typeof a?.id==='string'?fixture(a.id):null
    if(stopped||!f)return {status:stopped?'disposed':'invalid',revision:0}
    const was=revisionOf(f),answer=(status:Status)=>({status,revision:revisionOf(f)})
    if(![a.provider,a.receipt,a.reason].every(s=>typeof s==='string'&&s.trim()))return answer('invalid')
    if(receipts.has(a.receipt))return answer('duplicate')
    if(a.expected!==was)return answer('stale')
    let status:Status
    try{status=decide(f,a)}catch(error){if(error instanceof RangeError)return answer('invalid');throw error}
    if(status==='committed'){receipts.add(a.receipt);dirty=true;flush()}
    return answer(status)
  }
  function bindVenue(name:string,{venue,connect}:Venue){
    if(stopped||typeof name!=='string'||!name.trim()||typeof venue!=='string'||!venue||venues.has(venue)||[...venues.values()].some(v=>v.owner===name))throw Error('Venue unavailable '+venue)
    const mine={owner:name,closed:null as string|null},gate=name+'/gate'
    venues.set(venue,mine);outside.clear();plan=undefined
    const live=()=>!stopped&&venues.get(venue)===mine,at=(id:string)=>{const f=live()?fixture(id):null;return f?.venue===venue?f:null}
    /** The games that wait for this ground to open. Those that the league has stopped do not. */
    const shut=()=>[...holds].filter(([id,h])=>h.cause==='operator'&&!h.league&&byId.get(id)!.venue===venue)
    function departure(id:string,person:string){
      const f=at(id)
      if(!f)return false
      if(person!=='player')return true
      const all=gates.get(f.id)
      if(!all?.has(gate))return false
      if(open.has(f.id))witness(f.id,cursor)
      all.delete(gate)
      return true
    }
    const stop=connect(Object.freeze({
      admission(id,person){
        const f=at(id)
        if(!f||finals.has(f.id))return false
        if(person!=='player')return true
        gates.set(f.id,(gates.get(f.id)??new Set()).add(gate))
        if(open.has(f.id))witness(f.id,cursor)
        return true
      },
      departure,
      closure(reason){
        if(!live()||mine.closed||!reason?.trim())return false
        mine.closed=reason
        for(const id of [...open]){const f=byId.get(id)!;if(f.venue===venue&&!holds.has(id))hold(f,'operator',cursor,reason)}
        dirty=true;flush()
        return true
      },
      clearance(){
        // A ground that was closed before a load is not known to be closed any more, but its games still wait.
        if(!live()||!mine.closed&&!shut().length)return false
        mine.closed=null
        for(const [id] of shut())release(byId.get(id)!,cursor)
        flush()
        return true
      }
    } satisfies Gate))
    return ()=>{
      if(!live())return
      for(const [id,all] of gates)if(all.has(gate))departure(id,'player')
      venues.delete(venue);outside.clear();plan=undefined
      // Nobody is left to clear the ground, so the game waits like one that nobody speaks for.
      for(const [id,h] of shut()){holds.set(id,{...h,cause:'danger',since:cursor});dirty=true}
      stop?.()
    }
  }
  const service={
    edition:()=>freeze({version:1,fingerprint:edition.fingerprint,coverage:edition.coverage,audit:'/assets/things/'+owner+'/audit.json',fixtures:list().length,conflicts:[...conflicts],
      unresolved:[...list().filter(f=>!plays.includes(f.status)&&f.status!=='cancelled').map(f=>({id:f.id,gap:f.status})),
        ...[...brackets].flatMap(([id,b])=>b.disputed?[{id,gap:'disputed playoffs'}]:[])]}),
    fixture,snapshot,plays:playsOf,standings,team,report,bindVenue,
    schedule(from:number,until:number,filter:Filter={}){
      if(until<from)throw RangeError('Inverted range')
      return Object.freeze(list().filter(g=>g.start>=from&&g.start<until&&matches(g,filter)))
    },
    results(from:number,until:number,q?:Filter){check(until);return freeze(outcomes(from,until,q).map(r=>({...r,id:fixture(r.id)!.id})))},
    subscribe:(name:string,filter:Filter,after:number|null,fn:(change:Change|Full<NonNullable<ReturnType<typeof snapshot>>>)=>void)=>feed.subscribe(name,filter,after,fn),
    ack:feed.ack,
    now:()=>cursor,
    /** The number of the latest change. */
    sequence:()=>feed.sequence,
    category
  }
  function save():Save{
    const live=[...open].flatMap(id=>{
      const log=logs.get(id),tape=log?plain(log)?undefined:pack(log):tapes.get(id)
      return tape?[[id,tape] as [string,readonly Entry[]]]:[]
    })
    return {version:1,fingerprint:edition.fingerprint,seed:world,cursor,model:modelVersion,aliases:[...aliases],inputs:[...inputs],
      finals:[...finals].map(([id,f])=>[id,f.at,...f.score,f.winner,f.phase,!!f.overtime,sizes.get(id)??0]),
      through:Math.max(through,Number.MIN_SAFE_INTEGER),notes:[...notes],tapes:[...[...tapes].filter(([id])=>finals.has(id)),...live],ledger:[...ledger],versions:[...versions],receipts:[...receipts],
      attended:[...attended],holds:[...holds],brackets:[...brackets],shelf:[...shelf.values()],sky:sky.save(),feed:feed.save()}
  }
  return {service,save,alias,amend,update(checkpoint:()=>boolean){
    if(stopped)return
    through=Math.max(through,cursor)
    if(sight&&open.has(sight)&&!attended.has(sight)&&here(sight))witness(sight,cursor)
    flush()
    if(dirty)dirty=!checkpoint()
  },stop(){
    if(stopped)return
    for(const id of [...gates.keys()])gates.delete(id)
    stopped=true
    feed.stop()
    for(const release of off.reverse())release()
    remove();logs.clear();cache.clear()
  }}
}
