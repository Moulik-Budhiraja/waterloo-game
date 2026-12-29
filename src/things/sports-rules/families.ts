import type {Ruleset} from './rulesets.ts'
import {act,ahead,calmed,due,fresh,half,nextPart,play,timeUp,type Extra} from './play.ts'
import {offside,type Spots} from './offside.ts'
export type {Extra}

export const names=['a','b'] as const
export type Side=typeof names[number]
export type Pair<T>={a:T,b:T}
export const other=(s:Side):Side=>s==='a'?'b':'a'
export const phases=['planned','gathering','live','dead','break','suspended','final','defaulted','abandoned'] as const
export type Phase=typeof phases[number]
export const over=(p:Phase)=>p==='final'||p==='defaulted'||p==='abandoned'
export const kinds=['restart','touch','pass','shot','score','out','contact','caught','down','run','wicket','piece','finish','card','ready'] as const
export type Kind=typeof kinds[number]
/** One confirmed fact from a sport. `instant` is the match's own time in milliseconds, from `snapshot().instant`. */
export type PlayEvent=Readonly<{source:string,serial:number,instant:number,kind:Kind,actor:string,target?:string,data?:Data}>
export type Data=Readonly<{
  points?:number,
  /** A free throw, or a shootout attempt. */
  free?:boolean,made?:boolean
  /** The extra points after a touchdown or a try, by the side that has just scored it. */
  convert?:boolean
  /** The judged grade of a contact. Without one it is ordinary contact. */
  foul?:Grade,shooting?:boolean
  /** Metres a second of the offender towards the victim, and whether the victim had the place first. */
  speed?:number,set?:boolean
  /** Milliseconds from the contact to the whistle. */
  since?:number
  /** Where everybody stands when the ball is played, for offside. */
  spots?:Spots
  /** Who is on first, second and third base after a play, and a wide or a no ball. */
  bases?:readonly [boolean,boolean,boolean],extra?:boolean
  /** The pieces at rest: whose, and how many metres from the target, or what each is worth on a board. */
  pieces?:readonly (readonly [Side,number])[]
  /** A ball at the head, which puts nobody out. */
  head?:boolean
  /** Who takes part in this race, a finish time in milliseconds, and a start before the gun. */
  field?:readonly string[],ms?:number,early?:boolean
  /** Games of the winner and the loser of one match in a team tie. */
  games?:readonly [number,number]
  /** One pair of points for each judge of a round. */
  marks?:readonly (readonly [number,number])[]}>
export const grades=['common','hard','technical','flagrant'] as const
export type Grade=typeof grades[number]
export type Line={active:string[],bench:string[]}
/** Plain JSON, never changed in place. Clocks hold what is left at `at`. */
export type State=Readonly<{
  phase:Phase,at:number,period:number,clock:number|null,shot:number|null
  /** The clock of a period starts at its first restart, and again after a reload. */
  begun:boolean
  score:Pair<number>,ball:Side|null,ready:number,stopped:number|null
  flight:Side|null,closing:number|null
  /** A touchdown or try gives this side one conversion before the next restart. */
  conversion?:Side
  /** `act` marks a foul on a shot, which one basket turns into a single throw. */
  throws:Readonly<{side:Side,left:number,act?:boolean}>|null
  team:Pair<number>,fouls:Readonly<Record<string,number>>,out:readonly string[],line:Pair<Line>
  overtime:Pair<number>|null,shootout:Pair<{taken:number,made:number}>|null
  resume:Phase|null,limit:number|null,
  winner:Side|'draw'|null,short:readonly Side[]
  /** What the families without possession need to know. */
  extra?:Extra
  /** Attackers who were offside when a teammate last played the ball. */
  flagged?:readonly string[]
}>
export const waits={score:2000,restart:3000,flight:3000,suspended:15*60000}
const pair=<T>(fn:(s:Side)=>T):Pair<T>=>({a:fn('a'),b:fn('b')})
export function initial(line:Pair<Line>,rules?:Ruleset):State{
  const extra=rules&&fresh(rules)
  return {...(extra?{extra}:{}),phase:'planned',at:0,period:1,clock:null,shot:null,begun:false,score:{a:0,b:0},ball:null,ready:0,stopped:null,
    flight:null,closing:null,throws:null,team:{a:0,b:0},fouls:{},out:[],line,overtime:null,shootout:null,
    resume:null,limit:null,winner:null,short:[]}
}
export const sideOf=(s:State,person:string)=>names.find(k=>s.line[k].active.includes(person))
export const leader=(s:State):Side|null=>s.score.a===s.score.b?null:s.score.a>s.score.b?'a':'b'
/** Half time is the break that follows half of the periods. It and everything after it can stand as a result. */
export const pastHalf=(r:Ruleset,s:State)=>r.family!=='possession'?half(r,s):!!r.periods&&r.periods.count>1&&
  (s.period>r.periods.count/2||(s.phase==='break'||s.resume==='break')&&s.period>=r.periods.count/2)

function close(r:Ruleset,s:State){
  const late=r.periods?.late
  return !!late&&s.period>=r.periods!.count&&Math.abs(s.score.a-s.score.b)<=late.margin
}
/** Whether the period clock falls from this state on, until something happens. */
export function moving(r:Ruleset,s:State){
  if(s.clock===null||s.clock<=0||s.closing!==null)return false
  if(s.phase==='break')return true
  if(!s.begun||s.phase!=='live'&&s.phase!=='dead')return false
  if(s.phase==='live')return true
  const p=r.periods
  return p?.clock==='running'&&!s.overtime&&!(close(r,s)&&s.clock<=p.late!.ms)
}
/** Let time pass with nothing happening in it. */
export function pass(r:Ruleset,s:State,to:number):State{
  const ms=to-s.at
  if(ms<=0)return s
  return {...s,at:to,clock:moving(r,s)?Math.max(0,s.clock!-ms):s.clock,
    shot:s.phase==='live'&&s.shot!==null&&!s.flight?Math.max(0,s.shot-ms):s.shot}
}
/** The next instant at which the rules act by themselves. */
export function next(r:Ruleset,s:State){
  if(over(s.phase))return Infinity
  if(s.phase==='suspended')return s.limit!
  if(s.closing!==null)return s.closing
  let at=r.family==='possession'?Infinity:due(r,s)
  if(s.phase==='live'&&s.shot!==null&&!s.flight)at=s.at+s.shot
  if(s.clock!==null){
    // Free throws already given are taken after the buzzer.
    if(s.clock<=0){if((s.phase==='break'||s.begun)&&!s.throws)return s.at}
    else if(moving(r,s)){
      const late=r.periods?.late
      at=Math.min(at,s.at+s.clock-(s.phase==='dead'&&close(r,s)&&s.clock>late!.ms?late!.ms:0))
    }
  }
  return at
}
function clearConversion(s:State):State{
  if(!s.conversion)return s
  const {conversion,...rest}=s
  return rest
}
export function settle(s:State,phase:Phase,winner:State['winner']):State{
  return {...clearConversion(s),phase,winner,flight:null,closing:null,throws:null,resume:null,limit:null}
}
/** The overtime skater count excludes the goalie. */
export const sideSize=(r:Ruleset,s:State)=>s.overtime&&r.overtime?.skaters!==undefined?r.overtime.skaters+1:r.players[1]
export function overtimeLine(r:Ruleset,s:State,restoring=false):State{
  if(s.overtime&&r.overtime?.skaters!==undefined){
    const full=sideSize(r,s),line={...s.line}
    for(const k of names){
      // A saved short side may have a penalty or a pending change.
      if(restoring&&line[k].active.length<=full)continue
      const all=[...line[k].active,...line[k].bench]
      line[k]={active:all.slice(0,full),bench:all.slice(full)}
    }
    return {...s,line}
  }
  return s
}
function startPeriod(r:Ruleset,s:State,ms:number|null):State{
  return {...overtimeLine(r,s),phase:'dead',period:s.period+1,clock:ms,shot:null,begun:false,ready:s.at,stopped:null,ball:null,closing:null,flight:null,
    // Fouls in overtime still count towards the last period.
    team:s.overtime?s.team:{a:0,b:0}}
}
function endPeriod(r:Ruleset,s:State):State{
  if(r.family!=='possession')return timeUp(r,s)
  s={...clearConversion(s),closing:null,flight:null,shot:null,throws:null}
  const p=r.periods!
  if(s.period<p.count){
    const rest=p.breaks?.[s.period-1]??0
    return rest?{...s,phase:'break',clock:rest,begun:false,stopped:null}:startPeriod(r,s,p.ms)
  }
  const win=leader(s)
  if(win)return settle(s,'final',win)
  if(r.draw)return settle(s,'final','draw')
  if(r.overtime&&!(s.overtime&&r.overtime.once)){
    const extra={...s,overtime:{...s.score}}
    if(r.overtime.rest)return {...extra,phase:'break',clock:r.overtime.rest,begun:false,stopped:null}
    return startPeriod(r,extra,r.overtime.ms??null)
  }
  if(r.shootout)return {...s,phase:'dead',clock:null,begun:false,ready:s.at,stopped:null,ball:'a',
    shootout:pair(()=>({taken:0,made:0}))}
  return settle(s,'final','draw')
}
/** Apply what the rules do at `next`, with `s` already passed to that instant. */
export function cross(r:Ruleset,s:State):State{
  if(s.phase==='suspended'){
    const kept={...s,phase:s.resume!}
    return r.organised&&pastHalf(r,s)?settle(kept,'final',ahead(r,s)??'draw'):settle(kept,'abandoned',null)
  }
  if(s.closing!==null)return endPeriod(r,s)
  if(r.family!=='possession'&&due(r,s)<=s.at)return act(r,s)
  if(s.phase==='live'&&s.shot===0&&!s.flight){
    const ball=s.ball?other(s.ball):null
    return {...s,phase:'dead',stopped:s.at,ready:s.at+waits.restart,ball,shot:null}
  }
  if(s.clock===0){
    if(s.phase==='break'&&s.overtime&&r.overtime?.rest)return startPeriod(r,s,r.overtime.ms??null)
    if(s.phase==='break')return r.family==='possession'?startPeriod(r,s,r.periods!.ms):nextPart(r,s)
    if(s.flight)return {...s,phase:'dead',stopped:s.at,closing:s.at+waits.flight}
    return endPeriod(r,s)
  }
  return s
}
/** Everything the rules do before `to`. What falls exactly on `to` waits, so that events of that instant come first. */
export function advance(r:Ruleset,s:State,to:number){
  let crossed=0
  for(let at=next(r,s);at<to;at=next(r,s)){
    const was=s
    s=cross(r,pass(r,s,at));crossed++
    // The stop at the start of the last two minutes changes only whether the clock moves.
    if(crossed>1000)throw Error('Match clock does not settle '+was.phase)
  }
  return {state:pass(r,s,to),crossed}
}

function decided(r:Ruleset,s:State):Side|null{
  const win=leader(s)
  if(!win)return null
  const lead=Math.abs(s.score.a-s.score.b)
  const extra=s.overtime&&r.overtime?.target
  if(extra&&s.score[win]-s.overtime![win]>=extra)return win
  if(r.target===undefined||s.overtime)return null
  return s.score[win]>=r.target&&lead>=(r.margin??1)||r.cap!==undefined&&s.score[win]>=r.cap?win:null
}
/** One side cannot field its minimum any more. */
export function shorten(r:Ruleset,s:State,side:Side):State{
  if(s.line[side].active.length>=r.minimum||!['live','dead','break'].includes(s.phase))return s
  if(!r.organised)return settle(s,'abandoned',null)
  return forfeit(r,{...s,short:[side]},side)
}
/** Take a person out of the game, and bring on the first one waiting. */
export function without(r:Ruleset,s:State,person:string,banned=false):State{
  const side=names.find(k=>s.line[k].active.includes(person)||s.line[k].bench.includes(person))
  if(banned&&!s.out.includes(person))s={...s,out:[...s.out,person]}
  if(!side)return s
  const {active,bench}=s.line[side]
  let line={active:active.filter(p=>p!==person),bench:bench.filter(p=>p!==person)}
  if(line.active.length<active.length&&line.bench.length)line={active:[...line.active,line.bench[0]],bench:line.bench.slice(1)}
  return shorten(r,{...s,line:{...s.line,[side]:line}},side)
}

export type Refusal='late'|'invalid'
const closed=(s:State)=>s.phase==='break'||s.closing!==null||over(s.phase)
/** The order of events that share one instant. */
export function order(e:PlayEvent){
  if(e.kind==='contact')return e.data?.foul?1:6
  if(e.data?.free)return 7
  return e.kind==='shot'?0:e.kind==='score'||e.kind==='run'?2:e.kind==='out'?3:e.kind==='restart'||e.kind==='ready'?7:5
}
/** One state and one confirmed event give the next state. `s.at` is the event's instant. */
export function reduce(r:Ruleset,s:State,e:PlayEvent):State|Refusal{
  if(!r.offside)return happens(r,s,e)
  const {flagged,...rest}=s,side=sideOf(s,e.actor),plays=e.kind==='touch'||e.kind==='pass'||e.kind==='shot'
  // Whoever was offside may not play the ball that a teammate sent.
  if(flagged?.includes(e.actor)&&s.phase==='live'&&s.ball===side&&(plays||e.kind==='caught'||e.kind==='score'))
    return {...rest,phase:'dead',stopped:s.at,ready:s.at+waits.restart,ball:other(side!),flight:null}
  const after=happens(r,rest,e)
  if(typeof after==='string')return after
  if(e.kind==='contact'&&!e.data?.foul)return flagged?{...after,flagged}:after
  if(!plays||!side||after.phase!=='live'||!e.data?.spots)return after
  // Side a attacks towards the positive end in the first period, and the sides change ends after each.
  const early=offside(e.data.spots,e.actor,s.line[side].active,s.line[other(side)].active,(side==='a')===(s.period%2===1)?1:-1)
  return early.length?{...after,flagged:early}:after
}
function happens(r:Ruleset,s:State,e:PlayEvent):State|Refusal{
  const {data={}}=e,refused=closed(s)?'late' as const:'invalid' as const
  const side=sideOf(s,e.actor)??(s.shootout&&r.shootoutGoal?names.find(k=>s.line[k].bench.includes(e.actor)):undefined)
  if(over(s.phase))return 'late'
  if(e.kind==='ready')return s.phase==='dead'&&!s.throws&&s.closing===null&&s.ready>s.at?{...s,ready:s.at}:refused
  if(!side||s.out.includes(e.actor))return refused
  if(r.family!=='possession')return play(r,s,e,side,refused)
  // A whistle at this very instant does not undo what happened with it.
  const playing=s.phase==='live'||s.phase==='dead'&&s.stopped===s.at&&s.begun&&s.closing===null
  if(s.shootout){
    if(e.kind!=='shot'||!data.free||s.phase!=='dead'||s.ball!==side)return refused
    const mine=s.shootout[side],shootout={...s.shootout,[side]:{taken:mine.taken+1,made:mine.made+Number(!!data.made)}}
    const {a,b}=shootout,n=r.shootout!,left=(k:Side)=>Math.max(0,n-shootout[k].taken)
    const sudden=a.taken>=n&&b.taken>=n
    const win=sudden?a.taken===b.taken&&a.made!==b.made?a.made>b.made?'a':'b':null:
      a.made>b.made+left('b')?'a':b.made>a.made+left('a')?'b':null
    const after:State={...s,shootout,ball:other(side)}
    if(win&&r.shootoutGoal)return settle({...after,score:{...after.score,[win]:after.score[win]+1}},'final',win)
    return win?settle(after,'final',win):after
  }
  switch(e.kind){
    case 'restart':
      if(s.phase!=='dead'||s.throws||s.closing!==null||s.at<s.ready||s.ball&&s.ball!==side)return refused
      return {...clearConversion(s),phase:'live',begun:true,stopped:null,ball:side,shot:r.shotMs===undefined?null:s.shot??r.shotMs}
    case 'touch':case 'caught':case 'pass':{
      if(s.closing!==null)return s.flight?endPeriod(r,s):'late'
      if(!playing)return refused
      if(s.phase==='dead')return s
      const fresh=s.ball!==side||!!s.flight
      return {...s,ball:side,flight:null,shot:fresh&&r.shotMs!==undefined?r.shotMs:s.shot}
    }
    case 'shot':
      if(data.free)return s.throws?.side===side&&s.phase==='dead'?thrown(s,side,0):refused
      return playing?{...s,flight:side,ball:side}:refused
    case 'score':{
      if(data.free)return s.throws?.side===side&&s.phase==='dead'?finish(r,thrown(s,side,1)):refused
      if(data.convert)return r.converts?.includes(data.points??0)&&s.phase==='dead'&&s.conversion===side&&!s.throws&&s.closing===null&&s.ball===other(side)?
        finish(r,{...clearConversion(s),score:{...s.score,[side]:s.score[side]+data.points!}}):refused
      const points=data.points??r.scoring[0]
      if(!r.scoring.includes(points))return 'invalid'
      if(s.phase!=='live'&&s.flight!==side&&!(playing&&s.ball===side))return refused
      const scored={...clearConversion(s),score:{...s.score,[side]:s.score[side]+points},flight:null,
        ...(r.converts&&points===Math.max(...r.scoring)?{conversion:side}:{})}
      if(s.closing!==null){
        const done=decided(r,scored)
        return done?settle(scored,'final',done):endPeriod(r,scored)
      }
      // A foul on the scoring shot keeps the basket and leaves one free throw.
      if(s.phase==='dead')return finish(r,s.throws?.act?{...scored,throws:{side,left:1}}:scored)
      return finish(r,{...scored,phase:'dead',stopped:s.at,ready:s.at+waits.score,ball:other(side),shot:null})
    }
    case 'out':
      if(s.closing!==null)return s.flight?endPeriod(r,s):'late'
      if(s.phase!=='live')return playing?s:refused
      return {...s,phase:'dead',stopped:s.at,ready:s.at+waits.restart,ball:other(side),flight:null,
        shot:s.ball===side?null:s.shot}
    case 'contact':{
      const {foul,shooting}=data
      if(!foul)return closed(s)?'late':s
      if(!grades.includes(foul))return 'invalid'
      // A whistle follows its contact by a moment, and an argument or a blow can come at a dead ball.
      const dead=s.phase==='dead'&&s.closing===null&&(foul==='technical'||foul==='flagrant'||s.begun&&data.since!==undefined)
      if(!playing&&!dead)return refused
      return penalty(r,s,side,e.actor,data)
    }
  }
  return 'invalid'
}
function penalty(r:Ruleset,s:State,side:Side,actor:string,{foul,shooting,points,since=0}:Data):State{
  const victim=other(side),rules=r.fouls,count=s.team[side]+1,mine=(s.fouls[actor]??0)+1
  const extra=rules?.throws&&(foul!=='common'||rules.bonus&&count>=rules.bonus||close(r,s)&&s.clock!==null&&s.clock<=r.periods!.late!.ms)
  let left=!rules?.throws?0:shooting?points??Math.min(...r.scoring):extra?2:0,to=victim
  const due=s.phase==='dead'?s.throws:null
  if(due){
    // Shots already owed to the same side add up. Those owed to the other side cancel.
    if(due.side===victim)left+=due.left
    else{left=left-due.left;if(left<0){left=-left;to=side}}
  }
  const after:State={...s,phase:'dead',stopped:s.at,ready:Math.max(s.phase==='dead'?s.ready:0,s.at+waits.restart-Math.min(since,waits.restart)),
    ball:left?to:victim,shot:null,
    // Only the shot that was being taken can still count.
    flight:s.flight===victim?victim:null,
    throws:left?{side:to,left,...(shooting?{act:true}:{})}:null,
    team:{...s.team,[side]:count},fouls:{...s.fouls,[actor]:mine}}
  return foul==='flagrant'||rules?.out&&mine>=rules.out?without(r,after,actor,true):after
}
function thrown(s:State,side:Side,points:number):State{
  const left=s.throws!.left-1
  const score=points?{...s.score,[side]:s.score[side]+points}:s.score
  return {...s,score,throws:left?{side,left}:null,flight:null,
    ...(left?{}:{ready:s.at+(points?waits.score:0),ball:points?other(side):null})}
}
function finish(r:Ruleset,s:State):State{
  const win=decided(r,s)
  return win?settle(s,'final',win):s
}

/** A disputed call: nobody gets it, and the ball starts again with one side. */
export function replay(s:State,side:Side,ms:number):State|Refusal{
  if(closed(s))return 'late'
  if(s.phase!=='live'&&s.phase!=='dead')return 'invalid'
  return {...s,phase:'dead',stopped:s.at,ready:Math.max(s.phase==='dead'?s.ready:0,s.at+ms),ball:side,flight:null,shot:null}
}
/** The side of somebody who would not leave loses at once. */
export function forfeit(r:Ruleset,s:State,side:Side):State{
  if(!r.organised)return settle(s,'abandoned',null)
  const [won,lost]=r.fallback,win=other(side)
  return settle({...s,score:win==='a'?{a:won,b:lost}:{a:lost,b:won}},'defaulted',win)
}

/** Danger, a storm or a missing surface stops everything until it is safe. */
export function suspend(s:State,ms:number=waits.suspended):State|Refusal{
  if(over(s.phase))return 'late'
  if(!['live','dead','break'].includes(s.phase))return 'invalid'
  return {...s,resume:s.phase,phase:'suspended',limit:s.at+ms}
}
export function resume(s:State):State|Refusal{
  if(over(s.phase))return 'late'
  if(s.phase!=='suspended')return 'invalid'
  const phase=s.resume==='break'?'break':'dead'
  return {...calmed(s),phase,resume:null,limit:null,flight:null,
    ...(phase==='dead'?{stopped:null,ready:s.at,begun:s.clock===0,closing:s.closing===null?null:s.at}:{})}
}
/** Before the first restart. `now` and `start` are world instants. */
export function gather(r:Ruleset,s:State,now:number,start:number):State{
  if(s.phase==='planned'){
    if(r.organised&&now<start-30*60000)return s
    s={...s,phase:'gathering'}
  }
  if(s.phase!=='gathering')return s
  const short=names.filter(k=>s.line[k].active.length<r.minimum)
  if(!short.length)return now>=start||!r.organised?{...s,phase:'dead',clock:r.periods?.ms??null,ready:s.at}:s
  if(now<start+10*60000)return s
  if(!r.organised)return settle(s,'abandoned',null)
  const [won,lost]=r.fallback,win=short.length===1?other(short[0]):null
  return settle({...s,short,score:{a:win==='a'?won:win?lost:0,b:win==='b'?won:win?lost:0}},'defaulted',win)
}
/** What a reload brings back: the same score and clocks, waiting for a restart. */
export function reopened(s:State):State{
  if(s.phase!=='live'&&s.phase!=='dead')return s
  // A shot in the air at the buzzer is lost with the reload, so its period closes.
  return {...calmed(s),phase:'dead',ready:s.at,stopped:null,flight:null,begun:s.clock===0,closing:s.closing===null?null:s.at}
}
