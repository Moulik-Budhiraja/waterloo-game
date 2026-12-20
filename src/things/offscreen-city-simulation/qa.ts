import {createClock} from '../game-clock/index.ts'
import {Navigation,type Edge,type Pose} from '../navigation/index.ts'
import {WorldStreaming,key,type AreaKey,type Provider} from '../world-streaming/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {CitySimulation,type Operator,type Order,type Notice} from './index.ts'

// The municipal survey has no corresponding terrain in the playable build.
// Supply only its signed key directory. Navigation still owns the actual
// registered network, worker, grants, changes and route handles.
class Directory extends WorldStreaming{
 keys:AreaKey[]
 ready:Promise<void>[]=[]
 reads=0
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
type Input={epoch:number,edges:Edge[],observer:Pose}
export function controls(ctx:Context,live:CitySimulation){
 let world:Directory,nav:Navigation,clock:ReturnType<typeof createClock>,simulation:CitySimulation
 let serial=0,generation=0,revision=0,observer:Pose,epoch:number
 let events:Notice[]=[],pending=false,held:{resolve:()=>void,reject:()=>void}|undefined
 const gates=new Map<string,{open:boolean,recheck?:number}>()
 const stop=()=>{
  simulation?.stop();nav?.stop();clock?.stop();world?.stop()
  held?.resolve();held=undefined;pending=false;gates.clear()
 }
 const stats=()=>({generation,epoch,observer,now:clock.now().instant-epoch,held:!!held,
  service:simulation.stats(),nav:nav.stats(),live:live.stats(),reads:world.reads})
 return {
  async reset(input:Input){
   ctx.signal.throwIfAborted()
   stop();generation++;revision=serial=0;events=[]
   ctx.controls.clear()
   epoch=input.epoch;observer=input.observer
   clock=createClock(epoch);world=new Directory(input.edges)
   nav=new Navigation(world,ctx.physics)
   nav.registerNetwork('municipal-survey',{revision:generation,edges:input.edges})
   for(const name of new Set(input.edges.map(e=>e.gate).filter((s):s is string=>!!s))){
    gates.set(name,{open:true})
    nav.registerGate('controller',name,()=>({walk:gates.get(name)?.open===true,exit:true,conflict:false}))
   }
   simulation=new CitySimulation(clock,nav,world,{
    async deliver(result){
     if(pending){
      pending=false
      await new Promise<void>((resolve,reject)=>{held={resolve,reject:()=>reject(Error('Rejected answer'))}})
     }
     return result
    }
   })
   simulation.on('*',e=>events.push(e))
   await Promise.all(world.ready)
   return stats()
  },
  register(owner:string,manifest:Operator){
   simulation.registerOperator(owner,manifest,{gate:(id,_,time)=>{
    const g=gates.get(id)
    if(!g)return
    return {...g,open:g.open||g.recheck!==undefined&&g.recheck<=time}
   }})
   return manifest.units.map(u=>simulation.unit(u.id))
  },
  order:(order:Order)=>simulation.submit(order),
  cancel:(owner:string,order:string,revision:number)=>simulation.cancel(owner,order,revision),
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
   return result
  },
  hold(){pending=true},
  release(){held?.resolve();held=undefined},
  reject(){held?.reject();held=undefined},
  async drain(){await Promise.resolve();await simulation.drain()},
  trace:(unit:string)=>({state:simulation.unit(unit),events:structuredClone(events),work:simulation.work(unit,clock.now().instant),stats:stats()}),
  stats,stop
 }
}
export const cityServicesQA=new WeakMap<object,ReturnType<typeof controls>>()
