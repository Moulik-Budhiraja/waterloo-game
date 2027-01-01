import {createClock} from '../game-clock/index.ts'
import {createRules,type PlayEvent,type Saved} from '../sports-rules/index.ts'
import {createCalendar} from '../sports-rules/fixtures.ts'
import {over,type Side} from '../sports-rules/families.ts'
import {createMemories,follows,hold,lineOf} from '../sports-rules/memories.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Connections} from '../../connections.ts'
import {createResults,type Amendment,type Change,type Channel,type Full,type Gate,type Save} from './index.ts'
import {edition,stageEdition} from './edition.ts'
import {owner} from './profiles.ts'
import type {Results} from './scores.ts'

type Trial='legacy'|'ohl'|'schools'|'all'|'pair'
export type Live=Results
/** What the phone page reads, and how long an answer takes to reach it. */
export type Board={results:Results,deliver:(run:()=>void)=>void}
/** Everybody who takes the results from here in the finished game. None of them exists yet, so they only write down what they get. */
export const outlets:Readonly<Record<string,Channel>>={radio:'radio',television:'television',phone:'phone',bar:'conversation',news:'web'}
const followed='ohl/mens-ice-hockey/kitchener'
/** No goal by itself in normal or extra time, and a shootout that somebody wins. */
const quiet=()=>{let n=0;return ()=>++n<13?.999:n%2?.1:.9}
/** One resident who is always there, with nothing else on their mind. */
function townsfolk(){
  const facts=new Map<string,Map<string,unknown>>()
  let serial=0
  return {facts:(id:string)=>[...facts.get(id)??[]].map(([k,value])=>[JSON.stringify([id,owner,k]),{value}]),fact:(id:string,_:string,k:string)=>facts.get(id)?.get(k),
    get:(id:string)=>({id,revision:0}),loadIdentity:async()=>undefined,participant:()=>true,subscribe:()=>()=>{},serial:()=>serial,
    commit(_:string,n:number,__:unknown,changes:readonly {kind:string,id:string,key?:string,value?:unknown}[]){
      serial=n
      for(const c of changes)if(c.kind==='fact')facts.set(c.id,(facts.get(c.id)??new Map()).set(c.key!,c.value))
      return {status:'committed'}
    }} as unknown as Residents
}
export function probe(live:Live,staged=stageEdition(),page?:{city:Connections,board:Board}){
  const trace:unknown[]=[]
  let generation=0,serial=0,trial:Trial='legacy',clock:ReturnType<typeof createClock>,engine:ReturnType<typeof createRules>
  let results:ReturnType<typeof createResults>,pending:(()=>Promise<boolean>)|undefined,memory:ReturnType<typeof createMemories>,gate:Gate|undefined
  let heard:Record<string,(Change|{type:'snapshot',sequence:number,games:number})[]>={},failing='',held:(()=>void)|undefined
  const record=<T>(type:string,value:T)=>{trace.push({type,value});return value}
  function stop(){
    generation++;staged.stop()
    memory?.stop();results?.stop();engine?.stop();clock?.stop()
    if(page){page.board.results=live;page.board.deliver=run=>run()}
  }
  function settle(dt=1/60){engine.update(dt);memory.update(dt);results.update(()=>true)}
  function start(at:number,saved?:{sports:Saved,results:Save}){
    stop()
    clock=createClock(at)
    const skill=()=>50,now=()=>clock.now().instant,calendar=createCalendar({skill,rows:[]})
    const rows=edition.games.filter(g=>trial==='all'||(trial==='legacy'?g.row==='warriors-9409':trial==='pair'?g.row==='ohl-2026-5'||g.row==='ohl-2026-13':g.competition===(trial==='schools'?'oua':'ohl')))
    engine=createRules({now,skill,saved:saved?.sports,calendar})
    results=createResults(engine.service,now,{rows,equal:true,saved:saved?.results,intervene:(_,e)=>e.source===owner,...(trial==='pair'?{quiet}:{})})
    memory=createMemories({engine,residents:townsfolk(),calendar,now})
    settle()
    return record('generation',generation)
  }
  /** One event of play at this very instant, with the serial that the match expects. */
  function play(id:string,kind:'score'|'restart',side?:Side){
    const match=matchOf(id)!,s=match.snapshot()
    const by=side??s.ball??(s.serials[owner]??0)%2?'b':'a'
    return match.event({source:owner,serial:(s.serials[owner]??0)+1,instant:s.instant,kind,actor:s.line[side??s.ball??by].active[0],...(kind==='score'?{data:{points:1}}:{})})
  }
  function matchOf(id:string){
    const {fixture,attempt}=results.service.snapshot(id)!
    return engine.service.match(fixture.id+'/replay'.repeat(attempt-1))
  }
  return {
    ready:true,live,edition:live.edition,
    reset(kind:Trial,at:number){trial=kind;trace.length=0;heard={};failing='';gate=undefined;return start(at)},
    get service(){return results.service},
    advanceTo(untilMs:number){
      const result=clock.skip({owner,id:String(++serial),untilMs,reason:'sports replay'})
      if(result.status!=='complete')throw Error(result.status)
      settle()
      return record('committed',clock.now().instant)
    },
    /** Every consumer that the game does not have yet, and the gate of a venue. */
    bind(fn:(e:unknown)=>void,venue?:string){
      const off=[engine.service.subscribe(owner+'/recording',fn)]
      if(!venue)return off[0]
      for(const name of Object.keys(outlets))off.push(results.service.subscribe(owner+'/'+name,{},null,(c:Change|Full<unknown>)=>{
        (heard[name]??=[]).push(c.type==='snapshot'?{type:c.type,sequence:c.sequence,games:c.games.length}:c)
        results.service.ack(owner+'/'+name,c.sequence)
        if(c.type==='correction'&&failing===name)throw Error('Broken '+name)
      }))
      off.push(results.service.bindVenue(owner+'/gate',{venue,connect(g){gate=g}}))
      return ()=>{for(const f of off.reverse())f()}
    },
    feed(id:string,event:PlayEvent|{alias:string}|{generation:number}|{goal:Side}|{amend:Omit<Amendment,'id'>}|{gate:'admission'|'departure'}|{looked:number,by:string}|{failing:string}){
      if('alias' in event)return record('alias',results.alias(id,event.alias))
      if('generation' in event)return record('accepted',event.generation===generation)
      if('failing' in event)return record('failing',failing=event.failing)
      if('gate' in event)return record('gate',gate?.[event.gate](id,'player')??'unavailable')
      if('amend' in event)return record('amendment',results.amend({...event.amend,id} as Amendment))
      if('looked' in event){engine.looked(matchOf(id)!.snapshot().id,[event.by],event.looked);return true}
      if('goal' in event){
        const score=play(id,'score',event.goal)
        // The puck is dropped again at once, each time for the other side, until the game is over.
        if(score==='committed'&&!over(matchOf(id)!.snapshot().phase)){
          const s=matchOf(id)!.snapshot()
          if(s.phase==='dead')play(id,'restart')
        }
        settle()
        return record('goal',score)
      }
      const status=record('play',engine.service.match(id)?.event(event)??'unavailable')
      settle()
      return status
    },
    match:(id:string)=>matchOf(id)?.snapshot()??null,
    heard:()=>structuredClone(heard),
    /** What every outlet says about a game at one moment. */
    outlets:(id:string,at?:number)=>Object.fromEntries(Object.entries(outlets).map(([name,channel])=>[name,results.service.report(id,channel,at)])),
    /** The phone of the running game shows this replay from now on, and its answers may wait. */
    phone(mode:'replay'|'slow'|'late'|'live'){
      if(!page)return
      const {board}=page
      if(mode==='late'){held?.();held=undefined;return}
      board.results=mode==='live'?live:results.service
      board.deliver=mode==='slow'?run=>{held=run}:run=>run()
    },
    /** Let the residents take in what they saw. */
    async remember(){for(let i=0;i<40&&engine.owed().length;i++){memory.update(1);await new Promise(r=>setTimeout(r))}},
    talk:(id:string)=>memory.talk(id),
    /** Talk to somebody who follows Kitchener, with the game's own dialogue and nobody else around. */
    converse(trust:number,city=page!.city,who?:string){
      const n=Array.from({length:5000},(_,i)=>i+10).find(n=>follows('p'+n,followed))!,id=who??'p'+n
      const person={id:100067,x:1,y:0,z:0,action:'talk'},proto=Object.getPrototypeOf(city),State=city.state.constructor as new(store:unknown)=>Connections['state']
      const state=new State({getItem:()=>null,setItem(){}}),shown:{title:unknown,text:unknown,choices:string[]}[]=[]
      let choices:readonly (readonly [string,()=>void,...unknown[]])[]=[]
      state.remember(person.id).trust=trust
      const stand=Object.assign(Object.create(proto),{state,p:{x:0,y:0,z:0,elapsed:10},cam:{yaw:-Math.PI/2},drive:{},stops:[],
        crowd:{selected:[person],flee:new Map(),encounters:{active:new Map(),outUntil:0},dogs:{visible:new Set()}},
        life:{hands:{},visible:(_:unknown,__:unknown,x:number)=>x!==2},devices:{conversation(){}},panel:{hidden:true},
        numbers:{topic(){},offer(){},finish:()=>''},feelings:undefined,
        games:{known:()=>!!memory.talk(id).length,next(){const [t]=memory.talk(id),text=t&&lineOf(t);return text&&{text,speech:text,key:hold(t)}}},
        show(title:unknown,text:unknown,menu:typeof choices){choices=menu;shown.push({title,text,choices:menu.map(c=>c[0])})},close(){}})
      stand.talk(person)
      const ask=choices.find(c=>c[0]==='Ask about the game')
      ask?.[1]()
      return record('conversation',{person:id,offered:!!ask,shown})
    },
    async fault(kind:'checksum'|'late'){
      if(!staged.current())await staged.load(async()=>edition)
      if(kind==='late'){
        let release!:(data:typeof edition)=>void
        const read=new Promise<typeof edition>(resolve=>{release=resolve})
        const accepted=staged.load(()=>read)
        pending=()=>{release(edition);return accepted}
        return
      }
      return record('replacement',await staged.load(async()=>({...edition,fingerprint:'damaged'})))
    },
    reload(){
      const image=structuredClone({sports:engine.save(),results:results.save()})
      return start(clock.now().instant,image)
    },
    async drain(id:string){
      if(pending){const fn=pending;pending=undefined;record('late',await fn())}
      const snapshot=results.service.snapshot(id)
      return record('read',{snapshot,plays:results.service.plays(id),finals:engine.service.finals(),clock:clock.now().instant})
    },
    trace:()=>structuredClone(trace),stop
  }
}
export const probes=new WeakMap<object,ReturnType<typeof probe>>()
