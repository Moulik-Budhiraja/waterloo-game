import {browserStore,checkpoints,type Store} from './storage.ts'
export type {Store} from './storage.ts'
import type {Scene,PerspectiveCamera} from 'three'
import type {Ground} from '../../height.ts'
import type {Physics,Walker} from '../../physics.ts'
import type {Crowd} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import type {Interiors} from '../../interiors.ts'
import type {Plan} from '../../layout.ts'
import type {Controls} from '../../input.ts'
import type {Sound} from '../../sound.ts'
import type {Hud} from '../../hud.ts'
import type {Graphics} from '../../graphics.ts'
import type {Connections} from '../../connections.ts'
import type {Waterloo} from '../../weather.ts'

type Local=Waterloo['value']
type ReadClock=()=>Local
type World={
  scene:Scene,ground:Ground,physics:Physics,people:Crowd,player:Walker,avatar:Person,
  rooms:Interiors,plan:Plan,camera:PerspectiveCamera,controls:Controls,sound:Sound,
  hud:Hud,gfx:Graphics,city:Connections,clock:{current:ReadClock}
}
export type Frame=Readonly<{dt:number,elapsed:number,local:Local,tick:number}>
export type Context=World & {
  id:string,signal:AbortSignal,saved:unknown,clock:{current:ReadClock,bind?:(read:ReadClock)=>void}
  ownedStore?:Store
  checkpoint():void
  onCleanup(fn:()=>void):void
  get<T>(id:string):T
}
export interface Instance {
  service?:unknown
  update?(frame:Frame):void
  save?():unknown
  teardown?():void
  // Features whose records only make sense beside this one's. While this one
  // can't read its own record, theirs stay in storage as they are too.
  holds?:readonly string[]
}
export interface Thing {
  id:string
  requires?:readonly string[]
  version?:number
  scope?:"world"|"device"
  accepts?(data:unknown):boolean
  migrations?:Readonly<Record<number,{accepts(data:unknown):boolean,up(data:unknown):unknown}>>
  createStore?(entries:readonly Thing[]):Store
  setup(ctx:Context):Instance|Promise<Instance>
}

function layers(entries:readonly Thing[]){
  const all=new Map<string,Thing>()
  for(const item of entries){
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id)||item.id.length>60||all.has(item.id))
      throw Error('Invalid or duplicate feature '+item.id)
    all.set(item.id,item)
  }
  const levels=new Map<string,number>()
  const groups:Thing[][]=[]
  function visit(id:string,path:string[]):number{
    const level=levels.get(id)
    if(level!==undefined)return level
    const item=all.get(id)
    if(!item||path.includes(id))throw Error('Missing or cyclic dependency: '+[...path,id].join(' -> '))
    const deps=item.requires??[]
    if(new Set(deps).size!==deps.length)throw Error(id+': repeated dependency')
    const depth=1+Math.max(-1,...deps.map(dep=>visit(dep,[...path,id])))
    levels.set(id,depth)
    return depth
  }
  for(const id of [...all.keys()].sort())(groups[visit(id,[])]??=[]).push(all.get(id)!)
  return groups
}

type Event={generation:number,phase:string,id:string,tick:number,dt?:number,error?:string}
type Slot={
  item:Thing,ctrl:AbortController,cleanup:(()=>void)[],instance?:Instance,
  write?:(data:unknown)=>void,closed:boolean
}
export function createHost(entries:readonly Thing[],world:World,store?:Store,trace?:(event:Event)=>void){
  let generation=0
  let provider:Thing|undefined,selected:Store
  let open:ReturnType<typeof checkpoints>
  let active:ReturnType<typeof session>|undefined

  function session(){
    const number=++generation
    const slots=new Map<string,Slot>(),held=new Set<string>()
    let updates:Slot[]=[],tick=0,ready=false,paused=false,closing=false
    let read=()=>world.clock.current()
    let resolve!:()=>void,reject!:(error:unknown)=>void
    const promise=new Promise<void>((yes,no)=>{resolve=yes;reject=no})
    const gate={promise,resolve,reject}
    function log(phase:string,id:string,error?:unknown,dt?:number){
      if(error!==undefined)console.error(id,phase,error)
      trace?.({generation:number,phase,id,tick,dt,error:error===undefined?undefined:String(error)})
    }
    function attempt(slot:Slot,phase:string,fn:()=>void){
      log(phase,slot.item.id)
      try{fn()}catch(error){log(phase,slot.item.id,error)}
    }
    function release(slot:Slot){
      if(slot.closed)return
      slot.closed=true
      slot.ctrl.abort()
      const instance=slot.instance
      if(instance)attempt(slot,'teardown',()=>instance.teardown?.())
      while(slot.cleanup.length)attempt(slot,'cleanup',slot.cleanup.pop()!)
      slot.instance=undefined
    }
    function save(slot:Slot){
      const instance=slot.instance
      if(!slot.closed&&instance?.save&&!held.has(slot.item.id))attempt(slot,'save',()=>slot.write!(instance.save!()))
    }
    function flush(){
      if(ready&&!closing)for(const slot of slots.values())save(slot)
    }
    function stop(failed=false){
      if(closing)return
      closing=true
      if(ready&&!failed)for(const slot of slots.values())save(slot)
      if(!ready)gate.reject(new DOMException('Feature startup interrupted','AbortError'))
      ready=false
      windowTarget?.removeEventListener('pagehide',hide)
      windowTarget?.removeEventListener('pageshow',show)
      documentTarget?.removeEventListener?.('visibilitychange',leave)
      for(const slot of [...slots.values()].reverse())release(slot)
      if(active===api)active=undefined
    }
    function hide(e:PageTransitionEvent){
      if(e.persisted){paused=true;flush()}else stop()
    }
    function show(e:PageTransitionEvent){if(e.persisted)paused=false}
    // A phone can close a background tab without a pagehide. Skip a tab that
    // was never touched, so a spare copy cannot overwrite the one being played.
    function leave(){
      if(document.hidden&&!paused&&navigator.userActivation?.hasBeenActive!==false)flush()
    }
    const windowTarget=typeof window==='undefined'?undefined:window
    const documentTarget=windowTarget&&typeof document!=='undefined'?document:undefined

    async function setup(item:Thing){
      const {id}=item
      const slot:Slot={item,ctrl:new AbortController(),cleanup:[],closed:false}
      slots.set(id,slot)
      log('setup',id)
      try{
        const {saved,write}=open(item,(phase,error)=>log(phase,id,error))
        slot.write=write
        const live=()=>slot.ctrl.signal.throwIfAborted()
        const clock:Context['clock']={current(){live();return read()}}
        if(id==='game-clock')clock.bind=next=>{
          live()
          const prior=read
          read=next
          slot.cleanup.push(()=>{read=prior})
        }
        const instance=await item.setup({...world,...(item===provider?{ownedStore:selected}:{}),id,clock,saved,signal:slot.ctrl.signal,
          onCleanup(fn){if(slot.closed)attempt(slot,'cleanup',fn);else slot.cleanup.push(fn)},
          checkpoint(){if(ready&&!closing&&!paused)save(slot)},
          get<T>(key:string){
            live()
            const service=slots.get(key)?.instance?.service
            if(!item.requires?.includes(key)||service===undefined)throw Error(id+': unavailable service '+key)
            return service as T
          }
        })
        if(slot.closed)attempt(slot,'teardown',()=>instance.teardown?.())
        else{
          slot.instance=instance
          for(const other of instance.holds??[])held.add(other)
        }
      }catch(error){
        if(!closing){
          log('setup',id,error)
          gate.reject(Error(id+' setup: '+String(error),{cause:error}))
          stop(true)
        }
      }
    }

    async function begin(){
      try{
        const groups=layers(entries)
        const factories=entries.filter(entry=>entry.createStore)
        if(factories.length>1)throw Error('Multiple store factories: '+factories.map(f=>f.id))
        if(!open){
          provider=factories[0]
          selected=provider?.createStore?.(entries)??store??browserStore
          open=checkpoints(selected)
        }
        windowTarget?.addEventListener('pagehide',hide)
        windowTarget?.addEventListener('pageshow',show)
        documentTarget?.addEventListener?.('visibilitychange',leave)
        for(const group of groups){
          await Promise.all(group.map(item=>closing?undefined:setup(item)))
          if(closing)return
        }
        updates=[...slots.values()].filter(s=>s.instance?.update)
        ready=true
        gate.resolve()
      }catch(error){gate.reject(error);stop(true)}
    }
    function update(input:Omit<Frame,'tick'>){
      if(!ready||closing||paused||!(input.dt>0)||!updates.length)return
      const frame=Object.freeze({...input,tick:++tick})
      for(const slot of updates){
        if(slot.closed)continue
        try{
          if(trace)log('update',slot.item.id,undefined,input.dt)
          slot.instance!.update!(frame)
        }catch(error){
          log('update',slot.item.id,error)
          const failed=new Set([slot.item.id])
          for(const {item} of slots.values())if(item.requires?.some(id=>failed.has(id)))failed.add(item.id)
          for(const s of [...slots.values()].reverse())if(failed.has(s.item.id))release(s)
          updates=updates.filter(s=>!s.closed)
        }
      }
    }
    const api={begin,promise:gate.promise,flush,stop,update,get ready(){return ready&&!closing}}
    return api
  }
  return {
    start(){
      if(active)return active.promise
      const run=active=session()
      void run.begin()
      return run.promise
    },
    get ready(){return !!active?.ready},
    update(frame:Omit<Frame,'tick'>){active?.update(frame)},
    flush(){active?.flush()},
    stop(){active?.stop()},
    rollback(){active?.stop(true)}
  }
}
