import {Vector3} from 'three'
import {resolve,replay,type Dog} from './profile.ts'
import {fit,template} from './skin.ts'
import type {service} from '../animal-rigs-and-locomotion/service.ts'

type Animals=ReturnType<typeof service>
type Rig=ReturnType<Animals['bind']>
export type Placement=Omit<Parameters<Animals['bind']>[1],'asset'|'skin'|'revision'> & {collar?:boolean,wet?:number}
type Event={kind:string,id:string,generation:number,stage:string,revision:string,reason?:string}
type Save={record:Dog,revision:string,rig:NonNullable<Placement['snapshot']>}
type Controls={beforeLoad?:()=>Promise<void>,missingJaw?:boolean}
type Entry={dog:Dog,place:Placement,generation:number,stage:string,elapsed:number,rig?:Rig,skin?:ReturnType<typeof fit>,
  age?:Dog,refitting?:boolean,release:()=>void,fail:(e:unknown)=>void,ready:Promise<void>}
export function kennel(animals:Animals,controls:Controls={}){
  let serial=0,stopped=false
  const pending=new Map<string,Entry>(),active=new Map<string,Entry>()
  const listeners=new Set<(e:Event)=>void>()
  function emit(kind:string,e:Entry,reason?:string){
    const event={kind,id:e.dog.id,generation:e.generation,stage:e.stage,revision:e.dog.revision,reason}
    for(const cb of listeners)cb(event)
  }
  function pool(){
    const abort=new AbortController()
    return {users:0,abort,source:template(abort.signal)}
  }
  let shared:ReturnType<typeof pool>|undefined
  function acquire(record:Dog,place:Placement,refitting=false){
    const dog=replay(record)
    if(JSON.stringify(dog)!==JSON.stringify(record))throw Error('Incompatible dog')
    if(stopped)throw Error('Stopped')
    const {id,mass}=dog
    const previous=pending.get(id)??active.get(id)
    if(previous&&JSON.stringify(previous.dog)===JSON.stringify(dog)&&
      JSON.stringify(previous.place)===JSON.stringify(place)&&
      Object.entries(place).every(([k,v])=>typeof v!=='function'||previous.place[k as keyof Placement]===v))return handle(previous)
    pending.get(id)?.release()
    const cancel=new AbortController()
    let resource:ReturnType<typeof pool>|undefined
    const e:Entry={dog,place,refitting,generation:++serial,stage:'pending',elapsed:0,release,fail,ready:Promise.resolve()}
    pending.set(id,e)
    function close(){
      if(pending.get(id)===e)pending.delete(id)
      if(active.get(id)===e)active.delete(id)
      cancel.abort()
      e.rig?.release()
      e.skin?.release()
      if(resource&&!--resource.users){
        resource.abort.abort()
        resource.source.then(s=>s.level.release(),()=>{})
        if(shared===resource)shared=undefined
      }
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
      if(controls.beforeLoad)await controls.beforeLoad()
      cancel.signal.throwIfAborted()
      resource=shared??=pool()
      resource.users++
      const source=await resource.source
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
    return {ready:e.ready,release:e.release,generation:e.generation,get rig(){return live()?e.rig:null},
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
      for(const e of pending.values())if((e.elapsed+=dt)>=30-1e-8)e.fail('timeout')
      for(const [id,e] of active){
        if(!e.age||pending.has(id)||!supported(e))continue
        const state=e.rig!.read()!
        acquire(e.age,{...e.place,position:state.position,yaw:state.yaw,snapshot:undefined},true)
      }
    },
    describe(id:string){
      const d=active.get(id)?.dog
      if(!d)return null
      return immutableDescription(d)
    },
    subscribe(cb:(event:Event)=>void){listeners.add(cb);return ()=>listeners.delete(cb)},
    release(id:string){pending.get(id)?.release();active.get(id)?.release()},
    audit:()=>({visible:active.size,pending:pending.size,users:shared?.users??0}),
    dispose(){
      stopped=true
      for(const e of [...pending.values(),...active.values()])e.release()
      listeners.clear()
    }}
}

function immutableDescription(d:Dog){
  return Object.freeze({breed:d.name,known:d.known,age:d.band,size:d.H,sizeBand:d.H<.35?'small':d.H<.55?'medium':'large',
    colour:d.pigment,pattern:d.pattern,markings:d.spots,socks:d.socks,ears:d.ears,tail:d.tail,
    hair:d.hair,curl:d.curl,furnishings:d.furnishings,silver:d.silver})
}
