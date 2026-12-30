import {choice,label} from '../localized-text-system/city.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import type {Perception,Pose} from '../perception/index.ts'
import {observer} from '../perception/actions.ts'
import {liveScene} from '../perception/scene.ts'
import type {GameClock} from '../game-clock/index.ts'
import {fixture} from './fixture.ts'
import {network,validNews} from './news.ts'
import {accepts as stationSave,gossip} from './index.ts'

export const worlds=new WeakMap<object,ReturnType<ReturnType<typeof install>["qa"]>>()
function accepts(data:unknown){
 const v=data as {station:unknown,news:unknown}
 return stationSave(data)||!!v&&stationSave(v.station)&&validNews(v.news)
}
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
 const social=ctx.get<Relationships>('relationships')
 const saved=ctx.saved as {station?:unknown,news?:unknown}|undefined
 const news=network(r,p,social,clock,saved?.news,ctx.checkpoint)
 ctx.onCleanup(news.stop)
 const clerks=r.at('shop106').filter(id=>r.get(id)?.workplace==='shop106')
 if(clerks.length)news.groups('population',1,(['staff','workplace'] as const).map(kind=>({
  kind,key:'shop106',members:clerks.map(id=>({id,read:false,post:false}))})))
 ctx.onCleanup(social.subscribe(undefined,news.invalidate))
 const service=gossip(r,p,social,saved?.station??ctx.saved,pose,line=>ctx.city.notify(line),ctx.checkpoint)
 ctx.onCleanup(service.stop)
 let pinned=false,base=clock.now().instant,start=ctx.player.elapsed,at=base
 const phone=()=>{
  const items=news.phone()
  if(items.length)return ()=>{
   const current=news.phone()
   ctx.city.show(label('phone.home.groups'),current.map(i=>i.text),[choice(label('phone.home.back'),()=>ctx.city.phone())])
   for(const i of current)news.open('player',i.key)
  }
 }
 ctx.city.groupMessages=phone
 ctx.onCleanup(()=>{if(ctx.city.groupMessages===phone)ctx.city.groupMessages=undefined})
 // Only publish resident facts after all clock participants have committed.
 let reached=clock.now().instant
 ctx.onCleanup(clock.participate('reputation-and-gossip',{
  due:(_,to)=>news.due()<=to,snapshot:()=>({at:reached}),
  nextBoundary:()=>null,advance:(_,to,d)=>{d.at=to},reduce:()=>{},
  validate:d=>Number.isSafeInteger(d.at),commit:d=>{reached=d.at},restore:d=>{reached=d.at}
 }))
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
    for(const [observer,handle] of handles){
     if(p.account(observer,handle,['visible'])?.visible?.action==='shove')
      news.record({owner:'response',receipt:String(sequence),episode:'response/'+sequence,act:'shove',
       at:news.now(),public:true,reshare:false,groups:[],recording:false,subject:'player'},observer,handle)
    }
    const witness=incident.reports.find(note=>note.time===ctx.player.elapsed&&note.what==='contact')!
    offer={from:id(witness.source),due:instant+1000}
   }
  }
 }))
 ctx.onCleanup(clock.subscribe('reputation-and-gossip',event=>{
  if('reached' in event&&event.reached>event.old){
   if(event.reason!=='tick')news.cancelSpeech()
   news.advance(event.reached)
  }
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
 function trace(){return {stories:service.save(),active:service.active(),network:news.trace()}}
 function qa(){
  let pane=false
  ctx.onCleanup(p.registerScene(e=>{
   if(!pane||e.sound?.kind!=='conversation')return
   const scene=liveScene(ctx,ctx.clock.current())
   return {...scene,hits:(a,b)=>[...scene.hits(a,b),...((a.x-46)*(b.x-46)<0?[{kind:'clear' as const,id:'pane'}]:[])]}
  }))
  return {...fixture(ctx,r,p,news),skip(ms:number,interruptAt=ms){
    const target=Date.parse('2026-10-13T17:00:00Z')+ms
    const stop=target-ms+interruptAt
    const off=clock.participate('gossip-interrupt',{snapshot:()=>({}),nextBoundary:(after,through)=>stop<target&&after<stop&&stop<=through?{id:'stop',instant:stop}:null,
     advance(){},reduce(e,_,view){if(e.owner==='gossip-interrupt')view.interrupt('cancelled')},validate(){},commit(){},restore(){}})
    try{return clock.skip({owner:'gossip',id:crypto.randomUUID(),reason:'overnight',untilMs:target})}finally{off()}
   },trace,replay:service.replay,inspect:trace,occurrence:()=>service.save().length,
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
 return {service:{...service,news},qa,update,save:()=>({station:service.save(),news:news.save()}),teardown:service.stop}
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
