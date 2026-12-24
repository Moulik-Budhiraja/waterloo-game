import {cross,names,next,other,over,pass,reduce,type Data,type Kind,type Side,type State} from './families.ts'
import {allowed,changed,exchange,following,longest,turns,type Fit,type Shifts} from './bench.ts'
import type {Ruleset} from './rulesets.ts'

/** Milliseconds one possession takes, and the chances of two points, of three and of one from the line, for equal sides. */
export const possession={least:9340,most:24000,two:.3,three:.09,one:.08} as const
export const strength=(basketball:number,pace:number)=>.7*basketball+.3*pace
export type Played={state:State,shifts:Shifts,events:number,stopped:boolean}
export type Model=Readonly<{rng:()=>number,until:number
  /** What each person adds to their side, from 0 to 100. */
  rate:(person:string)=>number
  fit?:Fit
  /** Stop a minute before this person's next turn, or when the period or the break ends if that is sooner. */
  before?:string}>
/** Play a basketball game nobody is watching, from any moment on. The same dice give the same game. */
export function playOn(r:Ruleset,from:State,shifts:Shifts,m:Model):Played{
  const {rng,until}=m,fit=m.fit??(()=>true),mine=structuredClone(shifts) as Shifts
  const side=m.before===undefined?undefined:names.find(k=>from.line[k].bench.includes(m.before!))
  let s=from,events=0,stopped=false,last=from.at,scored=-1
  const pick=<T>(list:readonly T[])=>list[Math.floor(rng()*list.length)]
  const done=()=>stopped||over(s.phase)||s.at>=until
  const begins=(was:State)=>side!==undefined&&(s.phase==='break')!==(was.phase==='break')||side!==undefined&&s.period!==was.period
  /** Let time pass, with everything the rules do by themselves in it. */
  function go(to:number){
    // A match counts whole milliseconds.
    to=Math.round(to)
    while(!done()&&s.at<to){
      const n=next(r,s),was=s,playing=s.phase==='live'||s.phase==='dead'
      let end=Math.min(to,n,until)
      if(side&&playing&&s.line[side].bench.find(fit)===m.before){
        const due=Math.round(s.at+turns.shift-turns.early-mine.since[side])
        if(due<=end){end=Math.max(s.at,due);stopped=true}
      }
      if(playing)for(const k of names)mine.since[k]+=end-s.at
      s=pass(r,s,end)
      if(stopped||n!==end)continue
      s=cross(r,s);events++
      if(begins(was))stopped=true
    }
  }
  function event(kind:Kind,actor:string,data?:Data){
    const after=reduce(r,s,{source:'model',serial:1,instant:s.at,kind,actor,...(data?{data}:{})})
    if(typeof after==='string')return false
    if(after.score!==s.score&&(after.score.a!==s.score.a||after.score.b!==s.score.b))scored=s.at
    s=after;events++
    return true
  }
  function change(){
    for(const k of names){
      const off=longest(s.line[k],mine,k,fit),on=off&&following(s.line[k],fit)
      if(!off||!on||!allowed(r,s,scored,true))continue
      s=exchange(s,k,off,on);changed(mine,k,on,s.at);events++
    }
  }
  const rate=(k:Side)=>{const {active}=s.line[k];return active.reduce((n,p)=>n+m.rate(p),0)/(active.length||1)}
  for(let i=0;i<20000&&!done();i++){
    if(s.phase==='live'){
      const k=s.ball??pick(names),by=pick(s.line[k].active),q=1+Math.max(-1,Math.min(1,(rate(k)-rate(other(k)))/100))/2
      const spent=possession.least+rng()*(possession.most-possession.least),end=Math.max(s.at+2000,last+spent)
      const x=rng(),{two,three,one}=possession,points=x<two*q?2:x<(two+three)*q?3:x<(two+three+one)*q?1:0
      // The foul comes early enough for its throws to end the possession.
      go(points===1?Math.max(s.at,end-4000):end)
      if(done()||s.phase!=='live'){last=s.at;continue}
      if(points===1)event('contact',pick(s.line[other(k)].active),{foul:'common',shooting:true,points:2})
      else if(points)event('score',by,{points:r.scoring.includes(points)?points:r.scoring[0]})
      else event('touch',pick(s.line[other(k)].active))
      last=points===1?end:s.at
      continue
    }
    change()
    if(s.phase!=='dead'){go(next(r,s)+1);continue}
    if(s.closing!==null){go(s.closing+1);continue}
    go(s.ready)
    if(done()||s.phase!=='dead'||s.at<s.ready)continue
    if(s.throws){
      // One of two goes in, so a trip to the line is worth its point.
      const {side:k,left}=s.throws,by=s.line[k].active[0],made=left%2===1
      if(!event(made?'score':'shot',by,{free:true,points:1}))break
      if(s.throws)go(s.at+500)
      continue
    }
    if(s.shootout){
      const k=s.ball??'a'
      if(!event('shot',s.line[k].active[0],{free:true,made:rng()<.35}))break
      go(s.at+1000)
      continue
    }
    if(!event('restart',s.line[s.ball??pick(names)].active[0]))break
    if(s.at>last+3000)last=s.at
  }
  return {state:s,shifts:mine,events,stopped}
}
