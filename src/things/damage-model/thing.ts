import type {Context,Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {SaveState} from '../save-state/service.ts'
import {player} from './body.ts'
import {bindMaterials} from './world.ts'
import {transactions} from './transactions.ts'
import {contact,impacts} from './impacts.ts'
import {population,companions} from './population.ts'
import {accepts,DamageModel,type Saved} from './model.ts'
export {DamageModel}
export type * from './body.ts'
export type * from './model.ts'
export type * from './parts.ts'

// Stage only elapsed calendar time. Clock preview and rollback cannot heal a wound.
// Short ticks use the same post-commit receipt without cloning the world each frame.
function calendar(ctx:Context,model:DamageModel){
  const clock=ctx.get<GameClock>('game-clock')
  let committed=0
  ctx.onCleanup(clock.participate(ctx.id,{
    due:(from,to)=>to-from>=60000,
    snapshot:()=>({delta:0}),nextBoundary:()=>null,
    advance(from,to,draft){draft.delta+=to-from},reduce(){},
    validate:draft=>Number.isSafeInteger(draft.delta)&&draft.delta>=0,
    commit(draft){committed=draft.delta},restore(){committed=0}
  }))
  ctx.onCleanup(clock.subscribe(ctx.id,event=>{
    if(!('reached' in event))return
    const delta=committed||event.reached-event.old
    committed=0
    if(delta>0)model.calendar(delta)
  }))
}
function install(ctx:Context,model:DamageModel){
  const {city,player:p,controls,people}=ctx,e=people.encounters,life=city.life
  const previous=e.model
  const orders=transactions(model)
  orders.lester(city.state.data.lester)
  orders.vehicle(city.state.data.fleet)
  city.reconcileRepairs=orders.lester
  ctx.onCleanup(()=>{if(city.reconcileRepairs===orders.lester)city.reconcileRepairs=undefined})
  ctx.onCleanup(model.bindOwner('physics-and-ragdoll'))
  const syncAnimals=companions(ctx,model)
  let solver:PhysicsService|undefined,off:(()=>void)[]=[]
  // Throws reports the first resident on a consumed flight before this listener
  // sees the same event. Resolve the legacy report with that event's mass and speed.
  let pending:Parameters<NonNullable<typeof city.thrownContact>>|undefined
  function connect(){
    const next=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(next===solver)return
    for(const stop of off.splice(0))stop()
    solver=next
    pending=undefined
    const bridge=impacts(ctx,next,model)
    off.push(next.on('impact',event=>{
      bridge.impact(event)
      const report=pending
      pending=undefined
      if(!report||!event.b||!event.point||!event.normal)return
      const [r,point]=report,[x,y,z]=event.point
      if(point.x!==x||point.y!==y||point.z!==z)return
      const a=event.a.owner==='throws',source=a?event.a:event.b
      if(source.owner!=='throws')return
      const state=next.read(source)
      if(!state)return
      city.hit(r,point,contact(event,a?1:0,state.mass,75,!!next.falls?.owns(r.id)))
    }))
    for(const kind of ['recovered','low','down'] as const)off.push(next.on(kind,event=>{
      if(event.a.id===player&&kind!=='down')model.returned()
      else bridge.actor(event)
    }))
    for(const kind of ['contactEnd','removed','fault'] as const)off.push(next.on(kind,bridge.end))
  }
  ctx.onCleanup(()=>{
    for(const stop of off.splice(0))stop()
    if(city.damage!==model)return
    city.damage=city.advanceDamage=undefined
    city.thrownContact=undefined
    life.portionTaken=undefined
    e.model=previous;e.bound=false;e.outUntil=-1;e.hurt=-10
  })
  connect()
  const materials=bindMaterials(ctx,model,solver!)
  ctx.onCleanup(model.subscribe(events=>{
    for(const event of events){
      if(event.target!==player)continue
      if(event.kind==='bodyStateChanged'){
        e.project(p.elapsed)
        const down=event.after.state!=='standing'
        if(down&&event.before.state==='standing'){
          if(city.open)city.close()
          p.clearEdges()
          e.swing=undefined
          if(solver?.falls?.playerDown(event.after.last?.cause==='landing'))model.holdPhysical()
          if(!city.impact?.(undefined,event.after.last!.incident))city.drop()
        }
        controls.activity?.sync('world',{status:{down}})
      }
      if(event.kind==='resolved'&&event.loss>0){
        e.hurt=p.elapsed
        if(city.open)city.close()
        if(event.state==='standing')city.impact?.(undefined,event.incident)
      }
    }
  }))
  e.model=city.damage=model;e.bound=true;e.project(p.elapsed)
  controls.activity?.sync('world',{status:{down:model.incapacitated}})
  city.thrownContact=(...args)=>{ctx.signal.throwIfAborted();pending=args}
  let advanced=false
  city.advanceDamage=dt=>{
    ctx.signal.throwIfAborted()
    connect()
    model.advance(dt)
    if(solver)syncAnimals?.(solver,dt)
    advanced=true
  }
  life.portionTaken=(kind,receipt)=>{
    const food=kind==='snack'||kind==='cone'?kind:['drink','tea','coffee'].includes(kind)?'drink':'solid'
    model.complete(food,receipt??'portion/'+model.next('legacy'))
  }
  return (dt:number)=>{
    connect()
    materials()
    orders.vehicle(city.state.data.fleet)
    if(!advanced)model.advance(dt)
    advanced=false
    if(!solver?.falls?.player)model.returned()
  }
}
export default {
  id:'damage-model',requires:['physics-and-ragdoll','save-state','game-clock','resident-model','world-streaming'],
  // Keep v1 readers from interpreting the restored SLC ordinals. Resolving
  // old hits still needs the actual wall spans on the first basement visit.
  version:2,scope:'world',accepts,migrations:{1:{accepts,up:data=>data}},
  setup(ctx){
    const store=ctx.get<SaveState>('save-state')
    const model=new DamageModel(ctx.saved as Saved|undefined,ctx.checkpoint)
    ctx.onCleanup(()=>model.stop())
    model.storage=store.snapshot(ctx.id).status
    ctx.onCleanup(store.watch(ctx.id,e=>{model.storage=e.status}))
    calendar(ctx,model)
    model.adopt(ctx.city.state.data.health)
    const update=install(ctx,model)
    const sync=population(ctx,model)
    let initial=true
    return {service:model,save:()=>model.save(),update({dt}){
      update(dt)
      if(initial){initial=false;model.resumeWake();ctx.checkpoint()}
      sync()
    }}
  }
} satisfies Thing
