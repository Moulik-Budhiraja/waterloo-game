import {cross,gather,initial,names,next,other,over,pass,reduce,type Data,type Kind,type Side,type State} from './families.ts'
import {validExtra} from './play.ts'
import {estimate,script,unclockedInnings,type Quick} from './scripts.ts'
import {allowed,changed,exchange,following,longest,turns,type Fit,type Shifts} from './bench.ts'
import type {Ruleset} from './rulesets.ts'

/** Milliseconds one possession takes, and the chances of two points, of three and of one from the line, for equal sides. */
export const possession={least:9340,most:24000,two:.3,three:.09,one:.08} as const
/** World seconds for each second of a clock that stops with the ball. */
export const pace=1.9
/** What playing at home adds to the difference between two sides. */
export const advantage:Readonly<Record<string,number>>={basketball:.07,hockey:.1,'ball-hockey':.1,broomball:.1,soccer:.25,
  // Chosen, and small in volleyball because every rally counts it again.
  volleyball:.02,baseball:.05,softball:.05,tennis:.03,squash:.03,swimming:.03}
/** Goals one side scores against an equal one, and the milliseconds of play they take. All but the first two are chosen. */
const goals:Readonly<Record<string,readonly [number,number]>>={hockey:[3,3600000],soccer:[1.25,5400000],'ball-hockey':[3,3600000],broomball:[3,3600000],
  lacrosse:[10,3600000],'field-hockey':[1.5,3600000],
  ultimate:[8,2160000],'water-polo':[7,2160000]}
/** Attacks of one side, the milliseconds of play they take, and what the largest score is worth without and for its conversion. */
const attacks:Readonly<Record<string,readonly [number,number,number,number]>>={football:[11,3600000,6,1],rugby:[10,4800000,5,2]}
/** The chances that an attack of equal sides ends with the largest score and its conversion, or with three points. */
export const attack={seven:.22,three:.14} as const
/** Whether a game of these rules can go on without anybody playing it. */
export const modelled=(r:Ruleset)=>r.family!=='possession'||(r.sport==='basketball'||!!goals[r.sport]||!!attacks[r.sport])
export const strength=(sport:number,pace:number)=>.7*sport+.3*pace
/** One thing that happened: an event of play, a change of players, or a rule that acted by itself. */
export type Step=Readonly<{at:number,state:State,event?:Readonly<{kind:Kind,actor:string,target?:string,data?:Data}>}>
export type Played={state:State,shifts:Shifts,events:number,stopped:boolean}
export type Model=Readonly<{rng:()=>number,until:number
  /** What each person adds to their side, from 0 to 100. */
  rate:(person:string)=>number
  /** A forecast has precomputed ratings and the model alone controls the lineup and dice. */
  forecast?:boolean
  fit?:Fit
  /** Stop a minute before this person's next turn, or when the period or the break ends if that is sooner. */
  before?:string
  /** Who plays at home, if anybody does. */
  home?:Side|null
  /** Everything that happens, in order. */
  steps?:Step[]}>
/** Cut what is left of a period into possessions, drawn evenly and then stretched a little so that they fill it. */
export function divide(ms:number,rng:()=>number){
  const {least,most}=possession,n=Math.max(1,Math.round(ms/((least+most)/2)),Math.ceil(ms/most))
  if(n===1)return [ms]
  const all=Array.from({length:n},()=>Math.round(least+rng()*(most-least)))
  for(let i=0;i<60;i++){
    const off=ms-all.reduce((a,b)=>a+b,0)
    if(!off)break
    const room=all.map((_,k)=>k).filter(k=>off>0?all[k]<most:all[k]>least)
    if(!room.length)break
    const each=Math.trunc(off/room.length)
    for(const [i,k] of room.entries())all[k]=Math.max(least,Math.min(most,all[k]+(each||(i<Math.abs(off)?Math.sign(off):0))))
  }
  // Too little time for so many. The last one takes what there is.
  const off=ms-all.reduce((a,b)=>a+b,0)
  if(off)all[n-1]=Math.max(1,all[n-1]+off)
  return all
}
/** Play a game nobody is watching, from any moment on. The same dice give the same game. */
export function playOn(r:Ruleset,from:State,shifts:Shifts,m:Model):Played{
  const {rng,until}=m,fit=m.fit??(()=>true)
  const mine=m.forecast?{since:{...shifts.since},on:{...shifts.on}}:structuredClone(shifts)
  const side=m.before===undefined?undefined:names.find(k=>from.line[k].bench.includes(m.before!))
  const goal=goals[r.sport],drives=attacks[r.sport],home=m.home?advantage[r.sport]??0:0
  /** Whoever scores or takes a throw is dated by the clock, so a stopped one needs its pauses planned. */
  const paced=!goal&&!drives&&r.periods?.clock==='stopped'
  let s=from,events=0,stopped=false,last=from.at,scored=-1,fouled='',plan:number[]=[],due=from.at
  const pick=<T>(list:readonly T[])=>list[Math.floor(rng()*list.length)]
  const done=()=>stopped||over(s.phase)||s.at>=until
  const begins=(was:State)=>side!==undefined&&(s.phase==='break')!==(was.phase==='break')||side!==undefined&&s.period!==was.period
  const keep=(event?:Step['event'])=>{events++;m.steps?.push(event?{at:s.at,state:s,event}:{at:s.at,state:s})}
  /** Let time pass, with everything the rules do by themselves in it. With `stay`, what falls on the very end waits. */
  function go(to:number,stay=false){
    // A match counts whole milliseconds.
    to=Math.round(to)
    while(!done()&&s.at<to){
      const n=next(r,s),was=s,playing=s.phase==='live'||s.phase==='dead'
      let end=Math.min(to,n,until)
      if(side&&playing&&s.line[side].bench.find(fit)===m.before){
        const turn=Math.round(s.at+turns.shift-turns.early-mine.since[side])
        if(turn<=end){end=Math.max(s.at,turn);stopped=true}
      }
      if(playing){mine.since.a+=end-s.at;mine.since.b+=end-s.at}
      s=pass(r,s,end)
      if(stopped||n!==end||stay&&n===to)continue
      s=cross(r,s);keep()
      if(begins(was))stopped=true
    }
  }
  function event(kind:Kind,actor:string,data?:Data,target?:string){
    const after=reduce(r,s,{source:'model',serial:1,instant:s.at,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(typeof after==='string')return false
    if(after.score!==s.score&&(after.score.a!==s.score.a||after.score.b!==s.score.b))scored=s.at
    s=after;keep({kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    return true
  }
  function change(){
    for(const k of names){
      const off=longest(s.line[k],mine,k,fit),on=off&&following(s.line[k],fit)
      if(!off||!on||!allowed(r,s,scored,true))continue
      s=exchange(s,k,off,on);changed(mine,k,on,s.at);keep()
    }
  }
  const rate=(k:Side)=>{const {active}=s.line[k];return active.reduce((n,p)=>n+m.rate(p),0)/(active.length||1)}
  let lastLine:State['line']|undefined,rateA=0,rateB=0
  /** How much better one side is than the other, from -1 to 1. */
  const edge=(k:Side)=>{
    if(m.forecast&&lastLine!==s.line){rateA=rate('a');rateB=rate('b');lastLine=s.line}
    const spread=m.forecast?(k==='a'?rateA-rateB:rateB-rateA):rate(k)-rate(other(k))
    return Math.max(-1,Math.min(1,spread/100+(m.home===k?home:-home)))
  }
  if(r.family!=='possession'){
    const {a,b}=s.line
    if(m.forecast&&r.family==='innings'&&!r.overs&&!r.offside&&until===Infinity&&!side&&
      s.phase==='dead'&&s.clock===null&&s.shot===null&&s.closing===null&&s.extra?.kind==='innings'&&validExtra(s.extra)&&
      !s.out.length&&a.active.length&&b.active.length&&!a.active.some(id=>b.active.includes(id))){
      unclockedInnings(r,s,rng,edge,(after,kind,actor)=>{
        mine.since.a+=after.at-s.at;mine.since.b+=after.at-s.at
        s=after;keep({kind,actor})
      })
      return {state:s,shifts:mine,events,stopped}
    }
    script(r,{state:()=>s,rng,done,go,change,edge,rate:m.rate,event})
    return {state:s,shifts:mine,events,stopped}
  }
  /** How long the next possession lasts, so that those of a period fill its clock exactly. */
  function length(){
    if(!paced)return possession.least+rng()*(possession.most-possession.least)
    if(Math.abs(plan.reduce((a,b)=>a+b,0)-s.clock!)>1)plan=divide(s.clock!,rng)
    return plan.shift()!
  }
  /** How often a side scores in a millisecond of play. */
  const often=(k:Side)=>drives?drives[0]/drives[1]*(attack.seven+attack.three)*(1+edge(k)/2):goal[0]/goal[1]*Math.exp(.9*edge(k))
  let spent=0
  for(let i=0;i<20000&&!done();i++){
    if(s.phase==='live'&&(goal||drives)){
      const each={a:often('a'),b:often('b')},k=rng()*(each.a+each.b)<each.a?'a':'b',mean=1/(each.a+each.b)
      const at=Math.round(s.at+Math.max(1,-Math.log(1-rng())*mean)),{period}=s,end=next(r,s)
      // No score comes before the period is over. The next one starts as soon as it may.
      if(at>=end){go(end+1);continue}
      go(at,true)
      if(!done()&&s.phase==='live'&&s.period===period&&s.at===at){
        const by=pick(s.line[k].active)
        if(goal)event('score',by,{points:1})
        else if(rng()*(attack.seven+attack.three)>=attack.seven)event('score',by,{points:3})
        else if(event('score',by,{points:drives[2]}))event('score',by,{convert:true,points:drives[3]})
      }
      continue
    }
    if(s.phase==='live'){
      if(!spent){spent=length();if(paced){if(s.shot!==null)spent=Math.min(spent,s.shot);due=s.at+spent}}
      const k=s.ball??pick(names),by=pick(s.line[k].active),q=1+edge(k)/2
      const end=paced?s.at+spent:Math.max(s.at+2000,last+spent)
      spent=0
      const x=rng(),{two,three,one}=possession,points=x<two*q?2:x<(two+three)*q?3:x<(two+three+one)*q?1:0
      // Without pauses the foul comes early enough for its throws to end the possession.
      go(points===1&&!paced?Math.max(s.at,end-4000):end,paced)
      if(done()||s.phase!=='live'){last=s.at;continue}
      if(points===1){fouled=by;event('contact',pick(s.line[other(k)].active),{foul:'common',shooting:true,points:2},by)}
      else if(points)event('score',by,{points:r.scoring.includes(points)?points:r.scoring[0]})
      else if(paced)event('out',by)
      else event('touch',pick(s.line[other(k)].active))
      last=points===1?end:s.at
      continue
    }
    change()
    if(s.phase==='break')due+=s.clock!
    if(s.phase!=='dead'){go(next(r,s)+1);continue}
    if(s.closing!==null){go(s.closing+1);continue}
    if(s.throws){
      // One of two goes in, so a trip to the line is worth its point.
      const {side:k,left}=s.throws,by=s.line[k].active.includes(fouled)?fouled:s.line[k].active[0],made=left%2===1
      // With a stopped clock they are spread over the pause before the next possession.
      const rest=(pace-1)*(plan[0]??possession.least)
      go(Math.max(s.ready,paced?due+rest*(made?.78:.38):0))
      if(done()||s.phase!=='dead'||!s.throws)continue
      if(!event(made?'score':'shot',by,{free:true,points:1}))break
      if(s.throws&&!paced)go(s.at+500)
      continue
    }
    if(paced&&s.clock){
      spent=length()
      due+=pace*spent
      go(Math.max(s.ready,due-spent))
    }else go(s.ready)
    if(done()||s.phase!=='dead'||s.at<s.ready)continue
    if(s.shootout){
      const k=s.ball??'a'
      const shooters=r.shootoutGoal?[...s.line[k].active,...s.line[k].bench].filter(fit):s.line[k].active
      const by=shooters[r.shootoutGoal?s.shootout[k].taken%shooters.length:0]
      if(!event('shot',by,{free:true,made:rng()<.35}))break
      go(s.at+1000)
      continue
    }
    if(!event('restart',s.line[s.ball??pick(names)].active[0]))break
    if(s.at>last+3000)last=s.at
  }
  return {state:s,shifts:mine,events,stopped}
}
/** The score alone of a game nobody will ever look into, for two sides of a mean strength. `a` is at home. */
export function quick(r:Ruleset,a:number,b:number,rng:()=>number):Quick{
  if(r.family!=='possession'){
    const fast=estimate(r,Math.max(-1,Math.min(1,(a-b)/100+(advantage[r.sport]??0))),rng)
    if(fast)return fast
    // The others are played out between two sides of equals.
    const line=(k:Side)=>({active:Array.from({length:r.players[1]},(_,i)=>k+i),bench:[]})
    const {state:s}=playOn(r,gather(r,initial({a:line('a'),b:line('b')},r),0,0),{since:{a:0,b:0},on:{}},{rng,until:Infinity,rate:p=>p[0]==='a'?a:b,home:'a'})
    return {score:[s.score.a,s.score.b],winner:s.winner??'draw',...(s.overtime?{overtime:true as const}:{})}
  }
  const home=advantage[r.sport]??0,edge=Math.max(-1,Math.min(1,(a-b)/100+home)),goal=goals[r.sport],drives=attacks[r.sport]
  const ms=r.periods!.count*r.periods!.ms,score=[0,0] as [number,number],{two,three,one}=possession
  /** How many times something happens that is expected `n` times. */
  const times=(n:number)=>{let k=0;for(let t=-Math.log(1-rng());t<n;t-=Math.log(1-rng()))k++;return k}
  /** Points from so many possessions of basketball. */
  const run=(n:number,q:number)=>{let s=0;while(n-->0){const x=rng();s+=x<two*q?2:x<(two+three)*q?3:x<(two+three+one)*q?1:0}return s}
  const trips=(t:number)=>Math.round(t/(possession.least+possession.most))
  for(const i of [0,1]){
    const e=i?-edge:edge,q=1+e/2
    if(goal)score[i]=times(goal[0]*ms/goal[1]*Math.exp(.9*e))
    else if(drives)for(let n=drives[0];n>0;n--){const x=rng();score[i]+=x<attack.seven*q?7:x<(attack.seven+attack.three)*q?3:0}
    else score[i]=run(trips(ms),q)
  }
  const won=()=>score[0]===score[1]?null:score[0]>score[1]?'a' as const:'b' as const
  let winner=won()
  if(winner)return {score,winner}
  if(r.draw||!r.overtime)return {score,winner:'draw'}
  if(!goal){
    while(!(winner=won()))for(const i of [0,1])score[i]+=run(trips(r.overtime.ms!),1+(i?-edge:edge)/2)
    return {score,winner,overtime:true}
  }
  // One goal ends it, or else the shootout, which leaves the score as it is.
  const mine=Math.exp(.9*edge),theirs=Math.exp(-.9*edge),k=rng()*(mine+theirs)<mine?0:1
  if(rng()>=Math.exp(-(mine+theirs)*goal[0]*r.overtime.ms!/goal[1]))score[k]++
  return {score,winner:k?'b':'a',overtime:true}
}
