import type {PerspectiveCamera} from 'three'
import type {CampusRooms} from '../campus-room-registry/index.ts'
import {createClock,type GameClock} from '../game-clock/index.ts'
import {createTimetable,type Input,type Timetable} from './index.ts'
import {fromRows,standard} from './source.ts'
import {inspectTerm} from './audit.ts'
import {simulation} from './probe.ts'
import {control,recordCosts} from '../performance-budget/index.ts'

const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function probe(live:Timetable,clock:GameClock,rooms:CampusRooms,signal:AbortSignal){
  const test=createClock(clock.now().instant)
  let selected=test.now(),registry='',run:ReturnType<typeof simulation>|undefined
  const events:unknown[]=[]
  function pin(date:string,minute:number,second=0,ms=0){
    signal.throwIfAborted()
    const instant=test.resolve(date,minute,second,ms)[0]
    if(instant===undefined)throw Error('Nonexistent time')
    selected=test.at(instant)
    return instant
  }
  function create(input:Input,at=selected.instant,town?:Parameters<typeof simulation>[2]){
    signal.throwIfAborted()
    const next=simulation(input,at,town)
    run?.dispose();run=next;registry=input.registry;events.length=0
    selected=test.at(at)
    return run.service
  }
  function active(){
    signal.throwIfAborted()
    if(!run)throw Error('No fixture')
    return run
  }
  function sync<T>(value:T){selected=active().clock.now();return value}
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
  async function audit(registry:string,venues:Input['venues']){
    signal.throwIfAborted()
    const coverage=rooms.coverage(),expected=new Map(venues.map(v=>[v.id,v]))
    if(coverage.revision!==registry||coverage.manifest.total!==expected.size)throw Error('Unpinned registry')
    let checked=0,authorized=0,ambiguous=0,named=0
    for(const building of coverage.buildings){
      const h=await rooms.open(building.id,signal)
      try{
        signal.throwIfAborted()
        if(h.revision!==registry)throw Error('Registry revision changed')
        const eligible=h.select({channel:new Set(['teaching']),admission:new Set(['yes','conditional']),
          type:new Set(['lecture hall','classroom','recreation']),configuration:'exam',people:1})
        authorized+=eligible.length
        named+=h.select({category:new Set(['venue'])}).length
        for(const r of h.select()){
          const v=expected.get(r.id),found=h.get(r.id)
          if(!v||found.status!=='found'||v.parent!==building.id||v.number!==r.number||v.floor!==r.floor||
            v.teaching!==r.booking.teaching||v.exam?.limit!==r.capacity.exam||v.exam?.physical!==r.physical.exam||
            JSON.stringify(v.exam?.members)!==JSON.stringify(r.members))throw Error('Registry difference '+r.id)
          if(r.number){
            const hit=h.find(r.number,r.floor??undefined,r.wing)
            if(hit.status==='ambiguous')ambiguous++
            else if(hit.status!=='found'||hit.record.id!==r.id)throw Error('Unresolved registry label '+r.id)
          }
          checked++;expected.delete(r.id)
        }
      }finally{h.release()}
    }
    if(expected.size||rooms.coverage().revision!==registry)throw Error('Incomplete registry check')
    return {registry,buildings:coverage.buildings.length,checked,authorized,ambiguous,named}
  }
  function fullData(input:Input){
    signal.throwIfAborted()
    const coverage=rooms.coverage()
    if(input.registry!==coverage.revision||input.venues.length!==coverage.manifest.total)
      throw Error('Unmatched registry census')
    return inspectTerm(test,live,input,coverage.manifest.complete)
  }
  return {create,query,pin,standard,fromRows,verify,control,recordCosts,fullData,
    examFixture(input:Input,at=selected.instant,town?:Parameters<typeof simulation>[2]){
      if(!input.finals)throw Error('Missing exam fixture')
      return create(input,at,town)
    },
    audit,
    advanceMs:(ms:number)=>sync(active().advanceMs(ms)),
    interruptAt:(at:number)=>active().interruptAt(at),
    preview:(id:string,until:number)=>active().preview(id,until),
    skip:(id:string,until:number)=>sync(active().skip(id,until)),
    assignments:(...args:Parameters<ReturnType<typeof simulation>['assignments']>)=>active().assignments(...args),
    apply:(...args:Parameters<ReturnType<typeof simulation>['apply']>)=>active().apply(...args),
    fail:(...args:Parameters<ReturnType<typeof simulation>['fail']>)=>active().fail(...args),
    restart:()=>sync(active().restart()),
    restore:(...args:Parameters<ReturnType<typeof simulation>['restore']>)=>sync(active().restore(...args)),
    inspect:(id?:string)=>active().inspect(id),
    lifecycle:()=>active().lifecycle(),
    // A fresh, detached clock lets a replay exercise real interruptions and
    // recovery with the same service, without touching the live cursor.
    isolated(input:Input,instant:number,following?:Input){
      signal.throwIfAborted()
      const local=createClock(instant)
      const revision=input.registry
      const copy=createTimetable(local,()=>revision,undefined,{nextTerm:following?()=>following:undefined})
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
    read:()=>({selected,status:run?.service.status(),live:live.status(),now:clock.now(),rooms:rooms.status,
      production:{exam:live.exam('missing',0),demand:live.flow('campus'),itinerary:live.itinerary('p0161',clock.now().instant,clock.now().instant)}}),
    trace:()=>structuredClone(events),
    dispose(){run?.dispose();run=undefined;events.length=0},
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
