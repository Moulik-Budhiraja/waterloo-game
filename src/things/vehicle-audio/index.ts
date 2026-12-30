import type {AudioService,Handle,Point} from '../audio-system/index.ts'
import type {Captions,Lease} from '../subtitles-and-captions/index.ts'
import {advance,contact,programme,targets,type Sample,type Targets,type Phase,type Cabin} from './model.ts'
import {createSkid} from '../ground-material-behaviour/skid.ts'
import {instrument,type Kind} from './instruments.ts'
import {signals} from './signals.ts'
import type {VehicleCatalogue} from '../vehicle-catalogue/index.ts'
import {installed} from './fleet.ts'
import type {Signal} from './events.ts'
export type {Sample,Signal}
type Voice={occupied:boolean,failed?:{device:unknown},unit:Unit,handle:Handle,live?:ReturnType<typeof instrument>,description?:Lease,sequence?:number,key:string}
type Unit={sample:Sample,q:Targets,phase:Phase,voices:Map<Kind,Voice>}
const owner='vehicle-audio'
const kinds:Kind[]=['motor','hum','skid']
function position(s:Sample,kind:Kind):Point{
  if(kind==='skid'&&s.contact)return s.contact
  const {x,y,z}=s.point
  if(kind!=='hum')return {x,y:y+.6,z}
  const d=s.halfLength*(s.gear==='reverse'?1:-1)
  return s.bumper??{x:x+d*Math.sin(s.yaw),y:y+.5,z:z+d*Math.cos(s.yaw)}
}
type Event={phase:'committed'|'started'|'changed'|'ended',id:string,pose:Point,programme:Phase,
  occurrence?:string,gain:number,reason:string,sequence?:number}
export function createAudio(audio:AudioService,captions?:Captions,isolated=false,clock=()=>0,device:()=>unknown=()=>undefined,catalogue?:VehicleCatalogue){
  const units=new Map<string,Unit>(),voices=new Map<string,Voice>()
  let serial=0,closed=false
  const listeners=new Set<(event:Event)=>void>()
  function emit(event:Event){
    for(const fn of listeners)try{fn(structuredClone(event))}catch{listeners.delete(fn)}
  }
  const cabins=new Map<string,(sample:Sample)=>Cabin>()
  function cabin(id:string,provider:(sample:Sample)=>Cabin){
    if(closed||cabins.has(id))throw Error('Cabin unavailable')
    cabins.set(id,provider)
    return ()=>{if(cabins.get(id)===provider)cabins.delete(id)}
  }
  const events=signals(audio,captions,isolated,clock,e=>{
    if(listeners.size)emit({...e,programme:units.get(e.id)?.phase??programme(e.id)})
  })
  const unwatch=audio.observe(e=>{
    if(e.owner!==owner)return
    const v=voices.get(e.key)
    if(!v)return
    v.sequence=e.active?e.sequence:undefined
    if(listeners.size)emit({phase:e.phase==='start'?'started':e.phase==='end'?'ended':'changed',
      id:v.unit.sample.id,pose:e.position??v.unit.sample.point,programme:v.unit.phase,occurrence:e.key,
      gain:e.gain,reason:e.interrupted?'interrupted':e.phase,sequence:e.sequence})
  })
  function drop(v:Voice){
    v.handle.dispose();voices.delete(v.key);v.description?.dispose()
  }
  function remove(id:string){
    events.remove(id)
    const u=units.get(id)
    if(!u)return
    for(const v of u.voices.values())drop(v)
    units.delete(id)
  }
  function start(u:Unit,kind:Kind,point:Point){
    const {sample:s}=u,key=JSON.stringify([s.id,s.generation,kind,++serial])
    const player=s.occupied,ordinary=kind==='motor'
    const textKey=kind==='hum'&&!player?'vehicle-audio.sound.approach':undefined
    const handle=audio.register(owner,key,{bus:'vehicles',kind,point,textKey,r:4.2,R:41,send:isolated?0:1,
      priority:player?25:ordinary?10:15,mix:{role:player?'player':ordinary?'ordinary':'environment'},
      gain:u.q[kind],asset:{instrument:(c,input,t)=>{
        let node
        try{node=instrument(c,input,t,kind,u.phase,u.q)}
        catch(error){
          v.failed={device:device()}
          console.warn('Vehicle instrument unavailable',kind,error)
          throw error
        }
        v.live=node
        return {ended:node.ended,stop:()=>{node.stop();if(v.live===node)v.live=undefined}}
      }}})
    const v:Voice={unit:u,handle,key,occupied:!!player}
    if(kind==='skid'||textKey)v.description=captions?.attach(owner,key,{channel:'sound',category:textKey?'other':'skid',eventId:key,closingSpeed:s.closing})
    voices.set(key,v)
    handle.start({loop:true,programme:()=>u.phase.elapsed})
    return v
  }
  function feed(s:Sample,road=contact(s.wheels,s.speed)){
    if(closed)return
    let u=units.get(s.id)
    if(u&&u.sample.generation!==s.generation){remove(s.id);u=undefined}
    const provider=cabins.get(s.id)
    let mix:Cabin|undefined
    if(provider)try{mix=provider(structuredClone(s))}catch{cabins.delete(s.id)}
    const q=targets(s,road,mix)
    if(!u){
      u={sample:s,q,phase:programme(s.id,isolated),voices:new Map()}
      units.set(s.id,u)
    }else{
      advance(u.phase,u.q,Math.max(0,s.time-u.sample.time))
      u.sample=s;u.q=q
    }
    if(listeners.size)emit({phase:'committed',id:s.id,pose:s.point,programme:u.phase,
      gain:Math.max(q.motor,q.hum,q.skid),reason:'sample'})
    events.sample(s,mix?.warning)
    for(const kind of kinds){
      const v=u.voices.get(kind)
      if(v&&v.occupied!==!!s.occupied){
        drop(v);u.voices.delete(kind)
        if(q[kind])u.voices.set(kind,start(u,kind,position(s,kind)))
        continue
      }
      if(!q[kind]){
        if(!v)continue
        // Keep tracking the same slide during tyre recovery, but release
        // its mixer slot and caption until there is audible slip again.
        if(kind==='skid'&&q.road.skid){
          v.handle.setGain(0)
          continue
        }
        u.voices.delete(kind)
        if(kind==='skid'&&v.live){
          const live=v.live
          live.release()
          void live.ended.then(()=>drop(v))
        }else drop(v)
        continue
      }
      const p=position(s,kind)
      if(!v)u.voices.set(kind,start(u,kind,p))
      else{
        if(v.failed&&v.failed.device!==device()){
          v.failed=undefined
          v.handle.start({loop:true,programme:()=>u.phase.elapsed})
        }
        v.handle.move(p);v.handle.setGain(q[kind]);v.live?.set(q)
        if(v.sequence)v.description?.update(v.sequence,{closingSpeed:s.closing})
      }
    }
    return q
  }
  // Multiple pages may publish the same binding. Only the last release
  // retires it. A late release must never tear down a newer generation.
  const leases=new Map<string,Set<object>>()
  const producers=new Map<string,{generation:number,dispose:()=>void}>()
  function register(name:string,generation:number){
    const token={}
    const owned=new Map<string,number>(),retired=new Map<string,number>()
    const detectors=new Map<string,ReturnType<typeof createSkid>[]>()
    const previous=producers.get(name)
    let last=0,done=false
    if(!name||!Number.isSafeInteger(generation)||generation<=(previous?.generation??0))done=true
    else{
      previous?.dispose()
      producers.set(name,{generation,dispose})
    }
    function release(id:string){
      const binding=owned.get(id)
      if(done||binding===undefined)return
      retired.set(id,binding);owned.delete(id);detectors.delete(id)
      const group=leases.get(id)
      if(units.get(id)?.sample.generation!==binding)return
      group?.delete(token)
      if(!group?.size){leases.delete(id);remove(id)}
    }
    function dispose(){for(const id of owned.keys())release(id);done=true}
    return {
      sample(s:Omit<Sample,'wheels'>&{wheels:readonly (Omit<Sample['wheels'][number],'skidding'>&{skidding?:boolean})[]}){

        if(closed||done||!Number.isSafeInteger(s.serial)||s.serial<=last||s.generation<(owned.get(s.id)??0)||s.generation<=(retired.get(s.id)??0))return 'stale'
        if(!s.id||!Number.isSafeInteger(s.generation)||s.generation<1||
          ![s.rpm,s.speed,s.load,s.time,s.yaw,s.halfLength,s.closing??0,s.regen??0].every(Number.isFinite)||
          [s.point,s.contact,s.bumper,s.velocity].some(p=>p&&![p.x,p.y,p.z].every(Number.isFinite))||
          s.wheels.some(w=>!Number.isFinite(w.slip)||w.feel&&![w.feel.slush,w.feel.ice,w.feel.wetness,w.feel.cover,w.feel.soft].every(Number.isFinite)))return 'invalid'
        const current=units.get(s.id)?.sample
        if(current&&(s.generation<current.generation||s.generation===current.generation&&s.time<current.time))return 'stale'
        if(current?.generation!==s.generation)leases.delete(s.id)
        if(!leases.has(s.id))leases.set(s.id,new Set())
        leases.get(s.id)!.add(token)
        if(s.generation!==owned.get(s.id))detectors.delete(s.id)
        last=s.serial;owned.set(s.id,s.generation)
        const copy=structuredClone(s)
        // Handling-only ports deliver one record per solver step. A ground
        // producer already supplies skidding and must never be debounced twice.
        const bank=detectors.get(s.id)??[]
        detectors.set(s.id,bank)
        const wheels=copy.wheels.map((w,i)=>{
          if(w.skidding!==undefined)return {...w,skidding:w.skidding}
          const detector=bank[i]??=createSkid()
          detector.step(w.down?w.slip:undefined)
          return {...w,skidding:detector.active}
        })
        const sample={...copy,wheels}
        audio.batchLevels(()=>feed(catalogue?installed(catalogue,sample):sample))
        return 'accepted'
      },
      signal(e:Signal){
        if(closed||done||!Number.isSafeInteger(e.serial)||e.serial<=last||owned.get(e.id)!==e.generation)return 'stale'
        const s=units.get(e.id)?.sample
        if(!s||s.generation!==e.generation||e.time<s.time)return 'stale'
        last=e.serial
        return events.signal(e,s)
      },
      remove:release,dispose
    }
  }
  return {feed,register,cabin,crew:events.crew,remove,signal:events.signal,sweep:events.sweep,interrupt:events.interrupt,endEpisode:events.endEpisode,
    observe(fn:(event:Event)=>void){if(!closed)listeners.add(fn);return ()=>listeners.delete(fn)},
    motion(id:string){
      const s=units.get(id)?.sample
      return s&&{speed:s.speed,time:s.time}
    },
    read:(id:string)=>structuredClone(units.get(id)?.sample??null),
    trace:()=>Array.from(units,([id,u])=>({id,q:u.q,phase:{...u.phase},occupied:u.sample.occupied,voices:[...u.voices.keys()]})),
    dispose(){closed=true;unwatch();events.dispose();for(const v of voices.values())drop(v);units.clear();leases.clear();cabins.clear();producers.clear();listeners.clear()}}
}
export type VehicleAudio=ReturnType<typeof createAudio>
