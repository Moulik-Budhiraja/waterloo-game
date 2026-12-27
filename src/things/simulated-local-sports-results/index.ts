import {random} from '../../geo.ts'
import {seed} from '../resident-model/index.ts'
import {freeze} from '../game-clock/calendar.ts'
import {elsewhere,placeOf,squad,createCalendar} from '../sports-rules/fixtures.ts'
import {table} from '../sports-rules/league.ts'
import {gather,initial,over,pass,type Pair} from '../sports-rules/families.ts'
import {playOn,type Step} from '../sports-rules/model.ts'
import {newShifts} from '../sports-rules/bench.ts'
import type {Competition,Final,MatchDef,Outcome,SportsRules,State} from '../sports-rules/index.ts'
import {edition,league,matches,matchId,category,validate,type Filter,type Fixture} from './edition.ts'
import {hockeyTimeline,modelVersion,owner,profiles,rating} from './profiles.ts'

type Rates=Pair<number[]>
type Mark={at:number,state:State,event?:Step['event']}
type RecordRow=[string,number,number,number,Final['winner'],Final['phase'],boolean,number]
export type Save={version:1,fingerprint:string,seed:number,cursor:number,model:number,finals:RecordRow[],inputs:[string,Rates][],aliases:[string,string][]}
export function accepts(value:unknown):value is Save{
  const v=value as Save
  return !!v&&v.version===1&&v.model===modelVersion&&typeof v.fingerprint==='string'&&/^[0-9a-f]{64}$/.test(v.fingerprint)&&Number.isSafeInteger(v.seed)&&Number.isSafeInteger(v.cursor)&&
    Array.isArray(v.finals)&&v.finals.every(r=>Array.isArray(r)&&r.length===8&&typeof r[0]==='string'&&[r[1],r[2],r[3],r[7]].every(Number.isSafeInteger)&&
      r[2]>=0&&r[3]>=0&&r[7]>=0&&typeof r[6]==='boolean'&&over(r[5])&&[null,'a','b','draw'].includes(r[4]))&&
    Array.isArray(v.inputs)&&v.inputs.every(pair=>Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string'&&pair[1]&&
      [pair[1].a,pair[1].b].every(a=>Array.isArray(a)&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=100)))&&
    Array.isArray(v.aliases)&&v.aliases.every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='string'))
}

const scoring=(s:State)=>[s.score.a,s.score.b] as const
const when=(a:{at:number,id:string},b:{at:number,id:string})=>a.at-b.at||a.id.localeCompare(b.id)
const calendar=createCalendar({rows:[],skill:()=>50})
export function createResults(sports:SportsRules,now:()=>number,options:{
  rows?:readonly Fixture[],saved?:Save,seed?:number,equal?:boolean,intervene?:Competition['intervene'],fit?:(id:string)=>boolean
}={}){
  const rows=options.rows??edition.games
  validate(rows)
  const saved=options.saved,world=saved?.seed??options.seed??12345
  const byId=new Map<string,Fixture>(),groups=new Map<string,Fixture[]>(),aliases=new Map<string,string>()
  const logs=new Map<string,Mark[]>(),finals=new Map<string,Final>(),sizes=new Map<string,number>(),inputs=new Map<string,Rates>()
  const cache=new Map<string,ReturnType<typeof read>>()
  const recent=new Set<string>()
  // The model can reconstruct a completed, uninterrupted script. Retain
  // only the last few read histories, not every old lineup in the city.
  function trim(id:string){
    recent.add(id)
    if(recent.size<=12)return
    const first=recent.values().next().value!
    recent.delete(first);logs.delete(first);cache.delete(first)
  }
  const conflicts:{id:string,kept:string,rejected:string}[]=[]
  let cursor=saved?.cursor??now(),next=0,dirty=false,stopped=false
  for(const f of rows){
    for(const id of [f.id,f.row,matchId(f),...f.aliases])byId.set(id,f)
    const l=league(f)
    if(!groups.has(l))groups.set(l,[])
    groups.get(l)!.push(f)
  }
  const fixture=(id:string)=>byId.get(id.replace(/(\/replay)+$/,''))??null
  function alias(id:string,other:string){
    const f=fixture(id)
    if(!f||!other||byId.has(other)||stopped)return false
    const updated=freeze({...f,aliases:[...f.aliases,other]})
    for(const key of [updated.id,updated.row,matchId(updated),...updated.aliases])byId.set(key,updated)
    aliases.set(other,f.id);cache.delete(f.id);dirty=true
    return true
  }
  for(const [other,id] of saved?.aliases??[])alias(id,other)
  for(const [id,rates] of saved?.inputs??[])if(byId.has(id))inputs.set(id,rates)
  function definition(id:string):MatchDef{
    const f=byId.get(id)!,school=f.competition==='oua'
    const team=(t:string,i:number)=>({name:f.names[i],players:school?squad(t,f.sport,!i,options.fit):
      Array.from({length:f.competition==='ohl'?18:16},(_,j)=>'guest/'+t+'/'+f.sport+'/'+(j+1))})
    return {id:matchId(f),rules:f.rules,start:f.start,background:f.neutral?'neutral':'a',
      place:school?placeOf(f.venue,f.rules):elsewhere(f.competition==='ohl'?'hockey':'baseball'),
      sides:{a:team(f.home,0),b:team(f.away,1)}}
  }
  function profile(id:string){
    const f=byId.get(id)!,school=f.competition==='oua'
    const prior=(team:string)=>options.equal?50:rating(edition.priors[f.competition+'/'+f.season+'/'+team])
    return {seed:school&&matchId(f)!==f.id?undefined:seed(JSON.stringify([world,f.id,1,modelVersion])),
      ratings:school&&!options.equal?undefined:{a:prior(f.home),b:prior(f.away)},timeline:f.competition==='ohl'?hockeyTimeline:undefined}
  }
  function receipt(final:Final){
    const f=fixture(final.id)
    if(!f||stopped)return
    const earlier=finals.get(f.id)
    if(earlier){
      if(earlier.at===final.at&&earlier.score[0]===final.score[0]&&earlier.score[1]===final.score[1])return
      // A match-owner receipt takes precedence over the read projection.
      // Between old reciprocal receipts, retain the home ground's record.
      const authored=final.id===matchId(f)
      conflicts.push({id:f.id,kept:authored?final.id:earlier.id,rejected:authored?earlier.id:final.id})
      if(!authored)return
    }
    finals.set(f.id,freeze({...final,id:matchId(f)}))
    sizes.set(f.id,logs.get(f.id)?.length??0)
    if(logs.has(f.id))trim(f.id)
    cache.delete(f.id);dirty=true
  }
  for(const [id,at,a,b,winner,phase,overtime,size] of saved?.finals??[]){
    const f=fixture(id)
    if(!f)continue
    receipt({id,rules:f.rules,start:f.start,at,score:[a,b],names:[f.names[0],f.names[1]],winner,phase,...(overtime?{overtime:true}:{})})
    sizes.set(id,size)
  }
  // Recover an unchanged historical script lazily. Never expose the suffix.
  function history(f:Fixture):Mark[]{
    let log=logs.get(f.id)
    if(log)return log
    const final=finals.get(f.id)
    if(!final||!sizes.get(f.id))return []
    const d=definition(f.id),r=sports.rules(f.rules)!,p=profile(f.id),rates=inputs.get(f.id)
    const line=(k:'a'|'b')=>({active:d.sides[k].players.slice(0,r.players[1]),bench:d.sides[k].players.slice(r.players[1])})
    const state=gather(r,initial({a:line('a'),b:line('b')},r),f.start,f.start)
    const known=new Map((['a','b'] as const).flatMap(k=>d.sides[k].players.map((id,i)=>[id,rates?.[k][i]??p.ratings?.[k]??50] as const)))
    const steps:Step[]=[]
    playOn(r,state,newShifts(),{rng:random(p.seed??seed('sports-rules/'+d.id)),until:Infinity,home:f.neutral?null:'a',steps,rate:id=>known.get(id)??50})
    const times=p.timeline?.(state,steps)
    log=[{at:f.start,state},...steps.map((s,i)=>({...s,at:f.start+(times?.[i]??s.at)}))]
    const last=log.at(-1)!
    if(last.at!==final.at||last.state.score.a!==final.score[0]||last.state.score.b!==final.score[1]||log.length!==sizes.get(f.id))return []
    logs.set(f.id,log);trim(f.id)
    return log
  }
  const results=(from:number,until:number,filter:Filter={})=>{
    if(until<from)throw RangeError('Inverted range')
    const out:Outcome[]=[]
    for(const [key,f] of finals){
      const g=byId.get(key)!
      if(f.at<=from||f.at>until||f.phase==='abandoned'||!matches(g,filter))continue
      out.push(freeze({id:f.id,...(g.counts?{league:league(g)}:{}),sport:sports.rules(g.rules)?.sport??g.sport,rules:f.rules,at:f.at,
        teams:[g.home,g.away] as const,names:f.names,score:f.score,winner:f.winner,...(f.overtime?{overtime:true as const}:{})}))
    }
    return Object.freeze(out.sort(when))
  }
  const provider:Competition={
    owns:id=>byId.has(id)||groups.has(id),
    canonical:id=>{const f=fixture(id);return f?matchId(f):id},
    definition,profile,receipt,results,intervene:options.intervene,
    archive:()=>[...finals.values()],
    recorded:id=>finals.get(fixture(id)?.id??''),
    due(until){
      cursor=Math.max(cursor,until)
      const due=[]
      while(next<rows.length&&rows[next].start<=until){
        const f=rows[next++]
        if((f.status==='scheduled'||f.status==='provisional')&&!finals.has(f.id))due.push({id:matchId(f),start:f.start})
      }
      return due
    },
    inputs(id,rates,base,world){
      const f=byId.get(id)!
      if(!logs.has(f.id))logs.set(f.id,[{at:world,state:base}])
      if(f.competition==='oua'&&!options.equal)inputs.set(f.id,rates)
    },
    reached(id,at,state,event){
      const f=byId.get(id)!
      let log=logs.get(f.id)
      if(!log)logs.set(f.id,log=[])
      log.push({at,state,event});cache.delete(f.id)
      if(log.length===1)dirty=true
    },
    table(id){
      const group=groups.get(id)?.filter(g=>g.counts)
      if(!group?.length)return []
      const names=new Map(group.flatMap(f=>[[f.home,f.names[0]],[f.away,f.names[1]]] as const))
      const played=results(-Infinity,cursor).filter(r=>r.league===id).map(r=>({...r,a:r.teams[0],b:r.teams[1]}))
      const oua=group[0].competition==='oua'
      const order=oua?calendar.order(id):{id,ties:'oua' as const,share:group[0].competition==='cbl',
        worth:{win:2,loss:0,draw:1,default:0,overtime:[2,1] as const},names:(t:string)=>names.get(t)??t}
      if(group[0].sport.endsWith('soccer'))order.worth={...order.worth,win:3}
      return freeze(table([...names.keys()],played,order))
    }
  }
  const remove=sports.bindCompetition(owner,provider)
  const off=profiles(sports)
  function check(t:number){if(t>cursor||!Number.isSafeInteger(t))throw RangeError('Beyond committed time')}
  function read(f:Fixture,t:number){
    const final=finals.get(f.id),ended=final&&final.at<=t?final:null
    const log=history(f)
    let n=log.length
    while(n&&log[n-1].at>t)n--
    const mark=log[n-1],s=mark?.state
    const live=!ended&&t===cursor&&t>=f.start?sports.match(matchId(f))?.snapshot():null
    const factor=f.competition==='ohl'&&s?.phase==='live'?1.9:1
    const state=live??(s&&!ended?pass(sports.rules(f.rules)!,s,s.at+Math.floor((t-mark.at)/factor)):s)
    return freeze({fixture:f,attempt:1,revision:n||Number(!!ended),instant:ended?.at??t,
      phase:ended?.phase??state?.phase??f.status,score:ended?.score??(state?[state.score.a,state.score.b] as const:null),
      period:state?.period??null,remaining:state?.clock??null,extra:state?.extra??null,ball:state?.ball??null,line:state?.line??null,
      serial:n,winner:ended?.winner??null,decision:ended?s?.shootout?'shootout':ended.overtime?'overtime':ended.phase:null,
      attended:false,provenance:f.row})
  }
  function snapshot(id:string,t=cursor){
    check(t)
    const f=fixture(id)
    if(!f)return null
    const old=cache.get(f.id)
    if(old&&(old.instant===t||finals.get(f.id)?.at===old.instant&&old.instant<=t))return old
    const row=read(f,t)
    if(t===cursor)cache.set(f.id,row)
    return row
  }
  function plays(id:string,after=0,t=cursor){
    check(t)
    const f=fixture(id)
    if(!f)return Object.freeze([])
    const log=history(f)
    return freeze(log.flatMap(({state,at,event},i)=>i<after||at>t?[]:[{id:f.id+'/1/'+(i+1),serial:i+1,at,period:state.period,
      type:event?.kind??(i?state.phase:'start'),actor:event?.actor??null,before:i?scoring(log[i-1].state):[0,0],after:scoring(state),revision:i+1}]))
  }
  const service={
    edition:()=>freeze({version:1,fingerprint:edition.fingerprint,coverage:edition.coverage,audit:'/assets/things/'+owner+'/audit.json',fixtures:rows.length,conflicts:[...conflicts]}),
    fixture,snapshot,plays,
    schedule(from:number,until:number,filter:Filter={}){
      if(until<from)throw RangeError('Inverted range')
      return Object.freeze(rows.filter(g=>g.start>=from&&g.start<until&&matches(g,filter)).map(g=>byId.get(g.id)!))
    },
    results(from:number,until:number,q?:Filter){check(until);return freeze(results(from,until,q).map(r=>({...r,id:byId.get(r.id)!.id})))},
    category
  }
  function save():Save{
    return {version:1,fingerprint:edition.fingerprint,seed:world,cursor,model:modelVersion,aliases:[...aliases],inputs:[...inputs],
      finals:[...finals].map(([id,f])=>[id,f.at,...f.score,f.winner,f.phase,!!f.overtime,sizes.get(id)??0])}
  }
  return {service,save,alias,update(checkpoint:()=>boolean){
    if(dirty&&!stopped)dirty=!checkpoint()
  },stop(){
    if(stopped)return
    stopped=true
    for(const release of off.reverse())release()
    remove();logs.clear();cache.clear()
  }}
}
