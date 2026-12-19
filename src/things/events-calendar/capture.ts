import {controlled} from './fixture.ts'
import {createClock,type GameClock} from '../game-clock/index.ts'
import {freeze} from '../game-clock/calendar.ts'
import {cruising,market,type Change} from './catalogue.ts'
import {createCalendar,programme,type Calendar,type Saved} from './index.ts'

type Command={op:'audit'|'benchmark'|'holiday'|'replace'|'skip'|'preview'|'query'|'restart'|'year'|'hold'|'unhold'|'obsolete'|'repeat',id:string,t:number,until?:number,series?:string,fail?:string}
type Fixture={case:string,consumers?:string[],catalogue:1,commands:Command[],reports:{step:number,owner:string,receipt:string,revision:number,change:Change}[]}
export function replay(live:GameClock,calendar:Calendar){
  let clock:GameClock,service:Calendar,fixture:Fixture,step=0,answer:unknown=null,restored=false
  let receipts:unknown[]=[],events:unknown[]=[]
  let actors:ReturnType<typeof controlled>|undefined,session='',failure=''
  type PeopleSave=ReturnType<ReturnType<typeof controlled>['registry']['save']>
  let reserved:{save:Saved,prior:ReturnType<GameClock['save']>,people:PeopleSave}|undefined
  function dispose(){service?.stop();clock?.stop();actors?.registry.stop();actors=undefined}
  function start(seed:number,saved?:Saved,prior?:ReturnType<GameClock['save']>,people?:PeopleSave){
    dispose()
    const before=fixture.case.startsWith('willis')?Date.parse('2026-06-13T15:59Z'):
      fixture.case.startsWith('midnight')?Date.parse('2027-01-01T04:58Z'):live.now().instant
    clock=createClock(before,{saved:prior})
    if(['work','attendance','storm','inspection'].includes(fixture.case)){
      actors=controlled(clock.now().instant,fixture.case,people)
      actors.controls.fail=(work,t)=>failure===work&&(work!=='storm'||t===1782504000000)
    }
    service=createCalendar(clock,saved,undefined,seed,actors?.controls??{rain:()=>failure==='rain'})
    service.drain()
    service.subscribe({},e=>events.push(e))
    clock.subscribe('recorder',e=>{if('reached' in e)receipts.push(e)})
  }
  function run(command:Command){
    const {op,t,until=t+1,id,series}=command
    failure=command.fail??''
    if(['hold','unhold','obsolete','repeat'].includes(op)){
      const external=op==='hold'||op==='unhold'
      const work=external?'restriction':op==='obsolete'?'structures':'release'
      const key=op==='repeat'?service.operations(session)!.orders.at(-1)!:id
      return service.report(external?'construction':'crew',key,{id:session,revision:1,work,ok:op!=='unhold',link:'king-frederick-water'})
    }
    for(const r of fixture.reports)if(r.step===step)service.report(r.owner,r.receipt,r)
    if(op==='restart'){
      const snap=reserved??{save:service.save(),prior:clock.save(),people:actors?.registry.save()}
      const {save}=snap
      start(save.seed,save,snap.prior,snap.people)
      restored=true
      return save.cursor
    }
    if(op==='audit'){
      const from=clock.boundary('2026-01-01',0),end=clock.boundary('2027-01-01',0)
      const rows=service.list(from,end)
      const games=service.list(clock.boundary('2026-09-01',0),clock.boundary('2027-04-01',0),{series:'kitchener-rangers-fans'})
      const dates=(series:string)=>rows.filter(r=>r.series===series).map(r=>r.date)
      const market=rows.filter(r=>r.series==='event-christkindl-market')
      return {signals:service.signals(2026),ids:rows.map(r=>r.id),games:games.map(r=>r.date),movies:dates('event-summer-concerts-and-movies'),
        convocations:dates('event-convocation').filter(date=>date.startsWith('2026-10')),homecoming:dates('event-homecoming'),march:dates('event-st-patricks-ezra'),
        publicHours:market.reduce((n,r)=>n+r.end-r.start,0)/60,
        tradingHours:market.filter(r=>r.children.some(c=>c.key==='trading')).reduce((n,r)=>n+r.end-r.start,0)/60,
        consumers:(fixture.consumers??[]).map(series=>[series,service.list(from,end,{consumer:series}).length])}
    }
    if(op==='holiday')return service.atSite('city-hall',t).flatMap(r=>r.children.map(c=>c.key))
    if(op==='replace'){
      const row=service.get(session)!,prior=service
      const change={id:session,expected:1,action:'cancel' as const,source:row.source,reason:'test'}
      let invalid=false,late=false
      try{service.register('host',1,[change,{...change,id:'missing'}])}catch{invalid=true}
      const saved=service.save()
      start(saved.seed,saved,clock.save())
      try{prior.register('host',1,[change])}catch{late=true}
      return {invalid,late,retained:JSON.stringify(row)===JSON.stringify(service.get(session))}
    }
    if(op==='benchmark'){
      const get=service.get
      get(session)
      return Array.from({length:11},()=>{
        let sum=0
        const at=performance.now()
        for(let i=0;i<100000;i++)sum+=get(session)!.start
        return {ms:performance.now()-at,sum}
      })
    }
    if(op==='year'){
      const rows=service.list(t,until,{series:market})
      return {sessions:rows.length,hours:rows.reduce((n,r)=>n+(r.close-r.open)/3600000,0)}
    }
    if(op==='query'){
      try{return service.list(t,until,series?{series}:{}).map(r=>r.id)}
      catch(e){if(e instanceof RangeError)return 'RangeError';throw e}
    }
    const request={owner:'recorder',id,reason:'calendar replay',untilMs:t}
    const result=op==='skip'?clock.skip(request):clock.preview(request)
    if(result.status!=='complete')throw Error(JSON.stringify(result))
    if(actors&&fixture.case==='attendance'&&service.attendance(session)?.pending&&!reserved)
      reserved={save:service.save(),prior:clock.save(),people:actors.registry.save()}
    if(fixture.case.startsWith('willis')||fixture.case.startsWith('midnight'))
      return {operations:service.operations(session),access:service.restrictions('willis-east'),history:service.history(session)}
    return {crossed:result.crossed.length,active:service.list(t,t+1,{series:cruising}).length}
  }
  return {
    prepare(input:unknown,seed:number){
      fixture=structuredClone(input as Fixture)
      if(fixture.catalogue!==1||!fixture.case||!Array.isArray(fixture.commands))throw Error('Invalid calendar fixture')
      step=0;answer=null;events=[];receipts=[];restored=false
      const now=live.now().instant,row=calendar.next(cruising,now)
      if(!row)throw Error('No live Cruising session')
      const binding={now,row,active:live.active(programme,row.open),phase:calendar.operations(row.id)}
      reserved=undefined;session=row.id;failure='';start(seed)
      if(fixture.case.startsWith('willis'))session='event-open-streets.2026-06-13.willis.main'
      if(fixture.case.startsWith('midnight'))session='event-new-years-eve.2026-12-31.city-hall.main'
      return binding
    },
    async ready(name:string){
      if(name==='catalogue'&&service)return
      if(name==='restored'&&restored)return
      if(name!=='settled'||step>=fixture.commands.length)throw Error('Unavailable calendar gate '+name)
      events=[];receipts=[];restored=false
      answer=run(fixture.commands[step++])
    },
    observe(){
      if(!service)return null
      const s=service.save()
      const l=s.ledger!,j=l.jobs.find(j=>j.row.id===session)
      const equipment=service.equipment(session)
      const detail=actors?{
        operations:service.operations(session),work:equipment.filter(u=>u.installed).map(u=>u.kind),
        permits:equipment.filter(u=>u.permit).length,shifts:service.shifts(session),
        attendance:service.attendance(session),guests:j?[...j.guests,...Object.values(j.declines).flat().map(([id,draw,threshold])=>({id,draw,threshold,state:'declined'}))]:[],
        facts:['p0001','p0002'].flatMap(id=>actors!.registry.facts(id,'events-calendar')),
        access:service.restrictions('king-frederick-water'),route:service.detour({from:'Frederick',to:'Water'}),
        service:service.serviceDemand('king'),posts:service.posts('king'),opened:j?.opened??false}:null
      return freeze({case:fixture.case,step,answer,events,receipts,detail,
        pending:s.history.length-s.delivered+l.events.length-l.sent+l.queue.pending.length+l.queue.retry.length,
        cursor:s.cursor,visits:service.list(s.cursor,Math.min(s.cursor+1,253402318799999)).reduce((n,r)=>n+service.attendance(r.id)!.observed,0)})
    },dispose
  }
}
