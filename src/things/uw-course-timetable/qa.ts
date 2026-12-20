import type {PerspectiveCamera} from 'three'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {createClock,type GameClock} from '../game-clock/index.ts'
import {createTimetable,type Input,type Timetable} from './index.ts'
import {fromRows,standard} from './source.ts'
import {control,recordCosts} from '../performance-budget/index.ts'

const probes=new WeakMap<object,ReturnType<typeof probe>>()
function probe(live:Timetable,clock:GameClock,rooms:CampusRooms,signal:AbortSignal){
  const test=createClock(clock.now().instant)
  let selected=test.now(),registry='',run:ReturnType<typeof createTimetable>|undefined
  const events:unknown[]=[]
  function pin(date:string,minute:number,second=0,ms=0){
    signal.throwIfAborted()
    const instant=test.resolve(date,minute,second,ms)[0]
    if(instant===undefined)throw Error('Nonexistent time')
    selected=test.at(instant)
    return instant
  }
  function create(input:Input){
    signal.throwIfAborted()
    const revision=input.registry
    const next=createTimetable({...test,now:()=>selected},()=>revision)
    try{next.install(input)}catch(e){next.stop();throw e}
    run?.stop();run=next;registry=input.registry;events.length=0
    return run.service
  }
  function query(id:string,at=selected.instant){
    if(!run)throw Error('No fixture')
    const answer=run.service.roomAt(id,at)
    events.push([id,at,answer.status])
    return answer
  }
  async function verify(code:string,number:string){
    const revision=rooms.coverage().revision
    const hit=await rooms.locate(code,number,signal)
    signal.throwIfAborted()
    if(hit.status!=='found')return hit
    const h=await rooms.open(hit.record.parent,signal)
    try{
      signal.throwIfAborted()
      const r=hit.record
      const byNumber=h.find(number,r.floor??undefined),byId=h.get(r.id)
      if(h.revision!==revision||byNumber.status!=='found'||byNumber.record.id!==r.id||
        byId.status!=='found'||byId.record.id!==r.id)throw Error('Registry mismatch '+r.id)
      const candidates=h.select({channel:new Set(['teaching']),type:new Set(['lab','classroom','lecture hall']),
        admission:new Set(['yes','conditional']),level:new Set(r.levels),configuration:'normal',people:1})
      return {status:'found',id:r.id,number:r.number,limit:r.capacity.normal,physical:r.physical.normal,
        teaching:candidates.some(v=>v.id===r.id),revision,complete:rooms.coverage().manifest.complete}
    }finally{h.release()}
  }
  return {create,query,pin,standard,fromRows,verify,control,recordCosts,
    // A fresh, detached clock lets a replay exercise real interruptions and
    // recovery with the same service, without touching the live cursor.
    isolated(input:Input,instant:number){
      signal.throwIfAborted()
      const local=createClock(instant)
      const revision=input.registry
      const copy=createTimetable(local,()=>revision)
      function dispose(){signal.removeEventListener('abort',dispose);copy.stop();local.stop()}
      try{copy.install(input)}catch(e){dispose();throw e}
      signal.addEventListener('abort',dispose,{once:true})
      return {clock:local,service:copy.service,dispose}
    },
    install(input:Input){
      signal.throwIfAborted()
      if(!run||input.registry!==registry)throw Error('Wrong test registry')
      run.install(input)
    },
    read:()=>({selected,status:run?.service.status(),live:live.status(),now:clock.now(),rooms:rooms.status}),
    trace:()=>structuredClone(events),
    dispose(){run?.stop();run=undefined;events.length=0},
    stop(){this.dispose();test.stop()}}
}
export function attach(city:object,...args:Parameters<typeof probe>){
  const api=probe(...args)
  probes.set(city,api)
  return ()=>{probes.delete(city);api.stop()}
}
export function timetableQA(city:object,camera:PerspectiveCamera,render:()=>void){
  const api=probes.get(city)
  if(!api)return
  return {...api,renderPair(wide=false){
    if(!wide)return render()
    const old=camera.clone()
    try{
      camera.fov=85;camera.position.set(-132,6.38,-207.6);camera.lookAt(-131.4,3.84,-203)
      camera.updateProjectionMatrix();camera.updateMatrixWorld();render()
    }finally{camera.copy(old);camera.updateMatrixWorld()}
  }}
}
