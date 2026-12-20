// Loopback-only test world. The clock, resident store and timetable here have
// no path to the live checkpoint, and the caller supplies all fixture records.
import {createClock,type GameClock,type Request} from '../game-clock/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {createTimetable,owner,accepts,type Input,type Saved,type Assignment,type Edit,type Delivery} from './index.ts'
import {provider} from './commitments.ts'
import {checkpoints} from '../feature-modules/storage.ts'

type Town=Parameters<typeof createResidents>[1]
type ClockSave=ReturnType<GameClock['save']>
type Failure='storage'|'reduce'|'commit'|'setup'|''
export function simulation(input:Input,instant:number,town?:Town){
  const residents=createResidents(Math.floor(instant/60000),town)
  const revision=input.registry
  let clock:GameClock,run:ReturnType<typeof createTimetable>
  let fault:Failure='',writes=0,clockWrites=0,subscriptions=0
  let clockBytes:ClockSave|undefined,bytes:{data:unknown,version:number}|undefined
  const events:Delivery[]=[]
  function start(){
    clock=createClock(instant,{saved:clockBytes,
      checkpoint(record){clockBytes=record;clockWrites++;return true},
      fault(phase,id){if(id===owner&&phase===fault)throw Error('Injected '+phase)}})
    const item={id:owner,version:1,accepts,setup(){return {}}}
    const {saved,write}=checkpoints({
      read:()=>bytes,write(_,data){if(fault==='storage')throw Error('Write denied');bytes=data;writes++}
    })(item,(_,error)=>{throw error})
    const people={...residents,subscribe(...args:Parameters<typeof residents.subscribe>){
      if(fault==='setup')throw Error('Setup failed after clock subscription')
      const off=residents.subscribe(...args)
      subscriptions++
      return ()=>{subscriptions--;off()}
    }}
    run=createTimetable(clock,()=>revision,undefined,{residents:people,saved,checkpoint:()=>write(run.save())})
    try{
      run.install(input)
      run.service.subscribe(undefined,e=>events.push(e))
    }catch(e){run.stop();throw e}
    return run.service
  }
  function restart(){
    run.stop()
    clock.stop()
    return start()
  }
  function restore(payload:Saved=run.save()){
    if(!accepts(payload))throw Error('Invalid timetable save')
    bytes={version:1,data:structuredClone(payload)}
    clockBytes=clock.save()
    return restart()
  }
  function assignments(id:string,rows:Assignment[]){
    const p=residents.get(id)
    if(!p)throw Error('Unknown test resident')
    const values=new Map<string,Assignment|null>()
    for(const [encoded] of residents.facts(id,provider))values.set(JSON.parse(encoded)[2],null)
    for(const a of rows)values.set('section/'+a.section,a)
    return residents.commit(provider,residents.serial(provider)+1,{[id]:p.revision},[...values].map(([key,value])=>({
      kind:'fact',provider,id,key,value,version:1})))
  }
  const request=(id:string,untilMs:number):Request=>({owner:'test',reason:'wait',id,untilMs})
  async function lifecycle(){
    const original=run
    let release!:(data:Input)=>void
    const pending=run.refresh(()=>new Promise(resolve=>{release=resolve}),new AbortController().signal)
    original.stop();original.stop()
    fault='setup'
    let failed=false
    try{restart()}catch(e){failed=String(e).includes('after clock subscription')}
    fault=''
    // Prove both clock registrations unwound by binding the same owner again
    // to the very same clock, then remove it before the new generation.
    const retry=createTimetable(clock,()=>revision)
    try{retry.install(input)}finally{retry.stop()}
    const service=restart()
    release({...input,revision:'late'})
    return {failed,subscriptions,stale:await pending,status:service.status()}
  }
  function dispose(){run?.stop();clock?.stop();residents.stop()}
  try{start()}catch(e){dispose();throw e}
  return {
    get service(){return run.service},
    get clock(){return clock},
    assignments,lifecycle,restore,restart,dispose,
    install:(data:Input)=>{run.install(data);input=data},
    advanceMs(ms:number){
      if(!Number.isSafeInteger(ms)||ms<0)throw RangeError('Milliseconds required')
      return clock.step(ms/1000)
    },
    interruptAt(at:number){
      return clock.registerSchedule('phone','call',{once:[{id:'call',instant:at,kind:'interrupt',reason:'call'}]})
    },
    skip:(id:string,until:number)=>clock.skip(request(id,until)),
    preview:(id:string,until:number)=>clock.preview(request(id,until)),
    apply:(rev:string,serial:string,edits:Edit[])=>run.service.apply(rev,serial,edits),
    fail:(which:Failure)=>{fault=which},
    inspect:(id?:string)=>({writes,clockWrites,subscriptions,events:structuredClone(events),saved:run.save(),
      durable:structuredClone(bytes),status:run.service.status(),instant:clock.now().instant,
      facts:id?residents.facts(id,provider):undefined})}
}
