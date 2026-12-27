import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import type {CampusRegistry} from '../campus-building-registry/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {accepts,createSchedule} from './index.ts'

export default {
 id:'warriors-athletics-schedule',version:1,accepts,requires:['game-clock','events-calendar','sports-rules','uw-course-timetable','campus-building-registry','campus-room-registry','save-state'],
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
  const service=createSchedule(clock,{classes,rooms,events:ctx.get('events-calendar'),sports:ctx.get('sports-rules'),
   saved:ctx.saved as ReturnType<ReturnType<typeof createSchedule>['save']>|undefined,checkpoint:ctx.checkpoint,
   weather:()=>({storm:ctx.clock.current().storm,snow:ctx.clock.current().snow>0})})
  ctx.onCleanup(service.stop)
  if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   Object.assign(window,{athleticsQA:service})
   ctx.onCleanup(()=>Reflect.deleteProperty(window,'athleticsQA'))
  }
  return {service,update:service.update,save:service.save,teardown:service.stop}
 }
} satisfies Thing
