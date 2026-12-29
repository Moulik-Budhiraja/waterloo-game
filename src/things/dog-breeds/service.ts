import {dogs as pets} from '../../care.ts'
import {petKey} from '../damage-model/population.ts'
import {Vector3} from 'three'
import {resolve,replay,type Dog} from './profile.ts'
import {fit,library,type Library} from './skin.ts'
import type {service} from '../animal-rigs-and-locomotion/service.ts'

type Animals=ReturnType<typeof service>
type Rig=ReturnType<Animals['bind']>
export type Placement=Omit<Parameters<Animals['bind']>[1],'asset'|'skin'|'revision'> & {collar?:boolean,wet?:number,cleanliness?:()=>number,
  party?:boolean,distanceSquared?:number}
type Event={kind:string,id:string,generation:number,stage:string,revision:string,reason?:string}
type Save={record:Dog,revision:string,rig:NonNullable<Placement['snapshot']>}
type Controls={borrow?:Library,mobile?:boolean,walkers?:()=>number,ambient?:(id:string)=>Dog|undefined,
  register?:(dog:Dog,skin:ReturnType<typeof fit>)=>void,beforeLoad?:()=>Promise<void>,missingJaw?:boolean}
type Entry={dog:Dog,place:Placement,generation:number,stage:string,elapsed:number,rig?:Rig,skin?:ReturnType<typeof fit>,
  admit?:()=>void,age?:Dog,refitting?:boolean,release:()=>void,fail:(e:unknown)=>void,ready:Promise<void>}
export function kennel(animals:Animals,controls:Controls={}){
  let serial=0,stopped=false
  const pending=new Map<string,Entry>(),active=new Map<string,Entry>()
  const listeners=new Set<(e:Event)=>void>()
  function emit(kind:string,e:Entry,reason?:string){
    const event={kind,id:e.dog.id,generation:e.generation,stage:e.stage,revision:e.dog.revision,reason}
    for(const cb of listeners)cb(event)
  }
  const borrow=controls.borrow??library()
  let users=0
  function room(id:string){
    const ids=new Set(active.keys())
    for(const e of pending.values())if(e.stage!=='capacity')ids.add(e.dog.id)
    return ids.has(id)||ids.size+(controls.walkers?.()??0)<(controls.mobile?7:8)
  }
  function fill(){
    if(stopped)return
    const waiting=[...pending.values()].filter(e=>e.admit)
    waiting.sort((a,b)=>Number(!!b.place.party)-Number(!!a.place.party)||
      (a.place.distanceSquared??Infinity)-(b.place.distanceSquared??Infinity)||a.dog.id.localeCompare(b.dog.id))
    for(const e of waiting)if(room(e.dog.id))e.admit!()
  }
  function acquire(record:Dog,place:Placement,refitting=false){
    const dog=replay(record)
    if(JSON.stringify(dog)!==JSON.stringify(record))throw Error('Incompatible dog')
    if(stopped)throw Error('Stopped')
    const {id,mass}=dog
    if(authored(id)||controls.ambient?.(id))throw Error('Existing owner')
    const previous=pending.get(id)??active.get(id)
    if(previous&&JSON.stringify(previous.dog)===JSON.stringify(dog)&&
      JSON.stringify(previous.place)===JSON.stringify(place)&&
      Object.entries(place).every(([k,v])=>typeof v!=='function'||previous.place[k as keyof Placement]===v))return handle(previous)
    pending.get(id)?.release()
    const cancel=new AbortController()
    let resource:ReturnType<Library>|undefined
    const e:Entry={dog,place,refitting,generation:++serial,stage:'pending',elapsed:0,release,fail,ready:Promise.resolve()}
    const wait=room(id)?null:new Promise<void>(resolve=>{
      e.stage='capacity'
      e.admit=()=>{e.stage='pending';e.admit=undefined;resolve()}
    })
    pending.set(id,e)
    function close(){
      if(pending.get(id)===e)pending.delete(id)
      if(active.get(id)===e)active.delete(id)
      cancel.abort()
      e.admit?.()
      fill()
      e.rig?.release()
      e.skin?.release()
      if(resource){users--;resource.release()}
    }
    function release(){
      if(cancel.signal.aborted)return
      close()
      emit('released',e)
    }
    function fail(error:unknown){
      if(cancel.signal.aborted)return
      close()
      emit('failed',e,String(error))
    }
    async function load(){
      if(wait){await wait;cancel.signal.throwIfAborted()}
      if(controls.beforeLoad)await controls.beforeLoad()
      cancel.signal.throwIfAborted()
      resource=borrow()
      users++
      const source=await resource.ready
      cancel.signal.throwIfAborted()
      e.stage='loaded'
      e.elapsed=0
      const skin=e.skin=fit(source,dog,place.collar,place.wet,controls.missingJaw)
      e.stage='fitted'
      if(place.clearance?.()===false)throw Error('Occupied fit')
      const old=active.get(id)
      if(old){
        const state=old.rig!.read()
        if(refitting&&(!supported(old)||old.age!==record))throw Error('Age change deferred')
        if(!state||state.dead||state.mode!=='ground'||state.gait!=='rest'||state.owner!==id)throw Error('Busy dog')
      }
      const saved=place.snapshot
      if(saved?.mode==='ground'&&saved.gait==='rest'&&skin.legs.every(leg=>saved.locks[leg.id])){
        // Physical frames stop at the carpus/hock. Restore the planted foot
        // frame before the rig publishes its first socket sample.
        const sample=skin.sample
        skin.sample=()=>{
          skin.sample=sample
          for(const leg of skin.legs)leg.solve(new Vector3(...saved.locks[leg.id]))
          return sample()
        }
      }
      const rig=e.rig=animals.bind(id,{...place,asset:'dog',skin,revision:skin.revision},mass)
      await rig.ready
      cancel.signal.throwIfAborted()
      e.stage='bound'
      pending.delete(id)
      active.set(id,e)
      old?.release()
      controls.register?.(dog,skin)
      e.stage='visible'
      if(old)emit('changed',e)
      emit('ready',e)
    }
    e.ready=Promise.race([load(),new Promise<never>((_,reject)=>{
      cancel.signal.addEventListener('abort',()=>reject(cancel.signal.reason),{once:true})
    })]).catch(error=>{fail(error);throw error})
    e.ready.catch(()=>{})
    return handle(e)
  }
  function handle(e:Entry){
    const live=()=>active.get(e.dog.id)===e
    return {ready:e.ready,get status(){return e.stage},get record(){return e.dog},
      cleanliness:()=>live()?e.place.cleanliness?.():undefined,
      restBounds:()=>live()?e.skin!.rest.clone():null,
      cost:()=>live()?e.skin!.cost:null,
      release:e.release,generation:e.generation,get rig(){return live()?e.rig:null},
      read:()=>live()?e.rig!.read():null,bounds:()=>live()?e.skin!.bounds():null,
      socket:(key:string)=>live()?e.rig!.socket(key)??e.skin!.socket(key):null}
  }
  function supported(e:Entry){
    const state=e.rig!.read()
    return state&&!state.dead&&state.mode==='ground'&&state.owner===e.dog.id&&state.gait==='rest'&&
      Object.keys(state.locks).length===4&&!state.velocity.some(v=>Math.abs(v)>1e-8)&&
      !e.rig!.snapshot()?.action&&!e.place.restrained?.()&&e.place.clearance?.()!==false
  }
  function setAge(id:string,months:number){
    const e=active.get(id)
    if(!e||e.rig!.read()?.dead)return false
    if(!Number.isSafeInteger(months)||months<0)throw Error('Invalid age')
    const next=replay(e.dog,months)
    if(pending.get(id)?.refitting)pending.get(id)!.release()
    e.age=months===e.dog.months?undefined:next
    return true
  }
  function snapshot(id:string):Save|null{
    const e=active.get(id),rig=e?.rig?.snapshot()
    if(!e||!rig)return null
    // The shared score wraps within 1e-10 of a whole cycle. Its loader
    // requires a nonnegative phase even for roundoff at the boundary.
    const saved=rig.phase<0&&rig.phase>=-1e-10?{...rig,phase:0}:rig
    return {record:e.dog,revision:e.skin!.revision,rig:saved}
  }
  function restore(save:Save,place:Placement){
    if(!save.rig||save.revision!==save.rig.revision||save.record.id!==save.rig.id||
      !save.revision.startsWith(save.record.revision+'/'))throw Error('Incompatible save')
    return acquire(save.record,{...place,snapshot:save.rig})
  }
  return {resolve,acquire,snapshot,restore,setAge,
    current(id:string){
      const e=pending.get(id)??active.get(id)
      return e?handle(e):null
    },
    update(dt:number){
      if(pending.size)fill()
      for(const e of pending.values())if(!e.admit&&(e.elapsed+=dt)>=30-1e-8)e.fail('timeout')
      for(const [id,e] of active){
        if(!e.age||pending.has(id)||!supported(e))continue
        const state=e.rig!.read()!
        acquire(e.age,{...e.place,position:state.position,yaw:state.yaw,snapshot:undefined},true)
      }
    },
    describe(id:string){
      const d=active.get(id)?.dog??controls.ambient?.(id)
      if(!d)return authored(id)
      return immutableDescription(d)
    },
    subscribe(cb:(event:Event)=>void){listeners.add(cb);return ()=>listeners.delete(cb)},
    release(id:string){pending.get(id)?.release();active.get(id)?.release()},
    audit:()=>({visible:active.size,pending:pending.size,users}),
    dispose(){
      stopped=true
      for(const e of [...pending.values(),...active.values()])e.release()
      listeners.clear()
    }}
}

function authored(id:string){
  const pet=pets.find(p=>petKey(p.name)===id)
  if(pet)return Object.freeze({id,name:pet.name,breed:pet.mix,months:12*pet.age,mass:pet.kg})
  if(id==='animal:park/retriever')return Object.freeze({id,breed:'Golden retriever',mass:30})
  if(id==='animal:park/collie')return Object.freeze({id,breed:'Border collie',mass:20})
  return null
}

function immutableDescription(d:Dog){
  return Object.freeze({breed:d.name,known:d.known,age:d.band,size:d.H,sizeBand:d.H<.35?'small':d.H<.55?'medium':'large',
    colour:d.pigment,pattern:d.pattern,markings:d.spots,socks:d.socks,ears:d.ears,tail:d.tail,
    hair:d.hair,curl:d.curl,furnishings:d.furnishings,silver:d.silver})
}
