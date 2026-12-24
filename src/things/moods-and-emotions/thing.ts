import type {PerspectiveCamera} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Perception} from '../perception/index.ts'
import type {Personalities} from '../personality-traits/index.ts'
import {stage,type Relationships} from '../relationships/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import {moods,type Moods,type SourceName} from './index.ts'
import {bodies,taken} from './bodies.ts'
import {producers} from './producers.ts'
import {greeting,remark,together} from './lines.ts'

type Point=[number,number,number]
type Bond={stage:string,trust:number}
function probe(feature:ReturnType<typeof moods>,drawn:ReturnType<typeof bodies>,bond:(id:string,stage?:string,trust?:number)=>Bond,forget:()=>void,stop:()=>void){
  const {service,force,enable,trace,entries,flush}=feature
  return {...service,service,force,enable,trace,entries,flush,bond,stop,read:service.readMood,
    source:(name:SourceName,on:boolean)=>feature.source(name,on),
    phase:feature.body.phase,cycle:feature.body.cycle,hold:drawn.hold,cost:drawn.cost,
    reset(){forget();drawn.reset();feature.reset()}}
}
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function moodsQA(city:object,camera:PerspectiveCamera,render:()=>void){
  const api=probes.get(city)
  return api&&{...api,
    /** Level of detail as chosen, or everything in full. */
    detail(mode:'auto'|'full'){
      const service=(window as {courtDetail?:{full:boolean}}).courtDetail
      if(!service)throw Error('Missing detail controls')
      service.full=mode==='full'
    },
    view(from:Point,to:Point,fov:number){
      const previous=camera.clone()
      try{
        camera.position.set(...from);camera.lookAt(...to)
        camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
        render()
      }finally{camera.copy(previous);camera.updateMatrixWorld()}
    }}
}

/** Where someone is now: true outdoors, false inside, undefined when unknown. */
function outdoors(ctx:Context,r:Residents){
  const crowd=ctx.people,actors=links.get(ctx.city)?.homes.actors??[]
  const open=(x:number,z:number)=>!ctx.plan.at(x,z)
  return (person:string)=>{
    const s=crowd.selected.find(s=>r.resolve('city',s.id)===person)
    if(s)return !s.seat&&!(s.id>=200000&&s.id<800000)&&open(s.x,s.z)
    const actor=actors.find(a=>a.group.visible&&r.forBody(a)===person)
    if(actor)return open(actor.group.position.x,actor.group.position.z)
    // A route or an outside seat is known even while nobody draws it.
    if(!person.startsWith('["walk",')&&!person.startsWith('["seat",'))return
    return crowd.walks.paths.some(m=>m.absent&&r.resolve('city',m.tag)===person)?undefined:true
  }
}

/** Gives conversations their lines. Nobody who distrusts the player shares a feeling. */
function speak({city}:Context,r:Residents,{speech,reason}:Moods,bond:(id:string)=>Bond){
  const person=(who:number|string)=>{
    const id=typeof who==='string'?who:r.resolve('city',who)
    return id!==undefined&&bond(id).trust>=0?id:undefined
  }
  const feelings:typeof city.feelings={
    greet(who){
      const id=person(who)
      return id===undefined?undefined:greeting(speech(id))
    },
    answer(who,line,spoken){
      const id=person(who),mood=id===undefined?undefined:remark(speech(id),reason(id,'player'))
      return mood&&together(line,mood,spoken)
    }
  }
  city.feelings=feelings
  return ()=>{if(city.feelings===feelings)city.feelings=undefined}
}

export default {
  id:'moods-and-emotions',version:1,
  requires:['resident-model','perception','save-state','game-clock','environment-state','temperature-and-comfort',
    'uw-course-timetable','relationships','personality-traits'],
  // A damaged list of warm days must not stop anyone from feeling.
  accepts:()=>true,
  setup(ctx){
    const r=ctx.get<Residents>('resident-model'),clock=ctx.get<GameClock>('game-clock'),store=ctx.get<SaveState>('save-state')
    const env=ctx.get<EnvironmentState>('environment-state'),comfort=ctx.get<Comfort>('temperature-and-comfort')
    const timetable=ctx.get<Timetable>('uw-course-timetable'),traits=ctx.get<Personalities>('personality-traits')
    const relationships=ctx.get<Relationships>('relationships'),{people:crowd,city}=ctx
    const bonds=new Map<string,Bond>()
    const bond=(person:string):Bond=>{
      const e=relationships.read(person,'player')
      return bonds.get(person)??{stage:e?stage(e):'stranger',trust:e?.trust??0}
    }
    const cityId=(n:number|undefined)=>n===undefined?undefined:r.resolve('city',n)
    const feature=moods(r,{
      // The published sample carries the instant on screen, including a pinned one.
      now:()=>env.current().instant,
      calendar:clock,
      weather(){
        const {sky,precipitation}=env.current(),{apparent}=comfort.current()
        return Number.isFinite(apparent)?{apparent,sky,precipitation}:undefined
      },
      sittings(person,from,until){
        const rows=timetable.itinerary(person,from,until)
        return Array.isArray(rows)?rows.filter(b=>b.component==='EXAM'&&!b.cancelled).map(b=>({start:b.start,end:b.end})):undefined
      },
      composure:person=>traits.modifiers(person).composure,
      outdoors:outdoors(ctx,r),
      talking:person=>city.open&&cityId(crowd.hold)===person,
      stage(person,listener){
        if(listener==='player')return bond(person).stage
        const e=relationships.read(person,listener)
        return e&&stage(e)
      },
      yielded:person=>[...crowd.encounters.active.keys()].some(n=>cityId(n)===person)||
        crowd.selected.some(s=>taken(crowd,s)&&cityId(s.id)===person),
      durable:()=>['durable','upgraded'].includes(store.snapshot('resident-model').status)
    },ctx.saved,ctx.checkpoint)
    ctx.onCleanup(feature.stop)
    ctx.onCleanup(traits.subscribe(person=>feature.refresh(person)))
    const live=producers(ctx,r,ctx.get<Perception>('perception'),feature.feel,feature.soothe,()=>feature.on('perception'))
    ctx.onCleanup(live.stop)
    const drawn=bodies(ctx,r,feature.body)
    ctx.onCleanup(drawn.stop)
    const quiet=speak(ctx,r,feature.service,bond)
    ctx.onCleanup(quiet)
    if(links.get(city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      // The city keeps its own trust, so a pretended distrust has to reach its
      // greeting without being saved.
      const {state}=city,reply=state.reply
      const pretend=(n:number)=>(bonds.get(cityId(n)??'')?.trust??0)<0?'wary':reply.call(state,n)
      state.reply=pretend
      ctx.onCleanup(()=>{if(state.reply===pretend)state.reply=reply})
      drawn.measure=true
      probes.set(city,probe(feature,drawn,(person,name,trust)=>{
        if(!r.get(person))throw Error('Unknown resident '+person)
        if(name!==undefined&&trust!==undefined)bonds.set(person,{stage:name,trust})
        return bond(person)
      },()=>bonds.clear(),()=>{quiet();drawn.stop();live.stop();feature.stop()}))
      ctx.onCleanup(()=>probes.delete(city))
    }
    return {service:feature.service,save:feature.save,update(){
      // Actions, falls and records of this frame are complete by now.
      const start=drawn.clock()
      live.update();feature.update();drawn.update(start)
    }}
  }
} satisfies Thing
