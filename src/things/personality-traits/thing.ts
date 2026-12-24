import type {PerspectiveCamera} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import {createResidents,type Residents} from '../resident-model/index.ts'
import type {Town} from '../../household.ts'
import {character} from '../../encounters.ts'
import {audit,personalities,type Personalities} from './index.ts'
import {bodies} from './bodies.ts'
import {triggers,type Trigger} from './schedule.ts'
import {motions,type Motion} from './tells.ts'
import {traitMessages} from './messages.ts'
import {english,fixed,wording} from '../localized-text-system/screen.ts'
import {literal,ref,type Reference} from '../localized-text-system/index.ts'

const id='personality-traits'
type Point=[number,number,number]
const failures=new WeakSet<object>()
function probe(city:object,feature:ReturnType<typeof personalities>,service:Personalities,drawn:ReturnType<typeof bodies>,r:Residents,stop:()=>void){
  const {force}=feature
  const known=(person:string)=>{if(!r.get(person))throw Error('Unknown resident '+person)}
  return {...service,service,force,stop,triggers,motions:Object.keys(motions) as Motion[],
    reset(){feature.reset();drawn.reset()},
    enable(value:boolean){feature.enable(value);drawn.reset()},
    /** Reads the running gesture, or makes one trigger true for a person and all others false. */
    tell(person:string,trigger?:Trigger|null){
      if(trigger===undefined)return service.tell(person)
      known(person)
      if(trigger!==null&&!triggers.includes(trigger))throw Error('Unknown trigger '+trigger)
      drawn.force(person,trigger)
    },
    /** The triggers that are true for a person now. */
    sees:(person:string)=>triggers.filter(t=>drawn.sees(person,t)),
    due:drawn.due,clock:drawn.clock,cost:drawn.cost,
    /** Keeps one pose until it is given null. */
    hold(person:string,motion:Motion|null,seconds=0){
      known(person)
      if(!motion){drawn.holds.delete(person);return}
      if(!Object.hasOwn(motions,motion)||!Number.isFinite(seconds))throw Error('Invalid pose')
      drawn.holds.set(person,{motion,seconds})
    },
    trace:()=>structuredClone(drawn.log),
    /** Checks the shipped population file, including people who are not loaded. */
    async audit(){
      const reply=await fetch('/assets/population.json')
      if(!reply.ok)throw Error('Population '+reply.status)
      const town=await reply.json() as Town,isolated=createResidents(0,town)
      return audit(town.people.map(p=>{
        const {id,age=0,personality}=isolated.get(p.id)!
        return {id,age,personality}
      }))
    },
    trust(person:string,value:number){
      const p=r.get(person),delta=value-(r.edge(person,'player')?.trust??0),owner=id+'/qa'
      if(!p||!Number.isSafeInteger(value))throw Error('Invalid trust')
      if(!delta)return
      const {status}=r.commit(owner,r.serial(owner)+1,{[person]:p.revision},[{kind:'relationship',id:person,to:'player',delta:{trust:delta}}])
      if(status!=='committed')throw Error('Trust '+status)
    },
    failNext(){failures.add(city)}}
}
type Named<K extends string>=Extract<typeof traitMessages[number]['id'],`personality-traits.${K}.${string}`>
const quote=(field:Reference)=>{
  const {text,runs}=wording(field)
  return literal(text,runs[0].lang)
}
const original=(field:Reference)=>literal(english(field),'en-CA')
/** Lets fights and conversations ask about the resident behind a body number. */
function connect({city,people:{encounters:e}}:Context,r:Residents,service:Personalities,installed=()=>{}){
  const person=(n:number)=>r.resolve('city',n)??''
  // Encounters draw stamina and resolve from the body number, and a few shop
  // staff have another number in their record. Add courage to the body's own.
  const temper=(n:number)=>Math.min(1,Math.max(0,character(n).resolve+service.modifiers(person(n)).courage/100))
  const hot=(n:number)=>service.has(person(n),'hot-headed')
  const pastimes:typeof city.pastimes={
    known:n=>!!service.traits(person(n)).length,
    next(n){
      const id=person(n),trait=service.line(id)
      if(!trait){
        const told=fixed('personality-traits.answer.all-told')
        return service.traits(id).length?{text:told,speech:told}:undefined
      }
      service.told(id,trait)
      const line=fixed(`personality-traits.line.${trait}` as Named<'line'>),hobby=fixed(`personality-traits.hobby.${trait}` as Named<'hobby'>)
      const say=(read:typeof quote)=>ref('personality-traits.answer.line',{line:read(line),hobby:read(hobby)})
      return {text:()=>say(quote),speech:say(original)}
    }
  }
  function off(){
    if(e.temper===temper)e.temper=undefined
    if(e.hot===hot)e.hot=undefined
    if(city.pastimes===pastimes)city.pastimes=undefined
  }
  try{
    e.temper=temper
    installed()
    e.hot=hot;city.pastimes=pastimes
  }catch(error){off();throw error}
  return off
}
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function traitsQA(city:object,camera:PerspectiveCamera,render:()=>void){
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
export default {
  id:'personality-traits',requires:['resident-model','save-state','environment-state'],version:1,
  // A malformed told list must not cost anyone their traits, so setup replaces it.
  accepts:()=>true,
  setup(ctx){
    const r=ctx.get<Residents>('resident-model')
    const feature=personalities(r,ctx.saved,ctx.checkpoint)
    const off:(()=>void)[]=[]
    function release(){for(const stop of off.splice(0))stop()}
    try{
      const drawn=bodies(ctx,r,feature.service.traits)
      off.push(drawn.stop)
      const service:Personalities=Object.freeze({...feature.service,tell:drawn.tell})
      off.push(connect(ctx,r,service,()=>{if(failures.delete(ctx.city))throw Error('Injected start failure')}))
      ctx.onCleanup(release)
      if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
        drawn.measure=true
        probes.set(ctx.city,probe(ctx.city,feature,service,drawn,r,()=>{release();feature.stop()}))
        ctx.onCleanup(()=>probes.delete(ctx.city))
      }
      return {service,save:feature.save,update(){feature.update();if(off.length)drawn.update()},teardown(){release();feature.stop()}}
    }catch(error){
      // Without traits the game keeps its base numbers. The stopped service
      // answers with empty sets, and the saved told list is left alone.
      console.error(id,'setup',error)
      release();feature.stop()
      return {service:{...feature.service,tell(){}}}
    }
  }
} satisfies Thing
