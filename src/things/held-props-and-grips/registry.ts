import {freeze} from '../inventory-and-ownership/graph.ts'
import {validate,type Profile} from './profiles.ts'

type Borrow={release:()=>void}
export type Load=(signal:AbortSignal)=>Promise<Borrow>
type Publication={source:string,revision:number,generation:number,profile:Profile}
type Slot={
  source:string,revision:number,profiles:Profile[],generation:number,load?:Load,
  resolve:(generation:number)=>void,reject:(error:Error)=>void,promise:Promise<number>,
  controller?:AbortController,deadline?:number,retry?:number,resource?:Borrow
}
export const profileKey=(kind:string,variant='default')=>JSON.stringify([kind,variant])

// Driven by unpaused simulation seconds. Only one generation may publish a
// whole source. A replacement leaves the incumbent available until validated.
export class Registry {
  current=new Map<string,Publication>()
  private active=new Map<string,Slot>()
  private waiting=new Map<string,Slot>()
  private generation=0
  private time=0
  private closed=false
  private publishEvent:(type:'ready'|'failed'|'removed',k:string,g:number,time:number)=>void
  constructor(publishEvent:Registry['publishEvent']){this.publishEvent=publishEvent}
  private keys(s:Slot){return s.profiles.map(p=>profileKey(p.kind,p.variant))}
  private remove(s:Slot){
    if(this.waiting.get(s.source)===s){
      this.waiting.delete(s.source)
      s.controller?.abort()
      s.reject(Error('interrupted'))
    }
    if(this.active.get(s.source)!==s)return
    this.active.delete(s.source)
    for(const k of this.keys(s))this.current.delete(k)
    for(const k of this.keys(s))this.publishEvent('removed',k,s.generation,this.time)
    s.resource?.release()
  }
  private publish(s:Slot,resource?:Borrow){
    if(this.waiting.get(s.source)!==s){resource?.release();return}
    this.waiting.delete(s.source)
    const old=this.active.get(s.source)
    s.resource=resource
    if(old)this.remove(old)
    this.active.set(s.source,s)
    const {source,revision,generation}=s
    for(const profile of s.profiles)this.current.set(profileKey(profile.kind,profile.variant),{source,revision,generation,profile})
    s.resolve(generation)
    for(const k of this.keys(s))this.publishEvent('ready',k,generation,this.time)
  }
  private fail(s:Slot,at:number){
    s.controller?.abort()
    s.deadline=undefined
    if(s.retry===undefined){s.retry=at+2;return}
    this.waiting.delete(s.source)
    s.reject(Error('unavailable'))
    for(const k of this.keys(s))this.publishEvent('failed',k,s.generation,at)
  }
  private start(s:Slot,time:number){
    if(!s.load){this.publish(s);return}
    const controller=s.controller=new AbortController()
    s.deadline=time+8
    Promise.resolve().then(()=>{
      controller.signal.throwIfAborted()
      return s.load!(controller.signal)
    }).then(resource=>{
      if(controller.signal.aborted)resource.release()
      else this.publish(s,resource)
    },()=>{if(!controller.signal.aborted)this.fail(s,this.time)})
  }
  advance(dt:number){
    if(!Number.isFinite(dt)||dt<0)throw Error('invalid clock')
    this.time+=dt
    for(const s of this.waiting.values()){
      if(s.deadline!==undefined&&this.time+1e-10>=s.deadline)this.fail(s,s.deadline)
      if(!s.deadline&&s.retry!==undefined&&this.time+1e-10>=s.retry&&this.waiting.get(s.source)===s){
        this.start(s,s.retry)
        if(this.time+1e-10>=s.retry+8)this.fail(s,s.retry+8)
      }
    }
  }
  register(source:string,revision:number,profiles:Profile[],load?:Load){
    if(this.closed||!source||!Number.isSafeInteger(revision)||revision<1||!profiles.length)throw Error('invalid source')
    profiles.forEach(validate)
    const keys=new Set(profiles.map(p=>profileKey(p.kind,p.variant)))
    if(keys.size!==profiles.length)throw Error('duplicate profile')
    for(const s of [...this.active.values(),...this.waiting.values()])
      if(s.source!==source&&this.keys(s).some(k=>keys.has(k)))throw Error('conflict')
    const old=this.waiting.get(source)??this.active.get(source)
    if(old&&revision<=old.revision){
      if(revision<old.revision)throw Error('stale')
      if(JSON.stringify(old.profiles)!==JSON.stringify(profiles)||old.load!==load)throw Error('conflict')
      return ()=>this.remove(old)
    }
    if(old&&this.waiting.get(source)===old)this.remove(old)
    let resolve!:(value:number)=>void,reject!:(error:Error)=>void
    const promise=new Promise<number>((ok,fail)=>{resolve=ok;reject=fail})
    const result={promise,resolve,reject}
    result.promise.catch(()=>{})
    const s:Slot={source,revision,profiles:freeze(structuredClone(profiles)),generation:++this.generation,load,...result}
    this.waiting.set(source,s)
    this.start(s,this.time)
    return ()=>this.remove(s)
  }
  ready(key:string,revision:number){
    for(const s of [...this.waiting.values(),...this.active.values()])
      if(s.revision===revision&&this.keys(s).includes(key))return s.promise
    return Promise.reject(Error('missing '+key))
  }
  pending(){return this.waiting.size}
  dispose(){
    this.closed=true
    for(const s of [...this.waiting.values(),...this.active.values()].reverse())this.remove(s)
  }
}
