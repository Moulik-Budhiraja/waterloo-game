import {CityState} from '../../city-state.ts'
import {cityLink} from '../resident-model/live.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {SaveState,Snapshot} from '../save-state/service.ts'
import type {Residents} from '../resident-model/index.ts'
import {links} from '../game-clock/live.ts'
import {accepts,relationships} from './index.ts'

const id='relationships'
export const probes=new WeakMap<object,ReturnType<typeof probe>>()
const delays=new WeakMap<object,Promise<void>>()
function probe(city:object,service:ReturnType<typeof relationships>,r:Residents,store:SaveState,qa:NonNullable<Parameters<typeof relationships>[3]>){
  let release=()=>{}
  return {...qa,service,cityFixture(r:Residents){const c=new CityState({getItem:()=>null,setItem:()=>{}});cityLink(r,c);return c},fault(){
    let start!:()=>void
    const started=new Promise<void>(done=>start=done)
    delays.set(city,new Promise<void>(done=>{release=done}).then(()=>{}))
    waiting.set(city,start)
    return started
  },release:()=>release(),reset:relationships,decision:service.decide,commit:service.apply,pair:service.read,snapshot:service.snapshot,
    advanceTo:r.advanceTo,trace:()=>r.socialSource().events,status:()=>store.snapshot(id).status}
}
const waiting=new WeakMap<object,()=>void>()
export default {
  id:'relationships',requires:['resident-model','save-state'],version:1,accepts,
  async setup(ctx){
    const delay=delays.get(ctx.city)
    if(delay){
      delays.delete(ctx.city)
      waiting.get(ctx.city)?.()
      waiting.delete(ctx.city)
      await delay
      ctx.signal.throwIfAborted()
    }
    const r=ctx.get<Residents>('resident-model'),store=ctx.get<SaveState>('save-state')
    const qa=links.get(ctx.city)?.qa?{}:undefined
    const service=relationships(r,accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint,qa)
    ctx.onCleanup(service.stop)
    function confirm(e:Snapshot){
      if(e.status==='durable'&&accepts(e.record?.data))service.acknowledge(e.record.data.through)
    }
    ctx.onCleanup(store.watch(id,confirm))
    confirm(store.snapshot(id))
    if(qa)probes.set(ctx.city,probe(ctx.city,service,r,store,qa))
    ctx.onCleanup(()=>probes.delete(ctx.city))
    return {service,save:service.save,teardown:service.stop}
  }
} satisfies Thing
