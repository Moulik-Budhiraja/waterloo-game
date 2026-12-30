import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Residents} from '../resident-model/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {registerCost,bind} from '../performance-budget/index.ts'
import {chooseTerm,type Season} from './source.ts'
import {accepts,owner,createTimetable,type Input,type Term} from './index.ts'
import {attach} from './qa.ts'
import {release} from './release.ts'

export type Release={registry:string,ready:boolean,reason:string,terms?:Record<Term,Omit<Input,'year'>>}

export default {
  id:'uw-course-timetable',
  requires:['game-clock','resident-model','campus-room-registry','save-state'],version:1,accepts,
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    const residents=ctx.get<Residents>('resident-model')
    const store=ctx.get<SaveState>('save-state')
    const rooms=ctx.get<CampusRooms>('campus-room-registry')
    const coverage=()=>rooms.status==='ready'?rooms.coverage():undefined
    const revision=()=>coverage()?.manifest.complete?coverage()?.revision:undefined
    const data:Release=release
    function nextTerm(instant:number){
      const {year,term}=clock.at(instant)
      if(!term||!data.terms)throw Error('Missing teaching term')
      const selected=chooseTerm(year,term as Season)
      const input=data.terms[selected]
      if(!input?.finals||input.term!==selected||input.registry!==data.registry)throw Error('Invalid term release')
      return {...input,year}
    }
    const run=createTimetable(clock,revision,rooms.reason??(coverage()?.revision!==data.registry?
      'Mismatched room revision':data.reason),{residents,saved:ctx.saved,checkpoint:ctx.checkpoint,nextTerm,
        durability:()=>store.snapshot(owner).status})
    ctx.onCleanup(run.stop)
    ctx.onCleanup(registerCost(owner,{
      cases:['mc-2065'],peak:2,resources:['source','index','circulation'],batches:[],
      active(){const status=run.service.status();return status.ready?[status.revision!]:[]},
      // No scene output. The paired harness replays the recorded demand to its observers.
      control:()=>()=>{},replay(){}
    }))
    bind(owner,data,'source')
    const ready=data.ready&&data.registry===revision()
    if(ready)run.install(nextTerm(clock.now().instant))
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa')){
      ctx.onCleanup(attach(ctx.city,run.service,clock,rooms,ctx.signal))
      if('__take' in window&&'timetableProbe' in window&&typeof window.timetableProbe==='function')
        ctx.onCleanup(window.timetableProbe({subscribe:run.service.subscribe,boundary:run.boundary}))
    }
    return {service:run.service,teardown:run.stop,save:ready?run.save:undefined}
  }
} satisfies Thing
