import {createClock} from '../game-clock/index.ts'
import {Navigation,type Edge,type Pose} from '../navigation/index.ts'
import {WorldStreaming,key,select,type AreaKey,type Provider} from '../world-streaming/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {CitySimulation,type Operator,type Order,type Notice,type LiveAdapter,type Prepared,type Group,type Report} from './index.ts'

import {fleet} from './fleet.ts'
import {fixtureLedger} from './ledger.ts'
import {guideVehicle} from './traffic.ts'
import type {Saved} from './save.ts'

// The municipal survey has no corresponding terrain in the playable build.
// Supply only its signed key directory. Navigation still owns the actual
// registered network, worker, grants, changes and route handles.
class Directory extends WorldStreaming{
 keys:AreaKey[]
 ready:Promise<void>[]=[]
 reads=0
 private city?:Provider
 private pages=new Map<AreaKey,()=>void>()
 async window(keys:AreaKey[]){
  for(const k of keys)if(!this.pages.has(k)){
   const c=new AbortController(),cleanup:(()=>void)[]=[]
   const ref={url:'',bytes:0,digest:''}
   const batch=await this.city!.stage({key:k,version:this.version,schema:1,covered:true,bounds:[],ground:ref,land:ref},
    c.signal,{visible:false,onCleanup:f=>cleanup.push(f)})
   batch.publish()
   this.pages.set(k,()=>{c.abort();batch.dispose();for(const f of cleanup.reverse())f()})
  }
  for(const [k,f] of this.pages)if(!keys.includes(k)){f();this.pages.delete(k)}
 }
 constructor(edges:Edge[]){
  super('survey')
  this.keys=[...new Set(edges.flatMap(e=>[key(...e.a),key(...e.b)]))]
 }
 override current(){
  return {generation:1,keys:this.keys,version:this.version,bounds:[],level:0,ids:[],time:0}
 }
 override previewPage(_k:AreaKey):never{
  this.reads++
  throw Error('Unexpected scenery request')
 }
 override register(p:Provider){
  if(p.layer==='city-services'){
   this.city=p
   return ()=>{for(const f of this.pages.values())f();this.pages.clear();this.city=undefined}
  }
  const controller=new AbortController(),remove:(()=>void)[]=[]
  const empty={url:'',bytes:0,digest:''}
  for(const k of this.keys){
   const page={key:k,version:this.version,bounds:[],schema:1,covered:true,ground:empty,land:empty,navigation:[]}
   const batch=p.stage(page,controller.signal,{visible:false,onCleanup:f=>remove.push(f)})
   this.ready.push(Promise.resolve(batch).then(b=>{
    if(controller.signal.aborted){b.dispose();return}
    b.publish();remove.push(b.dispose)
   }))
  }
  return ()=>{controller.abort();for(const f of remove.splice(0).reverse())f()}
 }
}
type Input={epoch:number,edges:Edge[],observer:Pose,pointProbe?:boolean,recorded?:boolean}
type Mode='enter'|'leave'|'window'|'hold'|'fail'|'retry'|'release'|'reject'|'block'|'clear'
export function controls(ctx:Context,live:CitySimulation){
 let world:Directory,nav:Navigation,clock:ReturnType<typeof createClock>,simulation:CitySimulation
 const ledger=fixtureLedger(),authority='waterloo.qa.city-services.authority'
 const clear=()=>{ledger.clear();localStorage.removeItem(authority)}
 let serial=0,generation=0,revision=0,observer:Pose,epoch:number
 let events:Notice[]=[],pending=false,held:{resolve:()=>void,reject:()=>void}|undefined
 let input:Input,roster:{owner:string,manifest:Operator,adapter?:LiveAdapter}|undefined
 let elapsed=0,confirmed=0
 let blocked=false,mode:Mode='enter',disposed=0
 const bodies=new Map<string,Group>()
 let ticket:{resolve():void,reject():void}|undefined
 const liveFixture:LiveAdapter={
  clear:()=>!blocked,
  stageLive(){
   const body:Prepared={
    publish(g){if(bodies.has(g.unit.id))throw Error('Duplicate body');bodies.set(g.unit.id,g)},
    refresh(g){bodies.set(g.unit.id,g)},
    dispose(){disposed++}
   }
   if(mode==='fail')throw Error('Rejected preparation')
   if(mode==='hold')return new Promise<Prepared>((resolve,reject)=>{
    ticket={resolve:()=>resolve(body),reject:()=>reject(Error('Late failure'))}
   })
   return body
  },
  snapshotLive({state:s,unit},tick){
   // Constant-pace test controller on the ordered survey/lane edges. The
   // controller, not a second clock deadline, reports the completed arc.
   if(s.status!=='moving'||s.lane===undefined||s.remaining===undefined||!elapsed)return
   const speed=unit.profile.pace!,advance=Math.min(s.remaining,elapsed*speed)
   const lane=s.lane+advance
   const e=input.edges.find(e=>e.start<=lane+1e-7&&e.end>=lane-1e-7)
   if(!e)throw Error('Controller left the fixture')
   const t=(lane-e.start)/(e.end-e.start)
   const [x,z]=e.a.map((v,i)=>v+(e.b[i]-v)*t)
   confirmed++
   return {tick,instant:s.instant,pose:{x,z,support:e.support},metres:s.metres+advance,
    speed:advance===s.remaining?0:speed,yaw:Math.atan2(e.a[0]-e.b[0],e.a[1]-e.b[1]),
    wheel:(s.motion?.wheel??0)-advance/.337,brake:0,braking:false}
  },
  releaseLive(g){bodies.delete(g.unit.id)}
 }
 const gates=new Map<string,{open:boolean,recheck?:number}>()
 const stop=()=>{
  simulation?.stop();nav?.stop();clock?.stop();world?.stop()
  ticket?.resolve();ticket=undefined;bodies.clear()
  held?.resolve();held=undefined;pending=false;gates.clear()
 }
 const stats=()=>({generation,epoch,observer,now:clock.now().instant-epoch,held:!!held,
  bodies:[...bodies.values()].map(g=>({...g,state:simulation.unit(g.unit.id)})),
  confirmed,blocked,disposed,ticket:!!ticket,service:simulation.stats(),nav:nav.stats(),live:live.stats(),reads:world.reads})
 function create(saved?:Saved){
  simulation=new CitySimulation(clock,nav,world,{
   checkpoint(){
    if(ledger.fault==='authority'){simulation.storage='pending';return}
    localStorage.setItem(authority,JSON.stringify(simulation.save()))
    simulation.storage='durable'
   },
   saved,pointProbe:input.pointProbe,recorded:input.recorded,
   async deliver(result){
    if(pending){
     pending=false
     await new Promise<void>((resolve,reject)=>{held={resolve,reject:()=>reject(Error('Rejected answer'))}})
    }
    return result
   }
  })
  simulation.on('*',e=>events.push(e))
 }
 function register(owner:string,manifest:Operator,adapter?:LiveAdapter){
  simulation.registerOperator(owner,manifest,{...ledger.adapter,...(adapter??liveFixture),gate:(id,_,time)=>{
   const g=gates.get(id)
   if(!g)return
   return {...g,open:g.open||g.recheck!==undefined&&g.recheck<=time}
  }})
  roster={owner,manifest,adapter}
  return manifest.units.map(u=>simulation.unit(u.id))
 }
 return {
  async reset(config:Input){
   input=config;roster=undefined;mode='enter';blocked=false
   ctx.signal.throwIfAborted()
   stop();clear();generation++;confirmed=disposed=revision=serial=0;events=[]
   ctx.controls.clear()
   epoch=input.epoch;observer=input.observer
   clock=createClock(epoch);world=new Directory(input.edges)
   nav=new Navigation(world,ctx.physics)
   nav.registerNetwork('municipal-survey',{revision:generation,edges:input.edges})
   for(const name of new Set(input.edges.map(e=>e.gate).filter((s):s is string=>!!s))){
    gates.set(name,{open:true})
    nav.registerGate('controller',name,()=>({walk:gates.get(name)?.open===true,exit:true,conflict:false}))
   }
   create()
   await Promise.all(world.ready)
   return stats()
  },
  register,guideVehicle,
  async fleet(count:number){
   const [edge]=input.edges,start={x:edge.a[0],z:edge.a[1],support:edge.support}
   const template=await nav.quote({actor:'geometry',trip:'fleet',start,goal:observer,departure:0,profile:{mode:'drive',pace:5}})
   if(!template)throw Error('Missing lane geometry')
   const directory=new Directory(input.edges)
   try{return await fleet(directory,ctx,template,start,epoch,count)}
   finally{directory.stop()}
  },
  work(target:string,ms=clock.now().instant-epoch){
   const through=ms+epoch
   return ledger.read(target,simulation.work(target,through),through)
  },
  inventory:()=>simulation.inventory(),sources:()=>simulation.sources(),production:()=>({sources:live.sources(),units:live.inventory()}),
  storage:(fault:string)=>ledger.storage(fault),
  flush:()=>simulation.flush(),
  target:(revision:number,reason?:string)=>ledger.change(revision,reason),
  snow:(mm:number)=>ledger.add(clock.now().instant,mm),
  interrupt:(ms:number)=>{clock.registerSchedule('qa','stop',{once:[{id:'pause',instant:epoch+ms,kind:'interrupt'}]})},
  pause:(order:string,revision:number)=>simulation.pause(order,revision),
  async transfer(action:Mode,id='cruiser'){
   mode=action
   if(action==='block'||action==='clear')blocked=action==='block'
   else if(action==='reject'||action==='release'){
    if(!ticket)throw Error('Missing held preparation')
    if(action==='reject')ticket.reject()
    else ticket.resolve()
    ticket=undefined;await Promise.resolve()
   }else if(action==='retry')simulation.retryLive(id)
   else await world.window(action==='leave'?[]:action==='window'?select(observer.x,observer.z):world.keys)
   simulation.safePoint()
   return stats()
  },
  async restart(fault=false,durable=false){
   const saved=durable?JSON.parse(localStorage.getItem(authority)!):simulation.save()
   if(!saved)throw Error('Missing authority checkpoint')
   simulation.stop();simulation.stop()
   if(fault){
    const original=world.register
    let failed=false
    world.register=()=>{throw Error('Test setup failure')}
    try{create(saved)}catch(e){failed=(e as Error).message==='Test setup failure'}
    finally{world.register=original}
    if(!failed)throw Error('Missing setup failure')
   }
   create(saved)
   if(roster)register(roster.owner,roster.manifest,roster.adapter)
   await simulation.drain()
   return {saved,stats:stats()}
  },
  body(id:string,r:Report,remote=false){
   const revision=simulation.unit(id)!.revision
   return remote?simulation.recorded(id,revision,r):simulation.progress(id,revision,r)
  },
  step(ms:number,tick:number){
   simulation.beforePhysics()
   elapsed=(epoch+ms-clock.now().instant)/1000
   const result=clock.step(elapsed)
   simulation.update({tick,elapsed:ms/1000,dt:elapsed,local:ctx.clock.current()})
   elapsed=0
   return result
  },
  order:(order:Order)=>simulation.submit(order),
  cancel:(owner:string,order:string,revision:number,ms?:number)=>simulation.cancel(owner,order,revision,ms===undefined?undefined:epoch+ms),
  retry:(order:string,revision:number)=>simulation.resume(order,revision),
  gate(name:string,open:boolean,releaseAt?:number){
   if(!gates.has(name))throw Error('Unknown gate')
   gates.set(name,{open,recheck:releaseAt===undefined?undefined:epoch+releaseAt})
   simulation.recheck(name)
  },
  change(patch:Parameters<Navigation['change']>[2]){nav.change('works',++revision,patch)},
  advanceTo(ms:number,preview=false){
   const request={owner:'qa',id:String(++serial),reason:'travel',untilMs:epoch+ms}
   const result=preview?clock.preview(request):clock.skip(request)
   if(!['complete','interrupted'].includes(result.status))throw Error(JSON.stringify(result))
   if(!preview)simulation.safePoint()
   return result
  },
  hold(){pending=true},
  release(){held?.resolve();held=undefined},
  reject(){held?.reject();held=undefined},
  async drain(){await Promise.resolve();await simulation.drain()},
  trace:(unit:string)=>({state:simulation.unit(unit),events:structuredClone(events),work:simulation.work(unit,clock.now().instant),stats:stats()}),
  stats,stop(){stop();clear()}
 }
}
export const cityServicesQA=new WeakMap<object,ReturnType<typeof controls>>()
