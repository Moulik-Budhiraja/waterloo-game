import type {Point} from '../interaction-arbitration/geometry.ts'
import {valid,type Cursor,type Patch} from './patch.ts'
import type {Actor,Rules} from './rules.ts'
import {sample,type Question} from './draws.ts'
export type {Patch,Cursor} from './patch.ts'
export type {Rules,Actor} from './rules.ts'

// Seconds of unpaused simulation, from the reference clips in the spec.
export const reach=16/30,withdraw=8/30,flight=3*1001/30000
const expiry=30,timeout=10,selecting=.1,slack=1e-9

export type Place=Readonly<{id:string,patch:Patch}>
export type Station=Readonly<{
  id:string,generation:number,level:number,at:Point,games:readonly string[],places:readonly Place[]
  // Places near enough to share one game.
  pairs:readonly (readonly [number,number])[]
  // Take every place or none. The caller gives them back once.
  reserve:(match:string,places:Readonly<Record<Actor,number>>)=>(()=>void)|undefined
  // Why the places no longer hold, if they do not.
  lost:(match:string)=>string|undefined
}>
export type Phase='invited'|'approaching'|'framing'|'ready'|'acting'|'resolving'|'recovering'|'final'|'leaving'|'released'
export type Name='offered'|'declined'|'reserved'|'occupied'|'framed'|'ready'|'begin'|'aim'|'release'|'contact'|'miss'|'commit'|
  'recovery'|'finish'|'cancel'|'turn'|'result'|'interrupted'|'released'
export type Notice=Readonly<{event:Name,serial:number,time:number,match:string,station:string,revision:number,turn:number
  actor?:Actor,move?:number,reason?:string,shown?:Readonly<Record<string,number>>}>
export type Receipt=Readonly<{match:string,station:string,game:string,players:readonly Actor[],time:number,
  cause:string,winner?:Actor,contacts:number,shown:Readonly<Record<string,number>>}>
type Reply=Readonly<{accepted:boolean,reason?:string,revision:number,match?:string}>
export type Command=Readonly<{match:string,generation:number,station:number,turn:number,actor:Actor,serial:number}&(
  {kind:'begin'|'aim'|'release',at?:Cursor}|{kind:'cancel'}|{kind:'step',right:number})>
export type Contact=Readonly<{match:string,generation:number,actor:Actor,move:number,stroke:number,gap:number}>
type Move={serial:number,actor:Actor,down:number,at?:Cursor,effort?:number,choice?:number,stroke:number,landed:number
  stage:'held'|'reach'|'touch'|'withdraw'|'flight'|'reset',from:number,due:number}
type Session={
  match:string,generation:number,station:Station,rules:Rules,places:Record<Actor,number>,players:readonly Actor[]
  phase:Phase,since:number,revision:number,turn:number,state:any,inputs:Map<Actor,number>
  move?:Move,plan?:{at:number,choice?:number},played:Set<Actor>,contacts:number,suspended:boolean,free?:()=>void,receipt?:Receipt
}
const freeze=Object.freeze
// How far through its stroke a hand is: one at the contact, zero when it is back.
const ease=(u:number)=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t)}
export const thinking=(skill:number)=>1.2-.8*skill

/** One local game at a time, whoever owns the seat, the lens and the hands. */
export function createShell(options:{skill?:(who:Actor)=>number,draw?:(q:Question)=>number}={}){
  const skill=options.skill??(()=>.5),draw=options.draw??sample
  const stations=new Map<string,Station>(),games=new Map<string,Rules>(),bad=new Set<string>()
  const listeners=new Set<(n:Notice)=>void>(),queue:Notice[]=[],receipts=new Map<string,Receipt>()
  let now=0,serial=0,generation=0,revision=0,session:Session|undefined,busy=false,stopped=false

  function publish(s:Session,event:Name,time:number,more:Partial<Notice>={}){
    s.revision=++revision
    queue.push(freeze({event,serial:++serial,time,match:s.match,station:s.station.id,revision,turn:s.turn,shown:shown(s),...more}))
  }
  function flush(){
    if(busy)return
    busy=true
    try{while(queue.length){const n=queue.shift()!;for(const fn of [...listeners])try{fn(n)}catch{/* one observer cannot stop a game */}}}
    finally{busy=false}
  }
  const reply=(accepted:boolean,reason?:string,match?:string):Reply=>freeze({accepted,reason,revision,match})
  const shown=(s:Session):Readonly<Record<string,number>>=>{try{return freeze({...s.rules.shown(s.state)})}catch{return freeze({})}}
  // Broken rules stop their own game and no other.
  function rule<T>(s:Session,fn:()=>T,time:number):T|undefined{
    try{return fn()}catch{bad.add(s.rules.id);stopAt(s,'provider',time)}
  }
  const mover=(s:Session)=>s.rules.turn(s.state)
  const live=(match:string)=>session?.match===match&&session.phase!=='released'?session:undefined

  function enter(s:Session,phase:Phase,time:number){s.phase=phase;s.since=time}
  function open(s:Session,time:number,changed:boolean){
    enter(s,'ready',time);s.move=undefined;s.plan=undefined
    const who=rule(s,()=>mover(s),time)
    if(s.phase!=='ready')return
    if(changed)publish(s,'turn',time,{actor:who})
    publish(s,'ready',time,{actor:who})
    if(who!==undefined&&who!=='player')s.plan={at:time+thinking(skill(who))}
  }
  // Every ending passes here once, in the same order whatever caused it.
  function end(s:Session,cause:string,time:number,winner?:Actor){
    if(s.receipt)return s.receipt
    const m=s.move
    if(m&&!m.landed&&m.stage!=='withdraw'&&m.stage!=='reset')publish(s,'cancel',time,{actor:m.actor,move:m.serial,reason:cause})
    const receipt=s.receipt=freeze({match:s.match,station:s.station.id,game:s.rules.id,players:s.players,time,cause,
      ...winner===undefined?{}:{winner},contacts:s.contacts,shown:shown(s)})
    receipts.set(s.match,receipt)
    for(const old of receipts.keys())if(receipts.size>32)receipts.delete(old)
    if(cause!=='result')publish(s,'interrupted',time,{reason:cause})
    return receipt
  }
  function release(s:Session,time:number){
    if(s.phase==='released')return
    enter(s,'released',time);s.move=undefined;s.plan=undefined
    const free=s.free
    s.free=undefined
    if(session===s)session=undefined
    try{free?.()}catch{/* the owner keeps its own fault */}
    publish(s,'released',time,{reason:s.receipt?.cause})
  }
  function stop(s:Session,cause:string,winner?:Actor){
    const receipt=end(s,cause,now,winner)
    release(s,now);flush()
    return receipt
  }

  function swing(s:Session,m:Move,time:number){m.stage='reach';m.from=time;m.due=time+reach;enter(s,'resolving',time)}
  function back(s:Session,m:Move,time:number){m.stage='withdraw';m.from=time;m.due=time+withdraw;enter(s,'recovering',time);publish(s,'recovery',time,{actor:m.actor,move:m.serial})}
  function begin(s:Session,actor:Actor,at:Cursor|undefined,time:number){
    s.move={serial:++serial,actor,down:time,at,stroke:0,landed:0,stage:'held',from:time,due:Infinity}
    enter(s,'acting',time);publish(s,'begin',time,{actor,move:s.move.serial})
  }
  function drop(s:Session,m:Move,time:number,reason:string){
    publish(s,'miss',time,{actor:m.actor,move:m.serial,reason});publish(s,'finish',time,{actor:m.actor,move:m.serial})
    open(s,time,false)
  }
  function letGo(s:Session,at:Cursor|undefined,time:number,choice?:number){
    const m=s.move!,{rules}=s
    m.at=at
    publish(s,'release',time,{actor:m.actor,move:m.serial})
    if(rules.profile==='placement'){
      const legal=rule(s,()=>rules.legal(s.state,m.actor),time)??[]
      if(s.receipt)return
      m.choice=choice??(at&&rule(s,()=>rules.pick(at),time))
      // An illegal or lifted hand touches nothing and keeps the turn.
      if(m.choice===undefined||!legal.includes(m.choice)){drop(s,m,time,at||choice?'illegal':'outside');return}
      swing(s,m,time)
    }else if(rules.profile==='aim'){
      m.effort=effort(time-m.down);m.stage='flight';m.from=time;m.due=time+flight
      enter(s,'resolving',time)
    }
  }
  function touch(s:Session,m:Move,time:number){
    const {rules}=s
    if(rules.profile!=='placement')return
    s.state=rule(s,()=>rules.land(s.state,m.actor),time)??s.state
    if(s.receipt)return
    m.landed++;s.contacts++
    publish(s,'contact',time,{actor:m.actor,move:m.serial})
    // The whole choice is settled by its first contact.
    if(m.landed===1){s.played.add(m.actor);publish(s,'commit',time,{actor:m.actor,move:m.serial})}
    const result=rule(s,()=>rules.result(s.state),time)
    if(result){end(s,'result',time,result.winner);publish(s,'result',time,{actor:result.winner})}
    if(!s.receipt||result)back(s,m,time)
  }
  // Another knock of the same choice is still to come.
  const more=(s:Session,m:Move)=>!s.receipt&&m.landed>0&&m.stroke===m.landed-1&&m.landed<m.choice!
  function due(s:Session,m:Move){
    const {rules}=s,time=m.due
    if(m.stage==='reach'){m.stage='touch';return}
    if(m.stage==='flight'&&rules.profile==='aim'){
      s.state=rule(s,()=>rules.grade(s.state,m.effort!,m.at),time)??s.state
      if(s.receipt)return
      s.played.add(m.actor);s.contacts++
      publish(s,'contact',time,{actor:m.actor,move:m.serial});publish(s,'commit',time,{actor:m.actor,move:m.serial})
      m.stage='reset';m.from=time;m.due=time+flight
      enter(s,'recovering',time);publish(s,'recovery',time,{actor:m.actor,move:m.serial})
      return
    }
    if(m.stage==='withdraw'&&more(s,m)){m.stroke++;swing(s,m,time);return}
    publish(s,'finish',time,{actor:m.actor,move:m.serial})
    if(s.receipt){enter(s,'final',time);release(s,time);return}
    // A missed first knock leaves the turn where it was. Anything that landed has used it.
    if(rules.profile==='placement'&&m.landed){
      s.state=rule(s,()=>rules.pass(s.state,m.actor),time)??s.state
      if(s.receipt)return
      s.turn++;open(s,time,true)
    }else open(s,time,false)
  }
  function decide(s:Session){
    const plan=s.plan!,time=plan.at,{rules}=s,who=mover(s)!
    if(rules.profile!=='placement'){s.plan=undefined;return}
    if(plan.choice===undefined){
      const ranked=rule(s,()=>rules.rank(s.state,who),time)
      if(!ranked?.length){if(!s.receipt)stopAt(s,'provider',time);return}
      const q=draw([s.match,who,s.turn,'choice']),best=q<.25+.75*skill(who)
      plan.choice=best?ranked[0]:ranked.at(-1);plan.at=time+selecting
      begin(s,who,{u:.5,v:plan.choice===2?.75:.25},time)
      s.plan=plan
    }else{s.plan=undefined;letGo(s,s.move!.at,time,plan.choice)}
  }
  // The earliest thing still to happen. A hand waiting for its contact holds everything else.
  function next(s:Session):{at:number,run:()=>void}|undefined{
    if(s.phase==='invited')return {at:s.since+expiry,run:()=>{publish(s,'declined',s.since+expiry,{reason:'expired'});stopAt(s,'expired',s.since+expiry)}}
    if(s.phase==='approaching'||s.phase==='framing')return {at:s.since+timeout,run:()=>stopAt(s,'timeout',s.since+timeout)}
    const m=s.move
    if(m&&m.stage!=='held'&&m.stage!=='touch')return s.suspended&&more(s,m)?undefined:{at:m.due,run:()=>due(s,m)}
    if(s.plan&&!s.suspended)return {at:s.plan.at,run:()=>decide(s)}
  }
  function stopAt(s:Session,cause:string,time:number){end(s,cause,time);release(s,time)}

  function invite(r:{station:string,game:string,places:Record<Actor,number>}){
    const station=stations.get(r.station),rules=games.get(r.game),players=Object.keys(r.places)
    if(stopped||session||!station||!rules||bad.has(r.game)||!station.games.includes(r.game))return reply(false,'unavailable')
    if(players.length<rules.players[0]||players.length>rules.players[1]||!players.includes('player'))return reply(false,'players')
    const places=players.map(p=>r.places[p])
    if(new Set(places).size!==places.length||places.some(n=>!station.places[n])||
      places.length===2&&!station.pairs.some(pair=>pair.every(n=>places.includes(n))))return reply(false,'places')
    // The guest starts, and the guest is the player.
    players.sort((a,b)=>Number(b==='player')-Number(a==='player')||(a<b?-1:1))
    const s:Session={match:station.id+'#'+(++generation),generation,station,rules,places:{...r.places},players:freeze(players),
      phase:'invited',since:now,revision,turn:0,state:undefined,inputs:new Map(),played:new Set(),contacts:0,suspended:false}
    try{s.state=rules.start(s.players)}catch{bad.add(r.game);return reply(false,'provider')}
    session=s
    publish(s,'offered',now);flush()
    return reply(true,undefined,s.match)
  }
  const current=(c:{match:string,generation:number})=>{const s=live(c.match);return s?.generation===c.generation?s:undefined}
  return {
    registerStation(d:Station){
      if(stations.has(d.id)||!d.places.length||d.places.some(p=>!valid(p.patch))||new Set(d.places.map(p=>p.id)).size!==d.places.length||
        typeof d.reserve!=='function'||typeof d.lost!=='function'||d.pairs.some(pair=>pair.some(n=>!d.places[n])))throw Error('Invalid station '+d.id)
      stations.set(d.id,d)
      return ()=>{
        if(stations.get(d.id)!==d)return
        stations.delete(d.id)
        if(session?.station===d)stop(session,'removed')
      }
    },
    registerGame(r:Rules){
      if(games.has(r.id)||!['placement','aim','steer'].includes(r.profile)||![r.start,r.turn,r.result,r.shown].every(f=>typeof f==='function'))throw Error('Invalid game '+r.id)
      games.set(r.id,r);bad.delete(r.id)
      return ()=>{
        if(games.get(r.id)!==r)return
        games.delete(r.id)
        if(session?.rules===r)stop(session,'removed')
      }
    },
    subscribe(fn:(n:Notice)=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}},
    nearby:(p:Point&{level:number})=>freeze([...stations.values()].filter(s=>s.level===p.level&&Math.hypot(s.at.x-p.x,s.at.z-p.z)<=3)
      .sort((a,b)=>Math.hypot(a.at.x-p.x,a.at.z-p.z)-Math.hypot(b.at.x-p.x,b.at.z-p.z)||(a.id<b.id?-1:1)).map(s=>s.id)),
    invite,
    decline(match:string,reason='declined'){
      const s=live(match)
      if(s?.phase!=='invited')return reply(false,'stale')
      publish(s,'declined',now,{reason});stop(s,reason)
      return reply(true)
    },
    // Both places are taken together, when the player starts for theirs.
    enter(match:string){
      const s=live(match)
      if(s?.phase!=='invited'||now>=s.since+expiry-slack)return reply(false,'stale')
      const free=s.station.reserve(s.match,s.places)
      if(!free){stop(s,'busy');return reply(false,'busy')}
      s.free=free;enter(s,'approaching',now);publish(s,'reserved',now);flush()
      return reply(true)
    },
    occupied(match:string,time=now){
      const s=live(match)
      if(s?.phase!=='approaching')return reply(false,'stale')
      enter(s,'framing',time);publish(s,'occupied',time,{actor:'player'});flush()
      return reply(true)
    },
    framed(match:string){
      const s=live(match)
      if(s?.phase!=='framing')return reply(false,'stale')
      // A view that came back in the middle of a game continues it.
      publish(s,'framed',now);open(s,now,!s.contacts&&!s.turn);flush()
      return reply(true)
    },
    // The view was given away for a moment. The turn waits until it is safe again.
    reframe(match:string){
      const s=live(match)
      if(!s||s.phase!=='ready'&&s.phase!=='framing')return reply(false,'stale')
      s.plan=undefined;enter(s,'framing',now)
      return reply(true)
    },
    input(c:Command){
      const s=current(c)
      if(!s||c.station!==s.station.generation||c.turn!==s.turn)return reply(false,'stale')
      if(!s.players.includes(c.actor)||c.actor!=='player')return reply(false,'actor')
      if(!Number.isSafeInteger(c.serial)||c.serial<=(s.inputs.get(c.actor)??0))return reply(false,'duplicate')
      const at='at' in c?c.at:undefined
      if(at&&!(at.u>=0&&at.u<=1&&at.v>=0&&at.v<=1))return reply(false,'invalid')
      s.inputs.set(c.actor,c.serial)
      const m=s.move,mine=m?.actor===c.actor&&m.stage==='held'
      if(s.suspended&&c.kind!=='cancel')return reply(false,'suspended')
      if(c.kind==='begin'){
        if(s.phase!=='ready')return reply(false,'phase')
        if(mover(s)!==c.actor)return reply(false,'turn')
        if(s.rules.profile==='steer')return reply(false,'profile')
        if(!at)return reply(false,'outside')
        begin(s,c.actor,at,now)
      }else if(c.kind==='step'){
        if(s.rules.profile!=='steer'||s.phase!=='ready'||Math.abs(c.right)!==1)return reply(false,'profile')
        const {rules}=s
        s.state=rule(s,()=>rules.step(s.state,c.right),now)??s.state
        if(!s.receipt){s.played.add(c.actor);publish(s,'commit',now,{actor:c.actor})}
      }else if(!mine)return reply(false,'phase')
      else if(c.kind==='aim')m.at=at
      else if(c.kind==='release')letGo(s,at,now)
      else{publish(s,'cancel',now,{actor:c.actor,move:m.serial,reason:'released'});open(s,now,false)}
      flush()
      return reply(true)
    },
    // Only the owner of the hand may say that it touched, and only for the stroke that is due.
    observeContact(c:Contact){
      const s=current(c),m=s?.move
      if(!s||!m||m.stage!=='touch'||m.serial!==c.move||m.actor!==c.actor||m.stroke!==c.stroke)return reply(false,'stale')
      if(!Number.isFinite(c.gap)||c.gap>.005||c.gap<-.002){
        publish(s,'miss',m.due,{actor:m.actor,move:m.serial,reason:'contact'});back(s,m,m.due);flush()
        return reply(false,'contact')
      }
      touch(s,m,m.due);flush()
      return reply(true)
    },
    suspend(match:string,on:boolean){
      const s=live(match)
      if(!s||s.suspended===on)return
      s.suspended=on
      const m=s.move
      if(on&&m&&!m.landed&&['held','reach','touch','flight'].includes(m.stage)){
        publish(s,'cancel',now,{actor:m.actor,move:m.serial,reason:'suspended'});open(s,now,false)
      }else if(on&&m?.landed&&!s.receipt&&(m.stage==='reach'||m.stage==='touch')){
        // The first knock stands. A second one on its way turns back from where it is and waits.
        const left=1-Math.min(1,(now-m.from)/reach)
        m.stroke--;back(s,m,now);m.from=now-withdraw*left;m.due=m.from+withdraw
      }
      if(!on&&m?.stage==='withdraw')m.due=Math.max(m.due,now)
      // Time spent looking elsewhere is not time spent thinking.
      if(!on&&s.plan)s.plan={at:now+thinking(skill(mover(s)!))}
      flush()
    },
    interrupt(match:string,reason:string){
      const s=live(match)
      return s?stop(s,reason):receipts.get(match)
    },
    // Leaving needs no legal move, no view and nobody's agreement.
    leave(match:string,actor:Actor='player'){
      const s=live(match)
      if(!s||!s.players.includes(actor))return receipts.get(match)
      const other=s.players.find(p=>p!==actor)
      return stop(s,s.receipt?'result':s.contacts&&other?'quit':'left',s.receipt?.winner??(s.contacts?other:undefined))
    },
    advance(dt:number){
      if(!(dt>=0)||!Number.isFinite(dt))return
      const end=now+dt
      // A hand that nobody saw arrive did not touch anything.
      const s=session,late=s?.move
      if(s&&late?.stage==='touch'&&dt>0){
        publish(s,'miss',late.due,{actor:late.actor,move:late.serial,reason:'unseen'});back(s,late,late.due)
      }
      while(session){
        if(session.phase!=='invited'){
          const lost=session.station.lost(session.match)
          if(lost){stopAt(session,lost,now);break}
        }
        const step=next(session)
        if(!step||step.at>end+slack)break
        now=Math.max(now,step.at);step.run()
      }
      now=end;flush()
    },
    now:()=>now,
    legal(match:string,actor:Actor){
      const s=live(match)
      return s&&s.rules.profile==='placement'&&mover(s)===actor?freeze([...s.rules.legal(s.state,actor)]):freeze([])
    },
    receipt:(match:string)=>receipts.get(match),
    hand(actor:Actor){return session?.move?.actor===actor?pose(session.move,now):undefined},
    read(viewer:Actor='player'){
      const s=session
      if(!s)return
      const m=s.move,mine=m?.actor===viewer
      return freeze({match:s.match,generation:s.generation,station:s.station.id,stationGeneration:s.station.generation,game:s.rules.id,
        profile:s.rules.profile,hands:s.rules.hands,phase:s.phase,revision:s.revision,turn:s.turn,actor:mover(s),players:s.players,places:freeze({...s.places}),
        played:s.played.has(viewer),contacts:s.contacts,suspended:s.suspended,shown:shown(s),final:!!s.receipt,winner:s.receipt?.winner,
        // Nobody else's unplayed hand is public.
        ...mine&&m.stage==='held'&&s.rules.profile==='aim'?{effort:effort(now-m.down)}:{}})
    },
    dispose(){
      if(stopped)return
      stopped=true
      if(session)stop(session,'unload')
      listeners.clear();stations.clear();games.clear();queue.length=0
    }
  }
}
// Frame times do not add up exactly, so the halfway mark needs a little rounding.
export const effort=(held:number)=>Math.max(0,Math.min(1,Math.round(held*1e9)/1e9))
function pose(m:Move,now:number){
  const t=now-m.from
  return freeze({move:m.serial,stroke:m.stroke,stage:m.stage,at:m.at,landed:m.landed,
    weight:m.stage==='reach'?ease(t/reach):m.stage==='touch'?1:m.stage==='withdraw'?1-ease(t/withdraw):0})
}
export type Shell=ReturnType<typeof createShell>
export type Reading=NonNullable<ReturnType<Shell['read']>>
