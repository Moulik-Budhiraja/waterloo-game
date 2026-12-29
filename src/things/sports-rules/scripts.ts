import {atBat,pitch} from './play.ts'
import {names,other,over,type Data,type Kind,type Side,type State} from './families.ts'
import type {Ruleset} from './rulesets.ts'

/** What the serving side has on top of its strength. Nothing in the sports that are not here. */
export const serve:Readonly<Record<string,number>>={tennis:.18,volleyball:-.1,'beach-volleyball':-.1}
export const winsRally=(edge:number,s=0)=>1/(1+10**-(edge+s))
/** Runs a side scores in a whole game against an equal one, and the minutes of half an inning (the minutes are chosen). */
const runs:Readonly<Record<string,readonly [number,number]>>={'slo-pitch':[12,4.5],baseball:[5,9],softball:[5,7]}
/** Seconds of a rally and of the pause before the next (chosen). */
const beats:Readonly<Record<string,readonly [number,number]>>={volleyball:[7,17],'beach-volleyball':[7,14],tennis:[7,20],pickleball:[8,10],badminton:[8,14],
  squash:[14,9],'table-tennis':[5,9],roundnet:[6,10]}
/** Minutes an end takes (chosen). */
const lengths:Readonly<Record<string,number>>={curling:14.5,'lawn-bowling':4,horseshoes:1,cornhole:1}
/** How often one match of a team tie is won, which is far more certain than a rally (chosen). */
const match=(edge:number)=>1/(1+10**(-4*edge))
/** A normal draw held between -3 and 3. */
const normal=(rng:()=>number)=>Math.max(-3,Math.min(3,Math.sqrt(-2*Math.log(1-rng()))*Math.cos(2*Math.PI*rng())))
export const finishTime=(par:number,rating:number,rng:()=>number)=>Math.max(1,Math.round(par*(1.3-.004*rating)*(1+.02*normal(rng))))
/** How many times something happens that is expected `n` times. */
export function times(n:number,rng:()=>number){let k=0;for(let t=-Math.log(1-rng());t<n;t-=Math.log(1-rng()))k++;return k}
const worth=(rng:()=>number)=>{const x=rng();return x<.6?1:x<.9?2:3}
/** A ball bowled at cricket: runs, or -1 for a wicket. About 7.6 runs an over (chosen). */
function bowled(edge:number,rng:()=>number){
  const x=rng(),out=.045*Math.exp(-.9*edge)
  if(x<out)return -1
  const y=rng()/Math.exp(.5*edge)
  return y<.05?6:y<.16?4:y<.24?2:y<.62?1:0
}

/** The moves a game that nobody plays is made of. */
export type Table=Readonly<{state():State,rng:()=>number,done():boolean
  /** Let time pass up to an instant, with everything the rules do by themselves. */
  go(to:number):void
  event(kind:Kind,actor:string,data?:Data,target?:string):boolean
  /** Whoever is due sits down. */
  change():void
  /** How much better one side is, from -1 to 1, and what one person adds to it, from 0 to 100. */
  edge(k:Side):number,rate(person:string):number}>
const scriptLimit=20000
// Draw a half inning when the first pitch is thrown. Both an interrupted script and a whole game
// take their next play from the same sequence, including the pause that follows it.
function batting(r:Ruleset,edge:(k:Side)=>number,rng:()=>number){
  const [mean,minutes]=runs[r.sport]??[5,8],ms=60000*minutes,{count,runner}=r.innings!
  let side:Side|null=null,period=0,halfEnd=0,plan:number[]=[],i=0
  return (s:State)=>{
    const k=s.ball!
    if(side!==k||period!==s.period){
      side=k;period=s.period;halfEnd+=ms;i=0
      const n=times(mean/count*Math.exp(.9*edge(k))+(period>count&&runner!==false?.5:0),rng)
      // Two outs come anywhere among the runs, and the third one last.
      plan=Array<number>(n+3).fill(0).fill(1,0,n)
      for(let j=n+1;j>0;j--){
        const a=Math.floor(rng()*(j+1)),v=plan[j]
        plan[j]=plan[a];plan[a]=v
      }
    }
    const left=plan.length-i,points=plan[i++]
    if(runner===false)return {points,at:s.at+Math.max(1,(halfEnd-s.at)/left),pause:0}
    const each=ms/(left+1)
    return {points,at:s.at+each*.3,pause:each*.7}
  }
}
/** With no clock, substitution or player due, only the pitch and the ensuing play can change anything. */
export function unclockedInnings(r:Ruleset,s:State,rng:()=>number,edge:(k:Side)=>number,keep:(s:State,kind:'restart'|'run'|'out',actor:string)=>void){
  const next=batting(r,edge,rng)
  let pause=0
  // Two steps each time, against the same limit as an interrupted script.
  for(let i=0;i<scriptLimit&&!over(s.phase);i+=2){
    const x=s.extra!
    if(x.kind!=='innings')throw Error('Expected an inning')
    // The opening pitcher is chosen before the batting side is set, just as in an interrupted script.
    const k=s.ball??names[Math.floor(rng()*names.length)]
    const live=pitch(s,x,Math.round(Math.max(s.ready,s.at+pause)))
    keep(live,'restart',s.line[other(k)].active[0])
    const play=next(live),all=live.line[live.ball!].active,actor=all[Math.floor(rng()*all.length)]
    pause=play.pause
    s=atBat(r,live,live.extra,Math.round(play.at),play.points)
    keep(s,play.points?'run':'out',actor)
  }
}
/** Play any family without possession to its end. */
export function script(r:Ruleset,t:Table){
  const {rng}=t,pick=<T>(all:readonly T[])=>all[Math.floor(rng()*all.length)]
  let nextBat:ReturnType<typeof batting>|undefined,pause=0
  for(let i=0;i<scriptLimit&&!t.done();i++){
    const s=t.state(),x=s.extra!,on=(k:Side)=>s.line[k].active
    if(s.phase==='break'){
      if(x.kind==='bout'&&x.marks.length<s.period){t.go(s.at+5000);marks(t);continue}
      t.change();t.go(s.at+s.clock!+1);continue
    }
    if(s.phase==='dead'){
      if(s.closing!==null){
        if(x.kind==='bout'&&x.marks.length<s.period){t.go(s.at+5000);marks(t)}else t.go(s.closing+1)
        continue
      }
      // Whoever leaves a ball game on grass stays out, so only the net games and dodgeball change people.
      if(x.kind==='rally'||x.kind==='elimination')t.change()
      t.go(Math.max(s.ready,s.at+pause));pause=0
      const now=t.state(),k=now.ball??pick(names),on=(k:Side)=>now.line[k].active
      if(t.done()||now.phase!=='dead')continue
      // The fielding side starts play.
      const by=x.kind==='innings'?on(other(k)):on(k)
      const field=x.kind==='race'&&r.race!.events>1?names.flatMap(k=>Array.from({length:4},(_,n)=>on(k)[(4*(s.period-1)+n)%on(k).length])).filter((p,n,all)=>all.indexOf(p)===n):undefined
      if(!t.event('restart',by[0],field&&{field}))return
      continue
    }
    if(s.phase!=='live')return
    switch(x.kind){
      case 'rally':{
        const [play,rest]=beats[r.sport]??[8,12],k=s.ball!
        t.go(s.at+1000*play*(.4+1.2*rng()));pause=1000*rest*(.6+.8*rng())
        const win=rng()<winsRally(t.edge(k),serve[r.sport])?k:other(k)
        if(!t.event('score',pick(on(win))))return
        break
      }
      case 'tie':{
        // Every court plays at once, first the doubles and then the singles.
        const {doubles=0,singles}=r.rubbers!,n=x.won.length<doubles?doubles:singles,from=s.at
        const ends=Array.from({length:n},()=>from+60000*(x.won.length<doubles?35+25*rng():45+60*rng())).sort((a,b)=>a-b)
        for(const at of ends){
          t.go(at)
          if(t.done())return
          const win:Side=rng()<match(t.edge('a'))?'a':'b',lost=Math.floor(rng()*(r.sport==='tennis'?2:3))
          if(!t.event('finish',pick(on(win)),{games:[r.sport==='tennis'?2:3,lost]}))return
        }
        break
      }
      case 'innings':{
        const k=s.ball!
        if(r.overs){
          t.go(s.at+20000);pause=14000
          const n=bowled(t.edge(k),rng)
          if(!(n<0?t.event('wicket',pick(on(k))):n?t.event('run',pick(on(k)),{points:n}):t.event('down',pick(on(k)))))return
          break
        }
        nextBat??=batting(r,k=>t.edge(k),rng)
        const play=nextBat(s)
        t.go(play.at);pause=play.pause
        if(!t.event(play.points?'run':'out',pick(on(k))))return
        break
      }
      case 'ends':{
        const ms=60000*(lengths[r.sport]??3)*(.8+.4*rng())
        t.go(s.at+ms)
        const win:Side=rng()<winsRally(t.edge('a'))?'a':'b'
        if(!t.event('finish',on(win)[0],{points:worth(rng)}))return
        break
      }
      case 'elimination':{
        const at=Math.round(s.at+5000+30000*rng()),{period}=s
        t.go(at)
        const now=t.state(),y=now.extra
        if(t.done()||now.phase!=='live'||now.period!==period||y?.kind!=='elimination')break
        const win:Side=rng()<winsRally(t.edge('a'))?'a':'b',lost=other(win),out=pick(y.in![lost]),by=pick(y.in![win])
        // One in ten goes out because the throw was caught.
        if(!(rng()<.1?t.event('caught',by,undefined,out):t.event('out',out)))return
        break
      }
      case 'race':{
        const gun=s.at,all=x.field.map(p=>({p,ms:finishTime(r.race!.par,t.rate(p),rng)})).sort((a,b)=>a.ms-b.ms||(a.p<b.p?-1:1))
        for(const {p,ms} of all){
          t.go(gun+ms)
          if(t.done()||!t.event('finish',p,{ms}))return
        }
        break
      }
      case 'card':{
        const all=names.flatMap(on),each=r.sport==='golf'?750000:r.sport==='bowling'?600000/all.length:180000
        const p=all.reduce((m,p)=>(x.cards[p]?.length??0)<(x.cards[m]?.length??0)?p:m),skill=t.rate(p)
        t.go(s.at+(r.sport==='golf'?each/all.length:each)*(.8+.4*rng()))
        const n=normal(rng),points=r.sport==='golf'?Math.max(1,Math.round(4.9-.015*skill+.8*n)):
          r.sport==='bowling'?Math.max(0,Math.min(30,Math.round(7+.12*skill+4*n))):Math.max(0,Math.min(1000,Math.round(600+3*skill+25*n)))
        if(!t.event('card',p,{points}))return
        break
      }
      case 'bout':{
        // About one round in twelve has a knockdown, and one of those in five ends it.
        const down=rng()<1/12,left=s.clock!
        t.go(down?s.at+left*rng():s.at+left+1)
        if(!down||t.done()||t.state().phase!=='live')break
        const lost:Side=rng()<winsRally(t.edge('a'))?'b':'a'
        if(!(rng()<.2?t.event('finish',on(other(lost))[0]):t.event('down',on(lost)[0])))return
        break
      }
    }
  }
  function marks(t:Table){
    const s=t.state(),on=s.line,won=Array.from({length:5},()=>rng()<winsRally(2*t.edge('a')))
    if(!t.event('card',on.a.active[0],{marks:won.map(a=>a?[10,9]:[9,10])}))t.go(s.at+20000)
  }
}

export type Quick={score:readonly [number,number],winner:Side|'draw',overtime?:true,totals?:readonly [number,number]}
/** The score alone, for the families that Ontario tables have. */
export function estimate(r:Ruleset,edge:number,rng:()=>number):Quick|undefined{
  if(r.family==='rally'&&r.rubbers){
    const {doubles=0,singles}=r.rubbers,p=match(edge),score:[number,number]=[0,0]
    let pairs=0
    for(let i=0;i<doubles;i++)if(rng()<p)pairs++
    if(doubles)score[pairs*2>doubles?0:1]++
    for(let i=0;i<singles;i++)score[rng()<p?0:1]++
    // The games of a level tie are as good as a coin, and one in five of those is level too.
    return {score,winner:score[0]===score[1]?rng()<.2&&r.draw?'draw':rng()<.5?'a':'b':score[0]>score[1]?'a':'b'}
  }
  if(r.family==='rally'&&!r.games){
    const {best,to,margin,cap,last}=r.sets!,sets:[number,number]=[0,0],totals:[number,number]=[0,0],s=serve[r.sport]??0,mine=[winsRally(edge,s),winsRally(-edge,s)]
    let first=0
    while(Math.max(...sets)*2<best){
      const target=sets[0]+sets[1]+1===best?last??to:to,p=[0,0]
      for(let ball=first;;){
        const win=rng()<mine[ball]?ball:1-ball
        p[win]++;ball=win
        if(p[win]>=target&&p[win]-p[1-win]>=margin||cap!==undefined&&p[win]>=cap){sets[win]++;break}
      }
      totals[0]+=p[0];totals[1]+=p[1];first=1-first
    }
    return {score:best===1?totals:sets,winner:sets[0]>sets[1]?'a':'b',totals}
  }
  if(r.family==='innings'&&!r.overs){
    const {count,mercy}=r.innings!,mean=(runs[r.sport]?.[0]??5)/count,score:[number,number]=[0,0]
    for(let n=1;;n++){
      const more=n>count?.5:0
      score[1]+=times(mean*Math.exp(-.9*edge)+more,rng)
      if(n>=count&&score[0]>score[1])break
      const mine=times(mean*Math.exp(.9*edge)+more,rng)
      // The last inning stops with the run that wins it.
      score[0]=n>=count?Math.min(score[0]+mine,Math.max(score[0],score[1]+1)):score[0]+mine
      if(n>=count&&score[0]!==score[1]||mercy?.some(([by,after])=>n>=after&&Math.abs(score[0]-score[1])>=by))
        return {score,winner:score[0]>score[1]?'a':'b',...(n>count?{overtime:true as const}:{})}
    }
    return {score,winner:'a'}
  }
}
