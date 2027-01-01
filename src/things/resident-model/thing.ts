import {sessions} from '../world-streaming/ground.ts'
import {sources} from './sources.ts'
import {cityLink,householdLink,responseLink} from './live.ts'
import type {PerspectiveCamera} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts,createResidents,type Residents} from './index.ts'
import {forgetDoors} from '../perception/accounts.ts'
import {balances,working} from '../../household.ts'

const id='resident-model'
function probe(observe:(enabled:boolean)=>void,service:Residents,store:SaveState,homes:NonNullable<ReturnType<typeof links.get>>['homes']){
  const trace:unknown[]=[]
  const off=service.subscribe(undefined,e=>trace.push(e))
  return {service,observe,off,trace:()=>structuredClone(trace),status:()=>store.snapshot(id,'status').status,
    reset:()=>createResidents(1023,homes.town),isolated:createResidents,working,
    snapshot:service.snapshot,advanceTo:service.advanceTo,transact:service.commit,
    async registerLater(result:Promise<Parameters<Residents['register']>>){
      const args=await result
      return service.register(...args)
    }}
}
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function residentQA(city:object,camera:PerspectiveCamera,render:()=>void,pin:()=>void,restart:()=>Promise<void>){
  const api=probes.get(city)
  if(!api)return
  return {...api,pin,restart,
    injectFault(){
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){
        if(k==='waterloo.thing.1.resident-model'){Storage.prototype.setItem=write;throw Error('Denied resident write')}
        write.call(this,k,v)
      }
    },
    renderPair(wide=false){
      if(!wide)return render()
      const previous=camera.clone()
      try{
        camera.position.set(459,15.22875,-685);camera.lookAt(462.8,12.42875,-689.15)
        camera.fov=72;camera.updateProjectionMatrix();camera.updateMatrixWorld()
        render()
      }finally{camera.copy(previous);camera.updateMatrixWorld()}
    }}
}
export default {
  id:'resident-model',requires:['game-clock','save-state'],version:1,accepts,
  async setup(ctx){
    const link=links.get(ctx.city)
    if(!link||link.homes.town.people!==ctx.city.workers)throw Error('Missing resident town')
    const {homes}=link,clock=ctx.get<GameClock>('game-clock'),store=ctx.get<SaveState>('save-state')
    const now=()=>Math.floor(clock.now().instant/60000)
    // Calendar corrections can change attendance during setup. Like the
    // calendar itself, wait for the first live tick before saving those changes.
    let started=false,pending=false
    function checkpoint(){
      if(ctx.signal.aborted)return
      if(!started){pending=true;return}
      pending=false
      ctx.checkpoint()
      const {status}=store.snapshot(id,'status')
      if(status!=='durable')console.warn(id,status)
    }
    const saved=ctx.saved as ReturnType<Residents['save']>|undefined
    const service=createResidents(now(),homes.town,saved&&forgetDoors(saved),checkpoint,homes.s)
    const session=sessions.get(ctx.plan)
    if(session)service.loadIdentity=async id=>{
      if(!service.get(id)){
        const batch=await session.world.identity(id,ctx.signal)
        ctx.signal.throwIfAborted()
        service.identityPage(batch)
        balances(homes.s,batch.households)
      }
      return service.get(id)
    }
    ctx.onCleanup(service.stop)
    const bodies=sources(service,ctx.people,ctx.scene,ctx.city.state)
    ctx.onCleanup(bodies.stop)
    if(session?.local){
      // A receipt can name a walker outside the starting neighbourhood.
      // Resolve that role before the city imports legacy numeric memories.
      const {routeLimit,riderStart}=session.local.town
      const ids=Object.keys(ctx.city.state.data.people).map(Number).filter(n=>
        (n>=0&&n<routeLimit||n>=100000&&n<riderStart||n>=190000&&n<190009||n===191000||n===191001)&&!service.resolve('city',n))
      await Promise.all([...new Set(ids.map(n=>Math.floor(n/64)))].map(async k=>{
        const roles=await session.world.roles(k,ctx.signal)
        ctx.signal.throwIfAborted()
        for(const n of ids)if(roles[n])ctx.people.residentRole?.(n,...roles[n])
      }))
    }
    ctx.onCleanup(cityLink(service,ctx.city.state))
    const station=ctx.city.crowd.station
    if(station)ctx.onCleanup(responseLink(service,station))
    homes.guard.resident=householdLink(service,homes.s)
    homes.guard.resident()
    // Someone on an arranged trip has their own body there, not the one at home.
    homes.guard.away=id=>!!ctx.people.errands?.has(id)
    ctx.onCleanup(()=>{homes.guard.resident=homes.guard.away=undefined})
    if(homes.actors.length!==4)throw Error('Missing Lester actors')
    const seats=new Map<string,{body:object,release?:()=>void}>()
    for(const [i,body] of homes.actors.entries()){
      const person=homes.town.people[i].id
      if(person!=='p000'+(i+1))throw Error('Unexpected Lester resident '+person)
      if(service.get(person)?.death===undefined)seats.set(person,{body,release:service.bind(person,'lester/'+person,body)})
    }
    ctx.onCleanup(()=>{for(const s of seats.values())s.release?.()})
    ctx.onCleanup(clock.subscribe(id,e=>service.advanceTo(Math.floor(('reached' in e?e.reached:e.instant)/60000))))
    if(link.qa){
      const qa=probe(bodies.observe,service,store,homes)
      probes.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.off();probes.delete(ctx.city)})
    }
    return {service,save:service.save,teardown:service.stop,update(){
      started=true
      for(const [person,s] of seats){
        const away=homes.guard.away!(person)
        if(away&&s.release){s.release();s.release=undefined}
        else if(!away&&!s.release&&!service.current(person)?.present&&service.get(person)?.death===undefined)
          s.release=service.bind(person,'lester/'+person,s.body)
      }
      service.advanceTo(now())
      if(pending)checkpoint()
    }}
  }
} satisfies Thing
