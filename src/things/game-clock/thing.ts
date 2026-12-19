import {registerCapture} from '../capture-harness/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {accepts,createClock,type GameClock} from './index.ts'

const probes=new WeakMap<object,ReturnType<typeof probe>>()
export const clockQA=(city:object)=>probes.get(city)
function probe(signal:AbortSignal){
  let service:GameClock|undefined,fail='',record:unknown,saves=0
  const trace:unknown[]=[]
  const open=checkpoints({read:()=>record,write(_,r){record=r;saves++}})
  function create(initial:number,options:{calendarId?:string,restart?:boolean}={}){
    signal.throwIfAborted()
    service?.stop()
    if(!options.restart){record=undefined;saves=0}
    trace.length=0;fail=''
    const {saved,write}=open(thing,(_,e)=>{throw e})
    service=createClock(initial,{calendarId:options.calendarId,saved:saved as ReturnType<GameClock['save']>,
      fault(phase,owner){if(fail===phase+'/'+owner)throw Error('Injected fault')},
      checkpoint(data){write(data);return true}})
    service.subscribe('clockQA',event=>trace.push(event))
    return service
  }
  return {create,trace:()=>structuredClone(trace),read:()=>({current:service?.now(),saves,record:structuredClone(record)}),
    fault(phase:string,owner:string){fail=phase+'/'+owner},clearFault(){fail=''},stop(){service?.stop()}}
}
const thing={
  id:'game-clock',requires:['feature-modules'],version:1,accepts,
  setup(ctx){
    const local=ctx.clock.current()
    const seed=Date.UTC(local.year,local.month-1,local.day)+Math.round((local.minute-local.offset)*60000)
    const service=createClock(seed,{saved:ctx.saved as ReturnType<GameClock['save']>,
      checkpoint(){ctx.checkpoint();return false}})
    const qa=probe(ctx.signal)
    probes.set(ctx.city,qa)
    ctx.onCleanup(()=>{qa.stop();probes.delete(ctx.city);service.stop()})
    if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      ctx.onCleanup(registerCapture('game-clock',{
        prepare(params){
          const {instant,date,minute,second,millisecond,offset,fold}=params as {
            instant?:number,date?:string,minute?:number,second?:number,millisecond?:number,offset?:number,fold?:number}
          const t=instant??service.resolve(date!,minute!,second,millisecond,offset)[offset===undefined?fold??0:0]
          const r=service.at(t)
          if(offset!==undefined&&offset!==r.offset||fold!==undefined&&fold!==r.fold)throw RangeError('Invalid clock pin')
          return qa.create(t).now()
        },
        observe:()=>qa.read().current??service.now(),dispose:qa.stop
      }))
    }
    return {service,save:service.save,teardown:service.stop}
  }
} satisfies Thing
export default thing
