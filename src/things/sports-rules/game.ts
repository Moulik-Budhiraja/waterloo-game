import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {seed} from '../resident-model/index.ts'
import {names,other,over,type Side} from './families.ts'
import {window as rates} from './spirit.ts'
import {ballChoices,benchAt,createCourt,facingAngle,guard,type Choice,type Court,type Judge,type Player,type Say,type Visit} from './court.ts'
import {distance,type createRules,type Match} from './index.ts'
import {turns} from './bench.ts'
import {limits,me} from './queue.ts'

export type GameOptions=Readonly<{judges:readonly Judge[],now:()=>number,say?:Say,storm?:()=>boolean
  status?:()=>{travelling:boolean,down:boolean}
  name?:(id:string)=>string}>
/** An organised match with rosters, benches and officials, drawn on its court, and the player's own part in it. */
export function leagueGame(ctx:Context,engine:ReturnType<typeof createRules>,residents:Residents,match:Match,options:GameOptions){
  const {id,place}=match.snapshot(),{say=()=>{},status=()=>({travelling:false,down:false})}=options
  const nameOf=options.name??((p:string)=>(residents.get(p)?.name??p).split(' ')[0]),safe=guard(ctx,options.storm??(()=>false))
  let court:Court|undefined,out=0,last:{x:number,z:number}|undefined,given:0|1|2|null=null,held:null|0|1|2=null
  const roster=names.find(k=>engine.roster(id)?.[k].includes(me))
  function draw(){
    court?.stop()
    const {line,revision}=match.snapshot()
    const players=names.flatMap(side=>[...line[side].active.map(p=>({p,waits:false})),...line[side].bench.map(p=>({p,waits:true}))]
      .map(({p,waits}):Player=>({id:p,side,waits,name:residents.get(p)?.name})))
    court=createCourt(ctx,residents,match,players,seed(id+'/'+revision),undefined,engine,options.judges,()=>say({kind:'ejected'}))
  }
  const part=()=>{
    const {line}=match.snapshot(),side=names.find(k=>line[k].active.includes(me)||line[k].bench.includes(me))
    return side?{side,active:line[side].active.includes(me)}:null
  }
  const metres=()=>Math.abs(ctx.player.y-place.y)<3?distance(place,ctx.player.x,ctx.player.z):Infinity
  const seated=(side:Side)=>{
    const p=court!.into(ctx.player.x,ctx.player.z),b=benchAt(side)
    return metres()<Infinity&&Math.hypot(p.u-b.u,p.v-b.v)<=turns.beside
  }
  let was=part(),before=match.snapshot().line
  /** Tell the player about a change that they are part of. */
  function tell(){
    const now=part(),{line,phase}=match.snapshot()
    if(now&&was&&now.active!==was.active&&!over(phase)){
      const old=before[now.side].active,on=line[now.side].active
      // Whoever goes on takes the same place in the line.
      if(now.active){const p=old[on.indexOf(me)];say(p?{kind:'on',name:nameOf(p)}:{kind:'onto'})}
      else{const p=on[old.indexOf(me)];if(p)say({kind:'benched',name:nameOf(p)})}
    }
    was=now;before=line
  }
  function presence(dt:number){
    const p=ctx.player,s=match.snapshot(),{travelling,down}=status(),jumped=!!last&&Math.hypot(p.x-last.x,p.z-last.z)>30
    last={x:p.x,z:p.z}
    if(over(s.phase)||s.phase==='planned'||s.phase==='gathering'){out=0;return}
    const mine=part()
    if(!mine){
      out=0
      // Somebody on the roster who comes late, or comes back, sits down first.
      if(roster&&!down&&!s.out.includes(me)&&s.phase!=='suspended'&&(metres()===0||seated(roster))&&match.join(me,roster)==='committed'){
        if(!part()!.active)say({kind:'seat'})
      }
      return
    }
    if(down){match.leave(me,'hurt');return}
    if(metres()<=limits.out){out=0;return}
    out+=dt
    if(out<limits.leaving&&!travelling&&!jumped)return
    const old=s.line[mine.side].active
    if(match.leave(me,'left')!=='committed')return
    out=0
    const on=match.snapshot().line[mine.side].active.find(p=>!old.includes(p))
    say(mine.active&&on?{kind:'left',name:nameOf(on)}:{kind:'out'})
  }
  /** The other side's captain after the final, while there is still time to say something. */
  const rated=()=>{
    const s=match.snapshot(),side=names.find(k=>s.captains[k]===me)
    return over(s.phase)&&s.phase!=='abandoned'&&s.spirit&&side&&engine.desk(id)!.after<rates?other(side):null
  }
  const visit:Visit={
    choices(facing){
      if(!court)return []
      const s=match.snapshot(),beside=(verb:'argue'|'rate',b:{id:string,u:number,v:number}|null):Choice|null=>{
        if(!b)return null
        const [x,z]=court!.out(b.u,b.v),at={x,y:ctx.ground.at(x,z)+1.3,z}
        return facingAngle(ctx,at,facing)<.9?{verb,target:b.id,at,...(verb==='rate'&&given!==null?{points:given}:{})}:null
      }
      if(over(s.phase)){
        const c=rated()&&held===null?beside('rate',court.official()):null
        return c?[c]:[]
      }
      const argue=beside('argue',court.listener())
      if(argue)return [argue]
      const mine=part()
      if(!mine||engine.desk(id)!.temper.leaving?.person===me)return []
      const ball=mine.active?ballChoices(ctx,court,facing):[]
      if(ball.length)return ball
      if(!seated(mine.side)||!['live','dead','break'].includes(s.phase))return []
      if(mine.active)return s.asks.includes(me)?[{verb:'stay'}]:s.line[mine.side].bench.length?[{verb:'off'}]:[]
      // Nothing to skip when the next turn is less than a minute away.
      const {shifts}=engine.desk(id)!,next=s.line[mine.side].bench[0]===me
      return s.phase!=='break'&&next&&shifts.since[mine.side]>turns.shift-turns.early-1000?[]:[{verb:'skip'}]
    },
    act(c){
      if(!court)return false
      if(c.verb==='argue'){
        const answer=match.argue(me)
        court.answer(c.target!)
        say({kind:answer==='ignored'?'captains':answer==='out'?'ejected':answer})
        return true
      }
      if(c.verb==='rate'){
        // Each press goes one step down, and round again.
        const next=(given===null?2:(given+2)%3) as 0|1|2
        if(match.rate(me,next)!=='committed')return false
        given=next;court.answer(c.target!);say({kind:'rated',count:next})
        return true
      }
      if(c.verb==='pass'||c.verb==='check')return court.field.use(c.target)
      if(c.verb==='shoot')return court.field.use()
      if(c.verb==='off'||c.verb==='stay'){
        const answer=match.ask(me)
        if(answer!=='waiting'&&answer!=='cancelled')return false
        say({kind:answer==='waiting'?'waiting':'staying'})
        return true
      }
      if(c.verb!=='skip')return false
      const ms=engine.waits(id,me)
      if(ms<1000)return false
      const from=options.now(),{period,phase}=match.snapshot()
      // The world can refuse, or stop early. The game goes on for exactly as long as the world did.
      const went=ctx.city.elapse?.(ms/60000,'sports')??false,passed=Math.min(ms,options.now()-from)
      if(passed>0){
        engine.skip(id,passed)
        if(!over(match.snapshot().phase))was=part(),before=match.snapshot().line
        draw()
      }
      const s=match.snapshot()
      say({kind:!went?'unskipped':over(s.phase)||s.period!==period||(s.phase==='break')!==(phase==='break')?'period':'skipped'})
      return true
    }
  }
  draw()
  return {visit,match,
    get court(){return court!},
    /** Whether the player is on the court, on the bench or neither. */
    get part(){return part()},
    update(dt:number){
      safe(match,dt)
      presence(dt)
      court!.update(dt)
      tell()
      // Walking away settles the rating as it stands.
      if(given!==null&&held===null&&!court!.official())held=given
    },
    stop(){court?.stop();court=undefined}
  }
}
export type LeagueGame=ReturnType<typeof leagueGame>
