import type {RoadService} from '../vehicle-framework/index.ts'
import {clearPassage,type Barrier} from '../vehicle-framework/passage.ts'
import {sequence,type Event} from './sequence.ts'

export type Request=Readonly<{actor:string,producer:string,serial:number,id:string,generation:number,
  place:string,passage:string,operation:'enter',start:number,access:()=>boolean,authority:()=>boolean,barriers:()=>Barrier[]}>
export function residents(service:RoadService,emit:(event:object)=>void){
  const live=new Map<string,{token:string,track:NonNullable<ReturnType<typeof sequence>>}>()
  const serials=new Map<string,number>()
  function previewPassage(q:Request){
    if(q.actor==='player'||!q.actor||!q.producer||!Number.isSafeInteger(q.serial)||q.operation!=='enter')return 'invalid'
    const unit=service.read(q.id)
    if(!unit?.leases.length||unit.generation!==q.generation)return 'unavailable'
    const row=service.definition(unit.model)
    const door=row?.passages.find(d=>d.key===q.passage)
    const seat=row?.places.find(s=>s.key===q.place&&s.passage===q.passage)
    if(!door||!seat||seat.key==='driver')return 'unsupported'
    const socket=(key:string)=>row!.sockets.find(s=>s.key===key)!.position
    const move={actor:q.actor,id:q.id,place:q.place,passage:q.passage,exit:false}
    const clear=()=>q.authority()&&q.access()&&service.read(q.id)?.generation===q.generation&&service.leases(q.id).length>0&&
      clearPassage(socket(door.landing),socket(seat.pose),q.barriers())
    return service.preview(move,clear)??{move,clear}
  }
  function beginPassage(q:Request){
    const key=JSON.stringify([q.actor,q.producer]),token=JSON.stringify([q.actor,q.producer,q.serial])
    if(live.has(q.actor)||q.serial<=(serials.get(key)??0))return {reason:'stale'}
    const path=previewPassage(q)
    if(typeof path==='string')return {reason:path}
    const track=sequence(service,path.move,false,path.clear,commit=>commit(),(event:Event,time:number)=>emit({...path.move,event,time,token}))
    if(!track)return {reason:'blocked'}
    live.set(q.actor,{token,track});serials.set(key,q.serial)
    return Object.freeze({token})
  }
  return {previewPassage,beginPassage,
    cancelPassage(token:string){for(const a of live.values())if(a.token===token)a.track.cancel()},
    read(actor:string){const a=live.get(actor);return a&&Object.freeze({token:a.token,time:a.track.time,committed:a.track.committed,fraction:a.track.fraction})},
    step(dt:number){for(const [actor,a] of live){a.track.advance(dt,()=>true);if(a.track.done)live.delete(actor)}},
    dispose(){for(const a of live.values())a.track.cancel(true);live.clear()}}
}
