import {freeze,exact} from '../localized-text-system/catalogue.ts'
import {rulesets,valid,dated,type Ruleset} from './rulesets.ts'
import {initial,advance,next,reduce,order,over,pass,pastHalf,gather,suspend,resume,reopened,without,shorten,names,phases,kinds,
  type State,type Side,type Pair,type Line,type PlayEvent,type Phase} from './families.ts'
import {fresh,validBook,type Book} from './queue.ts'
import type {SkillKey} from './skills.ts'
export type {Ruleset,State,Side,PlayEvent,Phase}

export type Status='committed'|'duplicate'|'stale'|'late'|'invalid'|'disposed'
/** A level rectangle around the playing area. `length` runs along `yaw`'s local x axis, as in src/park-plan.ts. */
export type Place=Readonly<{world:string,x:number,y:number,z:number,yaw:number,length:number,width:number}>
export type MatchDef=Readonly<{id:string,rules:string
  /** The world instant of the first restart. */
  start:number,place:Place,sides:Pair<Readonly<{name:string,players:readonly string[]}>>}>
export type Snapshot=Omit<State,'at'> & Readonly<{id:string,rules:string,sport:string,start:number,place:Place,names:Pair<string>
  /** The match's own time in milliseconds. New events carry this. */
  instant:number,revision:number
  /** The last serial taken from each source. The next event of a source is one higher. */
  serials:Readonly<Record<string,number>>}>
export type Notice=Readonly<{type:'opened'|'score'|'foul'|'period'|'substitution'|'suspended'|'final',match:string,instant:number,revision:number}>
export interface Match {
  snapshot():Snapshot
  event(e:PlayEvent):Status
  /** `queued` when the game is full and its court has a queue. */
  join(person:string,side?:Side):Status|'queued'
  leave(person:string,reason:string):Status
  substitute(off:string,on?:string):Status
  suspend(reason:string):Status
  resume():Status
}
/** A finished game as it is kept. */
export type Final=Readonly<{id:string,rules:string,start:number,at:number,phase:Phase,score:readonly [number,number],
  names:readonly [string,string],winner:State['winner']}>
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
type Record_={def:MatchDef,serials:Record<string,number>,revision:number,half:boolean,state:State}
export type Saved={matches:Record_[],finals:Final[],courts?:Record<string,Book>}
/** Whoever runs a court with a queue. `next` is the person who goes on when somebody leaves. */
export type Host={join(match:string,person:string):boolean,leave(match:string,person:string):boolean,next(match:string):string|undefined}
type Live={def:MatchDef,rules:Ruleset,total:number,now:number,revision:number,serials:Record<string,number>
  /** The state before the events of `state.at`, which are sorted again whenever another arrives. */
  base:State,batch:PlayEvent[],state:State,mark:Record_|null,handle:Match}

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
  if(!object(d)||!exact(d,['id','rules','start','place','sides'])||!text(d.id)||!text(d.rules)||!Number.isSafeInteger(d.start)||
    !validPlace(d.place)||!object(d.sides)||!exact(d.sides,names))return false
  const {a,b}=d.sides as Record<Side,unknown>
  return [a,b].every(s=>object(s)&&exact(s,['name','players'])&&text(s.name)&&people(s.players))&&
    people([...(a as {players:string[]}).players,...(b as {players:string[]}).players])
}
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
  return data.matches.every(m=>object(m)&&exact(m,['def','serials','revision','half','state'])&&validDef(m.def)&&object(m.serials)&&
      Object.values(m.serials).every(count)&&count(m.revision)&&typeof m.half==='boolean'&&validState(m.state))&&
    data.finals.every(f=>object(f)&&exact(f,['id','rules','start','at','phase','score','names','winner'])&&text(f.id)&&text(f.rules)&&
      finite(f.start)&&finite(f.at)&&over(f.phase as Phase)&&Array.isArray(f.score)&&f.score.length===2&&f.score.every(count)&&
      Array.isArray(f.names)&&f.names.length===2&&f.names.every(n=>text(n))&&[null,'a','b','draw'].includes(f.winner as null))&&
    new Set([...data.matches,...data.finals].map(m=>(m as Final).id??(m as Record_).def.id)).size===data.matches.length+data.finals.length
}

/** Metres from a point to the edge of a place, and zero on it. */
export function distance(p:Place,x:number,z:number){
  const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-p.length/2),Math.max(0,Math.abs(dx*s+dz*c)-p.width/2))
}

export function createRules(options:{now:()=>number,saved?:unknown,checkpoint?:()=>void,skill?:SportsRules['skill']}){
  const book=new Map(rulesets.map(r=>[r.id,r])),live=new Map<string,Live>(),waiting=new Map<string,Record_>()
  const listeners=new Map<string,Set<(e:Notice)=>void>>(),queue:Notice[]=[]
  const courts=new Map<string,Book>()
  let host:Host|undefined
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
    state:pass(m.rules,m.state,m.now)})
  /** Make `state` the present one, and say what changed. */
  function commit(m:Live,state:State,steps=1){
    const was=m.state
    m.state=state;m.revision+=steps
    if(over(state.phase)){
      m.mark=null;m.batch=[]
      finals.push(freeze({id:m.def.id,rules:m.rules.id,start:m.def.start,at:options.now(),phase:state.phase,
        score:[state.score.a,state.score.b] as const,names:[m.def.sides.a.name,m.def.sides.b.name] as const,winner:state.winner}))
      dirty=true
    }else if(state.phase!=='live'&&state.phase!=='planned'&&state.phase!=='gathering'){m.mark=image(m);dirty=true}
    if(state.score.a!==was.score.a||state.score.b!==was.score.b)tell(m,'score')
    if(state.team.a+state.team.b>was.team.a+was.team.b)tell(m,'foul')
    if(state.period!==was.period||state.phase==='break'&&was.phase!=='break')tell(m,'period')
    if(state.line!==was.line&&JSON.stringify(state.line)!==JSON.stringify(was.line))tell(m,'substitution')
    if((state.phase==='suspended')!==(was.phase==='suspended')&&!over(state.phase))tell(m,'suspended')
    if(over(state.phase))tell(m,'final')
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
  /** Something other than a play event changes the state now. */
  function change(m:Live,fn:(s:State)=>State|'late'|'invalid'):Status{
    if(stopped)return 'disposed'
    if(over(m.state.phase))return 'late'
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
    if(instant>m.now)return 'invalid'
    // From here on the serial is spent, whatever becomes of the event.
    m.serials[source]=serial
    reach(m,instant)
    if(instant<m.state.at||over(m.state.phase))return 'late'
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
    commit(m,state)
    return 'committed'
  }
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
    return change(m,s=>{
      const side=names.find(k=>s.line[k].active.includes(off)),changes=m.rules.changes
      if(!side||changes==='none'||s.phase==='live'&&changes!=='fly'||s.phase==='suspended')return 'invalid'
      const {active,bench}=s.line[side],next=on??bench[0]
      if(next===undefined?active.length<=m.rules.minimum:!bench.includes(next)||s.out.includes(next))return 'invalid'
      const line=next===undefined?{active:active.filter(p=>p!==off),bench:[...bench,off]}:
        {active:active.map(p=>p===off?next:p),bench:[...bench.filter(p=>p!==next),off]}
      return shorten(m.rules,{...s,line:{...s.line,[side]:line}},side)
    })
  }
  function add(def:MatchDef,rules:Ruleset,state:State,serials:Record<string,number>={},revision=0){
    const m:Live={def,rules,total:state.at,now:state.at,revision,serials,base:state,batch:[],state,mark:null,handle:null!}
    m.handle=Object.freeze({
      snapshot(){
        // What the rules will do at this very instant is not done yet, so later events of the instant can still count.
        const {at,...rest}=pass(m.rules,m.state,over(m.state.phase)?m.state.at:m.now)
        return freeze(structuredClone({...rest,id:def.id,rules:m.rules.id,sport:m.rules.sport,start:def.start,place:def.place,
          names:{a:def.sides.a.name,b:def.sides.b.name},instant:at,revision:m.revision,serials:m.serials}))
      },
      event:(e:PlayEvent)=>event(m,e),
      join:(p:string,side?:Side)=>join(m,p,side),
      leave:(p:string,_reason:string)=>leave(m,p),
      substitute:(off:string,on?:string)=>substitute(m,off,on),
      suspend:(_reason:string)=>change(m,suspend),
      resume:()=>change(m,resume)
    } satisfies Match)
    live.set(def.id,m)
    return m
  }
  function restore(r:Record_,rules:Ruleset){
    const m=add(freeze(structuredClone(r.def)),rules,reopened(structuredClone(r.state)),{...r.serials},r.revision+1)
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
      if(!rules||rules.family!=='possession'||rules.unconfirmed?.length)return {status:'invalid',id}
      const line=(k:Side):Line=>{
        const {players}=def.sides[k],full=rules.players[1]
        return {active:players.slice(0,full),bench:players.slice(full)}
      }
      if(!rules.organised&&names.some(k=>def.sides[k].players.length>rules.players[1]))return {status:'invalid',id}
      const m=add(freeze(structuredClone(def)),rules,initial({a:line('a'),b:line('b')}))
      const first=gather(rules,m.state,options.now(),def.start)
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
    update(dt:number){
      if(stopped||!(dt>0)||!Number.isFinite(dt))return
      if(!settled)settle()
      for(const m of [...live.values()]){
        if(over(m.state.phase))continue
        if(m.state.phase==='planned'||m.state.phase==='gathering'){
          const state=gather(m.rules,m.state,options.now(),m.def.start)
          if(state!==m.state){commit(m,state);m.base=m.state}
          continue
        }
        m.total+=dt*1000;m.now=Math.floor(m.total+1e-6)
        reach(m,m.now)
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
