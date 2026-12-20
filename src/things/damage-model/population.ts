import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {walkKey} from '../resident-model/sources.ts'
import {dogs} from '../../care.ts'
import {carries,residentKey} from '../../encounters.ts'
import type {Stroll} from '../../paths.ts'
import {animal} from './body.ts'
import {animalContacts,bindPark} from './animals.ts'
import type {DamageModel,Interval} from './model.ts'

export const petKey=(name:string)=>'animal:care/'+name
export function dogKey(m:Stroll){
  // The authored companion seed survives a walker swap. Imported paths can
  // also have a stable multiplicity slot. Never key a dog on its handler.
  const slot=(m as Stroll&{identity?:{slot:number}}).identity?.slot??0
  return 'animal:walk/'+JSON.stringify([m.companionSeed??walkKey(m),slot])
}
export function companions(ctx:Context,model:DamageModel){
  const {people}=ctx,e=people.encounters,walks=people.dogs
  if(!walks)return
  const choices=new Map<number,string>(),keys=new WeakMap<Stroll,string>()
  const bind=(m:Stroll)=>{
    let key=keys.get(m)
    if(!key){
      key=dogKey(m)
      keys.set(m,key)
      if(!model.hasBody(key))model.registerBody(animal(key,20))
    }
    choices.set(m.tag,key)
    return key
  }
  for(const d of dogs)model.registerBody(animal(petKey(d.name),d.kg))
  for(const m of walks.routes.keys())bind(m)
  e.companion=id=>choices.get(id)
  walks.available=m=>model.stateOf(typeof m==='string'?petKey(m):bind(m))==='standing'
  const bodies=animalContacts(model)
  ctx.onCleanup(bindPark(ctx.physics,model,bodies))
  walks.body=(m,x,y,z)=>{
    if(typeof m==='string'){
      const dog=dogs.find(d=>d.name===m)
      if(dog)bodies.pose(petKey(m),dog.kg,x,y,z)
    }else bodies.pose(bind(m),20,x,y,z)
  }
  ctx.onCleanup(()=>{e.companion=undefined;walks.available=walks.body=undefined;bodies.clear()})
  return bodies.sync
}
const owner='damage-model',prefix='resident:'
export function population(ctx:Context,model:DamageModel){
  const registry=ctx.get<Residents>('resident-model')
  if(!registry)return ()=>{}
  const {people,city,player}=ctx,e=people.encounters
  const pending=new Set<string>(),dead=new Set<string>(),falling=new Set<string>()
  const projections=new Map<string,()=>void>()
  let attached=false
  // Read the old ledger once per change ID. Re-read before acknowledgment
  // in case the owner committed something while our storage was pending.
  function importRows(){
    const batch=registry.adoption(owner)
    const latest=new Map(batch.records.map(({id,sequence})=>[id,sequence]))
    let changed=false
    for(const [id,conditions] of batch.values as [string,Interval[]][]){
      if(model.importConditions({id,sequence:latest.get(id)!,conditions}))changed=true
    }
    return {changed,through:batch.through}
  }
  importRows()
  function project(id:string){
    if(!projections.has(id)&&registry.participant(id))
      projections.set(id,registry.project(id,owner,()=>model.readBody(prefix+id)))
  }
  for(const b of model.listChanged('resident')){
    if(!b.key.startsWith(prefix))continue
    const id=b.key.slice(prefix.length)
    if(/^\d+$/.test(id)){
      const n=Number(id)
      // A legacy traffic index is not a spawn ID. Only the original saved
      // incident can identify a driver after a fresh navigation.
      const alias=n>=800000&&n<900000?
        city.state.data.incidents?.slice().reverse().find(i=>i.victim===n)?.participants?.[n]:registry.resolve('city',n)
      if(alias)model.migrate(b.key,prefix+alias)
    }
  }
  function remember(id:string){
    project(id)
    if(model.stateOf(prefix+id)==='dead'){dead.add(id);pending.add(id)}
  }
  for(const b of model.listChanged('resident'))if(b.key.startsWith(prefix))remember(b.key.slice(prefix.length))
  for(const id of Object.keys((ctx.get<import('../save-state/service.ts').SaveState>('save-state')
    .snapshot('resident-model').record?.data as ReturnType<Residents['save']>|undefined)?.rows??{}))
    if(registry.get(id)?.death!==undefined)dead.add(id)
  const identity=(n:number)=>{
    const id=registry.resolve('city',n)
    return id?prefix+id:residentKey(n)
  }
  e.identity=identity
  e.unavailable=n=>!!dead.size&&dead.has(identity(n).slice(prefix.length))
  ctx.onCleanup(()=>{
    for(const off of projections.values())off()
    e.identity=e.unavailable=undefined
  })
  ctx.onCleanup(model.subscribe(events=>{
    for(const event of events){
      if(!event.target.startsWith(prefix))continue
      const id=event.target.slice(prefix.length)
      if(event.kind==='healthChanged')project(id)
      if(event.kind!=='bodyStateChanged')continue
      const {before,after}=event
      if(before.state==='standing'&&after.state!=='standing')falling.add(event.target)
      if(after.state==='dead'){
        remember(id)
        for(const [n,f] of e.active)if(identity(n)===event.target){f.fatal=true;f.until=Infinity}
      }
      if(before.hp||!after.hp)continue
      // A successful rescue releases the medical hold. The rig still owns
      // the path until it completes its supported rise.
      for(const [n,f] of e.active)if(identity(n)===event.target){
        f.until=player.elapsed
        const h=people.selected.find(r=>r.id===n)?.actor?.person.body
        if(h)people.phys.bodies?.recover(h)
      }
    }
  }))
  return ()=>{
    if(!attached&&model.storage==='durable'){
      const {changed,through}=importRows()
      if(changed)ctx.checkpoint()
      if(model.storage==='durable'){
        ctx.onCleanup(registry.attach(owner,through,'durable',{conditions:id=>model.conditions(id,registry.minute())}))
        attached=true
      }
    }
    // Legacy fight and collision already issued these effects. External
    // producers get one hand interruption on entry, never on a restored pose.
    if(falling.size){
      for(const r of people.selected){
        const key=identity(r.id)
        if(!falling.has(key)||model.stateOf(key)==='standing')continue
        const reaction=e.restore(r,player.elapsed)
        if(!reaction)continue
        const body=model.readBody(key)!
        reaction.impact=player.elapsed
        if(people.phys.bodies?.falls?.residentDown(r))model.holdPhysical(key)
        if(!city.impact?.(r,body.last!.incident)&&carries(r,e)&&e.carrying!==r.id&&e.drop(r.id,r,r.a,people.phys)){
          city.state.residents?.line(r.id,'bag-dropped');city.state.save()
        }
      }
      falling.clear()
    }
    // The city's incident and property mutations must finish before death
    // closes the role. Reconcile by identity after a split checkpoint.
    for(const id of pending){
      const person=registry.get(id)
      if(!person)continue
      if(person.death!==undefined||registry.commit(owner,registry.serial(owner)+1,
        {[id]:person.revision},[{id,kind:'death'}]).status==='committed')pending.delete(id)
    }
  }
}
