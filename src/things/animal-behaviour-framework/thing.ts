import {distSq} from '../../geo.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import {Perception,type Pose,type Layer,type Event} from '../perception/index.ts'
import {range} from '../perception/senses.ts'
import {liveScene} from '../perception/scene.ts'
import {cabins} from '../perception/cabins.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import type {WindField} from '../wind-field/index.ts'
import {catalogue,decide,flight,footsteps,hearing,normal,nerves,sense,pressure,type Presence} from './index.ts'
import {gauges,type Figure} from './gauge.ts'
import {Vector3,type BufferGeometry} from 'three'

type Point=[number,number,number]
type Options={id?:string,state?:string,night?:number,sight?:boolean,wariness?:number,memory?:number,seed?:number,pathDistance?:number,level?:number}
type Animal=Figure & {id:string,options:Options,ready:boolean,until:number,waryUntil:number,next:number,target?:string,history:object[],sound?:number}
type Source=Partial<Presence>&{looking?:boolean,yaw?:number}
const world='waterloo',revision=0
export const labs=new WeakMap<object,ReturnType<typeof controls>>()
function controls(ctx:Context,live:Perception,wind:WindField,registry:ReturnType<typeof catalogue>){
 const ground=ctx.get<GroundMaterials>('ground-material-behaviour')
 const figures=gauges(ctx.scene),animals=new Map<string,Animal>(),providers=new Map<string,()=>Presence>()
 const overrides=new Map<string,number>(),delays=new Map<string,'late'|'fail'>(),held=new Map<string,()=>void>()
 const listeners=new Set<(event:object)=>void>()
 let base:BufferGeometry|undefined,enabled=true,seed=73,now=0,count=0,full=false,elapsed=0,probes=0,serial=0
 let allowed:Set<string>|undefined,air:number[]|undefined,sun:number|undefined,light:number|undefined
 let panel:{kind:Layer['kind'],axis:'x'|'z',at?:number}|undefined
 const floor=(x:number,z:number)=>ctx.physics.plan.floor(x,z)
 const test=new Perception()
 test.registerScene(()=>{
  const scene=liveScene(ctx,ctx.clock.current(),cabins)
  return {...scene,light:light!==undefined?()=>light!:sun!==undefined?()=>Math.max(0,Math.min(1,(sun!+6)/16)):scene.light,
   hits(a,b){
    const hits=scene.hits(a,b)
    if(panel){
     const {kind,axis,at}=panel
     if(at===undefined||(a[axis]-at)*(b[axis]-at)<0)hits.push({kind,id:'qa'})
    }
    return hits
   }}
 })
 const active=()=>panel||light!==undefined||sun!==undefined?test:live
 function draw(){if(base)figures.draw([...animals.values()].filter(a=>a.ready),base)}
 function pose(a:Animal):Pose{
  const {x,y,z,yaw,r,options}=a
  return {x,y,z,yaw,world,revision,eye:{x,y:y+.88*r.height,z},level:options.level,
   horizontal:r.horizontal,vertical:r.vertical,night:options.night??r.night,blind:options.sight===false,sleep:a.state==='sleep'}
 }
 function source(id:string,kind:string,x:number,z:number,o:Source={}):Presence{
  const scent=['adult','child','person','player','resident'].includes(kind)?'person':
   ['dog','looseDog','leashedDog'].includes(kind)?'dog':['fox','coyote','cat'].includes(kind)?'predator':
   ['food','carrion'].includes(kind)?kind as 'food'|'carrion':registry.species(kind)?'prey':undefined
  return {speed:0,y:floor(x,z),scent,...o,id,kind,x,z}
 }
 function pathEdge(x:number,z:number){
  let distance=50
  for(const road of new Set(ctx.plan.roads.around(x,z,50))){
   for(let i=1;i<road.p.length;i++)
    distance=Math.min(distance,Math.sqrt(distSq(x,z,road.p[i-1],road.p[i]))-road.w/2)
  }
  return Math.max(0,distance)
 }
 function player(){
  const p=ctx.player,v=ctx.camera.getWorldDirection(new Vector3())
  const speed=Math.hypot(p.vx,p.vz)
  const feel=ground.at({x:p.x,y:p.y,z:p.z,room:ctx.rooms.active})
  const onPath=!!ctx.rooms.active||['asphalt','concrete','pavers','stoneDust'].includes(feel.kind)
  return source('player','adult',p.x,p.z,{y:p.y,speed,onPath,R:p.grounded?footsteps(speed)*feel.loudness:0,yaw:Math.atan2(-v.x,-v.z)})
 }
 function threat(id:string,kind:string,points:Point[],o:Source={}){
  if(!points.length)throw Error('Empty route')
  const start=now
  providers.set(id,()=>{
   const t=now-start,i=points.findIndex(p=>p[0]>t)
   const [t0,x,z]=points[i<0?points.length-1:Math.max(0,i-1)]
   if(i<=0)return source(id,kind,x,z,o)
   const [t1,u,v]=points[i],f=(t-t0)/(t1-t0)
   return source(id,kind,x+(u-x)*f,z+(v-z)*f,{speed:Math.hypot(u-x,v-z)/(t1-t0),yaw:Math.atan2(x-u,z-v),...o})
  })
 }
 function sample(a:Animal,p:Presence&Source){
  const {x,z}=a,dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz),weather=ctx.clock.current()
  const step=p.R===undefined&&p.speed>0?{...p,R:footsteps(p.speed)*ground.at({x:p.x,y:p.y,z:p.z}).loudness}:p
  const result=sense(active(),a.r,pose(a),step,{wind:air??wind.sample({x:p.x,y:p.y,z:p.z}).wind,wet:weather.sky==='Rain'||weather.sky==='Snow'})
  probes+=1+Number((p.R??p.speed)>0)
  const cosine=p.yaw===undefined||!d?1:(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)/d
  const gaze=p.gaze??(p.looking===undefined?Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI:p.looking?0:180)
  const miss=p.miss??(cosine<0?Infinity:d*Math.sqrt(Math.max(0,1-cosine*cosine)))
  const wary=a.options.wariness??overrides.get('wariness')??nerves(normal(a.options.seed??seed))
  const distances=flight(a.r,{...p,gaze,miss,pathDistance:a.options.pathDistance??p.pathDistance,
   wariness:wary*(now<a.waryUntil?2:1),memory:a.options.memory??overrides.get('memory')})
  return {...result,...distances,d,id:p.id,x:dx,z:dz}
 }
 function observe(a:Animal,samples:ReturnType<typeof sample>[]){
  const visible=samples.filter(s=>s.F&&(s.seen||s.touched))
  const {id}=pressure(visible,a.target)
  const chosen=visible.find(s=>s.id===id)
  a.target=id
  const scent=samples.find(s=>s.F&&s.scent)?.scent
  const heard=samples.find(s=>s.F&&s.heard)?.heard
  const cause=chosen&&chosen.d<=chosen.A?chosen.id:scent?.class??heard?.kind
  if(scent?.class==='predator'&&!a.r.prey.length)a.waryUntil=now+30
  if(cause){
   a.until=now+4
   a.sector=chosen&&chosen.d<=chosen.A?undefined:scent?.sector??heard?.sector
  }else if(now>=a.until)a.sector=undefined
  const state=a.options.state
  const decision=decide({disabled:['dead','down','carried','vehicle'].includes(state??''),claimed:state==='claimed',
   stand:['display','charge','strike','standoff'].includes(state??''),follow:['follow','come','stay'].includes(state??''),
   hunt:['stalk','rush','pounce'].includes(state??''),alert:now<a.until,flight:!!chosen&&chosen.canFlee&&chosen.d<=chosen.F,sound:a.sound})
  a.sound=undefined
  a.state=a.options.state??(decision.act==='routine'?'calm':decision.act==='flight'?'flee':decision.act)
  const {d,F,A}=chosen??{d:Infinity,F:0,A:0}
  a.history.push(Object.freeze({time:now,d,F,A,P:0,cause,state:a.state,sector:a.sector,...decision}))
  if(a.history.length>2048)a.history.shift()
  a.next=now+(full||samples.some(v=>v.d<=1.5*v.A)?.1:.5)
 }
 function sound(e:Readonly<Event>){
  if(!enabled||!e.sound)return
  for(const a of animals.values())if(a.ready){
   const heard=active().probe(pose(a),{world:e.world,revision:e.revision,points:[],sound:hearing(a.r,e.sound)},e.time).heard
   if(!heard)continue
   a.sound=range(e.sound);a.until=now+4;a.sector=heard.sector
   observe(a,[])
   a.history[a.history.length-1]=Object.freeze({...a.history.at(-1),cause:heard.kind,heard})
  }
  draw()
 }
 let unsubscribe=live.onEvent(sound)
 function reset(value=73){
  for(const resume of held.values())resume()
  held.clear();delays.clear();animals.clear();providers.clear();overrides.clear();figures.clear()
  seed=value;count=now=elapsed=probes=0;air=allowed=panel=light=sun=undefined;full=false
  providers.set('player',player)
 }
 reset()
 function spawn(kind:string,x:number,z:number,yaw:number,options:Options={}){
  const r=registry.species(kind),id=options.id??kind+'-'+ ++count
  if(!enabled||!r||animals.has(id)||animals.size>=120)throw Error('Unavailable animal '+id)
  const a:Animal={id,r,x,y:floor(x,z),z,yaw,state:'loading',options:{seed:seed+animals.size,pathDistance:pathEdge(x,z),...options},ready:false,history:[],until:0,waryUntil:0,next:0}
  animals.set(id,a)
  const release=()=>{if(animals.get(id)===a){animals.delete(id);held.get(id)?.();held.delete(id);draw()}}
  const ready=(async()=>{
   try{
    const model=await figures.load()
    if(animals.get(id)!==a)return false
    if(delays.get(id)==='late')await new Promise<void>(resolve=>held.set(id,resolve))
    if(animals.get(id)!==a)return false
    if(delays.get(id)==='fail')throw Error('Body failed')
    base=model;a.ready=true;a.state=options.state??'calm';draw();return true
   }catch{
    if(animals.get(id)===a){
     release()
     for(const fn of listeners)fn(Object.freeze({id,species:kind,type:'failed',x,y:a.y,z,time:now}))
    }
    return false
   }
  })()
  return {id,ready,release,read:()=>animals.get(id)===a?Object.freeze({id,x,y:a.y,z,state:a.state,sector:a.sector}):null}
 }
 function update(dt:number){
  if(!enabled||!animals.size)return
  const start=performance.now()
  now+=Math.min(4/30,dt);probes=0
  const sources=[...providers].filter(([id])=>!allowed||allowed.has(id)).map(([,read])=>read())
  for(const a of animals.values())if(a.ready&&now+1e-8>=a.next&&probes+2*sources.length<=16)
   observe(a,sources.map(p=>sample(a,p)))
  draw();elapsed=performance.now()-start
 }
 function enable(on:boolean){
  if(enabled===on)return
  enabled=on
  if(on)unsubscribe=live.onEvent(sound)
  else{unsubscribe();reset()}
 }
 return {update,dispose(){enable(false);listeners.clear();test.stop();figures.dispose()},api:{
  reset,spawn,threat,enable,only(ids:string[]){allowed=new Set(ids)},
  wind(speed:number,dx:number,dz:number){const f=speed/(Math.hypot(dx,dz)||1);air=[dx*f,dz*f]},
  sun(value?:number){sun=value},light(value?:number){light=value},
  panel(kind?:Layer['kind']|'pane',axis:'x'|'z'='z',at?:number){panel=kind?{kind:kind==='pane'?'clear':kind,axis,at}:undefined},
  draw(name:string,value:number){overrides.set(name,value)},
  probe(id:string,input:string|Source){
   const a=animals.get(id)
   const p=typeof input==='string'?providers.get(input)?.():source(input.id??'test',input.kind??'adult',input.x!,input.z!,input)
   if(!a?.ready||!p)throw Error('Unavailable probe')
   const s=sample(a,p);observe(a,[s]);draw()
   return Object.freeze({seen:s.seen,heard:s.heard,scent:s.scent,touched:s.touched,canFlee:s.canFlee})
  },
  trace:(id:string)=>Object.freeze([...(animals.get(id)?.history??[])]),
  cost:()=>({ms:elapsed,probes,bodies:animals.size}),
  view([x,y,z]:Point,[u,v,w]:Point){ctx.camera.position.set(x,floor(x,z)+y,z);ctx.camera.lookAt(u,floor(u,w)+v,w);ctx.camera.updateMatrixWorld()},
  detail(mode:'auto'|'full'){full=mode==='full'},
  body(id:string,mode?:'late'|'fail'){if(mode)delays.set(id,mode);else delays.delete(id);held.get(id)?.();held.delete(id)},
  subscribe(fn:(event:object)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  gunshot(x:number,z:number){return live.emit({world,revision,owner:'animal-test',time:ctx.player.elapsed,serial:++serial,points:[],sound:{kind:'gunshot',x,y:floor(x,z)+1,z}})}
 }}
}
export default {
 id:'animal-behaviour-framework',requires:['perception','wind-field','ground-material-behaviour'],
 setup(ctx){
  const registry=catalogue(),service={...registry,decide,sense,flight}
  const live=ctx.get<Perception>('perception')
  if(!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return {service}
  const lab=controls(ctx,live,ctx.get<WindField>('wind-field'),registry)
  labs.set(ctx.city,lab)
  ctx.onCleanup(()=>{lab.dispose();labs.delete(ctx.city)})
  return {service,update:frame=>lab.update(frame.dt)}
 }
} satisfies Thing
