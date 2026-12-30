import {Life,Meals,Flock,activity,type Group,type Needs,type Food} from './routine.ts'
import {Guard,type Nest} from './guard.ts'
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

import {Escape,distance,along,heading,type Refuge} from './escape.ts'
import {terrain,crossing,type Panel,type Provider} from './habitat.ts'
type Point=[number,number,number]
type Options=Needs&{id?:string,state?:string,night?:number,sight?:boolean,wariness?:number,memory?:number,seed?:number,pathDistance?:number,level?:number}
type Body={ready:Promise<unknown>,read():{position:readonly number[],yaw:number}|null,
 move(v:Point,yaw:number):unknown,play(action:string):unknown,release():void}
type Animal=Figure & {life:Life,guard:Guard,body?:Body,escape:Escape,id:string,options:Options,ready:boolean,until:number,waryUntil:number,next:number,target?:string,history:object[],sound?:number}
type Source=Partial<Presence>&{looking?:boolean,yaw?:number}
const world='waterloo',revision=0
export const labs=new WeakMap<object,ReturnType<typeof controls>>()
function controls(ctx:Context,live:Perception,wind:WindField,registry:ReturnType<typeof catalogue>){
 const groups=new Map<string,Group>(),flocks=new Map<string,Flock>()
 const meals=new Meals()
 let nextMeal=0
 const nests=new Map<string,Nest>()
 const nearby=new Set<Provider<Presence>>()
 const walls:Panel[]=[],occupied=new Set<string>(),refuges=new Set<Provider<Refuge>>()
 const ground=ctx.get<GroundMaterials>('ground-material-behaviour')
 const figures=gauges(ctx.scene),animals=new Map<string,Animal>(),providers=new Map<string,()=>Presence>()
 const overrides=new Map<string,number>(),delays=new Map<string,'late'|'fail'>(),held=new Map<string,()=>void>()
 const soundSerial=new Map<string,number>()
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
    for(const w of walls)if(crossing(w,a,b))hits.push({kind:'wall',id:'box'})
    if(panel){
     const {kind,axis,at}=panel
     if(at===undefined||(a[axis]-at)*(b[axis]-at)<0)hits.push({kind,id:'qa'})
    }
    return hits
   }}
 })
 const active=()=>walls.length||panel||light!==undefined||sun!==undefined?test:live
 function draw(){if(base)figures.draw([...animals.values()].filter(a=>a.ready&&!a.hidden&&!a.body),base)}
 function pose(a:Animal):Pose{
  const {x,y,z,yaw,r,options}=a
  return {x,y,z,yaw:a.escape.phase==='walk'?yaw+Math.PI/3:yaw,world,revision,eye:{x,y:y+.88*r.height,z},level:options.level,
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
  // Campus street records also include banks missing from the road index.
  for(const r of ctx.plan.data.streets)if(r.type==='stream'){
   for(let i=1;i<r.p.length;i++)distance=Math.min(distance,Math.sqrt(distSq(x,z,r.p[i-1],r.p[i]))-r.w/2)
  }
  return Math.max(0,distance)
 }
 function player(){
  const p=ctx.player,v=ctx.camera.getWorldDirection(new Vector3())
  const drive=ctx.city.drive
  if(drive.car)return source('player','car',drive.car.x,drive.car.z,{y:drive.car.y,speed:Math.abs(drive.speed),yaw:drive.car.a+(drive.speed<0?Math.PI:0)})
  // On an incline the controller splits ground speed across all three axes.
  const speed=Math.hypot(p.vx,p.vz,p.grounded?p.vy:0)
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
   wariness:wary*(now<a.waryUntil?2:1),memory:a.options.memory??overrides.get('memory')??a.escape.memory.read(p.kind,now)})
  return {...result,...distances,gaze,d,p,id:p.id,x:dx,z:dz}
 }
 function observe(a:Animal,samples:ReturnType<typeof sample>[],advance=false){
  if(a.state==='sleep'){
   if(!a.sound&&!samples.some(s=>s.touched||s.heard)){a.next=now+.1;return}
   a.life.awaken(a,now);a.next=a.life.wake;return
  }
  if(now+1e-8<a.life.wake)return
  if(a.state==='awake'){a.escape.env.event('awake');a.state='calm'}
  const visible=samples.filter(s=>s.F&&(s.seen||s.touched))
  const {id,x,z}=pressure(visible,a.target)
  const chosen=visible.find(s=>s.id===id)
  if(advance&&(a.guarding||a.r.stands.includes('cornered')||a.guard.phase!=='idle')){
   for(const v of visible)if((v.p.level??0)===(a.options.level??0))a.guard.observe(v.p,v.gaze,now)
   for(const [key,t] of a.guard.tracks)if(now-t.seen>5&&!t.P)a.guard.tracks.delete(key)
  }
  if(advance)a.target=id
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
   stand:a.guarding||['display','charge','strike','standoff'].includes(state??''),follow:['follow','come','stay'].includes(state??''),
   hunt:['stalk','rush','pounce'].includes(state??''),alert:now<a.until,flight:!!chosen&&chosen.canFlee&&chosen.d<=chosen.F,sound:a.sound})
  a.sound=undefined
  if(advance&&!a.guarding&&a.guard.phase==="idle"&&!['disabled','claimed','stand'].includes(decision.act)){
   const rows=visible.map(v=>({...v,...v.p,F:v.F,A:v.A}))
   a.escape.observe(rows,rows.find(v=>v.id===id),Math.atan2(z,x),now,overrides.get('reaction')??(.1+.1*a.escape.env.random()))
  }
  if(!a.guarding&&a.guard.phase==='idle'&&a.escape.phase==='idle'&&!a.life.act&&!['feed','calm'].includes(a.state))a.state=a.options.state??(decision.act==='routine'?'calm':decision.act)
  if(!a.guarding&&a.guard.phase==='idle'&&a.escape.phase==='idle'&&a.sector!==undefined&&!a.escape.ignored)a.state='alert'
  const {d,F,A}=chosen??{d:Infinity,F:0,A:0}
  a.history.push(Object.freeze({time:now,d,F,A,P:a.guard.P,cause,state:a.state,sector:a.sector,...decision}))
  if(a.history.length>2048)a.history.shift()
  a.next=now+(full||a.guarding||a.escape.phase==='alert'||samples.some(v=>v.d<=1.5*v.A)?.1:.5)
 }
 function sound(e:Readonly<Event>){
  if(!enabled||!e.sound||e.owner.startsWith("animal:"))return
  for(const a of animals.values())if(a.ready){
   const heard=active().probe(pose(a),{world:e.world,revision:e.revision,points:[],sound:hearing(a.r,e.sound)},e.time).heard
   if(!heard)continue
   if(a.state==='sleep'){a.life.awaken(a,now);a.next=a.life.wake;continue}
   a.sound=range(e.sound)
   if(a.sound>=256||a.r.id==='coyote'&&e.sound.kind==='shout'){
    a.guard=new Guard();a.guard.panic=now+6
    if(a.r.id==='coyote')a.escape.memory.change('adult',now,1.25)
    const p=e.sound,d=distance(a,p),v={...p,id:e.owner,d,speed:0,F:d+1,A:d+1,canFlee:true}
    a.escape.observe([v],v,heading(p,a),now,0)
   }
   a.until=now+4;a.sector=heard.sector
   observe(a,[])
   a.history[a.history.length-1]=Object.freeze({...a.history.at(-1),cause:heard.kind,heard})
  }
  draw()
 }
 let unsubscribe=live.onEvent(sound)
 function reset(value=73){
  for(const resume of held.values())resume()
  for(const a of animals.values())a.body?.release()
  meals.providers.clear();meals.claims.clear();nextMeal=0;groups.clear();flocks.clear()
  nests.clear();nearby.clear();held.clear();delays.clear();animals.clear();providers.clear();overrides.clear();figures.clear()
  walls.length=0;occupied.clear();refuges.clear();seed=value;count=now=elapsed=probes=0;air=allowed=panel=light=sun=undefined;full=false
  providers.set('player',player)
 }
 reset()
 function spawn(kind:string,x:number,z:number,yaw:number,options:Options={},body?:Body){
  const r=registry.species(kind),id=options.id??kind+'-'+ ++count
  if(!enabled||!r||animals.has(id)||animals.size>=120)throw Error('Unavailable animal '+id)
  const group=options.group?groups.get(options.group):[...groups.values()].find(g=>g.members.includes(id))
  const used=new Set([...animals.values()].map(b=>b.options.seed))
  let unique=options.seed??seed+animals.size
  while(used.has(unique))unique++
  options={...options,seed:unique,home:options.home??group?.home}
  const a:Animal={life:new Life({x,z},options),guard:new Guard(),escape:null!,body,id,r,x,y:floor(x,z),z,yaw,state:'loading',options:{seed:seed+animals.size,pathDistance:pathEdge(group?.home.x??x,group?.home.z??z),...options},ready:false,history:[],until:0,waryUntil:0,next:0}
  let n=a.options.seed!
  a.escape=new Escape(a,{...terrain(ctx,a,walls,occupied,refuges),feel:()=>ground.at(a),
   random(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296},
   event(type,extra){
    const t=a.escape.target
    const e=Object.freeze({type,id,species:kind,x:a.x,y:a.y,z:a.z,time:type==='flee'?a.escape.since:now,
     cause:t?.id,d:t?.d,F:t?.F,A:t?.A,P:type==='cornered'&&r.stands.includes('cornered')?100:0,state:a.state,...extra})
    if(['display','charge','strike','half','neckLow','standoff','calm','return','lunge'].includes(type))body?.play(type)
    const noises:Record<string,string[]>={display:['hiss'],charge:['honk','charge'],strike:['strike'],flee:['flush']}
    for(const sound of noises[type]??[]){
     const serial=(soundSerial.get(id)??0)+1
     const receipt=live.emit({world,revision,owner:'animal:'+id,time:ctx.player.elapsed,serial,points:[],
      sound:{kind:sound,R:sound==='honk'?32:12,x:a.x,y:a.y+.45*r.height,z:a.z}})
     if(receipt.status==='committed')soundSerial.set(id,serial)
    }
    if(['feed','rest','sleep','wake','flee'].includes(type))body?.play(type)
    if(type==="load" ||type==="alert"||type==="hide")body?.play(type)
    a.history.push(e)
    for(const fn of listeners)fn(e)
   }})
  animals.set(id,a)
  const release=()=>{if(animals.get(id)===a){animals.delete(id);body?.release();held.get(id)?.();held.delete(id);draw()}}
  const ready=(async()=>{
   try{
    const model=body?undefined:await figures.load()
    if(body)await body.ready
    if(animals.get(id)!==a)return false
    if(delays.get(id)==='late')await new Promise<void>(resolve=>held.set(id,resolve))
    if(animals.get(id)!==a)return false
    if(delays.get(id)==='fail')throw Error('Body failed')
    if(model)base=model
    a.ready=true;a.state=options.state??'calm';draw();return true
   }catch{
    if(animals.get(id)===a){
     release()
     for(const fn of listeners)fn(Object.freeze({id,species:kind,type:'failed',x,y:a.y,z,time:now}))
    }
    return false
   }
  })()
  return {id,ready,release,read:()=>animals.get(id)===a?Object.freeze({id,x:a.x,y:a.y,z:a.z,hunger:a.life.hunger,tiredness:a.life.tired,P:a.guard.P,phase:a.guard.phase==="idle"?a.escape.phase:a.guard.phase,speed:a.guard.phase==="idle"?a.escape.speed:a.guard.speed,state:a.state,sector:a.sector}):null}
 }
 function update(dt:number){
  if(!enabled||!animals.size)return
  const start=performance.now()
  const steps=Math.max(1,Math.min(4,Math.ceil(dt*30)))
  dt=Math.min(dt/steps,1/30);probes=0
  for(let i=0;i<steps;i++){
  now+=dt
  const sources=[...providers].filter(([id])=>!allowed||allowed.has(id)).map(([,read])=>read())
  const clock=ctx.clock.current(),wet=clock.sky==='Rain'||clock.sky==='Snow'
  const members=[...animals.values()].filter(a=>a.ready&&!['dead','down','claimed','carried','vehicle'].includes(a.options.state??''))
  const sets=new Map<string,Animal[]>()
  for(const a of members){
   a.life.advance(dt,a)
   const id=a.options.group??[...groups.values()].find(g=>g.members.includes(a.id))?.id
   if(id){
    const rows=sets.get(id)??[]
    rows.push(a);sets.set(id,rows)
   }
  }
  if(now>=nextMeal){meals.refresh(members,now);nextMeal=now+.25}
  const grass=(p:{x:number,z:number})=>{
   const f=ground.at({x:p.x,z:p.z,y:floor(p.x,p.z)})
   return ['grass','turf'].includes(f.kind)&&f.snowDepthM<=.1
  }
  for(const a of [...animals.values()].sort((a,b)=>a.next-b.next)){
   if(!a.ready)continue
   const actual=a.body?.read()
   if(actual)[a.x,a.y,a.z,a.yaw]=[...actual.position,actual.yaw] as [number,number,number,number]
   const families=[...nests.values()]
   const family=families.find(n=>n.young?.includes(a.id))
   const nest=families.find(n=>n.species===a.r.id&&n.parents.includes(a.id))
   const young=nest?.young?.map(k=>animals.get(k)).find(b=>b?.ready&&distance(a,b)<=5)
   const mate=nest?.parents.find(k=>k!==a.id&&animals.get(k)?.ready)
   const sitter=nest&&nest.eggs&&mate&&nest.parents[0]===a.id
   const home=young&&a.r.stands.includes('young')?young:nest&&(!nest.young?.length||nest.eggs>0)&&a.r.stands.some(k=>k==='nest'||k==='den'||a.r.id==='raccoon')?nest:undefined
   a.guarding=!!home&&now>=a.guard.panic
   const due=now+1e-8>=a.next&&probes<=14
   const local=[...sources]
   if(due||home||family||a.guard.phase!=='idle'||a.r.id==='coyote'||a.escape.phase==='cornered'||a.guard.forced){

    for(const provider of nearby)for(const p of provider.near(a.x,a.z,60))if(!allowed||allowed.has(p.id))local.push(p)
    const d=(p:Presence)=>Math.hypot(p.x-a.x,p.z-a.z)
    if(due)observe(a,local.sort((p,q)=>d(p)-d(q)).slice(0,Math.floor((16-probes)/2)).map(p=>sample(a,p)),true)
   }
   if(now+1e-8<a.life.wake)continue
   const {x,y,z}=a
   const g=a.guard
   const routine=()=>{
    const id=a.options.group??[...groups.values()].find(g=>g.members.includes(a.id))?.id
    const rows=id?sets.get(id)??[]:[]
    const spacing=id?groups.get(id)?.spacing??a.r.spacing:a.r.spacing
    a.escape.tick(now,dt)
    if(a.escape.phase==='walk'&&rows.some(b=>b!==a&&distance(a,b)<spacing*.75&&distance(a,b)<distance({x,z},b)))Object.assign(a,{x,y,z})
    if(a.escape.phase!=='idle'||a.sector!==undefined){a.life.interrupt();return}
    if(a.options.state||a.guarding||family)return
    a.life.tick(a,now,dt,rows,spacing,activity(a.r,sun??clock.altitude,wet),grass,f=>meals.bite(f,a))
   }
   if(!home&&!family&&g.phase==='idle'&&!g.forced&&a.r.id!=='coyote'&&a.escape.phase!=='cornered'){
    routine()
    if(a.body&&dt)a.body.move([(a.x-x)/dt,(a.y-y)/dt,(a.z-z)/dt],a.yaw)
    continue
   }
   const clear=(q:{x:number,z:number},radius:number)=>{
    if(walls.some(w=>crossing(w,a,q,radius)))return false
    if(panel&&!['open','leaves','person'].includes(panel.kind)&&
      (panel.at===undefined||crossing({...panel,at:panel.at,lo:-Infinity,hi:Infinity},a,q,radius)))return false
    const n=Math.ceil(distance(a,q)/.05)
    for(let j=1;j<=n;j++){
     const u=along(a,heading(a,q),distance(a,q)*j/n)
     if(ctx.physics.blocked(u.x,a.y+.1,u.z,radius,a.r.height*.75))return false
    }
    return true
   }
   const hurt=(p:Presence)=>{
    const model=ctx.people.encounters.model,b=model?.readBody(p.id)
    if(!b||!a.r.damage)return 0
    model.contact(p.id,'animal:'+a.id,'bite',{zone:'leftLeg',dose:a.r.damage,point:[p.x,p.y+.4,p.z]})
    return b.hp-(model.readBody(p.id)?.hp??b.hp)
   }
   const canCharge=(id:string)=>!sitter&&[...animals.values()].filter(b=>b!==a&&b.guard.target===id&&['charge','strike'].includes(b.guard.phase)).length<2
   const c=ctx.clock.current()
   const epoch=Date.UTC(c.year,c.month-1,c.day,0,0,0,c.minute*60000)-c.offset*60000
   const incubation=nest?.eggs?overrides.get('incubation')??Math.max(0,Math.min(1,(epoch-nest.laidAt)/Math.max(1,nest.hatchAt-nest.laidAt))):0
   const parent=family?.parents.map(k=>animals.get(k)).find(b=>b?.ready&&b.guard.P>=30)
   const threat=local.find(v=>v.id===parent?.guard.target)
   if(['dead','down','vehicle','carried','claimed'].includes(a.options.state??''))continue
   if(nest&&mate&&!sitter&&nest.eggs&&g.phase==='idle'&&distance(a,nest)>6){
    const q=along(a,heading(a,nest),Math.min(distance(a,nest)-6,a.r.walk*dt))
    if(a.escape.env.clear(a,q,'walk',0)&&clear(q,a.r.length*.28)){
     a.yaw=Math.atan2(a.x-q.x,a.z-q.z);a.x=q.x;a.z=q.z;a.y=floor(q.x,q.z);a.state='return'
    }
   }else if(parent&&family&&threat){
    a.escape.phase='idle';a.escape.site=undefined;a.escape.speed=0
    const angle=heading(threat,parent),i=family.young!.indexOf(a.id)
    const goal=along(parent,angle+(i-(family.young!.length-1)/2)*.735,.49)
    const q=along(a,heading(a,goal),Math.min(distance(a,goal),a.r.sprint*dt))
    if(a.escape.env.clear(a,q,'walk',0)&&clear(q,a.r.length*.28)){
     a.yaw=Math.atan2(a.x-q.x,a.z-q.z);a.x=q.x;a.z=q.z;a.y=floor(q.x,q.z);a.state='follow'
    }
   }else if(!g.tick(a.escape,local,a.target,home,3*(1-.5*incubation),now,dt,overrides,canCharge,clear,hurt))routine()
   a.wings=g.half
   if(g.phase==='display'&&!a.r.refuge.includes('air')){
    const cycle=(now-g.since)%2
    a.lunge=Math.max(0,1-Math.abs(cycle-.2)*5)
    if(cycle<dt)a.body?.play('lunge')
   }else a.lunge=0
   if(a.body&&dt)a.body.move([(a.x-x)/dt,(a.y-y)/dt,(a.z-z)/dt],a.yaw)
  }
  for(const [id,set] of sets)for(let j=0;j<set.length;j+=60){
   const rows=set.slice(j,j+60).filter(a=>!a.guarding&&a.r.refuge.includes('air'))
   if(!rows.length)continue
   const key=id+':'+j,flock=flocks.get(key)??new Flock()
   flocks.set(key,flock)
   flock.tick(rows,now,dt,grass,p=>[...sources,...[...nearby].flatMap(v=>v.near(p.x,p.z,40))].some(v=>
    distance(p,v)<=flight(rows[0].r,{...v,pathDistance:rows[0].options.pathDistance}).A))
  }
  }
  draw();elapsed=performance.now()-start
 }
 function enable(on:boolean){
  if(enabled===on)return
  enabled=on
  if(on)unsubscribe=live.onEvent(sound)
  else{unsubscribe();reset()}
 }
 return {update,dispose(){enable(false);listeners.clear();test.stop();figures.dispose()},api:{
  reset,spawn,threat,enable,step:update,
  group(g:Group){
   if(!(g.spacing>0))throw Error('Invalid spacing')
   groups.set(g.id,g)
   return ()=>{if(groups.get(g.id)===g)groups.delete(g.id)}
  },
  food(input:Provider<Food>|Food){
   const p='near' in input?input:{id:input.id,near:()=>[input]}
   meals.providers.add(p);nextMeal=0;return ()=>{meals.providers.delete(p);nextMeal=0}
  },
  nest(n:Nest){nests.set(n.id,n);return ()=>{if(nests.get(n.id)===n)nests.delete(n.id)}},
  read(id:string){const a=animals.get(id);return a&&Object.freeze({id,x:a.x,y:a.y,z:a.z,hunger:a.life.hunger,tiredness:a.life.tired,state:a.state,P:a.guard.P,target:a.guard.target})},
  charge(id:string,target='player'){const a=animals.get(id);if(a)a.guard.forced=target},
  presence(p:Provider<Presence>){nearby.add(p);return ()=>nearby.delete(p)},
  bind({id,species,pose,body,seed,...needs}:Needs&{id:string,species:string,pose:{x:number,z:number,yaw:number},body:Body,seed:number}){
   return spawn(species,pose.x,pose.z,pose.yaw,{id,seed,...needs},body)
  },
  refuge(p:Provider<Refuge>){refuges.add(p);return ()=>refuges.delete(p)},
  taken(id:string,on=true){if(on)occupied.add(id);else occupied.delete(id)},
  wall(axis:'x'|'z',at:number,lo:number,hi:number){walls.push({axis,at,lo,hi})},
  memory(id:string,kind:string){return animals.get(id)?.escape.memory.read(kind,now)},
  feed(id:string){animals.get(id)?.escape.memory.change('adult',now,.81)},
  hit(id:string,kind:string,target='player'){
   const a=animals.get(id)
   a?.escape.memory.change(kind,now,1.25)
   if(a?.r.stands.length&&a.r.damage&&(a.guarding||a.escape.phase==='cornered'||!['coyote','fox','raccoon'].includes(a.r.id)))a.guard.forced=target
  },
  only(ids:string[]){allowed=new Set(ids)},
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
 id:'animal-behaviour-framework',requires:['navigation','perception','wind-field','ground-material-behaviour'],
 setup(ctx){
  const registry=catalogue(),service={...registry,decide,sense,flight}
  const live=ctx.get<Perception>('perception')
  const qa=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  const lab=controls(ctx,live,ctx.get<WindField>('wind-field'),registry)
  if(qa)labs.set(ctx.city,lab)
  const {bind:spawn,presence,refuge,subscribe,feed,hit,nest,read,food,group}=lab.api
  Object.assign(service,{spawn,presence,refuge,subscribe,feed,hit,nest,read,food,group})
  ctx.onCleanup(()=>{lab.dispose();labs.delete(ctx.city)})
  return {service,update:frame=>lab.update(frame.dt)}
 }
} satisfies Thing
