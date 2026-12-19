import type {Context,Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Perception,Pose} from '../perception/index.ts'
import {observer} from '../perception/actions.ts'
import {liveScene} from '../perception/scene.ts'
import type {GameClock} from '../game-clock/index.ts'
import {accepts,gossip} from './index.ts'

export const worlds=new WeakMap<object,ReturnType<ReturnType<typeof install>["qa"]>>()
function install(ctx:Context){
 const r=ctx.get<Residents>('resident-model'),p=ctx.get<Perception>('perception')
 const clock=ctx.get<GameClock>('game-clock'),station=ctx.people.station
 const bodies=new Map((station?.residents??[]).map(b=>[r.resolve('response',b.id)!,b]))
 const id=(name:string)=>r.resolve('response',name)??name
 function pose(person:string):Pose|undefined{
  if(person==='player'){
   const {x,y,z,heading:yaw}=ctx.player
   return {world:'waterloo',x,y,z,yaw}
  }
  const b=bodies.get(person)
  if(!b||b.moving||b===station?.officer&&!station.onFoot)return
  return observer(r,person,{world:'waterloo',x:b.x,y:ctx.plan.floor(b.x,b.z),z:b.z,yaw:b.heading})
 }
 const service=gossip(r,p,ctx.get<Relationships>('relationships'),ctx.saved,pose,line=>ctx.city.notify(line),ctx.checkpoint)
 ctx.onCleanup(service.stop)
 let pinned=false,base=clock.now().instant,start=ctx.player.elapsed,at=base
 let pending:{sequence:number,instant:number,handles:Map<string,string>}|undefined
 let offer:{from:string,due:number}|undefined
 for(const person of bodies.keys())ctx.onCleanup(p.listen(person,n=>n.type==='instant'&&n.heard?.kind==='impact',n=>{
  const a=p.account(person,n.handle,['visible','heard'])
  if(!a)return
  if(pending?.sequence!==a.sequence)pending={sequence:a.sequence,instant:pinned?at:base+Math.round((ctx.player.elapsed-start)*1000),handles:new Map()}
  pending.handles.set(person,n.handle)
 }))
 // Perception publishes all observers synchronously before Response commits its first report.
 ctx.onCleanup(r.subscribe(undefined,event=>{
  if(event.producer==='response'&&pending){
   const {sequence,instant,handles}=pending
   const incident=station?.cases.find(c=>c.reports.some(note=>note.time===ctx.player.elapsed&&note.what==='contact'&&handles.has(id(note.source))))
   if(incident&&service.record(sequence,instant,id(incident.owner.id),handles)==='committed'){
    pending=undefined
    const witness=incident.reports.find(note=>note.time===ctx.player.elapsed&&note.what==='contact')!
    offer={from:id(witness.source),due:instant+1000}
   }
  }
 }))
 ctx.onCleanup(clock.subscribe('reputation-and-gossip',event=>{
  if('reached' in event&&event.reason!=='tick'&&event.reached>event.old){
   offer=undefined
   for(const turn of service.active())service.cancel(turn.speaker)
   base=at=event.reached;start=ctx.player.elapsed
  }
 }))
 function update(){
  pending=undefined
  at=base+Math.round((ctx.player.elapsed-start)*1000)
  if(!pinned&&offer&&at>=offer.due){
   const {from}=offer
   offer=undefined
   const a=pose(from)
   if(a&&!ctx.city.open){
    const candidates=[...bodies.keys(),'player'].filter(key=>key!==from).flatMap(key=>{
     const b=pose(key)
     if(!b)return []
     const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)
     return d<=6?[{key,d}]:[]
    }).sort((a,b)=>a.d-b.d||a.key.localeCompare(b.key))
    for(const {key} of candidates)if(service.turn(from,key,at,true,true))break
    // A public exclamation can be overheard by a stranger.
    if(candidates.some(c=>c.key==='player'))service.turn(from,'player',at)
   }
  }
  service.advance(at,ctx.player.elapsed)
 }
 function trace(){return {stories:service.save(),active:service.active()}}
 function qa(){
  let pane=false
  ctx.onCleanup(p.registerScene(e=>{
   if(!pane||e.sound?.kind!=='conversation')return
   const scene=liveScene(ctx,ctx.clock.current())
   return {...scene,hits:(a,b)=>[...scene.hits(a,b),...((a.x-46)*(b.x-46)<0?[{kind:'clear' as const,id:'pane'}]:[])]}
  }))
  return {trace,replay:service.replay,inspect:trace,occurrence:()=>service.save().length,
   reset(){if(service.save().length)throw Error('Reset requires an empty station save');ctx.controls.clear();pane=false},
   pin(){pinned=true;start=ctx.player.elapsed;at=base=clock.now().instant},
   turn:(name='A',english=true)=>service.turn(id(name),'player',at,english),
   cancel:(name='A')=>service.cancel(id(name)),
   pane(value:boolean){pane=value;service.advance(at,ctx.player.elapsed)},
   withdraw(name='A'){const from=id(name);return service.correct(from,service.topics(from).at(-1)!.handle,at)},
   actors:()=>Object.fromEntries([...bodies].map(([key,b])=>[b.id,key])),
   advance(ms:number){
    if(!Number.isSafeInteger(ms)||ms<at-base)throw Error('Invalid speech time')
    while(at<base+ms){
     at=Math.min(base+ms,at+20)
     ctx.player.elapsed=start+(at-base)/1000
     service.advance(at,ctx.player.elapsed)
    }
   }}
 }
 return {service,qa,update,save:service.save,teardown:service.stop}
}
export default {
 id:'reputation-and-gossip',requires:['resident-model','relationships','perception','game-clock'],version:1,accepts,
 setup(ctx){
  const instance=install(ctx)
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   worlds.set(ctx.city,instance.qa())
   ctx.onCleanup(()=>worlds.delete(ctx.city))
  }
  return instance
 }
} satisfies Thing
