import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {registerCost,bind} from '../performance-budget/index.ts'
import {chooseTerm,type Season} from './source.ts'
import {owner,createTimetable,type Input,type Term} from './index.ts'
import {attach} from './qa.ts'
import {release} from './release.ts'

export type Release={registry:string,ready:boolean,reason:string,terms?:Record<Term,Omit<Input,'year'>>}

export default {
  id:'uw-course-timetable',
  requires:['game-clock','resident-model','campus-room-registry'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    ctx.get<Residents>('resident-model') // assignment owner joins in milestone 2
    const rooms=ctx.get<CampusRooms>('campus-room-registry')
    const coverage=()=>rooms.status==='ready'?rooms.coverage():undefined
    const revision=()=>coverage()?.manifest.complete?coverage()?.revision:undefined
    const data:Release=release
    const run=createTimetable(clock,revision,rooms.reason??(coverage()?.revision!==data.registry?
      'Mismatched room revision':data.reason))
    ctx.onCleanup(run.stop)
    ctx.onCleanup(registerCost(owner,{
      cases:['mc-2065'],peak:2,resources:['source','index'],batches:[],
      active(){const status=run.service.status();return status.ready?[status.revision!]:[]},
      // This read-only provider has no per-frame publications.
      control:()=>()=>{},replay(){}
    }))
    bind(owner,data,'source')
    if(data.ready&&data.registry===revision()){
      const {year,term}=clock.now()
      if(!term||!data.terms)throw Error('Missing teaching term')
      const selected=chooseTerm(year,term as Season)
      const input=data.terms[selected]
      if(input.term!==selected||input.registry!==data.registry)throw Error('Invalid term release')
      run.install({...input,year})
    }
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa'))
      ctx.onCleanup(attach(ctx.city,run.service,clock,rooms,ctx.signal))
    return {service:run.service,teardown:run.stop}
  }
} satisfies Thing
