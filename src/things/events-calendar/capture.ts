import {createClock,type GameClock} from '../game-clock/index.ts'
import {freeze} from '../game-clock/calendar.ts'
import {cruising,market,type Change} from './catalogue.ts'
import {createCalendar,programme,type Calendar,type Saved} from './index.ts'

type Command={op:'skip'|'preview'|'query'|'restart'|'year',id:string,t:number,until?:number,series?:string}
type Fixture={case:string,catalogue:1,commands:Command[],reports:{step:number,owner:string,receipt:string,revision:number,change:Change}[]}
export function replay(live:GameClock,calendar:Calendar){
  let clock:GameClock,service:Calendar,fixture:Fixture,step=0,answer:unknown=null,restored=false
  let receipts:unknown[]=[],events:unknown[]=[]
  function dispose(){service?.stop();clock?.stop()}
  function start(seed:number,saved?:Saved,prior?:ReturnType<GameClock['save']>){
    dispose()
    clock=createClock(live.now().instant,{saved:prior})
    service=createCalendar(clock,saved,undefined,seed)
    service.subscribe({},e=>events.push(e))
    clock.subscribe('recorder',e=>{if('reached' in e)receipts.push(e)})
  }
  function run(command:Command){
    const {op,t,until=t+1,id,series}=command
    for(const r of fixture.reports)if(r.step===step)service.report(r.owner,r.receipt,r)
    if(op==='restart'){
      const save=service.save()
      start(save.seed,save,clock.save())
      restored=true
      return save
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
      start(seed)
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
      return freeze({case:fixture.case,step,answer,events,receipts,pending:s.history.length-s.delivered,
        cursor:s.cursor,visits:service.list(s.cursor,Math.min(s.cursor+1,253402318799999)).reduce((n,r)=>n+service.attendance(r.id)!.observed,0)})
    },dispose
  }
}
