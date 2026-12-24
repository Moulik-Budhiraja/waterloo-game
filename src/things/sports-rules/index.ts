import {freeze,exact} from '../localized-text-system/catalogue.ts'
import {rulesets,valid,dated,type Ruleset} from './rulesets.ts'
import {initial,advance,next,reduce,order,over,pass,pastHalf,gather,suspend,resume,reopened,without,shorten,names,phases,kinds,
  other,replay,forfeit,
  type State,type Grade,type Side,type Pair,type Line,type PlayEvent,type Phase} from './families.ts'
import {fresh,validBook,type Book} from './queue.ts'
import type {SkillKey} from './skills.ts'
import {random} from '../../geo.ts'
import {seed} from '../resident-model/index.ts'
import {accepts as admits,add as grieve,bounds,callsIt,calm,fade,grade,grief,judge,stage,validTemper,type Contact,type Official,type Temper} from './officials.ts'
import {allowed,benchOf,changed,exchange,following,longest,newShifts,turns,type Fit,type Shifts} from './bench.ts'
import {modelled,playOn,strength,type Step} from './model.ts'
import {clean,rating,validCards,window as rates,type Cards} from './spirit.ts'
export type {Ruleset,State,Side,PlayEvent,Phase}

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
export type Notice=Readonly<{type:'opened'|'score'|'foul'|'argument'|'period'|'substitution'|'suspended'|'final',match:string,instant:number,revision:number}>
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
}
export type Answer='heard'|'technical'|'out'|'ignored'
/** A finished game as it is kept. */
export type Final=Readonly<{id:string,rules:string,start:number,at:number,phase:Phase,score:readonly [number,number],
  names:readonly [string,string],winner:State['winner']
  /** The two spirit ratings of a campus game. */
  spirit?:readonly [number,number]}>
export interface SportsRules {
  rules(id:string):Ruleset|null
  /** Add a row for as long as its owner lives. Throws when the row is malformed or its ID is taken. */
  define(owner:string,row:Ruleset):()=>void
  open(owner:string,def:MatchDef):{status:Status,id:string}
  match(id:string):Match|null
  /** Matches within so many metres of their boundary, nearest first. */
  near(world:string,x:number,y:number,z:number,metres:number):Match[]
  finals():readonly Final[]
  subscribe(owner:string,fn:(e:Notice)=>void):()=>void
  /** How good somebody is at a sport, or how quick they are, from 0 to 100. */
  skill(person:string,key:SkillKey):number
}
/** A match that goes on by itself is kept as the state its list of events began from. The list itself can be made again. */
type Origin={from:number,world:number,rates:Pair<number[]>}
type Record_={def:MatchDef,serials:Record<string,number>,revision:number,half:boolean,state:State,temper?:Temper,cards?:Pair<Cards>,list?:Origin}
export type Saved={matches:Record_[],finals:Final[],courts?:Record<string,Book>}
/** Whoever runs a court with a queue. `next` is the person who goes on when somebody leaves. */
export type Host={join(match:string,person:string):boolean,leave(match:string,person:string):boolean,next(match:string):string|undefined}
type Live={def:MatchDef,rules:Ruleset,total:number,now:number,revision:number,serials:Record<string,number>
  /** The state before the events of `state.at`, which are sorted again whenever another arrives. */
  base:State,batch:PlayEvent[],state:State,mark:Record_|null,handle:Match
  contacts:Touch[],temper:Temper,whistle:Whistle|null,foul:Snapshot['foul'],replay:Side|null,quarrels:Quarrel[],scored:Record<Side,number>,rng:()=>number
  cards:Pair<Cards>,asks:Set<string>,shifts:Shifts,
  /** Milliseconds since the final, its captains, and what each side was given by the other. */
  after:number,captains:Pair<string|null>|null,given:Pair<0|1|2|null>
  /** Everything that will happen in a match nobody plays by hand. `i` is the next step. */
  list:Origin&{base:State,steps:readonly Step[],i:number}|null
  /** Seconds the player has been in a match that nobody draws. */
  alone:number}
/** What whoever draws an organised match knows about its people. */
export type Floor=Readonly<{energy(person:string):number,here(person:string):boolean,beside(person:string):boolean}>
type Touch=Contact&{real:Grade|null,seen:readonly Official[],judged:boolean,called:boolean,ball:Side|null}
/** `at` is when it blew, and `judge` who blew it. */
type Whistle={at:number,judge:string|null,argued:string[]}
/** Two people with something to say. `with` is null for whichever official is nearest. */
export type Quarrel=Readonly<{person:string,with:string|null,until:number}>
/** Varsity teams have a coach. In a campus league only the captain speaks to an official. */
const campus=(r:Ruleset)=>r.organised&&!r.id.includes('varsity')

const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const text=(v:unknown,most=120):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=most
const finite=(v:unknown):v is number=>Number.isFinite(v)
const count=(v:unknown):v is number=>Number.isSafeInteger(v)&&(v as number)>=0
const people=(v:unknown)=>Array.isArray(v)&&v.length<=60&&v.every(p=>text(p))&&new Set(v).size===v.length
const mark=10000,bytes=256000,kept=1200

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
function validState(s:unknown){
  if(!object(s))return false
  const pair=(v:unknown,fn:(x:unknown)=>boolean)=>object(v)&&exact(v,names)&&names.every(k=>fn(v[k]))
  const maybe=(v:unknown,fn:(x:unknown)=>boolean)=>v===null||fn(v),side=(v:unknown)=>v==='a'||v==='b'
  return exact(s,Object.keys(initial({a:{active:[],bench:[]},b:{active:[],bench:[]}})))&&phases.includes(s.phase as Phase)&&!over(s.phase as Phase)&&
    count(s.at)&&count(s.period)&&s.period>0&&maybe(s.clock,count)&&maybe(s.shot,count)&&typeof s.begun==='boolean'&&pair(s.score,count)&&
    maybe(s.ball,side)&&count(s.ready)&&maybe(s.stopped,count)&&maybe(s.flight,side)&&maybe(s.closing,count)&&
    maybe(s.throws,v=>object(v)&&side(v.side)&&count(v.left))&&pair(s.team,count)&&object(s.fouls)&&Object.values(s.fouls).every(count)&&
    people(s.out)&&pair(s.line,v=>object(v)&&exact(v,['active','bench'])&&people(v.active)&&people(v.bench))&&
    maybe(s.overtime,v=>pair(v,count))&&maybe(s.shootout,v=>pair(v,x=>object(x)&&count(x.taken)&&count(x.made)))&&
    maybe(s.resume,v=>phases.includes(v as Phase))&&maybe(s.limit,count)&&(s.phase!=='suspended'||s.limit!==null&&s.resume!==null)&&
    s.winner===null&&Array.isArray(s.short)
}
/** A ruleset this build does not know is accepted, because a refused record could never be written again. */
export function accepts(data:unknown){
  // Records from before milestone 3 have no courts.
  if(!object(data)||!exact(data,data.courts===undefined?['matches','finals']:['matches','finals','courts'])||
    data.courts!==undefined&&(!object(data.courts)||!Object.entries(data.courts).every(([k,b])=>text(k)&&validBook(b)))||!Array.isArray(data.matches)||!Array.isArray(data.finals))return false
  return data.matches.every(m=>object(m)&&exact(m,['def','serials','revision','half','state',...(m.temper===undefined?[]:['temper']),...(m.cards===undefined?[]:['cards']),...(m.list===undefined?[]:['list'])])&&
      // Records from before milestone 4 have no tempers.
      (m.temper===undefined||validTemper(m.temper))&&(m.cards===undefined||validCards(m.cards))&&validDef(m.def)&&(m.list===undefined||validOrigin(m.list,m.def))&&object(m.serials)&&
      Object.values(m.serials).every(count)&&count(m.revision)&&typeof m.half==='boolean'&&validState(m.state))&&
    data.finals.every(f=>object(f)&&exact(f,['id','rules','start','at','phase','score','names','winner',...(f.spirit===undefined?[]:['spirit'])])&&
      (f.spirit===undefined||Array.isArray(f.spirit)&&f.spirit.length===2&&f.spirit.every(count))&&text(f.id)&&text(f.rules)&&
      finite(f.start)&&finite(f.at)&&over(f.phase as Phase)&&Array.isArray(f.score)&&f.score.length===2&&f.score.every(count)&&
      Array.isArray(f.names)&&f.names.length===2&&f.names.every(n=>text(n))&&[null,'a','b','draw'].includes(f.winner as null))&&
    new Set([...data.matches,...data.finals].map(m=>(m as Final).id??(m as Record_).def.id)).size===data.matches.length+data.finals.length
}

/** Metres from a point to the edge of a place, and zero on it. */
export function distance(p:Place,x:number,z:number){
  const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-p.length/2),Math.max(0,Math.abs(dx*s+dz*c)-p.width/2))
}

export function createRules(options:{now:()=>number,saved?:unknown,checkpoint?:()=>void,skill?:SportsRules['skill'],
  /** From 0 to 1, how firmly somebody stands their ground, and their age. */
  person?:(id:string)=>{resolve:number,age:number}
  /** The same time of day a week later. */
  week?:(start:number)=>number}){
  const book=new Map(rulesets.map(r=>[r.id,r])),live=new Map<string,Live>(),waiting=new Map<string,Record_>()
  const listeners=new Map<string,Set<(e:Notice)=>void>>(),queue:Notice[]=[]
  const courts=new Map<string,Book>()
  let host:Host|undefined
  /** Whoever draws a match says which officials could see a contact. */
  const sights=new Map<string,(c:Contact)=>readonly Official[]>()
  const floors=new Map<string,Floor>()
  const nature=(id:string)=>id==='player'?{resolve:.5,age:20}:options.person?.(id)??{resolve:.5,age:20}
  let finals:Final[]=[],stopped=false,telling=false,dirty=false,settled=false

  function tell(m:Live,type:Notice['type']){
    queue.push(Object.freeze({type,match:m.def.id,instant:m.state.at,revision:m.revision}))
    if(telling)return
    telling=true
    try{
      while(queue.length){
        const e=queue.shift()!
        for(const set of [...listeners.values()])for(const fn of [...set])if(!stopped&&set.has(fn)){
          try{fn(e)}catch(error){console.error('sports-rules listener',error)}
        }
      }
    }finally{telling=false}
  }
  const image=(m:Live):Record_=>({def:m.def,serials:{...m.serials},revision:m.revision,half:pastHalf(m.rules,m.state),
    state:m.list?m.list.base:pass(m.rules,m.state,m.now),...(m.list?{list:{from:m.list.from,world:m.list.world,rates:m.list.rates}}:{}),...(JSON.stringify(m.temper)===JSON.stringify({...calm(),at:m.temper.at})?{}:{temper:structuredClone(m.temper)}),
    ...(JSON.stringify(m.cards)===JSON.stringify(clean())?{}:{cards:structuredClone(m.cards)})})
  /** The captain is the first on the roster, or else the most skilled resident who is here. */
  function captain(m:Live,side:Side){
    const {active,bench}=m.state.line[side],here=[...active,...bench],first=m.def.sides[side].players[0]
    if(here.includes(first))return first
    const skill=(p:string)=>options.skill?.(p,'sport/basketball')??50
    return here.filter(p=>p!=='player').reduce<string|null>((b,p)=>b===null||skill(p)>skill(b)?p:b,null)
  }
  const spirit=(m:Live)=>({a:rating(m.cards.a,m.given.a),b:rating(m.cards.b,m.given.b)})
  /** Make `state` the present one, and say what changed. */
  function commit(m:Live,state:State,steps=1,at=options.now()){
    const was=m.state
    m.state=state;m.revision+=steps
    if(over(state.phase)){
      m.mark=null;m.batch=[]
      finals.push(freeze({id:m.def.id,rules:m.rules.id,start:m.def.start,at,phase:state.phase,
        score:[state.score.a,state.score.b] as const,names:[m.def.sides.a.name,m.def.sides.b.name] as const,winner:state.winner,
        ...(campus(m.rules)&&state.phase!=='abandoned'?{spirit:[spirit(m).a,spirit(m).b] as const}:{})}))
      m.captains=m.rules.organised?{a:captain(m,'a'),b:captain(m,'b')}:null
      m.asks.clear();dirty=true
    }else if(!m.list&&state.phase!=='live'&&state.phase!=='planned'&&state.phase!=='gathering'){m.mark=image(m);dirty=true}
    for(const k of names)if(state.score[k]!==was.score[k])m.scored[k]=state.at
    // A possession that is being replayed ends with a score or with the other side's ball.
    if(m.replay&&(state.ball&&state.ball!==m.replay||state.score.a!==was.score.a||state.score.b!==was.score.b))m.replay=null
    if(state.score.a!==was.score.a||state.score.b!==was.score.b)tell(m,'score')
    if(state.team.a+state.team.b>was.team.a+was.team.b)tell(m,'foul')
    if(state.period!==was.period||state.phase==='break'&&was.phase!=='break')tell(m,'period')
    if(state.line!==was.line&&JSON.stringify(state.line)!==JSON.stringify(was.line))tell(m,'substitution')
    if((state.phase==='suspended')!==(was.phase==='suspended')&&!over(state.phase))tell(m,'suspended')
    if(over(state.phase))tell(m,'final')
    // A campus game that was stopped for good in its first half is played again a week later.
    if(state.phase==='abandoned'&&was.phase==='suspended'&&campus(m.rules)&&!stopped)
      service.open('sports-rules',{...m.def,id:(m.def.id+'/replay').slice(-120),start:options.week?.(m.def.start)??m.def.start+7*86400000})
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
    rates??={a:[],b:[]}
    for(const k of names)if(rates[k].length!==sides[k].players.length)
      rates[k]=sides[k].players.map(p=>Math.round(100*strength(options.skill?.(p,'sport/basketball')??50,options.skill?.(p,'sport/pace')??50))/100)
    const known=new Map(names.flatMap(k=>sides[k].players.map((p,i)=>[p,rates![k][i]] as const))),steps:Step[]=[]
    playOn(m.rules,m.state,newShifts(),{rng:random(seed('sports-rules/'+m.def.id+(from?'/'+from:''))),until:Infinity,home:place(m),steps,
      rate:p=>known.get(p)??50,fit:p=>!m.state.out.includes(p)})
    m.list={from,world,rates,base:m.state,steps,i:0}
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
    const {phase}=m.state,now=options.now(),{start}=m.def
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
    commit(m,state);m.base=m.state
    if(!over(m.state.phase)&&!inside(m))foresee(m,start)
  }
  /** What the list has up to an instant. */
  function follow(m:Live,to:number){
    const list=m.list!
    while(m.list===list&&list.i<list.steps.length&&list.steps[list.i].at<=to){
      const x=list.steps[list.i++]
      m.now=Math.max(m.now,x.at)
      if(x.event?.kind==='contact')m.foul={person:x.event.actor,kind:x.event.data!.foul!,at:x.at-bounds.shown}
      commit(m,x.state,1,list.world+x.at-list.from)
    }
    m.now=Math.max(m.now,to);m.total=Math.max(m.total,m.now);m.base=m.state
    if(over(m.state.phase))m.list=null
  }
  /** Something other than a play event changes the state now. */
  function change(m:Live,fn:(s:State)=>State|'late'|'invalid'):Status{
    if(stopped)return 'disposed'
    if(over(m.state.phase))return 'late'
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
    // A match that goes on by itself takes nobody's word for what happens in it.
    if(instant>m.now||m.list)return 'invalid'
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
    commit(m,state)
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
    for(const c of [...m.contacts])if(!c.judged&&m.now-c.at>=bounds.whistle){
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
      const side=want??(size('b')<size('a')?'b':'a'),line=s.line[side],full=m.rules.players[1]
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
        const extra=line.active.length<r.players[1]?following(line,ready):undefined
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
  const ahead=(m:Live,until:number,before?:string)=>playOn(m.rules,pass(m.rules,m.state,m.now),m.shifts,{rng:random(seed('bench/'+m.def.id+'/'+m.revision)),until,before,
    rate:p=>strength(options.skill?.(p,'sport/basketball')??50,options.skill?.(p,'sport/pace')??50),fit:p=>!m.state.out.includes(p)})
  function rate(m:Live,by:string,points:0|1|2):Status{
    if(stopped)return 'disposed'
    const side=m.captains&&names.find(k=>m.captains![k]===by)
    if(!over(m.state.phase)||!campus(m.rules)||m.state.phase==='abandoned'||!side||![0,1,2].includes(points))return 'invalid'
    if(m.after>=rates)return 'late'
    const rated=other(side)
    m.given[rated]=points
    finals=finals.map(f=>f.id===m.def.id?freeze({...f,spirit:[spirit(m).a,spirit(m).b] as const}):f)
    m.revision++;dirty=true
    return 'committed'
  }
  function add(def:MatchDef,rules:Ruleset,state:State,serials:Record<string,number>={},revision=0,temper=calm(),cards=clean()){
    const m:Live={def,rules,total:state.at,now:state.at,revision,serials,base:state,batch:[],state,mark:null,handle:null!,
      contacts:[],temper,whistle:null,foul:null,replay:null,quarrels:[],scored:{a:-1,b:-1},rng:random(seed('officials/'+def.id+'/'+revision)),
      cards,asks:new Set(),shifts:newShifts(),after:0,captains:null,given:{a:null,b:null},list:null,alone:0}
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
      suspend:(_reason:string)=>change(m,suspend),
      resume:()=>change(m,resume)
    } satisfies Match)
    live.set(def.id,m)
    return m
  }
  function restore(r:Record_,rules:Ruleset){
    if(r.list){
      const m=add(freeze(structuredClone(r.def)),rules,freeze(structuredClone(r.state)),{...r.serials},r.revision+1,r.temper&&structuredClone(r.temper),r.cards&&structuredClone(r.cards))
      foresee(m,r.list.world,structuredClone(r.list.rates))
      return
    }
    const m=add(freeze(structuredClone(r.def)),rules,reopened(structuredClone(r.state)),{...r.serials},r.revision+1,r.temper&&structuredClone(r.temper),r.cards&&structuredClone(r.cards))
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
    for(const r of data.matches){
      const rules=book.get(dated(r.def.rules,r.def.start))
      if(rules)restore(r,rules);else waiting.set(r.def.id,r)
    }
  }

  const service:SportsRules={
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
      if(!text(owner)||!validDef(def))return {status:'invalid',id}
      const old=live.get(id)
      if(old)return {status:JSON.stringify(old.def)===JSON.stringify(def)?'duplicate':'invalid',id}
      if(waiting.has(id)||finals.some(f=>f.id===id))return {status:'duplicate',id}
      const rules=book.get(dated(def.rules,def.start))
      // The other seven families follow in milestone 9.
      if(!rules||rules.family!=='possession'||rules.unconfirmed?.length||def.background&&!(rules.organised&&modelled(rules)))return {status:'invalid',id}
      const line=(k:Side):Line=>{
        const {players}=def.sides[k],full=rules.players[1]
        return {active:players.slice(0,full),bench:players.slice(full)}
      }
      if(!rules.organised&&names.some(k=>def.sides[k].players.length>rules.players[1]))return {status:'invalid',id}
      const m=add(freeze(structuredClone(def)),rules,initial({a:line('a'),b:line('b')}))
      // One that goes on by itself starts at its own time, however late it is opened.
      const first=def.background?m.state:gather(rules,m.state,options.now(),def.start)
      if(first!==m.state){commit(m,first);m.base=m.state}
      tell(m,'opened')
      return {status:'committed',id}
    },
    match:id=>live.get(id)?.handle??null,
    near(world,x,y,z,metres){
      if(![x,y,z,metres].every(finite))return []
      return [...live.values()].filter(m=>m.def.place.world===world)
        .map(m=>({m,d:Math.hypot(distance(m.def.place,x,z),Math.max(0,Math.abs(y-m.def.place.y)-1))}))
        .filter(o=>o.d<=metres).sort((a,b)=>a.d-b.d||(a.m.def.id<b.m.def.id?-1:1)).map(o=>o.m.handle)
    },
    finals:()=>[...finals],
    skill:(person,key)=>options.skill?.(person,key)??50,
    subscribe(owner,fn){
      if(!text(owner)||typeof fn!=='function')throw Error('Invalid sports subscriber')
      if(stopped)return ()=>{}
      const set=listeners.get(owner)??new Set()
      listeners.set(owner,set);set.add(fn)
      return ()=>{set.delete(fn);if(!set.size&&listeners.get(owner)===set)listeners.delete(owner)}
    }
  }
  return {service,
    /** The queue and respect of one court, which its host changes and then keeps. */
    court(id:string){let b=courts.get(id);if(!b)courts.set(id,b=fresh());return b},
    keep(){dirty=true},
    host(h:Host|undefined){host=h},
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
      const {state,shifts,events}=ahead(m,m.now+ms)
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
      return {now:m.now,contacts:m.contacts as readonly Touch[],whistle:m.whistle as Readonly<Whistle>|null,quarrels:m.quarrels as readonly Quarrel[],temper:m.temper as Readonly<Temper>,shifts:m.shifts as Readonly<Shifts>,after:m.after}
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
    /** Whether somebody draws the people of a match now. */
    drawn:(id:string)=>sights.has(id),
    /** Matches of a world that go on by themselves, or could, and are not over. */
    background:(world:string)=>[...live.values()].filter(m=>m.def.background&&m.def.place.world===world&&!over(m.state.phase)).map(m=>m.handle),
    update(dt:number){
      if(stopped||!(dt>0)||!Number.isFinite(dt))return
      if(!settled)settle()
      // After a long skip results arrive in the order in which the games ended.
      const mine=[...live.values()].filter(m=>m.def.background&&!over(m.state.phase))
      for(const m of mine)begin(m)
      const ends=(m:Live)=>m.list?m.list.world+m.list.steps.at(-1)!.at-m.list.from:Infinity
      for(const m of mine.filter(m=>m.list).sort((a,b)=>ends(a)-ends(b)||(a.def.id<b.def.id?-1:1))){
        // The world's clock dates it. In sight it also moves with the picture, because that clock can stand still.
        const list=m.list!
        follow(m,Math.floor(Math.max(m.now,list.from+options.now()-list.world,sights.has(m.def.id)?m.total+=dt*1000:0)+1e-6))
      }
      for(const m of [...live.values()]){
        if(m.list||mine.includes(m)&&over(m.state.phase))continue
        if(over(m.state.phase)){m.after=Math.min(rates,m.after+dt*1000);continue}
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
      if(dirty){dirty=false;options.checkpoint?.()}
    },
    save():Saved{
      const matches=[...waiting.values(),...[...live.values()].filter(m=>!over(m.state.phase)).map(m=>m.mark??image(m))]
      const encoder=new TextEncoder(),size=(v:unknown)=>encoder.encode(JSON.stringify(v)).length+1
      // Old results go first, until the league tables of milestone 7 fold them.
      const books=Object.fromEntries([...courts].filter(([,b])=>JSON.stringify(b)!==JSON.stringify(fresh())))
      const extra=Object.keys(books).length?{courts:books}:{}
      let room=bytes-size(matches)-size(extra)-40,from=finals.length
      while(from>0&&finals.length-from<kept){
        room-=size(finals[from-1])
        if(room<0)break
        from--
      }
      if(from)finals=finals.slice(from)
      return structuredClone({matches,finals,...extra})
    },
    stop(){stopped=true;listeners.clear();queue.length=0;live.clear();waiting.clear()}
  }
}
