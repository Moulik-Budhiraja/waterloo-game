export type Charge=Readonly<{percentileMs:number,calls:number,triangles:number,bytes:number,maximumMs:number}>
export type Descriptor={
 cases:readonly string[], peak:number, resources:readonly string[], batches:readonly string[]
 active():readonly string[]
 control():()=>void
 sampleOutput?(tick:number):unknown
 replay(tick:number,outputs:unknown):void
}
export type Observation={
 type:'sample'|'overrun'|'complete',owner:string,device:string,case:string,tick:number,
 pass:string,metric:string,value:number,unit:string,limit:number
}
type Session={
 now?():number
 limits(device:string,id:string,owner:string):Charge
 span(owner:string,phase:string,ms:number):void
 bind(owner:string,resource:object,key:string):void
}
let active:Session|undefined
const owners=new Map<string,Descriptor>()
const listeners=new Set<(event:Observation)=>void>()
export function limits(device:string,caseId:string,owner:string){
 if(!active)throw Error('No calibrated budget session')
 return Object.freeze({...active.limits(device,caseId,owner)})
}
export function registerCost(owner:string,descriptor:Descriptor){
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(owner)||owners.has(owner)||!descriptor.cases.length||
    !Number.isSafeInteger(descriptor.peak)||descriptor.peak<1)throw Error('Invalid cost registration '+owner)
 owners.set(owner,descriptor)
 let removed=false
 return ()=>{if(!removed)owners.delete(owner);removed=true}
}
export function inventory(){
 return Array.from(owners,([owner,d])=>({owner,cases:d.cases,peak:d.peak,active:d.active(),resources:d.resources,batches:d.batches}))
}
// A capture can include diagnostic readings unrelated to the provider's
// public outputs. Record only its control inputs, including explicit nulls
// for owners without a simulation output at this boundary.
export function recordOutputs(tick:number){
 const values:Record<string,unknown>=Object.create(null)
 for(const [owner,d] of owners){
   const value=d.sampleOutput?d.sampleOutput(tick):null
   if(value===undefined)throw Error('Missing cost output '+owner+' '+tick)
   values[owner]=value
 }
 return values
}
export function observe(listener:(event:Observation)=>void){
 listeners.add(listener)
 return ()=>listeners.delete(listener)
}
export function publish(event:Observation){
 for(const listener of listeners)listener(Object.freeze({...event}))
}
export function connect(session:Session){
 if(active)throw Error('Duplicate session')
 active=session
 return ()=>{if(active===session)active=undefined}
}
let parent:{child:number}|undefined
export function scope<T>(owner:string,phase:string,fn:()=>T):T{
 const session=active
 if(!session)return fn()
 const outer=parent,frame={child:0}
 parent=frame
 const now=session.now??(()=>performance.now())
 const start=now()
 try{return fn()}finally{
   const elapsed=now()-start
   parent=outer
   if(outer)outer.child+=elapsed
   if(active===session)session.span(owner,phase,elapsed-frame.child)
 }
}
export function deferred<T extends unknown[]>(owner:string,fn:(...args:T)=>void){
 const session=active
 return (...args:T)=>{if(session===active)scope(owner,'job',()=>fn(...args))}
}
// Memory passes install this bridge before navigation, ahead of startup uploads.
type LightingMeter={budgetMeter?:{lighting?:{bind(owner:string,resource:object,key:string):void}}}
const lightingMeter=typeof window==='undefined'||!('__take' in window)?undefined:(window as LightingMeter).budgetMeter?.lighting
// The paired runner provides these methods before any feature starts.
// Loading an ordinary game, demo or capture never installs a replay.
export type Startup={
  owner:string,control:boolean,setup():void,
  begin(key:string,input?:unknown):void,end(key:string,result?:unknown):unknown,
  run<T>(key:string,input:unknown,fn:()=>T):T,
  deliver(key:string,value:unknown,fn:()=>void):void,
  read(point:unknown,value?:number|null):{light:number}|undefined,
  publicAmbient<T>(service:T):T,publicLights<T>(service:T):T,
  nightFixture<T>(adapter:T):T,
  pages(stream:unknown,provider:unknown):()=>void,
  gate(name:string):void,applied():void,
  suppressAmbient(input:object):{service:unknown},suppressNight(input:object):{service:unknown}
}
export function startup(owner:string){
  if(typeof window==='undefined'||!('__take' in window)||!('budgetMeter' in window)||
     !['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return
  const plan=(window as Window & {budgetStartup?:Startup}).budgetStartup
  if(plan?.owner===owner){plan.setup();return plan}
}
export function bind(owner:string,resource:object,key:string){
 active?.bind(owner,resource,key)
 lightingMeter?.bind(owner,resource,key)
}

// A control lives for one take. Refuse missing or out-of-order outputs before
// advancing the simulation, and never dispatch into a replacement registration.
export function control(owner:string,outputs:readonly unknown[],suppress=true){
 const descriptor=owners.get(owner)
 if(!descriptor||!outputs.length)throw Error('Missing replay for '+owner)
 const records=structuredClone(outputs)
 // Keep the same output copy and boundary checks in both timed arms.
 const restore=suppress?descriptor.control():()=>{}
 let next=0,closed=false
 return {
   advance(tick:number){
     if(closed||owners.get(owner)!==descriptor||tick!==next||tick>=records.length||!Object.hasOwn(records,tick)||records[tick]===undefined)
       throw Error('Invalid control boundary '+owner+' '+tick)
     if(suppress)descriptor.replay(tick,records[tick])
     next++
   },
   finish(){
     if(closed)return
     closed=true
     restore()
     if(next!==records.length)throw Error('Incomplete replay for '+owner)
   }
 }
}

export function recordCosts(getLimits:Session['limits'],now?:()=>number){
 const bindings=new WeakMap<object,Map<string,string>>()
 let spans:Record<string,number>=Object.create(null)
 const disconnect=connect({
   limits:getLimits,now,
   span(owner,_phase,ms){spans[owner]=(spans[owner]??0)+ms},
   bind(owner,resource,key){
     if(!owners.has(owner)||!key)throw Error('Invalid cost binding')
     const keys=bindings.get(resource)??new Map<string,string>()
     if(keys.has(key)&&keys.get(key)!==owner)throw Error('Conflicting ownership: '+key)
     keys.set(key,owner)
     bindings.set(resource,keys)
   }
 })
 return {
   owner(resource:object,key:string){return bindings.get(resource)?.get(key)},
   closeFrame(){
     const result=spans
     spans=Object.create(null)
     return result
   },
   disconnect
 }
}
