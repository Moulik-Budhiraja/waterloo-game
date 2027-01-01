import {literal,ref,type Reference} from '../localized-text-system/index.ts'
import type {Moods} from '../moods-and-emotions/index.ts'
import type {Perception} from '../perception/index.ts'
import type {Group} from '../reputation-and-gossip/news.ts'
import {seed,type Change,type Residents} from '../resident-model/index.ts'
import {iso} from '../game-clock/calendar.ts'
import type {Due,Topic} from './crew.ts'
import type {createRules,Match,Outcome} from './index.ts'
import {seasonOf,type Calendar} from './fixtures.ts'
import {varsityRosters} from './rosters.ts'
import {athleteOf,skillOf,type SkillKey} from './skills.ts'
import {teamName} from './teams.ts'

const owner='sports-rules',hour=3600000,day=24*hour
/** All chosen. `look` is the seconds between two looks at the ball, `eye` its height for them, `wait` the longest that a result waits for the
 *  ball to be dead somewhere, `fresh` how long after a game people still feel it, and `news` how long others hear of it. */
export const memory={look:2,eye:1.2,wait:10,fresh:3*hour,news:14*day,topics:3,gain:.2,week:.6,ceiling:65,follows:.02,tries:3} as const
/** The people who follow a team, or a school in one sport. Nothing is kept for them. */
export const follows=(id:string,team:string)=>seed(id+'/follows/'+team)/2**32<memory.follows
/** Weeks run from Monday to Sunday. */
const weekOf=(at:number)=>Math.floor(((at-5*hour)/day+3)/7)
/** What a whole game teaches. Only somebody of a varsity team goes on past the ceiling, and only in their own sport. */
export function trained(skill:number,used:number,varsity:boolean){
  const gain=Math.min(memory.gain,memory.week-used),top=varsity?100:memory.ceiling
  return gain<=1e-9||skill>=top?skill:Math.round(Math.min(top,skill+gain)*1e6)/1e6
}
/** `as` is the side somebody played on, or that they only looked on. With a score they did not see the end. */
type Known={as:'a'|'b'|'saw',at:number,score?:readonly [number,number]}
type Engine=Pick<ReturnType<typeof createRules>,'service'|'owed'|'settled'|'looked'|'recall'|'leagues'>
export type News={groups(owner:string,revision:number,rows:Group[]):string,save():{registries:readonly {owner:string,revision:number,rows:Group[]}[]}}
export type Shown=Readonly<{match:Match,x:number,z:number}>
export type Options={engine:Engine,residents:Residents,calendar:Calendar,now:()=>number,signal?:AbortSignal
  moods?:Pick<Moods,'define'|'feel'>,perception?:Pick<Perception,'prepare'>,news?:News
  /** Matches that are drawn now, and where their ball is. */
  games?:()=>readonly Shown[]}

export function createMemories(o:Options){
  const {engine,residents:r,now}=o,{service}=engine
  let look=0,wait=0,held=0,stopped=false,loading=false,ready='',tries=0
  o.moods?.define({id:'match-won',feelings:{happy:[.35,3]}})
  o.moods?.define({id:'match-lost',feelings:{sad:[.25,2]}})
  const known=(id:string)=>r.facts(id,owner).flatMap(([k,v])=>{
    const key=JSON.parse(k)[2] as string
    return key.startsWith('knows/match/')?[[key.slice(12),(v as {value:Known}).value] as const]:[]
  })
  const knows=(id:string,game:string)=>r.fact(id,owner,'knows/match/'+game) as Known|undefined
  const fit=(id:string)=>{const p=r.get(id);return !!p&&(p as {death?:number}).death===undefined}

  /** Everybody who looks at a ball that is drawn. */
  function watch(){
    if(!o.perception||!o.games)return
    for(const {match,x,z} of o.games()){
      const {phase,place,id}=match.snapshot()
      if(phase==='planned'||phase==='gathering'||phase==='suspended')continue
      const {facts}=o.perception.prepare({world:place.world,revision:0,points:[{role:'ball',x,y:place.y+memory.eye,z}]})
      engine.looked(id,[...facts].filter(([,f])=>f.visible?.points.length).map(([p])=>p),memory.look)
    }
  }
  /** People are read from the town one at a time. */
  async function load(d:Due){
    loading=true
    try{
      for(const id of [...d.a,...d.b,...d.saw.map(w=>w.id)])if(!stopped&&!r.get(id))await r.loadIdentity(id)
      ready=d.id
    }catch(error){
      // A town that cannot be read is asked again. In the end those who are here remember without the others.
      if(!stopped&&!o.signal?.aborted){
        wait=10
        if(++tries>=memory.tries){console.warn('sports-rules memories',error);ready=d.id}
      }
    }finally{loading=false}
  }
  /** What one person keeps of a game. */
  function changes(d:Due,id:string,value:Known):Change[]{
    const played=value.as!=='saw',f=service.finals().find(f=>f.id===d.id),score=value.score??f?.score??[0,0]
    const result=!played?value.score?'left':'saw':f?.winner===value.as?'won':f?.winner==='a'||f?.winner==='b'?'lost':'drew'
    const out:Change[]=[
      {kind:'observation',id,subject:d.player?'player':played?id:[...d.a,...d.b].find(fit)??id,actor:null,source:owner,channel:played?'direct':'sight',event:'match/'+d.id,place:d.place,
        outcome:`${result} ${played?value.as+' ':''}${score.join('-')}`,objects:[],...(d.big||d.player?{consequential:true}:{})},
      {kind:'fact',id,provider:owner,key:'knows/match/'+d.id,version:1,value}]
    if(!played||!d.full.includes(id))return out
    const key=`sport/${d.sport}` as SkillKey,week=weekOf(d.at),kept=r.fact(id,owner,'trained/'+d.sport) as {week:number,gain:number}|undefined
    const used=kept?.week===week?kept.gain:0,skill=skillOf(r,id,key),next=trained(skill,used,athleteOf(id)?.sport===d.sport)
    if(next>skill)out.push({kind:'skill',id,key,value:next},
      {kind:'fact',id,provider:owner,key:'trained/'+d.sport,version:1,value:{week,gain:Math.round((used+memory.gain)*1000)/1000}})
    return out
  }
  /** Give a result to its people in one commit. Those who have it already, or have died, are left out. */
  function give(d:Due):'done'|'again'{
    const all=[...d.a.map(id=>[id,{as:'a',at:d.at}] as const),...d.b.map(id=>[id,{as:'b',at:d.at}] as const),
      ...d.saw.map(w=>[w.id,{as:'saw',at:d.at,...(w.score?{score:w.score}:{})}] as const)] as (readonly [string,Known])[]
    const rows=all.filter(([id])=>fit(id)&&!knows(id,d.id))
    function commit(some:typeof rows){
      const {status}=r.commit(owner,r.serial(owner)+1,Object.fromEntries(some.map(([id])=>[id,r.get(id)!.revision??0])),some.flatMap(([id,v])=>changes(d,id,v)))
      if(status==='committed')for(const [id,{as}] of some)feel(d,id,as)
      return status
    }
    if(!rows.length)return 'done'
    let status:string=commit(rows)
    // One person nobody can write to must not cost the others their memory.
    if(status==='invalid')for(const row of rows){
      const own:string=rows.length>1?commit([row]):status
      status=own==='invalid'?'committed':own
      if(status!=='committed')break
    }
    return status==='committed'?'done':'again'
  }
  function feel(d:Due,id:string,as:Known['as']){
    const winner=service.finals().find(f=>f.id===d.id)?.winner
    if(as==='saw'||winner!=='a'&&winner!=='b'||now()-d.at>memory.fresh)return
    o.moods?.feel(id,winner===as?'match-won':'match-lost',{instant:Math.floor(d.at)})
  }
  function settle(dt:number){
    const [d]=engine.owed()
    if(!d){ready='';held=0;return}
    if((wait-=dt)>0||loading)return
    if(ready!==d.id){void load(d);return}
    // A commit waits for a dead ball, so that nobody stops in the middle of a run.
    held+=dt
    if(held<memory.wait&&o.games?.().some(g=>g.match.snapshot().phase==='live'))return
    if(give(d)==='again'){wait=1;return}
    engine.settled(d.id);ready='';held=0;tries=0;stale=true
  }

  /** The key of the team that somebody could follow on one side of a result. It stays the same from season to season. */
  const teamKey=(g:Outcome,i:0|1)=>{const sport=o.calendar.find(g.id)?.sport??(g.league?o.calendar.parse(g.league)?.sport:undefined);return sport?g.teams[i]+'/'+sport:g.league?g.league.replace(/\/\d{4}$/,'')+'/'+g.teams[i]:undefined}
  let heard:{at:number,count:number,rows:{g:Outcome,keys:string[]}[]}|undefined
  /** Results of the last two weeks, up to the last full hour. */
  function lately(){
    const at=Math.floor(now()/hour)*hour,count=service.finals().length
    if(heard?.at!==at||heard.count!==count)heard={at,count,rows:service.results(at-memory.news,at).map(g=>({g,keys:([0,1] as const).flatMap(i=>teamKey(g,i)??[])}))}
    return heard.rows
  }
  /** The leagues somebody plays in, and their team there. */
  function teams(id:string){
    const a=athleteOf(id),own=a&&!id.startsWith('guest/')?[{league:`oua/${a.key}/${seasonOf(iso(Math.floor((now()-5*hour)/day)))}`,team:a.team}]:[]
    return [...own,...engine.leagues().flatMap(l=>l.teams.filter(t=>t.players.includes(id)).map(t=>({league:l.id,team:t.id})))]
  }
  function talk(id:string):readonly Topic[]{
    if(!r.participant(id)||id==='player')return []
    const finals=service.finals(),own=known(id),mine=new Set(own.map(([game])=>game)),out:Topic[]=[]
    for(const [game,k] of own){
      const f=finals.find(f=>f.id===game)
      if(!f)continue
      out.push({kind:k.as!=='saw'?'played':k.score?'left':'watched',game,at:f.at,sport:service.rules(f.rules)?.sport??f.rules,names:f.names,score:k.score??f.score,winner:f.winner,...(k.as==='saw'?{}:{side:k.as})})
    }
    const cares=new Map<string,boolean>(),recent=lately()
    for(const {g,keys} of recent)if(!mine.has(g.id)&&keys.some(k=>{let c=cares.get(k);if(c===undefined)cares.set(k,c=follows(id,k));return c}))
      out.push({kind:'heard',game:g.id,at:g.at,sport:g.sport,names:g.names,score:g.score,winner:g.winner})
    for(const {league,team} of teams(id)){
      const last=recent.filter(({g})=>g.league===league&&g.teams.includes(team)).at(-1)
      const rows=last?service.table(league):[],row=rows.find(x=>x.team===team)
      if(row?.rank)out.push({kind:'table',league,at:last!.g.at,team,name:row.name,rank:row.rank,of:rows.length})
    }
    return Object.freeze(out.sort((a,b)=>b.at-a.at).slice(0,memory.topics))
  }

  let stale=true,calm=5,asking=false
  const missing=new Set<string>()
  /** Tell the news who shares a team. Only people who are here and alive can be in it. */
  function register(dt:number){
    if(!o.news||!stale||asking||(calm-=dt)>0||engine.owed().length)return
    const all=[...Object.entries(varsityRosters).map(([key,ids])=>({key,ids:[...ids]})),
      ...engine.leagues().flatMap(l=>l.teams.map(t=>({key:l.id+'/'+t.id,ids:t.players.filter(p=>p!=='player'&&!p.startsWith('guest/'))})))]
    const next=all.flatMap(t=>t.ids).find(id=>!r.get(id)&&!missing.has(id))
    if(next){
      asking=true;calm=.5
      void r.loadIdentity(next).catch(()=>undefined).then(p=>{asking=false;if(!p)missing.add(next)})
      return
    }
    stale=false;calm=5
    const rows:Group[]=all.flatMap(({key,ids})=>{const members=ids.filter(fit).map(id=>({id,read:true,post:true}));return members.length?[{kind:'team' as const,key,members}]:[]})
    const old=o.news.save().registries.find(g=>g.owner===owner)
    if(old&&JSON.stringify(old.rows)===JSON.stringify(rows))return
    const status=o.news.groups(owner,(old?.revision??0)+1,rows)
    if(status!=='committed')console.warn('sports-rules teams',status)
  }
  // Leagues begin, and people die, at any time.
  let shape=''
  const off=[r.subscribe(undefined,e=>{if(e.kinds.includes('death'))stale=true}),
    service.subscribe(owner+'/memories',e=>{if(e.type==='table'){stale=true;heard=undefined}})]
  engine.recall({played:(person,id)=>{const k=knows(person,id);return !!k&&k.as!=='saw'},talk})
  return {talk,
    update(dt:number){
      if(stopped||!(dt>0))return
      if((look-=dt)<=0){look+=memory.look;if(look<0)look=memory.look;watch()}
      settle(dt)
      const now=engine.leagues().map(l=>l.id).join()
      if(now!==shape){shape=now;stale=true}
      register(dt)
    },
    stop(){if(stopped)return;stopped=true;off.forEach(f=>f());engine.recall(undefined)}
  }
}

/** What tells one topic from another. */
export const hold=(t:Topic)=>t.kind==='table'?'table/'+t.league:t.game
const name=(text:string)=>literal(text,'en-CA')
/** A topic as somebody says it. */
export function lineOf(t:Topic):Reference{
  if(t.kind==='table')return ref('sports-rules.talk.table',{team:name(teamName(t.team)===t.team?t.name:teamName(t.team)),rank:t.rank,of:t.of})
  const [a,b]=t.score,names=t.names
  // A pickup game has only sides, and no names worth saying.
  const pickup=names[0]==='Home'&&names[1]==='Away'
  if(t.kind==='left')return ref('sports-rules.talk.part',{a,b})
  if(t.kind==='played'){
    const own=t.side==='b'?1:0,score={result:t.winner===t.side?'won' as const:t.winner==='a'||t.winner==='b'?'lost' as const:'tied' as const,us:t.score[own],them:t.score[1-own]}
    return pickup?ref('sports-rules.talk.played',score):ref('sports-rules.talk.against',{...score,name:name(names[1-own])})
  }
  if(pickup)return ref('sports-rules.talk.ended',{a,b})
  const i=t.winner==='b'?1:0,said={winner:name(names[i]),loser:name(names[1-i]),a:t.score[i],b:t.score[1-i]}
  return ref(t.winner!=='a'&&t.winner!=='b'?'sports-rules.talk.level':t.kind==='heard'?'sports-rules.talk.heard':'sports-rules.talk.watched',said)
}
