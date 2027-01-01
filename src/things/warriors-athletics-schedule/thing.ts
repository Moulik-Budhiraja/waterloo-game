import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import type {CampusRegistry} from '../campus-building-registry/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {DoorHandling} from '../door-handling/thing.ts'
import type {SaveState} from '../save-state/service.ts'
import {accepts,createSchedule} from './index.ts'
import {attach,located} from './entrance.ts'
import {draw,replay,town} from './qa.ts'

export default {
 id:'warriors-athletics-schedule',version:1,accepts,requires:['game-clock','events-calendar','sports-rules','uw-course-timetable','campus-building-registry','campus-room-registry','save-state','resident-model','door-handling','localized-text-system'],
 async setup(ctx){
  const clock=ctx.get<GameClock>('game-clock'),classes=ctx.get<Timetable>('uw-course-timetable')
  const rooms:Record<string,string>={}
  if(classes.status().ready)try{
   const pac=await ctx.get<CampusRegistry>('campus-building-registry').resolve('PAC',undefined,ctx.signal)
   if(pac.status==='found'){
    const h=await ctx.get<CampusRooms>('campus-room-registry').open(pac.record.id,ctx.signal)
    try{
     for(const [label,g] of [['PAC Gym','pac-main'],['1105','pac-main'],['1106','pac-small']]){
      const r=h.find(label)
      if(r.status==='found')rooms[r.record.id]=g
     }
    }finally{h.release()}
   }
  }catch(error){
   ctx.signal.throwIfAborted()
   console.warn('PAC room lookup unavailable',error)
  }
  ctx.signal.throwIfAborted()
  const doors=ctx.get<DoorHandling>('door-handling'),store=ctx.get<SaveState>('save-state')
  // Dependants can amend during setup. The host takes checkpoints only once the world is running.
  let started=false,pending=false
  function checkpoint(){
   if(ctx.signal.aborted)return
   if(!started){pending=true;return}
   pending=false;ctx.checkpoint()
  }
  const place=located(ctx,doors)
  const service=createSchedule(clock,{classes,rooms,listed:true,events:ctx.get('events-calendar'),sports:ctx.get('sports-rules'),
   saved:ctx.saved as ReturnType<ReturnType<typeof createSchedule>['save']>|undefined,checkpoint,
   people:ctx.get<Residents>('resident-model'),located:(actor,site)=>started?place(actor,site):undefined,
   fallback:(actor,site)=>actor==='player'&&site==='pac'&&!!ctx.city.life.watcard,durable:()=>store.snapshot('warriors-athletics-schedule').status==='durable',
   weather:()=>({storm:ctx.clock.current().storm,snow:ctx.clock.current().snow>0})})
  ctx.onCleanup(service.stop)
  const entrance=attach(ctx,doors,clock,service)
  ctx.onCleanup(entrance.stop)
  if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   Object.assign(window,{athleticsQA:{...service,replay,town,draw,watch:entrance.watch}})
   ctx.onCleanup(()=>Reflect.deleteProperty(window,'athleticsQA'))
  }
  return {service,save:service.save,teardown(){entrance.stop();service.stop()},update({elapsed}){
   started=true
   service.update();entrance.update(elapsed)
   if(pending)checkpoint()
  }}
 }
} satisfies Thing
