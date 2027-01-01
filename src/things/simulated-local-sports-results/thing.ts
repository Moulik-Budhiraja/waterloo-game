import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Calendar} from '../events-calendar/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {SportsRules} from '../sports-rules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {createSchedule} from '../warriors-athletics-schedule/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {createResults,roofed,accepts,type Save} from './index.ts'
import {createScores} from './scores.ts'
import {edition,stageEdition,matchId,through} from './edition.ts'
import {owner} from './profiles.ts'
import {probes,probe,type Board} from './qa.ts'

export function correctCalendar(events:Calendar){
  const g=edition.games.find(f=>f.row==='ohl-2026-38')!,id=g.aliases[0]
  for(let i=0;i<2;i++){
    const row=events.get(id)
    if(!row||row.cancelled||row.open!==g.scheduled)return false
    try{
      return events.register(owner,row.revision,[{id,expected:row.revision,action:'move',date:g.date,start:1080,end:1260,
        reason:'OHL game 38',source:'https://media.chl.ca/wp-content/uploads/sites/5/2026/06/16134158/2026-27-OHL-SCHEDULE.pdf'}],'ohl-2026-38')
    }catch(error){if(i||events.get(id)?.revision===row.revision)throw error}
  }
  return false
}
export default {
  id:'simulated-local-sports-results',version:1,scope:'world',accepts,
  requires:['game-clock','save-state','events-calendar','sports-rules','localized-text-system','resident-model','warriors-athletics-schedule','weather-system','phone-network-and-numbers'],
  async setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),sports=ctx.get<SportsRules>('sports-rules'),store=ctx.get<SaveState>('save-state')
    const events=ctx.get<Calendar>('events-calendar'),residents=ctx.get<Residents>('resident-model')
    const athletics=ctx.get<ReturnType<typeof createSchedule>>('warriors-athletics-schedule')
    const air=ctx.get<WeatherSystem>('weather-system'),phone=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    const staged=stageEdition()
    ctx.onCleanup(staged.stop)
    await staged.load(async()=>edition)
    ctx.signal.throwIfAborted()
    correctCalendar(events)
    const results=createResults(sports,()=>clock.now().instant,{rows:through(clock.now().year+1),saved:ctx.saved as Save|undefined,
      fit:p=>(residents.get(p) as {death?:unknown}|undefined)?.death===undefined,
      // A sky that somebody chose says nothing about the days before or after.
      weather:{simulated(){const {simulated,pins}=air.snapshotOverrides();return simulated&&pins.storm===undefined},
        storm:at=>air.forecast().at(at),next:(after,until)=>air.forecast().next(after,until)},
      // A floor between the player and the game does not stop the score strip, but nobody attends through it.
      level:place=>Math.abs(ctx.player.y-place.y)<3||!roofed(place)})
    ctx.onCleanup(results.stop)
    let durable=store.snapshot(owner).status==='durable'
    ctx.onCleanup(store.watch(owner,s=>{durable=s.status==='durable'}))
    ctx.onCleanup(sports.subscribe(owner,e=>{
      if(e.type!=='final')return
      const f=results.service.fixture(e.match),now=clock.now().instant
      if(!f||f.competition!=='oua'||now-f.start>86400000)return
      const id=matchId(f),booking=athletics.session(id)
      if(!booking)return
      const final=sports.finals().find(r=>r.id===id)
      if(final)athletics.amend({provider:owner,expected:athletics.snapshot().revision,instant:now,id,finish:final.at,receipt:f.id+'/finish'})
    }))
    const board:Board={results:results.service,deliver:run=>run()}
    const scores=createScores(ctx.city,{results:()=>board.results,online:()=>phone.status()?.reason==='connected',deliver:run=>board.deliver(run)})
    ctx.city.scores=scores
    ctx.onCleanup(()=>{scores.stop();if(ctx.city.scores===scores)delete ctx.city.scores})
    if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=probe(results.service,staged,{city:ctx.city,board})
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.stop();probes.delete(ctx.city)})
    }
    return {service:results.service,save:results.save,teardown:results.stop,update(){
      results.update(()=>{ctx.checkpoint();return durable&&store.snapshot(owner).status==='durable'})
      scores.update()
    }}
  }
} satisfies Thing
