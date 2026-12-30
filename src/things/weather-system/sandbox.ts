import {Waterloo,type Report,type Sky} from '../../weather.ts'
import {createClock} from '../game-clock/index.ts'
import {owners} from '../game-clock/owners.ts'
import {CityState} from '../../city-state.ts'
import {crew} from '../../picnic.ts'
import {start as home} from '../../household.ts'
import {freeze,integer,key,max} from '../game-clock/calendar.ts'
import {createStore} from '../save-state/store.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {createEnvironment} from '../environment-state/service.ts'
import {draw,unsigned} from './climate.ts'
import {first,last} from './plan.ts'
import {accepts,install} from './world.ts'
import type {WeatherSystem} from './index.ts'

export type Fixture=Record<string,Record<number,number>>
export function forced(input:Fixture){
  const rows=new Map<number|string,number[]>()
  if(!input||Object.getPrototypeOf(input)!==Object.prototype)throw RangeError('Expected weather draw rows')
  for(const [day,row] of Object.entries(input)){
    if(!/^(?:\*|\d{4}-\d\d-\d\d|[1-9]\d*)$/.test(day))throw RangeError('Invalid weather date key')
    const id=day==='*'?'*':day.includes('-')?key(day):integer(Number(day),first-2,last+2)
    if(rows.has(id)||!row||Object.getPrototypeOf(row)!==Object.prototype)throw RangeError('Invalid weather draw row')
    const values=Array(12).fill(.5)
    for(const [index,value] of Object.entries(row)){
      if(!/^([0-9]|1[01])$/.test(index)||!Number.isFinite(value)||value<0||value>=1)throw RangeError('Invalid weather draw')
      values[Number(index)]=value
    }
    rows.set(id,values)
  }
  return rows
}
const descriptor={id:'weather-system',version:1,accepts,setup:()=>({})}
type Config={bytes?:string,denied?:boolean,failWrite?:boolean}
class Detached extends Waterloo {async refresh(){}}
type Attachment='detach'|'attach'|'duplicate'|'patch'|'presentation'|'none'|'defer'
type Fault='before'|'after'|'denied'|'write'|'none'

export function probes(service?:WeatherSystem,signal?:AbortSignal){
  let session:ReturnType<typeof world>|undefined
  const live=()=>{signal?.throwIfAborted();if(!session)throw new DOMException('No weather sandbox','AbortError');return session}
  function sandbox(seed:number,instant:number,config:Config={}){
    signal?.throwIfAborted()
    unsigned(seed);integer(instant)
    session?.stop()
    session=world(seed,instant,config)
    return session.restart()
  }
  return {sandbox,service,read:(t?:number)=>live().get().read(t),trace:()=>live().trace(),
    force:(input:Fixture)=>live().get().force(input),clear:()=>live().get().force({}),
    attachFault:(stage:Attachment)=>live().get().attachFault(stage),
    fault:(stage:Fault)=>live().fault(stage),stop:()=>session?.stop(),restart:()=>live().restart()}
}
function world(seed:number,instant:number,config:Config){
  let bytes=config.bytes??null,writes=0,registrations=0
  let fault:Fault=config.denied?'denied':config.failWrite?'write':'none'
  const events:unknown[]=[]
  const store=createStore([descriptor],()=>{
    if(fault==='denied')throw Error('Storage denied')
    return {getItem:()=>bytes,setItem(_,v){
      if(fault==='write')throw Error('Write failed')
      bytes=v;writes++;events.push({save:v})
    }}
  })
  const open=checkpoints(store)
  const status=()=>store.status(descriptor.id)
  const cleanup:(()=>void)[]=[]
  let current:ReturnType<typeof start>|undefined
  function stop(){
    current=undefined
    while(cleanup.length)cleanup.pop()!()
  }
  function get(){
    if(!current)throw new DOMException('Weather sandbox stopped','AbortError')
    return current
  }
  function start(){
    const clock=createClock(instant)
    cleanup.push(clock.stop)
    const w=new Detached(true)
    let wall=instant,projection:number|undefined
    w.wall=()=>wall
    w.choice={sky:'Clear'}
    w.projection=()=>projection??clock.now().instant
    const env=createEnvironment(clock,()=>w.value,w)
    cleanup.push(env.stop)
    cleanup.push(clock.subscribe('environment-state',e=>{
      if(!('kind' in e)){instant=e.reached;projection=undefined;env.refresh();events.push({receipt:e,revision:env.current().revision})}
    }))
    const {saved,write}=open(descriptor,(_,e)=>{throw e})
    let rows=forced({}),reset!:()=>void
    const actual=accepts(saved)?saved.seed:seed
    const fixture=(k:number,i:number)=>(rows.get(k)??rows.get('*'))?.[i]??draw(actual,k,i)
    const instance=install(clock,env,saved,fn=>{
      registrations++;events.push({registered:registrations})
      cleanup.push(()=>{fn();registrations--;events.push({registered:registrations})})
    },()=>write(instance.save()),{
      fixture,reset:fn=>{reset=fn},manual:()=>w.choice.sky,durability:()=>status()==='durable'?'durable':'session'
    },()=>seed,stage=>{if(stage===fault)throw Error('Weather setup failed '+stage+' registration')})
    instance.update()
    const s=instance.service
    function read(t=clock.now().instant){
      const reading=s.at(t),plan=s.plan(reading.date)
      const draws=Array.from({length:5},(_,j)=>{
        const k=plan.dayKey+j-2
        return [k,Array.from({length:12},(_,i)=>fixture(k,i))]
      })
      // Materialize the trace only for requested evidence, never for every
      // midpoint in a probability sweep or on an ordinary production read.
      const keys=[]
      for(const e of s.between(plan.start,Math.min(plan.end,max))){
        if(e.type==='boundary')keys.push({instant:e.instant,state:e.state,stage:e.stage,phaseId:e.phaseId})
      }
      const data=freeze({plan,reading,draws,keys,revision:env.current().revision,seed:actual,forced:rows.size})
      events.push(data)
      return data
    }
    const {control}=instance
    return {...s,clock,env,read,force(input:Fixture){
      const next=forced(input)
      reset();rows=next
      if(!w.choice.sky)env.invalidate(descriptor.id)
    },
    picnic(){
      s.stats()
      const state=new CityState({getItem:()=>null,setItem(){}})
      const workers=crew.map(id=>({id,shift:null}))
      const city={state,workers,drive:{},atTill:()=>false} as unknown as Parameters<typeof owners>[1]
      cleanup.push(owners(clock,city,home(clock.now()),()=>w.value.storm,s.forecast))
      return state.data
    },
    select(sky?:Sky){s.stats();w.set({sky},false,false)},
    project(t:number){s.stats();projection=integer(t);env.refresh();return w.value},
    packet(report:Report){s.stats();w.accept({report,clock:wall,stale:false});env.refresh()},
    advanceWall(t:number){s.stats();wall=integer(t);w.tick(true)},
    attachFault(stage:Attachment){
      s.stats()
      if(stage==='detach')return control.disconnect()
      if(stage==='attach'||stage==='duplicate')return control.attach()
      if(stage==='defer')return ()=>{if(current?.clock===clock)env.invalidate(descriptor.id)}
      if(!['patch','presentation','none'].includes(stage))throw RangeError('Unknown provider fault')
      control.reject(stage==='none'?undefined:stage)
    },
    flush(){write(s.save())},stop(){if(current?.clock===clock)stop()}}
  }
  return {stop,get,restart(){
    stop()
    try{return current=start()}catch(e){stop();throw e}
  },fault(stage:Fault){
    if(!['none','denied','write','before','after'].includes(stage))throw RangeError('Unknown weather fault')
    fault=stage
  },trace:()=>structuredClone({bytes,writes,registrations,status:status(),events})}
}
