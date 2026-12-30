import {leader,names,other,settle,waits,without,type Data,type Pair,type PlayEvent,type Refusal,type Side,type State} from './families.ts'
import type {Ruleset} from './rulesets.ts'

/** What the seven families without possession add to the state of a match. Plain JSON, like the rest of it. */
export type Extra=Readonly<
  /** `points` are those of the game or set in play and `games` those of a tennis set. `first` served first in this set, and
   *  `hand` is which of two pickleball partners serves. */
  {kind:'rally',points:Pair<number>,games:Pair<number>,sets:readonly (readonly [number,number])[],first:Side|null,hand:1|2}|
  /** A team tie. `won` has the winner of each match in it, doubles first. */
  {kind:'tie',won:readonly Side[],games:Pair<number>}|
  /** The half inning in play. `limit` is how many runs may score in it. */
  {kind:'innings',outs:number,runs:number,limit:number|null,bases:readonly [boolean,boolean,boolean],balls:number}|
  {kind:'ends',thrown:number,first:Side|null}|
  /** Who is still in, once a game has begun, and who went out, first first. */
  {kind:'elimination',in:Pair<readonly string[]>|null,out:Pair<readonly string[]>,sudden:boolean}|
  {kind:'race',gun:number|null,field:readonly string[],times:Readonly<Record<string,number>>,gone:Readonly<Record<string,string>>}|
  {kind:'card',cards:Readonly<Record<string,readonly number[]>>}|
  /** `marks` has one row of judges for each finished round, and `warned` the warnings, each worth a point of every judge. */
  {kind:'bout',marks:readonly (readonly (readonly [number,number])[])[],downs:Pair<number>,warned:Pair<number>,down:Readonly<{side:Side,until:number}>|null}>
type Of<K extends Extra['kind']>=Extract<Extra,{kind:K}>
type Reducer=(r:Ruleset,s:State,e:PlayEvent,side:Side,refused:Refusal)=>State|Refusal

/** Milliseconds: a count of eight and of ten, the wait for the judges' cards, and the pause between parts without one of their own. */
export const counts={eight:8000,ten:10000,cards:15000,rest:60000} as const
const zero=():Pair<number>=>({a:0,b:0})
export function fresh(r:Ruleset,period=1,score=zero(),bat:Side='b'):Extra|undefined{
  switch(r.family){
    case 'rally':return r.rubbers?{kind:'tie',won:[],games:zero()}:{kind:'rally',points:zero(),games:zero(),sets:[],first:null,hand:2}
    case 'innings':{
      const v=r.innings!,open=period>=v.count,far=v.mercy?.[0][0]??12,extra=period>v.count
      return {kind:'innings',outs:0,runs:0,balls:0,bases:[false,!!v.runner&&extra,false],
        // A side far behind may go on until it is back inside the margin that ends a game.
        limit:v.runs===undefined||open?null:Math.max(v.runs,score[other(bat)]-score[bat]-far)}
    }
    case 'ends':return {kind:'ends',thrown:0,first:null}
    case 'elimination':return {kind:'elimination',in:null,out:{a:[],b:[]},sudden:false}
    case 'race':return {kind:'race',gun:null,field:[],times:{},gone:{}}
    case 'card':return {kind:'card',cards:{}}
    case 'bout':return {kind:'bout',marks:[],downs:zero(),warned:zero(),down:null}
  }
}
const extra=<K extends Extra['kind']>(r:Ruleset,s:State)=>(s.extra??fresh(r,s.period,s.score,s.ball??'b')) as Of<K>
const whole=(n:unknown,low=0)=>Number.isSafeInteger(n)&&(n as number)>=low
/** In golf the lower total is ahead. */
export const ahead=(r:Ruleset,s:State):Side|null=>{const k=leader(s);return k&&r.low?other(k):k}
const end=(r:Ruleset,s:State)=>settle({...s,clock:null},'final',ahead(r,s)??'draw')
/** Play has stopped, and `ball` is the side that starts it again. */
const dead=(s:State,ball:Side|null,ms:number=waits.restart):State=>({...s,phase:'dead',stopped:s.at,ready:s.at+ms,ball})
const starts=(s:State)=>s.phase==='dead'&&s.closing===null&&s.at>=s.ready
const live=(s:State,ball:Side|null):State=>({...s,phase:'live',begun:true,stopped:null,ball})
/** A whistle at this very instant does not undo what happened with it. */
const playing=(s:State)=>s.phase==='live'||s.phase==='dead'&&s.stopped===s.at&&s.begun
/** A rest before the next part, or straight on where there is none. */
function rest(r:Ruleset,s:State,ms:number|undefined):State{
  s={...s,shot:null,begun:false,stopped:null}
  return ms?{...s,phase:'break',clock:ms}:nextPart(r,{...s,phase:'dead'})
}
/** The next set, inning, end, game, race or round, waiting for its first restart. */
export function nextPart(r:Ruleset,s:State):State{
  const x=s.extra??fresh(r)!
  const next:State={...s,phase:'dead',period:s.period+1,clock:r.periods?.ms??null,begun:false,ready:s.at,stopped:null,closing:null}
  switch(x.kind){
    case 'rally':{
      const [a,b]=x.sets.at(-1)!,won:Side=a>b?'a':'b',old=x.first??'a'
      // Tennis goes on from the last game, badminton and squash from the winner, and the others change over.
      const first=r.games?(a+b)%2?other(old):old:r.winnerServes?won:other(old)
      return {...next,ball:first,extra:{...x,points:zero(),games:zero(),first,hand:2}}
    }
    case 'elimination':return {...next,ball:null,extra:fresh(r)}
    case 'race':return {...next,ball:null,extra:fresh(r)}
    case 'bout':return {...next,ball:null,extra:{...x,downs:zero(),down:null}}
    default:return next
  }
}

const rally:Reducer=(r,s,e,side,refused)=>{
  if(r.rubbers)return tie(r,s,e,side,refused)
  const x=extra<'rally'>(r,s)
  switch(e.kind){
    case 'restart':return starts(s)&&(!s.ball||s.ball===side)?{...live(s,side),extra:x.first?x:{...x,first:side}}:refused
    case 'touch':case 'pass':case 'shot':case 'caught':return playing(s)?s:refused
    case 'score':return s.phase==='live'?rallied(r,s,x,side):refused
    // Whoever hit it out, or let it fall, loses the rally.
    case 'out':case 'down':return s.phase==='live'?rallied(r,s,x,other(side)):refused
  }
  return 'invalid'
}
/** Whether so many points win, for a target, a lead and a most. */
const wins=(p:Pair<number>,k:Side,to:number,lead:number,cap?:number)=>p[k]>=to&&p[k]-p[other(k)]>=lead||cap!==undefined&&p[k]>=cap
function rallied(r:Ruleset,s:State,x:Of<'rally'>,win:Side):State{
  const serving=s.ball??x.first??win,v=r.sets!
  if(r.serverScores&&win!==serving){
    // The partner serves next, and after them the other side. The first server of a game has no partner's turn.
    const partner=s.line[serving].active.length>1&&x.hand===1
    return {...dead(s,partner?serving:win),extra:{...x,hand:partner?2:1}}
  }
  const points={...x.points,[win]:x.points[win]+1},first=x.first??serving,done=points.a+points.b
  if(r.games){
    const {to,margin,tie}=r.games,breaker=x.games.a===v.to&&x.games.b===v.to,played=x.games.a+x.games.b
    // Games are served in turn. In a tie-break one point is served, and then two each.
    const server=(n:number)=>n%2?other(first):first
    if(!wins(points,win,breaker?tie:to,margin))
      return {...dead(s,breaker?server(played+Math.floor((done+1)/2)):serving),extra:{...x,points}}
    const games={...x.games,[win]:x.games[win]+1}
    if(!wins(games,win,v.to,v.margin,v.cap))return {...dead(s,server(played+1)),extra:{...x,points:zero(),games}}
    return wonSet(r,s,{...x,points,games,sets:[...x.sets,[games.a,games.b]]},win)
  }
  const to=x.sets.length+1===v.best&&v.last!==undefined?v.last:v.to
  if(!wins(points,win,to,v.margin,v.cap)){
    // At a table each side serves two in a row, and one once both are a point from the end.
    const turn=Math.min(points.a,points.b)>=to-1?done:Math.floor(done/2)
    const ball=r.twos?turn%2?other(first):first:r.serverScores?serving:win
    return {...dead(v.best===1?{...s,score:points}:s,ball),extra:{...x,points}}
  }
  return wonSet(r,s,{...x,points,sets:[...x.sets,[points.a,points.b]]},win)
}
function wonSet(r:Ruleset,s:State,x:Of<'rally'>,win:Side):State{
  const {best}=r.sets!,score=best===1?x.points:{...s.score,[win]:s.score[win]+1},after={...s,score,extra:x}
  return best===1||score[win]*2>best?settle(after,'final',win):rest(r,after,r.restMs)
}
/** A team tie counts matches. Each `finish` names somebody of the side that won one, and the games of the two. */
const tie:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'tie'>(r,s),{doubles=0,singles}=r.rubbers!
  if(e.kind==='restart')return starts(s)?live(s,null):refused
  if(['touch','pass','shot','caught'].includes(e.kind))return playing(s)?s:refused
  if(e.kind!=='finish')return 'invalid'
  if(s.phase!=='live')return refused
  const [mine,theirs]=e.data?.games??[1,0]
  if(!whole(mine,1)||!whole(theirs)||mine<theirs)return 'invalid'
  const won=[...x.won,side],games={...x.games,[side]:x.games[side]+mine,[other(side)]:x.games[other(side)]+theirs}
  let {score}=s
  // The doubles are worth one point together, and every singles match one.
  if(won.length>doubles)score={...score,[side]:score[side]+1}
  else if(won.length===doubles){const k:Side=won.filter(w=>w==='a').length*2>doubles?'a':'b';score={...score,[k]:score[k]+1}}
  const after:State={...s,score,period:won.length+1,extra:{...x,won,games}}
  if(won.length<doubles+singles)return after
  // Level ties go to the side with more games (chosen).
  return settle({...after,period:won.length},'final',leader(after)??(games.a===games.b?'draw':games.a>games.b?'a':'b'))
}

/** A pitch and the resulting play each leave one state, including the time they took. */
export function pitch(s:State,x:Of<'innings'>,at:number):State&{extra:Of<'innings'>}{
  return {...s,at,phase:'live',begun:true,stopped:null,ball:s.ball??'b',extra:{...x,balls:x.balls+1}}
}
/** A run is worth up to the limit of this half inning. Zero here is an out. */
export function atBat(r:Ruleset,s:State,x:Of<'innings'>,at:number,points:number):State{
  const bat=s.ball??'b',n=points?Math.min(points,x.limit===null?Infinity:x.limit-x.runs):0
  const score=points?{...s.score,[bat]:s.score[bat]+n}:s.score
  const extra=points?{...x,runs:x.runs+n}:{...x,outs:x.outs+1}
  return turned(r,s.phase==='live'?{...s,at,phase:'dead',stopped:at,ready:at+waits.restart,ball:bat,score,extra}:{...s,score,extra})
}

const innings:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'innings'>(r,s),bat=s.ball??'b',{data={}}=e
  const mine=side===bat&&s.begun&&(s.phase==='live'||s.phase==='dead'),bases=data.bases??x.bases
  if(!Array.isArray(bases)||bases.length!==3||!bases.every(b=>typeof b==='boolean'))return 'invalid'
  // A wide or a no ball is bowled again.
  const balls=data.extra&&s.phase==='live'?Math.max(0,x.balls-1):x.balls
  switch(e.kind){
    case 'restart':return starts(s)?pitch(s,x,s.at):refused
    case 'touch':case 'pass':case 'shot':case 'caught':return playing(s)?s:refused
    // The play is over with nothing scored.
    case 'down':return s.phase==='live'?turned(r,{...dead(s,bat),extra:{...x,balls,bases}}):refused
    case 'run':case 'score':{
      const points=data.points??1
      if(!mine)return refused
      if(!whole(points,1)||points>(r.overs?7:4))return 'invalid'
      return atBat(r,s,{...x,balls,bases},s.at,points)
    }
    case 'out':case 'wicket':
      return mine?atBat(r,s,{...x,balls,bases},s.at,0):refused
  }
  return 'invalid'
}
/** What follows from the score, the outs and the balls: play on, the other side at bat, or the end. */
function turned(r:Ruleset,s:State):State{
  const v=r.innings!,x=s.extra as Of<'innings'>,bat=s.ball!,home=bat==='a',last=s.period>=v.count,{a,b}=s.score
  const mercy=(by:number)=>!!v.mercy?.some(([runs,after])=>s.period>=after&&by>=runs)
  // The home side needs no more once it leads in the last inning, or leads by enough.
  if(home&&(last&&a>b||mercy(a-b)))return end(r,s)
  const out=r.overs?Math.min(10,s.line[bat].active.length+s.line[bat].bench.length-1):3
  if(x.outs<out&&!(x.limit!==null&&x.runs>=x.limit)&&!(r.overs&&x.balls>=r.overs*6))return s
  if(!home){
    if(last&&a>b||mercy(a-b))return end(r,s)
    return {...s,ball:'a',begun:false,ready:s.at+waits.restart,extra:fresh(r,s.period,s.score,'a')}
  }
  if(mercy(b-a)||last&&(a!==b||r.draw))return end(r,s)
  const period=s.period+1
  return {...s,period,ball:'b',begun:false,ready:s.at+waits.restart,overtime:period>v.count?s.overtime??{...s.score}:null,
    extra:fresh(r,period,s.score,'b')}
}

const ends:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'ends'>(r,s),{data={}}=e,begun=s.begun&&(s.phase==='live'||s.phase==='dead')
  switch(e.kind){
    case 'restart':return starts(s)&&(!s.ball||s.ball===side)?{...live(s,side),extra:x.first?x:{...x,first:side}}:refused
    case 'touch':case 'pass':case 'shot':return playing(s)?s:refused
    case 'piece':return s.phase==='live'?{...dead(s,r.pairs?null:other(side)),extra:{...x,thrown:x.thrown+1}}:refused
    case 'score':case 'finish':{
      if(!begun)return refused
      const given=data.pieces?lie(r,data.pieces):data.points===undefined?null:{side,points:data.points}
      if(given===undefined||e.kind==='score'&&!given||given&&!r.scoring.includes(given.points))return 'invalid'
      return ended(r,s,x,given)
    }
  }
  return 'invalid'
}
type Pieces=NonNullable<Data['pieces']>
/** What the pieces at rest are worth, `null` for nothing and `undefined` for a list that makes no sense. */
export function lie(r:Ruleset,pieces:Pieces):{side:Side,points:number}|null|undefined{
  if(!Array.isArray(pieces)||!pieces.every(p=>Array.isArray(p)&&p.length===2&&names.includes(p[0])&&Number.isFinite(p[1])&&p[1]>=0))return undefined
  const best=(n:number)=>n?{side:n>0?'a' as const:'b' as const,points:Math.abs(n)}:null
  // On a board the points of the two sides cancel.
  if(r.settle==='cancel')return best(pieces.reduce((n,[k,v])=>n+(k==='a'?v:-v),0))
  // A ringer lies at no distance, and those of the two sides cancel too.
  const on=r.settle==='ringers'?pieces.reduce((n,[k,v])=>n+(v?0:k==='a'?1:-1),0):0,near=pieces.filter(([,d])=>(d>0||r.settle!=='ringers')&&d<=(r.within??Infinity)).sort((p,q)=>p[1]-q[1])
  const [first]=near
  if(!first)return best(3*on)
  // Pieces of both sides equally near score nothing.
  const level=near.find(p=>p[0]!==first[0]),n=near.filter(p=>p[0]===first[0]&&p[1]<(level?.[1]??Infinity)).length
  const k=first[0]==='a'?1:-1
  return on&&Math.sign(on)!==k?best(3*on):best(3*on+k*n)
}
/** A game to a target ends when somebody has it. Any other one ends with its last end, or the first after it that is not level. */
const aimed=(r:Ruleset,s:State)=>r.target!==undefined&&(r.ends===undefined||Math.max(s.line.a.active.length,s.line.b.active.length)===1)
function ended(r:Ruleset,s:State,x:Of<'ends'>,given:{side:Side,points:number}|null):State{
  const score=given?{...s.score,[given.side]:s.score[given.side]+given.points}:s.score,win=score.a===score.b?null:score.a>score.b?'a':'b'
  const after:State={...s,score}
  if(win&&(aimed(r,s)?wins(score,win,r.target!,r.margin??1):s.period>=r.ends!))return settle(after,'final',win)
  // Whoever scored throws first in the next end. After a blank one nothing changes.
  const first=given?.side??x.first,over=!aimed(r,s)&&s.period>=r.ends!
  return {...dead(after,r.pairs?null:first),period:s.period+1,begun:false,extra:{kind:'ends',thrown:0,first},
    ...(over?{overtime:s.overtime??{...score}}:{})}
}

const elimination:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'elimination'>(r,s),{data={},target}=e
  if(e.kind==='restart')return starts(s)?{...live(s,null),extra:x.in?x:{...x,in:{a:[...s.line.a.active],b:[...s.line.b.active]}}}:refused
  if(!x.in||s.phase!=='live')return refused
  const still=x.in[side].includes(e.actor)
  switch(e.kind){
    case 'touch':case 'pass':case 'shot':return still?s:refused
    case 'out':
      if(!still)return refused
      // A ball at the head puts nobody out.
      return data.head?s:gone(r,s,x,side,e.actor)
    case 'caught':{
      const k=other(side)
      if(!still)return refused
      // Somebody who catches only a loose ball has no thrower to name.
      if(target===undefined)return s
      if(!x.in[k].includes(target))return refused
      const back=x.out[side].find(p=>s.line[side].active.includes(p)),after=gone(r,s,x,k,target)
      if(!back||x.sudden||after.phase!=='live')return after
      const y=after.extra as Of<'elimination'>
      return {...after,extra:{...y,in:{...y.in!,[side]:[...y.in![side],back]},out:{...y.out,[side]:y.out[side].filter(p=>p!==back)}}}
    }
  }
  return 'invalid'
}
function gone(r:Ruleset,s:State,x:Of<'elimination'>,side:Side,person:string):State{
  const y:Of<'elimination'>={...x,in:{...x.in!,[side]:x.in![side].filter(p=>p!==person)},out:{...x.out,[side]:[...x.out[side],person]}}
  // Once the time is up, whoever loses the next person loses the game.
  return x.sudden||!y.in![side].length?wonGame(r,{...s,extra:y},other(side)):{...s,extra:y}
}
function wonGame(r:Ruleset,s:State,win:Side):State{
  const score={...s.score,[win]:s.score[win]+1},after={...s,score,clock:null}
  return score[win]*2>r.periods!.count?settle(after,'final',win):rest(r,after,r.restMs??counts.rest)
}

const race:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'race'>(r,s),{data={},actor}=e
  if(e.kind==='restart'){
    const here=names.flatMap(k=>s.line[k].active),field=data.field??here
    if(!Array.isArray(field)||!field.length||new Set(field).size!==field.length||!field.every(p=>here.includes(p)))return 'invalid'
    // Whoever was put out for a false start does not start again in this race.
    return starts(s)?{...live(s,null),extra:{...x,gun:s.at,field:field.filter(p=>!x.gone[p]),times:{}}}:refused
  }
  if(['touch','pass','shot'].includes(e.kind))return playing(s)?s:refused
  if(x.gun===null||s.phase!=='live'||!x.field.includes(actor)||x.times[actor]!==undefined||x.gone[actor])return refused
  if(e.kind==='out'){
    const after:State={...s,extra:{...x,gone:{...x.gone,[actor]:data.early?'early':'out'}}}
    // One false start puts somebody out, and the others start again.
    return data.early&&x.field.some(p=>p!==actor&&!x.gone[p])?{...dead(after,null),extra:{...x,gun:null,times:{},gone:{...x.gone,[actor]:'early'}}}:arrived(r,after)
  }
  if(e.kind!=='finish')return 'invalid'
  const ms=data.ms??s.at-x.gun
  return whole(ms,1)?arrived(r,{...s,extra:{...x,times:{...x.times,[actor]:ms}}}):'invalid'
}
/** Everybody with a time, first first. Equal milliseconds share a place. */
export function places(times:Readonly<Record<string,number>>){
  const all=Object.entries(times).sort((a,b)=>a[1]-b[1]||(a[0]<b[0]?-1:1))
  return all.map(([person,ms])=>({person,ms,place:1+all.filter(o=>o[1]<ms).length}))
}
const racing=(s:State,x:Of<'race'>)=>x.field.filter(p=>names.some(k=>s.line[k].active.includes(p))&&x.times[p]===undefined&&!x.gone[p])
function arrived(r:Ruleset,s:State):State{
  const x=s.extra as Of<'race'>
  if(racing(s,x).length)return s
  const {points,events}=r.race!,score={...s.score},side=(p:string)=>names.find(k=>s.line[k].active.includes(p)),first=new Set<Side>()
  for(const {person,place} of places(x.times)){
    const k=side(person)
    if(!k)continue
    if(points)score[k]+=points[place-1]??0
    else if(place===1)first.add(k)
  }
  // A single race is won by whoever is first, and two at once draw it.
  for(const k of first)score[k]++
  const after={...s,score}
  return s.period>=events?end(r,after):rest(r,after,r.restMs)
}

const card:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'card'>(r,s),mine=x.cards[e.actor]??[],points=e.data?.points
  if(e.kind==='restart')return starts(s)?live(s,null):refused
  if(['touch','pass','shot','piece'].includes(e.kind))return playing(s)?s:refused
  if(e.kind!=='card')return 'invalid'
  if(s.phase!=='live'||mine.length>=r.turns!)return refused
  if(!whole(points)||points!>1000)return 'invalid'
  return filled(r,{...s,score:{...s.score,[side]:s.score[side]+points!},extra:{...x,cards:{...x.cards,[e.actor]:[...mine,points!]}}})
}
/** How many turns everybody has finished. */
const turnsOf=(s:State)=>{const x=s.extra;return x?.kind==='card'?Math.min(...names.flatMap(k=>s.line[k].active).map(p=>x.cards[p]?.length??0)):0}
const filled=(r:Ruleset,s:State)=>{const n=turnsOf(s);return n>=r.turns!?end(r,s):s.period===n+1?s:{...s,period:n+1}}

const bout:Reducer=(r,s,e,side,refused)=>{
  const x=extra<'bout'>(r,s),{data={}}=e,on=s.phase==='live'||s.phase==='dead'&&s.closing===null&&s.begun
  switch(e.kind){
    case 'restart':return starts(s)?{...live(s,null),extra:{...x,down:null}}:refused
    case 'touch':case 'pass':case 'shot':return playing(s)?s:refused
    case 'down':{
      if(s.phase!=='live')return refused
      const downs={...x.downs,[side]:x.downs[side]+1}
      // The third count of a round stops the bout (chosen).
      if(downs[side]>=3)return stopped({...s,extra:{...x,downs}},other(side))
      return {...dead(s,null,counts.eight),extra:{...x,downs,down:{side,until:s.at+counts.ten}}}
    }
    // The referee ends it, for whoever is named.
    case 'finish':return on||s.phase==='break'?stopped(s,side):refused
    case 'card':{
      const marks=data.marks
      if(s.phase!=='break'&&s.closing===null||x.marks.length>=s.period)return refused
      // Ten for one boxer and seven to nine for the other, from an odd number of judges.
      if(!Array.isArray(marks)||marks.length%2===0||marks.length>5||!marks.every(m=>Array.isArray(m)&&m.length===2&&Math.max(...m)===10&&whole(Math.min(...m),7)&&Math.min(...m)<10))return 'invalid'
      const after:State={...s,extra:{...x,marks:[...x.marks,marks]}}
      return s.closing===null?after:decision(after)
    }
  }
  return 'invalid'
}
const stopped=(s:State,win:Side)=>settle({...s,score:{a:Number(win==='a'),b:Number(win==='b')}},'final',win)
/** Each judge names whoever has more points on their own card, and the last round settles a level one. */
function decision(s:State):State{
  const x=s.extra as Of<'bout'>,score=zero(),judges=x.marks.at(-1)?.length??0
  for(let j=0;j<judges;j++){
    const n=x.marks.reduce((n,m)=>n+(m[j]?m[j][0]-m[j][1]:0),x.warned.b-x.warned.a),[a,b]=x.marks.at(-1)![j]
    score[(n||a-b)>0?'a':'b']++
  }
  return settle({...s,score},'final',leader({...s,score})??'draw')
}

const families:Readonly<Record<string,Reducer>>={rally,innings,ends,elimination,race,card,bout}
/** One confirmed event of a family without possession. The actor is on `side`. */
export function play(r:Ruleset,s:State,e:PlayEvent,side:Side,refused:Refusal):State|Refusal{
  if(e.kind==='contact')return foul(r,s,e,side,refused)
  return families[r.family](r,s,e,side,refused)
}
function foul(r:Ruleset,s:State,{actor,data={}}:PlayEvent,side:Side,refused:Refusal):State|Refusal{
  const {foul}=data,x=s.extra
  if(s.phase!=='live'&&s.phase!=='dead'||s.closing!==null)return refused
  if(!foul)return s
  if(!['common','hard','technical','flagrant'].includes(foul))return 'invalid'
  let after:State={...s,team:{...s.team,[side]:s.team[side]+1},fouls:{...s.fouls,[actor]:(s.fouls[actor]??0)+1}}
  if(r.family==='bout'){
    const warned=(x as Of<'bout'>|undefined)?.warned??zero(),n=warned[side]+1
    after={...after,extra:{...extra<'bout'>(r,s),warned:{...warned,[side]:n}}}
    // A blow outside the rules, or the third warning, loses the bout.
    if(foul==='flagrant'||n>=3)return stopped({...after,out:[...after.out,actor]},other(side))
    return s.phase==='live'?dead(after,null):after
  }
  // At the net any fault gives the rally away, and an argument costs a point between two of them.
  if(r.family==='rally'&&!r.rubbers&&(s.phase==='live'||foul==='technical'))after=rallied({...r,serverScores:false},after,extra<'rally'>(r,s),other(side))
  return foul==='flagrant'&&after.phase!=='final'?without(r,after,actor,true):after
}

/** The next instant at which one of these families acts by itself, besides its clock. */
export function due(r:Ruleset,s:State){
  if(s.phase!=='live'&&s.phase!=='dead'||s.closing!==null)return Infinity
  const x=s.extra
  if(x?.kind==='bout'&&x.down)return Math.max(s.at,x.down.until)
  if(x?.kind==='elimination'&&x.in&&names.some(k=>!left(s,x,k).length))return s.at
  if(x?.kind==='race'&&x.gun!==null&&s.phase==='live'&&!racing(s,x).length)return s.at
  if(x?.kind==='card'&&s.begun&&turnsOf(s)>=r.turns!)return s.at
  return Infinity
}
const left=(s:State,x:Of<'elimination'>,k:Side)=>x.in![k].filter(p=>s.line[k].active.includes(p))
/** What happens then: somebody stays down, or has left the side with nobody. */
export function act(r:Ruleset,s:State):State{
  const x=s.extra!
  if(x.kind==='bout')return stopped(s,other(x.down!.side))
  if(x.kind==='elimination')return wonGame(r,s,left(s,x,'a').length?'a':'b')
  return x.kind==='race'?arrived(r,s):end(r,s)
}
/** The clock of a dodgeball game or a round has run out. */
export function timeUp(r:Ruleset,s:State):State{
  s={...s,shot:null}
  const x=extra(r,s)
  if(x.kind==='elimination'){
    if(!x.in)return s
    // Both sides go on with as many as the smaller one has, and the next one out decides.
    const all={a:left(s,x,'a'),b:left(s,x,'b')},n=Math.min(all.a.length,all.b.length)
    return {...dead({...s,clock:null},null),extra:{...x,in:{a:all.a.slice(0,n),b:all.b.slice(0,n)},sudden:true}}
  }
  if(s.closing!==null)return decision(s)
  // The judges have a moment for the last round.
  return s.period<r.periods!.count?rest(r,s,r.periods!.breaks?.[s.period-1]??counts.rest):
    {...s,phase:'dead',stopped:s.at,closing:s.at+counts.cards,extra:{...(x as Of<'bout'>),down:null}}
}
/** From here on a match that is stopped for good keeps its score. */
export function half(r:Ruleset,s:State){
  const x=s.extra,most=Math.max(s.score.a,s.score.b),rests=s.phase==='break'||s.resume==='break'
  switch(x?.kind){
    case 'rally':return x.sets.length>0
    case 'tie':return x.won.length*2>=(r.rubbers!.doubles??0)+r.rubbers!.singles
    case 'innings':{
      if(r.overs)return s.ball==='a'
      const five=Math.min(5,r.innings!.count)
      return s.period>five||s.period===five&&s.ball==='a'&&s.score.a>s.score.b
    }
    case 'ends':return aimed(r,s)?most*2>=r.target!:s.period*2>r.ends!
    case 'elimination':return s.score.a+s.score.b>=3
    case 'race':return (s.period-1+Number(rests))*2>=r.race!.events
    case 'card':return turnsOf(s)*2>=r.turns!
    case 'bout':return s.period>1||rests
  }
  return false
}
/** After a stop nobody lies on the floor any more, and a race is run again. */
export function calmed(s:State):State{
  const x=s.extra
  return x?.kind==='bout'&&x.down?{...s,extra:{...x,down:null}}:x?.kind==='race'&&x.gun!==null?{...s,extra:{...x,gun:null,times:{}}}:s
}

const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const count=(v:unknown)=>whole(v)
const pair=(v:unknown,fn:(x:unknown)=>boolean)=>object(v)&&Object.keys(v).length===2&&fn(v.a)&&fn(v.b)
const list=(v:unknown,fn:(x:unknown)=>boolean,most=400)=>Array.isArray(v)&&v.length<=most&&v.every(fn)
const word=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<=160,side=(v:unknown)=>v==='a'||v==='b'
const table=(v:unknown,fn:(x:unknown)=>boolean)=>object(v)&&Object.keys(v).length<=60&&Object.values(v).every(fn)
const two=(v:unknown)=>list(v,count,2)&&(v as unknown[]).length===2
export function validExtra(v:unknown){
  if(!object(v))return false
  switch(v.kind){
    case 'rally':return pair(v.points,count)&&pair(v.games,count)&&list(v.sets,two)&&(v.first===null||side(v.first))&&(v.hand===1||v.hand===2)
    case 'tie':return list(v.won,side)&&pair(v.games,count)
    case 'innings':return count(v.outs)&&count(v.runs)&&count(v.balls)&&(v.limit===null||count(v.limit))&&list(v.bases,b=>typeof b==='boolean',3)&&(v.bases as unknown[]).length===3
    case 'ends':return count(v.thrown)&&(v.first===null||side(v.first))
    case 'elimination':return (v.in===null||pair(v.in,l=>list(l,word)))&&pair(v.out,l=>list(l,word))&&typeof v.sudden==='boolean'
    case 'race':return (v.gun===null||count(v.gun))&&list(v.field,word)&&table(v.times,count)&&table(v.gone,word)
    case 'card':return table(v.cards,l=>list(l,count))
    case 'bout':return list(v.marks,m=>list(m,two,5))&&pair(v.downs,count)&&pair(v.warned,count)&&(v.down===null||object(v.down)&&side(v.down.side)&&count(v.down.until))
  }
  return false
}
