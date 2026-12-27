import {resolve,type Dog} from './profile.ts'
import {fit,template} from './skin.ts'
import type {service} from '../animal-rigs-and-locomotion/service.ts'

type Animals=ReturnType<typeof service>
type Rig=ReturnType<Animals['bind']>
export type Placement=Omit<Parameters<Animals['bind']>[1],'asset'|'skin'|'revision'> & {collar?:boolean,wet?:number}
type Event={kind:string,id:string,generation:number,stage:string,revision:string,reason?:string}
type Controls={beforeLoad?:()=>Promise<void>,missingJaw?:boolean}
type Entry={dog:Dog,place:Placement,generation:number,stage:string,elapsed:number,rig?:Rig,skin?:ReturnType<typeof fit>,
  release:()=>void,fail:(e:unknown)=>void,ready:Promise<void>}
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
  function acquire(dog:Dog,place:Placement){
    if(stopped)throw Error('Stopped')
    const {id,mass}=dog
    const expected=resolve(id,dog.seed,{row:dog.channels.type===undefined?dog.row:undefined,months:dog.months,mass,draws:dog.channels})
    if(JSON.stringify(dog)!==JSON.stringify(expected))throw Error('Incompatible dog')
    const previous=pending.get(id)??active.get(id)
    if(previous&&JSON.stringify(previous.dog)===JSON.stringify(dog)&&
      JSON.stringify(previous.place)===JSON.stringify(place)&&
      Object.entries(place).every(([k,v])=>typeof v!=='function'||previous.place[k as keyof Placement]===v))return handle(previous)
    pending.get(id)?.release()
    const cancel=new AbortController()
    let resource:ReturnType<typeof pool>|undefined
    const e:Entry={dog,place,generation:++serial,stage:'pending',elapsed:0,release,fail,ready:Promise.resolve()}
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
        if(!state||state.dead||state.mode!=='ground'||state.gait!=='rest'||state.owner!==id)throw Error('Busy dog')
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
  return {resolve,acquire,
    update(dt:number){for(const e of pending.values())if((e.elapsed+=dt)>=30-1e-8)e.fail('timeout')},
    describe(id:string){
      const d=active.get(id)?.dog
      return d?{breed:d.name,age:'adult',size:d.H,colour:d.pigment,pattern:d.pattern,markings:d.spots}:null
    },
    snapshot(id:string){
      const e=active.get(id)
      return e?{record:e.dog,revision:e.skin!.revision,rig:e.rig!.snapshot()}:null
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
